// Must mock @prisma/client BEFORE importing app, which loads domain models that
// each call new PrismaClient() at module level.
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    candidate: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    education: { create: jest.fn(), update: jest.fn() },
    workExperience: { create: jest.fn(), update: jest.fn() },
    resume: { create: jest.fn(), update: jest.fn() },
    application: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    position: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  })),
  Prisma: {
    PrismaClientInitializationError: class PrismaClientInitializationError extends Error {},
    PrismaClientKnownRequestError: class PrismaClientKnownRequestError extends Error {},
  },
}));

jest.mock('../application/services/positionService');

import request from 'supertest';
import { app } from '../index';
import * as positionService from '../application/services/positionService';

const mockGetPositionCandidates = positionService.getPositionCandidates as jest.Mock;

describe('GET /positions/:id/candidates', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 200 with the list of candidates for a valid position', async () => {
    const mockCandidates = [
      { fullName: 'Albert Saelices', currentInterviewStep: 'Technical Interview', averageScore: 8.5 },
      { fullName: 'María García', currentInterviewStep: 'Screening', averageScore: null },
    ];
    mockGetPositionCandidates.mockResolvedValue(mockCandidates);

    const response = await request(app).get('/positions/1/candidates');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockCandidates);
  });

  it('returns 200 with empty array when position has no candidates', async () => {
    mockGetPositionCandidates.mockResolvedValue([]);

    const response = await request(app).get('/positions/1/candidates');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('returns 404 when the position does not exist', async () => {
    mockGetPositionCandidates.mockResolvedValue(null);

    const response = await request(app).get('/positions/999/candidates');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Position not found' });
  });

  it('returns 400 for a non-numeric position ID', async () => {
    const response = await request(app).get('/positions/abc/candidates');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Invalid position ID' });
  });

  it('calls getPositionCandidates with the correct numeric position ID', async () => {
    mockGetPositionCandidates.mockResolvedValue([]);

    await request(app).get('/positions/42/candidates');

    expect(mockGetPositionCandidates).toHaveBeenCalledWith(42);
  });

  it('returns 500 when the service throws an unexpected error', async () => {
    mockGetPositionCandidates.mockRejectedValue(new Error('Unexpected DB error'));

    const response = await request(app).get('/positions/1/candidates');

    expect(response.status).toBe(500);
  });
});
