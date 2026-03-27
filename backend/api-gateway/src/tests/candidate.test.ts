import { CandidateService } from "../services/candidate_service";

// Mock data for testing
const mockCandidateData = {
  organizationId: "org-123",
  githubUsername: "testuser",
  firstName: "Test",
  lastName: "User",
  email: "test@example.com",
};

// Test the candidate service
async function testCandidateService() {
  try {
    console.log("Testing CandidateService...");

    // Test creating a candidate
    const candidate = await CandidateService.createCandidate(mockCandidateData);
    console.log("✓ Candidate created:", candidate.id);

    // Test getting a candidate
    const fetchedCandidate = await CandidateService.getCandidateById(
      candidate.id,
    );
    console.log("✓ Candidate fetched:", fetchedCandidate?.githubUsername);

    // Test getting candidates by organization
    const orgCandidates =
      await CandidateService.getCandidatesByOrganizationId("org-123");
    console.log("✓ Candidates by organization fetched:", orgCandidates.length);

    // Test getting candidates by GitHub username
    const githubCandidates =
      await CandidateService.getCandidatesByGithubUsername("testuser");
    console.log(
      "✓ Candidates by GitHub username fetched:",
      githubCandidates.length,
    );

    // Test updating a candidate
    const updatedCandidate = await CandidateService.updateCandidate(
      candidate.id,
      {
        firstName: "Updated Test",
      },
    );
    console.log("✓ Candidate updated:", updatedCandidate?.firstName);

    // Test getting candidates by status
    const statusCandidates = await CandidateService.getCandidatesByStatus(
      "org-123",
      "active",
    );
    console.log("✓ Candidates by status fetched:", statusCandidates.length);

    // Cleanup
    const deleted = await CandidateService.deleteCandidate(candidate.id);
    console.log("✓ Candidate deleted:", deleted);

    console.log("\n✓ All candidate tests passed!");
  } catch (error) {
    console.error("✗ Candidate test failed:", error);
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testCandidateService();
}

export default testCandidateService;
