import { Logger } from "@devauth/shared-utils";
import { RepositoryService } from "./repository_service";

const logger = Logger.getInstance({ service: "github-integration" });

export interface GitHubConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  userAgent?: string;
}

export interface GitHubRepository {
  id: number;
  node_id: string;
  name: string;
  full_name: string;
  private: boolean;
  html_url: string;
  description: string | null;
  fork: boolean;
  url: string;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  git_url: string;
  ssh_url: string;
  clone_url: string;
  default_branch: string;
}

export interface GitHubUser {
  login: string;
  id: number;
  node_id: string;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  bio: string | null;
}

export class GitHubService {
  private config: GitHubConfig;
  private repositoryService: RepositoryService;

  constructor(config: GitHubConfig, repositoryService: RepositoryService) {
    this.config = config;
    this.repositoryService = repositoryService;
  }

  /**
   * Get GitHub OAuth authorization URL
   * @param state - OAuth state parameter for security
   * @returns Authorization URL
   */
  public getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      scope: "repo,user:email",
      state: state,
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   * @param code - Authorization code from OAuth callback
   * @returns Access token
   */
  public async exchangeCodeForToken(code: string): Promise<string> {
    try {
      logger.info("Exchanging GitHub authorization code for access token");

      const response = await fetch(
        "https://github.com/login/oauth/access_token",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "User-Agent": this.config.userAgent || "DevAuth/1.0",
          },
          body: JSON.stringify({
            client_id: this.config.clientId,
            client_secret: this.config.clientSecret,
            code: code,
            redirect_uri: this.config.redirectUri,
          }),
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
          `GitHub OAuth error: ${data.error} - ${data.error_description}`,
        );
      }

