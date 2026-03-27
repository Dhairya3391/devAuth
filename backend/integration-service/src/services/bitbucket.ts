import { Logger } from "@devauth/shared-utils";
import { RepositoryService } from "./repository_service";

const logger = Logger.getInstance({ service: "bitbucket-integration" });

export interface BitbucketConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface BitbucketRepository {
  uuid: string;
  name: string;
  full_name: string;
  is_private: boolean;
  links: {
    html: {
      href: string;
    };
    clone: Array<{
      href: string;
      name: string;
    }>;
  };
  created_on: string;
  updated_on: string;
  owner: {
    username: string;
    display_name: string;
    uuid: string;
    links: {
      avatar: {
        href: string;
      };
    };
  };
}

export interface BitbucketUser {
  username: string;
  display_name: string;
  uuid: string;
  links: {
    avatar: {
      href: string;
    };
  };
  created_on: string;
  is_staff: boolean;
  account_id: string;
}

export class BitbucketService {
  private config: BitbucketConfig;
  private repositoryService: RepositoryService;

  constructor(config: BitbucketConfig, repositoryService: RepositoryService) {
    this.config = config;
    this.repositoryService = repositoryService;
  }

  /**
   * Get Bitbucket OAuth authorization URL
   * @param state - OAuth state parameter for security
   * @returns Authorization URL
   */
  public getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      response_type: "code",
      state: state,
    });

    return `https://bitbucket.org/site/oauth2/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   * @param code - Authorization code from OAuth callback
   * @returns Access token and refresh token
   */
  public async exchangeCodeForToken(
    code: string,
  ): Promise<{ access_token: string; refresh_token: string }> {
    try {
      logger.info("Exchanging Bitbucket authorization code for access token");

      const formData = new URLSearchParams();
      formData.append("grant_type", "authorization_code");
      formData.append("code", code);
      formData.append("redirect_uri", this.config.redirectUri);

      const response = await fetch(
        "https://bitbucket.org/site/oauth2/access_token",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization:
              "Basic " +
              Buffer.from(
                `${this.config.clientId}:${this.config.clientSecret}`,
              ).toString("base64"),
          },
          body: formData.toString(),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to exchange code for token: ${response.status} ${errorText}`,
        );
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(
          `Bitbucket OAuth error: ${data.error} - ${data.error_description}`,
        );
      }

      logger.info("Successfully exchanged authorization code for access token");
      return {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
      };
    } catch (error) {
      logger.error(
        "Failed to exchange Bitbucket authorization code for access token",
        {
          error: error.message,
          stack: error.stack,
        },
      );
      throw error;
    }
  }

  /**
   * Refresh access token using refresh token
   * @param refreshToken - Refresh token
   * @returns New access token and refresh token
   */
  public async refreshAccessToken(
    refreshToken: string,
  ): Promise<{ access_token: string; refresh_token: string }> {
    try {
      logger.info("Refreshing Bitbucket access token");

      const formData = new URLSearchParams();
      formData.append("grant_type", "refresh_token");
      formData.append("refresh_token", refreshToken);

      const response = await fetch(
        "https://bitbucket.org/site/oauth2/access_token",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization:
              "Basic " +
              Buffer.from(
                `${this.config.clientId}:${this.config.clientSecret}`,
              ).toString("base64"),
          },
          body: formData.toString(),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to refresh access token: ${response.status} ${errorText}`,
        );
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(
          `Bitbucket OAuth error: ${data.error} - ${data.error_description}`,
        );
      }

      logger.info("Successfully refreshed access token");
      return {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
      };
    } catch (error) {
      logger.error("Failed to refresh Bitbucket access token", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Get Bitbucket user information
   * @param accessToken - Bitbucket access token
   * @returns User information
   */
  public async getUser(accessToken: string): Promise<BitbucketUser> {
    try {
      logger.info("Fetching Bitbucket user information");

      const response = await fetch("https://api.bitbucket.org/2.0/user", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch Bitbucket user: ${response.status} ${errorText}`,
        );
      }

      const user = await response.json();
      logger.info("Successfully fetched Bitbucket user information", {
        userId: user.uuid,
      });
      return user;
    } catch (error) {
      logger.error("Failed to fetch Bitbucket user information", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Get user's repositories
   * @param accessToken - Bitbucket access token
   * @param username - Bitbucket username
   * @returns Array of repositories
   */
  public async getUserRepositories(
    accessToken: string,
    username: string,
  ): Promise<BitbucketRepository[]> {
    try {
      logger.info("Fetching Bitbucket repositories for user", { username });

      const repositories: BitbucketRepository[] = [];
      let page = 1;
      const pagelen = 100; // Maximum per page

      while (true) {
        const response = await fetch(
          `https://api.bitbucket.org/2.0/repositories/${username}?pagelen=${pagelen}&page=${page}&sort=-updated_on`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              Accept: "application/json",
            },
          },
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Failed to fetch Bitbucket repositories: ${response.status} ${errorText}`,
          );
        }

        const data = await response.json();
        const repos = data.values || [];

        // If no more repositories, break
        if (repos.length === 0) {
          break;
        }

        repositories.push(...repos);

        // If we got less than the requested amount, we've reached the end
        if (repos.length < pagelen) {
          break;
        }

        // Check if there's a next page
        if (!data.next) {
          break;
        }

        page++;
      }

      logger.info("Successfully fetched Bitbucket repositories", {
        username,
        count: repositories.length,
      });

      return repositories;
    } catch (error) {
      logger.error("Failed to fetch Bitbucket repositories", {
        error: error.message,
        stack: error.stack,
        username,
      });
      throw error;
    }
  }

  /**
   * Get team repositories
   * @param accessToken - Bitbucket access token
   * @param team - Team username
   * @returns Array of repositories
   */
  public async getTeamRepositories(
    accessToken: string,
    team: string,
  ): Promise<BitbucketRepository[]> {
    try {
      logger.info("Fetching Bitbucket repositories for team", { team });

      const repositories: BitbucketRepository[] = [];
      let page = 1;
      const pagelen = 100; // Maximum per page

      while (true) {
        const response = await fetch(
          `https://api.bitbucket.org/2.0/repositories/${team}?pagelen=${pagelen}&page=${page}&sort=-updated_on`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              Accept: "application/json",
            },
          },
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Failed to fetch Bitbucket team repositories: ${response.status} ${errorText}`,
          );
        }

        const data = await response.json();
        const repos = data.values || [];

        // If no more repositories, break
        if (repos.length === 0) {
          break;
        }

        repositories.push(...repos);

        // If we got less than the requested amount, we've reached the end
        if (repos.length < pagelen) {
          break;
        }

        // Check if there's a next page
        if (!data.next) {
          break;
        }

        page++;
      }

      logger.info("Successfully fetched Bitbucket team repositories", {
        team,
        count: repositories.length,
      });

      return repositories;
    } catch (error) {
      logger.error("Failed to fetch Bitbucket team repositories", {
        error: error.message,
        stack: error.stack,
        team,
      });
      throw error;
    }
  }

  /**
   * Sync Bitbucket repositories for a candidate
   * @param accessToken - Bitbucket access token
   * @param candidateId - Candidate ID
   * @param username - Bitbucket username
   * @returns Array of synced repository IDs
   */
  public async syncRepositories(
    accessToken: string,
    candidateId: string,
    username: string,
  ): Promise<string[]> {
    try {
      logger.info("Syncing Bitbucket repositories for candidate", {
        candidateId,
        username,
      });

      // Get user's repositories
      const bitbucketRepos = await this.getUserRepositories(
        accessToken,
        username,
      );

      const syncedRepoIds: string[] = [];

      // Process each repository
      for (const bitbucketRepo of bitbucketRepos) {
        try {
          // Check if repository already exists
          let repository =
            await this.repositoryService.getRepositoryByProviderId(
              candidateId,
              "bitbucket",
              bitbucketRepo.uuid,
            );

          const repoData = {
            candidateId,
            provider: "bitbucket",
            providerId: bitbucketRepo.uuid,
            name: bitbucketRepo.name,
            fullName: bitbucketRepo.full_name,
            url: bitbucketRepo.links.html.href,
            isPrivate: bitbucketRepo.is_private,
          };

          if (repository) {
            // Update existing repository
            repository = await this.repositoryService.updateRepository(
              repository.id,
              repoData,
            );
            if (repository) {
              logger.info("Updated existing Bitbucket repository", {
                repositoryId: repository.id,
                fullName: bitbucketRepo.full_name,
              });
            }
          } else {
            // Create new repository
            repository =
              await this.repositoryService.createRepository(repoData);
            logger.info("Created new Bitbucket repository", {
              repositoryId: repository.id,
              fullName: bitbucketRepo.full_name,
            });
          }

          if (!repository) {
            logger.warn("Repository record missing after sync attempt", {
              providerId: bitbucketRepo.uuid,
            });
            continue;
          }

          syncedRepoIds.push(repository.id);
        } catch (repoError) {
          logger.error("Failed to sync individual Bitbucket repository", {
            error: repoError.message,
            repository: bitbucketRepo.full_name,
          });
          // Continue with other repositories
        }
      }

      logger.info("Successfully synced Bitbucket repositories for candidate", {
        candidateId,
        username,
        syncedCount: syncedRepoIds.length,
      });

      return syncedRepoIds;
    } catch (error) {
      logger.error("Failed to sync Bitbucket repositories for candidate", {
        error: error.message,
        stack: error.stack,
        candidateId,
        username,
      });
      throw error;
    }
  }

  /**
   * Get repository files (source tree)
   * @param accessToken - Bitbucket access token
   * @param owner - Repository owner
   * @param repoSlug - Repository slug
   * @param path - File path (optional)
   * @param commit - Commit hash or branch name (optional)
   * @returns Repository source tree
   */
  public async getRepositorySource(
    accessToken: string,
    owner: string,
    repoSlug: string,
    path: string = "",
    commit?: string,
  ): Promise<any> {
    try {
      logger.info("Fetching Bitbucket repository source", {
        owner,
        repoSlug,
        path,
        commit,
      });

      const commitPath = commit ? commit : "HEAD";
      const fullPath = path ? `${commitPath}/${path}` : commitPath;

      const response = await fetch(
        `https://api.bitbucket.org/2.0/repositories/${owner}/${repoSlug}/src/${fullPath}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/json",
          },
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch repository source: ${response.status} ${errorText}`,
        );
      }

      const source = await response.json();
      logger.info("Successfully fetched Bitbucket repository source", {
        owner,
        repoSlug,
        path,
        commit,
        itemCount: source.values ? source.values.length : 1,
      });

      return source;
    } catch (error) {
      logger.error("Failed to fetch Bitbucket repository source", {
        error: error.message,
        stack: error.stack,
        owner,
        repoSlug,
        path,
        commit,
      });
      throw error;
    }
  }

  /**
   * Get repository commits
   * @param accessToken - Bitbucket access token
   * @param owner - Repository owner
   * @param repoSlug - Repository slug
   * @param branch - Branch name (optional)
   * @param pagelen - Number of commits per page (default: 30)
   * @returns Array of commits
   */
  public async getRepositoryCommits(
    accessToken: string,
    owner: string,
    repoSlug: string,
    branch?: string,
    pagelen: number = 30,
  ): Promise<any[]> {
    try {
      logger.info("Fetching Bitbucket repository commits", {
        owner,
        repoSlug,
        branch,
        pagelen,
      });

      const params = new URLSearchParams({
        pagelen: pagelen.toString(),
      });

      if (branch) {
        params.append("include", branch);
      }

      const response = await fetch(
        `https://api.bitbucket.org/2.0/repositories/${owner}/${repoSlug}/commits?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/json",
          },
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch repository commits: ${response.status} ${errorText}`,
        );
      }

      const data = await response.json();
      const commits = data.values || [];

      logger.info("Successfully fetched Bitbucket repository commits", {
        owner,
        repoSlug,
        branch,
        commitCount: commits.length,
      });

      return commits;
    } catch (error) {
      logger.error("Failed to fetch Bitbucket repository commits", {
        error: error.message,
        stack: error.stack,
        owner,
        repoSlug,
        branch,
      });
      throw error;
    }
  }
}

export default BitbucketService;
