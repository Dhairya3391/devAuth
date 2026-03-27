import { Logger } from "@devauth/shared-utils";

const logger = Logger.getInstance({ service: "github-service" });

export interface GitHubFile {
  name: string;
  path: string;
  sha: string;
  size: number;
  url: string;
  html_url: string;
  git_url: string;
  download_url: string;
  type: string;
  language?: string;
  content?: string; // Base64 encoded content for files
  encoding?: string;
}

export interface GitHubCommit {
  sha: string;
  node_id: string;
  commit: {
    author: {
      name: string;
      email: string;
      date: string;
    };
    committer: {
      name: string;
      email: string;
      date: string;
    };
    message: string;
    tree: {
      sha: string;
      url: string;
    };
    url: string;
    comment_count: number;
    verification: {
      verified: boolean;
      reason: string;
      signature: string | null;
      payload: string | null;
    };
  };
  url: string;
  html_url: string;
  comments_url: string;
  author: any;
  committer: any;
  parents: Array<{
    sha: string;
    url: string;
    html_url: string;
  }>;
}

export class GitHubService {
  private userAgent: string;

  constructor(userAgent: string = "DevAuth/1.0") {
    this.userAgent = userAgent;
  }

  /**
   * Get repository contents (files and directories)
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
  ): Promise<GitHubFile[]> {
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
            "User-Agent": this.userAgent,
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

      return Array.isArray(contents) ? contents : [contents];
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
   * Get file content from GitHub
   * @param accessToken - GitHub access token
   * @param owner - Repository owner
   * @param repo - Repository name
   * @param path - File path
   * @returns File content as string
   */
  public async getFileContent(
    accessToken: string,
    owner: string,
    repo: string,
    path: string,
  ): Promise<string> {
    try {
      logger.info("Fetching GitHub file content", {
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
            "User-Agent": this.userAgent,
          },
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch file content: ${response.status} ${errorText}`,
        );
      }

      const fileData = await response.json();

      // Decode base64 content
      if (fileData.content && fileData.encoding === "base64") {
        const content = Buffer.from(fileData.content, "base64").toString(
          "utf-8",
        );
        logger.info("Successfully fetched and decoded GitHub file content", {
          owner,
          repo,
          path,
          size: content.length,
        });
        return content;
      }

      throw new Error("File content not available or not base64 encoded");
    } catch (error) {
      logger.error("Failed to fetch GitHub file content", {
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
   * @param perPage - Number of commits per page (default: 100)
   * @returns Array of commits
   */
  public async getRepositoryCommits(
    accessToken: string,
    owner: string,
    repo: string,
    sha?: string,
    perPage: number = 100,
  ): Promise<GitHubCommit[]> {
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
            "User-Agent": this.userAgent,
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

  /**
   * Recursively fetch all files from a repository
   * @param accessToken - GitHub access token
   * @param owner - Repository owner
   * @param repo - Repository name
   * @param path - Current path (for recursion)
   * @returns Array of all files in the repository
   */
  public async getAllRepositoryFiles(
    accessToken: string,
    owner: string,
    repo: string,
    path: string = "",
  ): Promise<GitHubFile[]> {
    try {
      const contents = await this.getRepositoryContents(
        accessToken,
        owner,
        repo,
        path,
      );
      const allFiles: GitHubFile[] = [];

      for (const item of contents) {
        if (item.type === "file") {
          allFiles.push(item);
        } else if (item.type === "dir") {
          // Recursively fetch files from subdirectories
          const subFiles = await this.getAllRepositoryFiles(
            accessToken,
            owner,
            repo,
            item.path,
          );
          allFiles.push(...subFiles);
        }
      }

      return allFiles;
    } catch (error) {
      logger.error("Failed to fetch all repository files", {
        error: error.message,
        stack: error.stack,
        owner,
        repo,
        path,
      });
      throw error;
    }
  }
}

export default GitHubService;
