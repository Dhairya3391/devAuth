import { gql } from "apollo-server-express";
import repositorySchema from "./repository_schema";
import analysisSchema from "./analysis_schema";
import { candidateTypeDefs } from "./candidate_schema";
import { pipelineTypeDefs } from "./pipeline_schema";

// Combine all schemas
export const typeDefs = gql`
  scalar JSON

  type Query {
    _: String
  }

  type Mutation {
    _: String
  }

  type Subscription {
    _: String
  }

  ${repositorySchema}
  ${analysisSchema}
  ${candidateTypeDefs}
  ${pipelineTypeDefs}
`;

export default typeDefs;
