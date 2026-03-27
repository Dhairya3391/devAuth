import { gql } from "apollo-server-express";

export const typeDefs = gql`
  """
  An analysis result from various code analysis services
  """
  type AnalysisResult {
    """
    Unique identifier for the analysis result
    """
    id: ID!

    """
    ID of the candidate who owns the analyzed repository
    """
    candidateId: ID!

    """
    ID of the repository that was analyzed
    """
    repositoryId: ID!

    """
    Type of analysis performed
    """
    type: String!

    """
    Current status of the analysis
    """
    status: String!

    """
    Analysis score (0-100, interpretation depends on analysis type)
    """
    score: Int

    """
    Summary of the analysis findings
    """
    summary: String

    """
    Detailed analysis results
    """
    details: AnalysisDetails

    """
    When the analysis was created
    """
    createdAt: String!

    """
    When the analysis was last updated
    """
    updatedAt: String!
  }

  """
  Detailed analysis results (varies by analysis type)
  """
  type AnalysisDetails {
    """
    Any JSON-compatible analysis data
    """
    data: JSON
  }

  """
  Input for creating or updating an analysis result
  """
  input AnalysisResultInput {
    """
    ID of the candidate who owns the analyzed repository
    """
    candidateId: ID!

    """
    ID of the repository that was analyzed
    """
    repositoryId: ID!

    """
    Type of analysis to perform
    """
    type: String!

    """
    Priority level (1-3, where 1 is highest)
    """
    priority: Int
  }

  """
  Analysis statistics
  """
  type AnalysisStats {
    """
    Total number of analyses
    """
    total: Int!

    """
    Number of completed analyses
    """
    completed: Int!

    """
    Number of pending analyses
    """
    pending: Int!

    """
    Number of failed analyses
    """
    failed: Int!

    """
    Analysis count by type
    """
    byType: [AnalysisTypeCount!]!
  }

  """
  Count of analyses by type
  """
  type AnalysisTypeCount {
    """
    Analysis type
    """
    type: String!

    """
    Number of analyses
    """
    count: Int!
  }

  """
  Response for analysis operations
  """
  type AnalysisResponse {
    """
    Whether the operation was successful
    """
    success: Boolean!

    """
    Message describing the result
    """
    message: String

    """
    Analysis result data
    """
    data: AnalysisResult

    """
    List of analysis results
    """
    results: [AnalysisResult!]

    """
    Analysis statistics
    """
    stats: AnalysisStats
  }

  """
  Input for executing an analysis
  """
  input ExecuteAnalysisInput {
    """
    Priority level (1-3, where 1 is highest)
    """
    priority: Int
  }

  """
  Available analysis types
  """
  type AnalysisType {
    """
    Unique identifier for the analysis type
    """
    id: String!

    """
    Human-readable name of the analysis type
    """
    name: String!

    """
    Description of what the analysis does
    """
    description: String!
  }

  extend type Query {
    """
    Get an analysis result by ID
    """
    analysisResult(id: ID!): AnalysisResponse!

    """
    Get analysis results for a candidate or repository
    """
    analysisResults(
      candidateId: ID
      repositoryId: ID
      type: String
    ): AnalysisResponse!

    """
    Get analysis statistics for a candidate
    """
    analysisStats(candidateId: ID!): AnalysisResponse!

    """
    Get available analysis types
    """
    analysisTypes: AnalysisResponse!

    """
    Get analysis job status
    """
    analysisStatus(id: ID!): AnalysisResponse!
  }

  extend type Mutation {
    """
    Create a new analysis job
    """
    createAnalysis(input: AnalysisResultInput!): AnalysisResponse!

    """
    Execute an analysis job immediately
    """
    executeAnalysis(id: ID!, input: ExecuteAnalysisInput): AnalysisResponse!

    """
    Cancel an analysis job
    """
    cancelAnalysis(id: ID!): AnalysisResponse!

    """
    Delete an analysis result
    """
    deleteAnalysis(id: ID!): AnalysisResponse!
  }

  """
  The @json directive for JSON scalar support
  """
  scalar JSON
`;

export default typeDefs;
