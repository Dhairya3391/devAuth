import { Logger } from "@devauth/shared-utils";
import { RepositoryService } from "./repository_service";

const logger = Logger.getInstance({ service: "gitlab-integration" });

export interface GitLabConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  baseUrl?: string;
}

export interface GitLabProject {
  id: number;
  name: string;
  path: string;
  path_with_namespace: string;
  ssh_url_to_repo: string;
  http_url_to_repo: string;
  web_url: string;
  visibility: string;
  last_activity_at: string;
  created_at: string;
  updated_at: string;
}

export interface GitLabUser {
  id: number;
  username: string;
  name: string;
  state: string;
  avatar_url: string;
  web_url: string;
  created_at: string;
  bio: string | null;
  location: string | null;
  public_email: string;
  skype: string;
  linkedin: string;
  twitter: string;
  website_url: string;
  organization: string;
}

export class GitLabService {
  private config: GitLabConfig;
  private repositoryService: RepositoryService;
  private baseUrl: string;

  constructor(config: GitLabConfig, repositoryService: RepositoryService) {
    this.config = config;
    this.repositoryService = repositoryService;
    this.baseUrl = config.baseUrl || "https://gitlab.com";
  }

  /**
   * Get GitLab OAuth authorization URL
   * @param state - OAuth state parameter for security
   * @returns Authorization URL
   */
  public getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      response_type: "code",
      state: state,
      scope: "read_user read_api",
    });

    return `${this.baseUrl}/oauth/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   * @param code - Authorization code from OAuth callback
   * @returns Access token
   */
  public async exchangeCodeForToken(code: string): Promise<string> {
    try {
      logger.info("Exchanging GitLab authorization code for access token");

      const response = await fetch(`${this.baseUrl}/oauth/token`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
          code: code,
          grant_type: "authorization_code",
          redirect_uri: this.config.redirectUri,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to exchange code for token: ${response.status} ${errorText}`,
        );
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(
          `GitLab OAuth error: ${data.error} - ${data.error_description}`,
        );
      }

      logger.info("Successfully exchanged authorization code for access token");
      return data.access_token;
    } catch (error) {
      logger.error(
        "Failed to exchange GitLab authorization code for access token",
        {
          error: error.message,
          stack: error.stack,
        },
      );
      throw error;
    }
  }

  /**
   * Get GitLab user information
   * @param accessToken - GitLab access token
   * @returns User information
   */
  public async getUser(accessToken: string): Promise<GitLabUser> {
    try {
      logger.info("Fetching GitLab user information");

      const response = await fetch(`${this.baseUrl}/api/v4/user`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch GitLab user: ${response.status} ${errorText}`,
        );
      }

      const user = await response.json();
      logger.info("Successfully fetched GitLab user information", {
        userId: user.id,
      });
      return user;
    } catch (error) {
      logger.error("Failed to fetch GitLab user information", {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Get user's projects
   * @param accessToken - GitLab access token
   * @param username - GitLab username
   * @returns Array of projects
   */
  public async getUserProjects(
    accessToken: string,
    username: string,
  ): Promise<GitLabProject[]> {
    try {
      logger.info("Fetching GitLab projects for user", { username });

      const projects: GitLabProject[] = [];
      let page = 1;
      const perPage = 100; // Maximum per page

      while (true) {
        const response = await fetch(
          `${this.baseUrl}/api/v4/users/${username}/projects?per_page=${perPage}&page=${page}&order_by=updated_at&sort=desc`,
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
            `Failed to fetch GitLab projects: ${response.status} ${errorText}`,
          );
        }

        const repos = await response.json();

        // If no more projects, break
        if (repos.length === 0) {
          break;
        }

        projects.push(...repos);

        // If we got less than the requested amount, we've reached the end
        if (repos.length < perPage) {
          break;
        }

        page++;
      }

      logger.info("Successfully fetched GitLab projects", {
        username,
        count: projects.length,
      });

      return projects;
    } catch (error) {
      logger.error("Failed to fetch GitLab projects", {
        error: error.message,
        stack: error.stack,
        username,
      });
      throw error;
    }
  }

  /**
   * Get group projects
   * @param accessToken - GitLab access token
   * @param groupId - Group ID
   * @returns Array of projects
   */
  public async getGroupProjects(
    accessToken: string,
    groupId: number,
  ): Promise<GitLabProject[]> {
    try {
      logger.info("Fetching GitLab projects for group", { groupId });

      const projects: GitLabProject[] = [];
      let page = 1;
      const perPage = 100; // Maximum per page

      while (true) {
        const response = await fetch(
          `${this.baseUrl}/api/v4/groups/${groupId}/projects?per_page=${perPage}&page=${page}&order_by=updated_at&sort=desc`,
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
            `Failed to fetch GitLab group projects: ${response.status} ${errorText}`,
          );
        }

        const repos = await response.json();

        // If no more projects, break
        if (repos.length === 0) {
          break;
        }

        projects.push(...repos);

        // If we got less than the requested amount, we've reached the end
        if (repos.length < perPage) {
          break;
        }

        page++;
      }

      logger.info("Successfully fetched GitLab group projects", {
        groupId,
        count: projects.length,
      });

      return projects;
    } catch (error) {
      logger.error("Failed to fetch GitLab group projects", {
        error: error.message,
        stack: error.stack,
        groupId,
      });
      throw error;
    }
  }

  /**
   * Sync GitLab projects for a candidate
   * @param accessToken - GitLab access token
   * @param candidateId - Candidate ID
   * @param username - GitLab username
   * @returns Array of synced project IDs
   */
  public async syncProjects(
    accessToken: string,
    candidateId: string,
    username: string,
  ): Promise<string[]> {
    try {
      logger.info("Syncing GitLab projects for candidate", {
        candidateId,
        username,
      });

      // Get user's projects
      const gitlabProjects = await this.getUserProjects(accessToken, username);

      const syncedProjectIds: string[] = [];

      // Process each project
      for (const gitlabProject of gitlabProjects) {
        try {
          // Check if project already exists
          let repository =
            await this.repositoryService.getRepositoryByProviderId(
              candidateId,
              "gitlab",
              gitlabProject.id.toString(),
            );

          const projectData = {
            candidateId,
            provider: "gitlab",
            providerId: gitlabProject.id.toString(),
            name: gitlabProject.name,
            fullName: gitlabProject.path_with_namespace,
            url: gitlabProject.web_url,
            isPrivate: gitlabProject.visibility !== "public",
          };

          if (repository) {
            // Update existing project
            repository = await this.repositoryService.updateRepository(
              repository.id,
              projectData,
            );
            logger.info("Updated existing GitLab project", {
              repositoryId: repository?.id,
              fullName: gitlabProject.path_with_namespace,
            });
          } else {
            // Create new project
            repository =
              await this.repositoryService.createRepository(projectData);
            logger.info("Created new GitLab project", {
              repositoryId: repository.id,
              fullName: gitlabProject.path_with_namespace,
            });
          }

          if (!repository) {
            logger.warn("Repository record missing after GitLab sync attempt", {
              providerId: gitlabProject.id,
            });
            continue;
          }

          syncedProjectIds.push(repository.id);
        } catch (projectError) {
          logger.error("Failed to sync individual GitLab project", {
            error: projectError.message,
            project: gitlabProject.path_with_namespace,
          });
          // Continue with other projects
        }
      }

      logger.info("Successfully synced GitLab projects for candidate", {
        candidateId,
        username,
        syncedCount: syncedProjectIds.length,
      });

      return syncedProjectIds;
    } catch (error) {
      logger.error("Failed to sync GitLab projects for candidate", {
        error: error.message,
        stack: error.stack,
        candidateId,
        username,
      });
      throw error;
    }
  }

  /**
   * Get project repository tree
   * @param accessToken - GitLab access token
   * @param projectId - Project ID
   * @param path - File path (optional)
   * @param ref - Branch or tag name (optional)
   * @returns Repository tree
   */
  public async getProjectTree(
    accessToken: string,
    projectId: number,
    path?: string,
    ref?: string,
  ): Promise<any> {
    try {
      logger.info("Fetching GitLab project tree", {
        projectId,
        path,
        ref,
      });

      const params = new URLSearchParams();
      if (path) params.append("path", path);
      if (ref) params.append("ref", ref);

      const response = await fetch(
        `${this.baseUrl}/api/v4/projects/${projectId}/repository/tree?${params.toString()}`,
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
          `Failed to fetch project tree: ${response.status} ${errorText}`,
        );
      }

      const tree = await response.json();
      logger.info("Successfully fetched GitLab project tree", {
        projectId,
        path,
        ref,
        itemCount: tree.length,
      });

      return tree;
    } catch (error) {
      logger.error("Failed to fetch GitLab project tree", {
        error: error.message,
        stack: error.stack,
        projectId,
        path,
        ref,
      });
      throw error;
    }
  }

  /**
   * Get project commits
   * @param accessToken - GitLab access token
   * @param projectId - Project ID
   * @param ref - Branch or tag name (optional)
   * @param perPage - Number of commits per page (default: 20)
   * @returns Array of commits
   */
  public async getProjectCommits(
    accessToken: string,
    projectId: number,
    ref?: string,
    perPage: number = 20,
  ): Promise<any[]> {
    try {
      logger.info("Fetching GitLab project commits", {
        projectId,
        ref,
        perPage,
      });

      const params = new URLSearchParams({
        per_page: perPage.toString(),
      });

      if (ref) {
        params.append("ref_name", ref);
      }

      const response = await fetch(
        `${this.baseUrl}/api/v4/projects/${projectId}/repository/commits?${params.toString()}`,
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
          `Failed to fetch project commits: ${response.status} ${errorText}`,
        );
      }

      const commits = await response.json();
      logger.info("Successfully fetched GitLab project commits", {
        projectId,
        ref,
        commitCount: commits.length,
      });

      return commits;
    } catch (error) {
      logger.error("Failed to fetch GitLab project commits", {
        error: error.message,
        stack: error.stack,
        projectId,
        ref,
      });
      throw error;
    }
  }
}

export default GitLabService;
