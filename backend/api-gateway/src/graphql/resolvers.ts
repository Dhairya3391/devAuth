import repositoryResolvers from "./repository_resolvers";
import analysisResolvers from "./analysis_resolvers";
import { candidateResolvers } from "./candidate_resolvers";
import { pipelineResolvers } from "./pipeline_resolvers";

// Combine all resolvers
export const resolvers = {
  JSON: {
    __serialize: (value: any) => value,
    __parseValue: (value: any) => value,
    __parseLiteral: (ast: any) => {
      if (ast.kind === "StringValue") {
        return JSON.parse(ast.value);
      }
      return null;
    },
  },
  Query: {
    ...repositoryResolvers.Query,
    ...analysisResolvers.Query,
    ...candidateResolvers.Query,
    ...pipelineResolvers.Query,
  },
  Mutation: {
    ...repositoryResolvers.Mutation,
    ...analysisResolvers.Mutation,
    ...candidateResolvers.Mutation,
    ...pipelineResolvers.Mutation,
  },
};

export default resolvers;