      logger.info("Successfully exchanged authorization code for access token");
      return data.access_token;
    } catch (error) {
      logger.error(
        "Failed to exchange GitHub authorization code for access token",
        {
          error: error.message,
          stack: error.stack,
        },
      );
      throw error;
    }
  }

  /**
   * Get GitHub user information
   * @param accessToken - GitHub access token
   * @returns User information
   */
  public async getUser(accessToken: string): Promise<GitHubUser> {
    try {
      logger.info("Fetching GitHub user information");

      const response = await fetch("https://api.github.com/user", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github.v3+json",
          "User-Agent": this.config.userAgent || "DevAuth/1.0",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch GitHub user: ${response.status} ${errorText}`,
        );
      }

      const user = await response.json();
      logger.info("Successfully fetched GitHub user information", {
        userId: user.id,
      });
      return user;
    } catch (error) {
      logger.error("Failed to fetch GitHub user information", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Get user's repositories
   * @param accessToken - GitHub access token
   * @param username - GitHub username
   * @returns Array of repositories
   */
  public async getUserRepositories(
    accessToken: string,
    username: string,
  ): Promise<GitHubRepository[]> {
    try {
      logger.info("Fetching GitHub repositories for user", { username });

      const repositories: GitHubRepository[] = [];
      let page = 1;
      const perPage = 100; // Maximum per page

      while (true) {
        const response = await fetch(
          `https://api.github.com/users/${username}/repos?per_page=${perPage}&page=${page}&sort=updated`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              Accept: "application/vnd.github.v3+json",
              "User-Agent": this.config.userAgent || "DevAuth/1.0",
            },
          },
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Failed to fetch GitHub repositories: ${response.status} ${errorText}`,
          );
        }

        const repos = await response.json();

        // If no more repositories, break
        if (repos.length === 0) {
          break;
        }

        repositories.push(...repos);

        // If we got less than the requested amount, we've reached the end
        if (repos.length < perPage) {
          break;
        }

        page++;
      }

      logger.info("Successfully fetched GitHub repositories", {
        username,
        count: repositories.length,
      });

      return repositories;
    } catch (error) {
      logger.error("Failed to fetch GitHub repositories", {
        error: error.message,
        stack: error.stack,
        username,
      });
      throw error;
    }
  }

  /**
   * Get organization repositories
   * @param accessToken - GitHub access token
   * @param org - Organization name
   * @returns Array of repositories
   */
  public async getOrganizationRepositories(
    accessToken: string,
    org: string,
  ): Promise<GitHubRepository[]> {
    try {
      logger.info("Fetching GitHub repositories for organization", { org });

      const repositories: GitHubRepository[] = [];
      let page = 1;
      const perPage = 100; // Maximum per page

      while (true) {
        const response = await fetch(
          `https://api.github.com/orgs/${org}/repos?per_page=${perPage}&page=${page}&sort=updated`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              Accept: "application/vnd.github.v3+json",
              "User-Agent": this.config.userAgent || "DevAuth/1.0",
            },
          },
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Failed to fetch GitHub organization repositories: ${response.status} ${errorText}`,
          );
        }

        const repos = await response.json();

        // If no more repositories, break
        if (repos.length === 0) {
          break;
        }

        repositories.push(...repos);

        // If we got less than the requested amount, we've reached the end
        if (repos.length < perPage) {
          break;
        }

        page++;
      }

      logger.info("Successfully fetched GitHub organization repositories", {
        org,
        count: repositories.length,
      });

      return repositories;
    } catch (error) {
      logger.error("Failed to fetch GitHub organization repositories", {
        error: error.message,
        stack: error.stack,
        org,
      });
      throw error;
    }
  }

  /**
   * Sync GitHub repositories for a candidate
   * @param accessToken - GitHub access token
   * @param candidateId - Candidate ID
   * @param username - GitHub username
   * @returns Array of synced repository IDs
   */
  public async syncRepositories(
    accessToken: string,
    candidateId: string,
    username: string,
  ): Promise<string[]> {
    try {
      logger.info("Syncing GitHub repositories for candidate", {
        candidateId,
        username,
      });

      // Get user's repositories
      const githubRepos = await this.getUserRepositories(accessToken, username);

      const syncedRepoIds: string[] = [];

      // Process each repository
      for (const githubRepo of githubRepos) {
        try {
          // Check if repository already exists
          let repository =
            await this.repositoryService.getRepositoryByProviderId(
              candidateId,
              "github",
              githubRepo.node_id,
            );

          const repoData = {
            candidateId,
            provider: "github",
            providerId: githubRepo.node_id,
            name: githubRepo.name,
            fullName: githubRepo.full_name,
            url: githubRepo.html_url,
            isPrivate: githubRepo.private,
          };

          if (repository) {
            // Update existing repository
            repository = await this.repositoryService.updateRepository(
              repository.id,
              repoData,
            );
            logger.info("Updated existing GitHub repository", {
              repositoryId: repository?.id,
              fullName: githubRepo.full_name,
            });
          } else {
            // Create new repository
            repository =
              await this.repositoryService.createRepository(repoData);
            logger.info("Created new GitHub repository", {
              repositoryId: repository.id,
              fullName: githubRepo.full_name,
            });
          }

          if (!repository) {
            logger.warn("Repository record missing after GitHub sync attempt", {
              providerId: githubRepo.node_id,
            });
            continue;
          }

          syncedRepoIds.push(repository.id);
        } catch (repoError) {
          logger.error("Failed to sync individual GitHub repository", {
            error: repoError.message,
            repository: githubRepo.full_name,
          });
          // Continue with other repositories
        }
      }

      logger.info("Successfully synced GitHub repositories for candidate", {
        candidateId,
        username,
        syncedCount: syncedRepoIds.length,
      });

      return syncedRepoIds;
    } catch (error) {
      logger.error("Failed to sync GitHub repositories for candidate", {
        error: error.message,
        stack: error.stack,
        candidateId,
        username,
      });
      throw error;
    }
  }

  /**
   * Get repository contents (files)
   * @param accessToken - GitHub access token
   * @param owner - Repository owner
   * @param repo - Repository name
   * @param path - File path (optional)
   * @returns Repository contents
   */
  public async getRepositoryContents(
    accessToken: string,
    owner: string,
    repo: string,
    path: string = "",
  ): Promise<any> {
    try {
      logger.info("Fetching GitHub repository contents", {
        owner,
        repo,
        path,
      });

      const response = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
            "User-Agent": this.config.userAgent || "DevAuth/1.0",
          },
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch repository contents: ${response.status} ${errorText}`,
        );
      }

      const contents = await response.json();
      logger.info("Successfully fetched GitHub repository contents", {
        owner,
        repo,
        path,
        itemCount: Array.isArray(contents) ? contents.length : 1,
      });

      return contents;
    } catch (error) {
      logger.error("Failed to fetch GitHub repository contents", {
        error: error.message,
        stack: error.stack,
        owner,
        repo,
        path,
      });
      throw error;
    }
  }

  /**
   * Get repository commits
   * @param accessToken - GitHub access token
   * @param owner - Repository owner
   * @param repo - Repository name
   * @param sha - Commit SHA or branch name (optional)
   * @param perPage - Number of commits per page (default: 30)
   * @returns Array of commits
   */
  public async getRepositoryCommits(
    accessToken: string,
    owner: string,
    repo: string,
    sha?: string,
    perPage: number = 30,
  ): Promise<any[]> {
    try {
      logger.info("Fetching GitHub repository commits", {
        owner,
        repo,
        sha,
        perPage,
      });

      const params = new URLSearchParams({
        per_page: perPage.toString(),
      });

      if (sha) {
        params.append("sha", sha);
      }

      const response = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/commits?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
            "User-Agent": this.config.userAgent || "DevAuth/1.0",
          },
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch repository commits: ${response.status} ${errorText}`,
        );
      }

      const commits = await response.json();
      logger.info("Successfully fetched GitHub repository commits", {
        owner,
        repo,
        sha,
        commitCount: commits.length,
      });

      return commits;
    } catch (error) {
      logger.error("Failed to fetch GitHub repository commits", {
        error: error.message,
        stack: error.stack,
        owner,
        repo,
        sha,
      });
      throw error;
    }
  }
}

export default GitHubService;
