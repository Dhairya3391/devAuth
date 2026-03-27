import { mergeTypeDefs, mergeResolvers } from "@graphql-tools/merge";
import repositorySchema from "./repository_schema";
import repositoryResolvers from "./repository_resolvers";
import analysisSchema from "./analysis_schema";
import analysisResolvers from "./analysis_resolvers";

// Merge all type definitions
export const typeDefs = mergeTypeDefs([repositorySchema, analysisSchema]);

// Merge all resolvers
export const resolvers = mergeResolvers([
  repositoryResolvers,
  analysisResolvers,
]);

export default { typeDefs, resolvers };
