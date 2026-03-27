import { gql } from "apollo-server-express";

export const candidateTypeDefs = gql`
  type Candidate {
    id: ID!
    organizationId: ID!
    githubUsername: String
    gitlabUsername: String
    bitbucketUsername: String
    stackoverflowId: String
    portfolioUrl: String
    firstName: String
    lastName: String
    email: String
    phone: String
    status: String
    consentGiven: Boolean
    consentTimestamp: String
    createdAt: String
    updatedAt: String
  }

  input CandidateInput {
    organizationId: ID!
    githubUsername: String
    gitlabUsername: String
    bitbucketUsername: String
    stackoverflowId: String
    portfolioUrl: String
    firstName: String
    lastName: String
    email: String
    phone: String
    status: String
    consentGiven: Boolean
    consentTimestamp: String
  }

  type CandidateResponse {
    success: Boolean!
    message: String
    data: Candidate
  }

  type CandidatesResponse {
    success: Boolean!
    message: String
    data: [Candidate]
  }

  extend type Query {
    # Get a candidate by ID
    getCandidate(id: ID!): CandidateResponse

    # Get all candidates for an organization
    getCandidates(organizationId: ID!): CandidatesResponse

    # Get candidates by GitHub username
    getCandidatesByGithubUsername(username: String!): CandidatesResponse

    # Get candidates by status
    getCandidatesByStatus(
      organizationId: ID!
      status: String!
    ): CandidatesResponse
  }

  extend type Mutation {
    # Create a new candidate
    createCandidate(input: CandidateInput!): CandidateResponse

    # Update a candidate
    updateCandidate(id: ID!, input: CandidateInput!): CandidateResponse

    # Delete a candidate
    deleteCandidate(id: ID!): CandidateResponse
  }
`;
