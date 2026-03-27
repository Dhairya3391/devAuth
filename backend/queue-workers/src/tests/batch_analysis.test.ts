import { describe, expect, it, mock } from "bun:test";
import { QueueService } from "@devauth/shared-utils";
import { createBatchAnalysisJob } from "../jobs/batch_analysis";

// Mock data for testing
const mockBatchData = {
  batchId: "batch-123",
  organizationId: "org-456",
  githubAccessToken: "mock-token",
  candidates: [
    {
      id: "candidate-1",
      githubUsername: "user1",
      firstName: "John",
      lastName: "Doe",
    },
    {
      id: "candidate-2",
      githubUsername: "user2",
      firstName: "Jane",
      lastName: "Smith",
    },
  ],
};

describe("batch analysis job", () => {
  it("creates a batch analysis job with the expected payload", async () => {
    const addJobMock = mock(() => Promise.resolve({ id: "job-789" }));
    const queueService = { addJob: addJobMock } as unknown as QueueService;

    const jobId = await createBatchAnalysisJob(queueService, mockBatchData, 2);

    expect(jobId).toBe("job-789");
    expect(addJobMock).toHaveBeenCalledWith(
      "analysis",
      "batch-candidate-analysis",
      mockBatchData,
      { priority: 2 },
    );
  });
});
