import { gql } from "apollo-server-express";

export const typeDefs = gql`
  """
  A code repository from GitHub, GitLab, or Bitbucket
  """
  type Repository {
    """
    Unique identifier for the repository
    """
    id: ID!

    """
    ID of the candidate who owns this repository
    """
    candidateId: ID!

    """
    Code provider (github, gitlab, bitbucket)
    """
    provider: String!

    """
    Provider-specific ID for the repository
    """
    providerId: String!

    """
    Repository name
    """
    name: String!

    """
    Full repository name including owner
    """
    fullName: String!

    """
    URL to the repository
    """
    url: String!

    """
    Whether the repository is private
    """
    isPrivate: Boolean!

    """
    When the repository was last analyzed
    """
    lastAnalyzed: String

    """
    When the repository record was created
    """
    createdAt: String!

    """
    When the repository record was last updated
    """
    updatedAt: String!
  }

  """
  Input for creating or updating a repository
  """
  input RepositoryInput {
    """
    ID of the candidate who owns this repository
    """
    candidateId: ID!

    """
    Code provider (github, gitlab, bitbucket)
    """
    provider: String!

    """
    Provider-specific ID for the repository
    """
    providerId: String!

    """
    Repository name
    """
    name: String!

    """
    Full repository name including owner
    """
    fullName: String!

    """
    URL to the repository
    """
    url: String!

    """
    Whether the repository is private
    """
    isPrivate: Boolean!
  }

  """
  Repository statistics
  """
  type RepositoryStats {
    """
    Total number of repositories
    """
    total: Int!

    """
    Number of private repositories
    """
    private: Int!

    """
    Number of public repositories
    """
    public: Int!

    """
    Repository count by provider
    """
    byProvider: [ProviderCount!]!
  }

  """
  Count of repositories by provider
  """
  type ProviderCount {
    """
    Provider name
    """
    provider: String!

    """
    Number of repositories
    """
    count: Int!
  }

  """
  Response for repository operations
  """
  type RepositoryResponse {
    """
    Whether the operation was successful
    """
    success: Boolean!

    """
    Message describing the result
    """
    message: String

    """
    Repository data
    """
    data: Repository

    """
    List of repositories
    """
    repositories: [Repository!]

    """
    Repository statistics
    """
    stats: RepositoryStats
  }

  """
  Input for syncing repositories
  """
  input SyncRepositoriesInput {
    """
    ID of the candidate
    """
    candidateId: ID!

    """
    Code provider to sync from
    """
    provider: String!

    """
    Access token for the provider
    """
    accessToken: String!
  }

  """
  Input for queuing analysis
  """
  input QueueAnalysisInput {
    """
    Priority level (1-3, where 1 is highest)
    """
    priority: Int
  }

  extend type Query {
    """
    Get a repository by ID
    """
    repository(id: ID!): RepositoryResponse!

    """
    Get repositories for a candidate
    """
    repositories(candidateId: ID!): RepositoryResponse!

    """
    Get repository statistics for a candidate
    """
    repositoryStats(candidateId: ID!): RepositoryResponse!
  }

  extend type Mutation {
    """
    Create a new repository
    """
    createRepository(input: RepositoryInput!): RepositoryResponse!

    """
    Update an existing repository
    """
    updateRepository(id: ID!, input: RepositoryInput!): RepositoryResponse!

    """
    Delete a repository
    """
    deleteRepository(id: ID!): RepositoryResponse!

    """
    Sync repositories from a code provider
    """
    syncRepositories(input: SyncRepositoriesInput!): RepositoryResponse!

    """
    Queue a repository for analysis
    """
    queueRepositoryAnalysis(
      id: ID!
      input: QueueAnalysisInput
    ): RepositoryResponse!
  }
`;

export default typeDefs;
