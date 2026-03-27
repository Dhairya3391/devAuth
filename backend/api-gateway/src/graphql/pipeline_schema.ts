import { gql } from "apollo-server-express";

export const pipelineTypeDefs = gql`
  type CandidatePipeline {
    id: ID!
    organizationId: ID!
    name: String!
    description: String
    createdBy: ID!
    createdAt: String
    updatedAt: String
  }

  type PipelineStage {
    id: ID!
    pipelineId: ID!
    name: String!
    orderIndex: Int!
    description: String
    createdAt: String
    updatedAt: String
  }

  type PipelineCandidate {
    id: ID!
    pipelineId: ID!
    candidateId: ID!
    stageId: ID
    addedBy: ID!
    notes: String
    createdAt: String
    updatedAt: String
  }

  input CandidatePipelineInput {
    organizationId: ID!
    name: String!
    description: String
    createdBy: ID!
  }

  input PipelineStageInput {
    pipelineId: ID!
    name: String!
    orderIndex: Int!
    description: String
  }

  input PipelineCandidateInput {
    pipelineId: ID!
    candidateId: ID!
    stageId: ID
    addedBy: ID!
    notes: String
  }

  type CandidatePipelineResponse {
    success: Boolean!
    message: String
    data: CandidatePipeline
  }

  type CandidatePipelinesResponse {
    success: Boolean!
    message: String
    data: [CandidatePipeline]
  }

  type PipelineStageResponse {
    success: Boolean!
    message: String
    data: PipelineStage
  }

  type PipelineStagesResponse {
    success: Boolean!
    message: String
    data: [PipelineStage]
  }

  type PipelineCandidateResponse {
    success: Boolean!
    message: String
    data: PipelineCandidate
  }

  type PipelineCandidatesResponse {
    success: Boolean!
    message: String
    data: [PipelineCandidate]
  }

  extend type Query {
    # Get a pipeline by ID
    getPipeline(id: ID!): CandidatePipelineResponse

    # Get all pipelines for an organization
    getPipelines(organizationId: ID!): CandidatePipelinesResponse

    # Get all stages for a pipeline
    getPipelineStages(pipelineId: ID!): PipelineStagesResponse

    # Get all candidates in a pipeline
    getPipelineCandidates(pipelineId: ID!): PipelineCandidatesResponse
  }

  extend type Mutation {
    # Create a new pipeline
    createPipeline(input: CandidatePipelineInput!): CandidatePipelineResponse

    # Update a pipeline
    updatePipeline(
      id: ID!
      input: CandidatePipelineInput!
    ): CandidatePipelineResponse

    # Delete a pipeline
    deletePipeline(id: ID!): CandidatePipelineResponse

    # Create a new pipeline stage
    createPipelineStage(input: PipelineStageInput!): PipelineStageResponse

    # Update a pipeline stage
    updatePipelineStage(
      id: ID!
      input: PipelineStageInput!
    ): PipelineStageResponse

    # Delete a pipeline stage
    deletePipelineStage(id: ID!): PipelineStageResponse

    # Add a candidate to a pipeline
    addCandidateToPipeline(
      input: PipelineCandidateInput!
    ): PipelineCandidateResponse

    # Move a candidate to a different stage
    moveCandidateToStage(
      pipelineId: ID!
      candidateId: ID!
      stageId: ID!
    ): PipelineCandidateResponse

    # Remove a candidate from a pipeline
    removeCandidateFromPipeline(
      pipelineId: ID!
      candidateId: ID!
    ): PipelineCandidateResponse
  }
`;
