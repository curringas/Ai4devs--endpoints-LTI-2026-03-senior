jest.mock('../infrastructure/database', () => ({
  prisma: {
    candidate: { findUnique: jest.fn() },
    application: { findUnique: jest.fn(), update: jest.fn() },
    interviewStep: { findUnique: jest.fn() },
  },
}));

import { prisma } from '../infrastructure/database';
import { updateCandidateStage } from '../application/services/candidateStageService';

const mockCandidateFindUnique = prisma.candidate.findUnique as jest.Mock;
const mockApplicationFindUnique = prisma.application.findUnique as jest.Mock;
const mockApplicationUpdate = prisma.application.update as jest.Mock;
const mockInterviewStepFindUnique = prisma.interviewStep.findUnique as jest.Mock;

const mockCandidate = { id: 1, firstName: 'Albert', lastName: 'Saelices', email: 'albert@test.com' };
const mockApplication = { id: 10, candidateId: 1, positionId: 5, currentInterviewStep: 2, notes: null };
const mockInterviewStep = { id: 3, name: 'Technical Interview', orderIndex: 2, interviewFlowId: 1, interviewTypeId: 1 };
const updatedApplication = { ...mockApplication, currentInterviewStep: 3 };

describe('updateCandidateStage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns the updated application when all inputs are valid', async () => {
    mockCandidateFindUnique.mockResolvedValue(mockCandidate);
    mockApplicationFindUnique.mockResolvedValue(mockApplication);
    mockInterviewStepFindUnique.mockResolvedValue(mockInterviewStep);
    mockApplicationUpdate.mockResolvedValue(updatedApplication);

    const result = await updateCandidateStage(1, 10, 3);

    expect(result).toEqual(updatedApplication);
  });

  it('calls application.update with the correct data', async () => {
    mockCandidateFindUnique.mockResolvedValue(mockCandidate);
    mockApplicationFindUnique.mockResolvedValue(mockApplication);
    mockInterviewStepFindUnique.mockResolvedValue(mockInterviewStep);
    mockApplicationUpdate.mockResolvedValue(updatedApplication);

    await updateCandidateStage(1, 10, 3);

    expect(mockApplicationUpdate).toHaveBeenCalledWith({
      where: { id: 10 },
      data: { currentInterviewStep: 3 },
    });
  });

  it('throws "Candidate not found" when the candidate does not exist', async () => {
    mockCandidateFindUnique.mockResolvedValue(null);

    await expect(updateCandidateStage(999, 10, 3)).rejects.toThrow('Candidate not found');
  });

  it('does not query application when candidate does not exist', async () => {
    mockCandidateFindUnique.mockResolvedValue(null);

    await expect(updateCandidateStage(999, 10, 3)).rejects.toThrow();

    expect(mockApplicationFindUnique).not.toHaveBeenCalled();
  });

  it('throws "Application not found" when the application does not exist', async () => {
    mockCandidateFindUnique.mockResolvedValue(mockCandidate);
    mockApplicationFindUnique.mockResolvedValue(null);

    await expect(updateCandidateStage(1, 999, 3)).rejects.toThrow('Application not found');
  });

  it('throws "Application does not belong to this candidate" when IDs mismatch', async () => {
    mockCandidateFindUnique.mockResolvedValue(mockCandidate);
    mockApplicationFindUnique.mockResolvedValue({ ...mockApplication, candidateId: 99 });

    await expect(updateCandidateStage(1, 10, 3)).rejects.toThrow(
      'Application does not belong to this candidate'
    );
  });

  it('throws "Interview step not found" when the step does not exist', async () => {
    mockCandidateFindUnique.mockResolvedValue(mockCandidate);
    mockApplicationFindUnique.mockResolvedValue(mockApplication);
    mockInterviewStepFindUnique.mockResolvedValue(null);

    await expect(updateCandidateStage(1, 10, 999)).rejects.toThrow('Interview step not found');
  });

  it('does not call application.update when validation fails', async () => {
    mockCandidateFindUnique.mockResolvedValue(null);

    await expect(updateCandidateStage(999, 10, 3)).rejects.toThrow();

    expect(mockApplicationUpdate).not.toHaveBeenCalled();
  });
});
