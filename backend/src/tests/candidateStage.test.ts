jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    candidate: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    education: { create: jest.fn(), update: jest.fn() },
    workExperience: { create: jest.fn(), update: jest.fn() },
    resume: { create: jest.fn(), update: jest.fn() },
    application: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    position: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    interviewStep: { findUnique: jest.fn() },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  })),
  Prisma: {
    PrismaClientInitializationError: class PrismaClientInitializationError extends Error {},
    PrismaClientKnownRequestError: class PrismaClientKnownRequestError extends Error {},
  },
}));

jest.mock('../application/services/candidateStageService');

import request from 'supertest';
import { app } from '../index';
import * as candidateStageService from '../application/services/candidateStageService';

const mockUpdateCandidateStage = candidateStageService.updateCandidateStage as jest.Mock;

const validBody = { applicationId: 10, currentInterviewStep: 3 };
const updatedApplication = {
  id: 10,
  candidateId: 1,
  positionId: 5,
  applicationDate: '2024-01-15T00:00:00.000Z',
  currentInterviewStep: 3,
  notes: null,
};

describe('PUT /candidates/:id/stage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 200 with the updated application on success', async () => {
    mockUpdateCandidateStage.mockResolvedValue(updatedApplication);

    const response = await request(app).put('/candidates/1/stage').send(validBody);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(updatedApplication);
  });

  it('calls updateCandidateStage with the correct candidateId, applicationId and newStageId', async () => {
    mockUpdateCandidateStage.mockResolvedValue(updatedApplication);

    await request(app).put('/candidates/42/stage').send({ applicationId: 10, currentInterviewStep: 3 });

    expect(mockUpdateCandidateStage).toHaveBeenCalledWith(42, 10, 3);
  });

  it('returns 400 for a non-numeric candidate ID', async () => {
    const response = await request(app).put('/candidates/abc/stage').send(validBody);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error', 'Invalid candidate ID');
  });

  it('returns 400 when applicationId is missing from the body', async () => {
    const response = await request(app)
      .put('/candidates/1/stage')
      .send({ currentInterviewStep: 3 });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  it('returns 400 when currentInterviewStep is missing from the body', async () => {
    const response = await request(app)
      .put('/candidates/1/stage')
      .send({ applicationId: 10 });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  it('returns 400 when applicationId is not an integer', async () => {
    const response = await request(app)
      .put('/candidates/1/stage')
      .send({ applicationId: 'abc', currentInterviewStep: 3 });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  it('returns 400 when currentInterviewStep is not an integer', async () => {
    const response = await request(app)
      .put('/candidates/1/stage')
      .send({ applicationId: 10, currentInterviewStep: 2.5 });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  it('returns 404 when service throws "Candidate not found"', async () => {
    mockUpdateCandidateStage.mockRejectedValue(new Error('Candidate not found'));

    const response = await request(app).put('/candidates/999/stage').send(validBody);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error', 'Candidate not found');
  });

  it('returns 404 when service throws "Application not found"', async () => {
    mockUpdateCandidateStage.mockRejectedValue(new Error('Application not found'));

    const response = await request(app).put('/candidates/1/stage').send(validBody);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error', 'Application not found');
  });

  it('returns 404 when service throws "Interview step not found"', async () => {
    mockUpdateCandidateStage.mockRejectedValue(new Error('Interview step not found'));

    const response = await request(app).put('/candidates/1/stage').send(validBody);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error', 'Interview step not found');
  });

  it('returns 400 when service throws "Application does not belong to this candidate"', async () => {
    mockUpdateCandidateStage.mockRejectedValue(
      new Error('Application does not belong to this candidate')
    );

    const response = await request(app).put('/candidates/1/stage').send(validBody);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error', 'Application does not belong to this candidate');
  });

  it('returns 500 when the service throws an unexpected error', async () => {
    mockUpdateCandidateStage.mockRejectedValue(new Error('Unexpected DB failure'));

    const response = await request(app).put('/candidates/1/stage').send(validBody);

    expect(response.status).toBe(500);
  });
});
