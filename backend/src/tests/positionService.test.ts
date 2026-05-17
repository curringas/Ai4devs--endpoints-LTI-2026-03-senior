jest.mock('../infrastructure/database', () => ({
  prisma: {
    position: { findUnique: jest.fn() },
    application: { findMany: jest.fn() },
  },
}));

import { prisma } from '../infrastructure/database';
import { getPositionCandidates } from '../application/services/positionService';

const mockFindUnique = prisma.position.findUnique as jest.Mock;
const mockFindMany = prisma.application.findMany as jest.Mock;

const existingPosition = { id: 1, title: 'Senior Developer', status: 'Open' };

describe('getPositionCandidates', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns null when the position does not exist', async () => {
    mockFindUnique.mockResolvedValue(null);

    const result = await getPositionCandidates(999);

    expect(result).toBeNull();
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it('returns empty array when position exists but has no applications', async () => {
    mockFindUnique.mockResolvedValue(existingPosition);
    mockFindMany.mockResolvedValue([]);

    const result = await getPositionCandidates(1);

    expect(result).toEqual([]);
  });

  it('returns candidates with fullName, currentInterviewStep and averageScore', async () => {
    mockFindUnique.mockResolvedValue(existingPosition);
    mockFindMany.mockResolvedValue([
      {
        candidate: { firstName: 'Albert', lastName: 'Saelices' },
        interviewStep: { name: 'Technical Interview' },
        interviews: [{ score: 8 }, { score: 9 }],
      },
    ]);

    const result = await getPositionCandidates(1);

    expect(result).toEqual([
      {
        fullName: 'Albert Saelices',
        currentInterviewStep: 'Technical Interview',
        averageScore: 8.5,
      },
    ]);
  });

  it('queries applications filtered by the given positionId', async () => {
    mockFindUnique.mockResolvedValue(existingPosition);
    mockFindMany.mockResolvedValue([]);

    await getPositionCandidates(42);

    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { positionId: 42 } })
    );
  });

  it('returns null averageScore when candidate has no interviews', async () => {
    mockFindUnique.mockResolvedValue(existingPosition);
    mockFindMany.mockResolvedValue([
      {
        candidate: { firstName: 'Ana', lastName: 'García' },
        interviewStep: { name: 'Screening' },
        interviews: [],
      },
    ]);

    const [candidate] = (await getPositionCandidates(1))!;

    expect(candidate.averageScore).toBeNull();
  });

  it('returns null averageScore when all interview scores are null', async () => {
    mockFindUnique.mockResolvedValue(existingPosition);
    mockFindMany.mockResolvedValue([
      {
        candidate: { firstName: 'Ana', lastName: 'García' },
        interviewStep: { name: 'Screening' },
        interviews: [{ score: null }, { score: null }],
      },
    ]);

    const [candidate] = (await getPositionCandidates(1))!;

    expect(candidate.averageScore).toBeNull();
  });

  it('excludes null scores from the average calculation', async () => {
    mockFindUnique.mockResolvedValue(existingPosition);
    mockFindMany.mockResolvedValue([
      {
        candidate: { firstName: 'Ana', lastName: 'García' },
        interviewStep: { name: 'Screening' },
        interviews: [{ score: 6 }, { score: null }, { score: 8 }],
      },
    ]);

    const [candidate] = (await getPositionCandidates(1))!;

    expect(candidate.averageScore).toBe(7);
  });

  it('handles multiple candidates for the same position', async () => {
    mockFindUnique.mockResolvedValue(existingPosition);
    mockFindMany.mockResolvedValue([
      {
        candidate: { firstName: 'Albert', lastName: 'Saelices' },
        interviewStep: { name: 'Technical' },
        interviews: [{ score: 9 }],
      },
      {
        candidate: { firstName: 'María', lastName: 'García' },
        interviewStep: { name: 'Screening' },
        interviews: [],
      },
    ]);

    const result = await getPositionCandidates(1);

    expect(result).toHaveLength(2);
    expect(result![0].fullName).toBe('Albert Saelices');
    expect(result![0].averageScore).toBe(9);
    expect(result![1].fullName).toBe('María García');
    expect(result![1].averageScore).toBeNull();
  });
});
