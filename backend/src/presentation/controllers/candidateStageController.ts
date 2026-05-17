import { Request, Response } from 'express';
import { updateCandidateStage } from '../../application/services/candidateStageService';

const NOT_FOUND_ERRORS = new Set([
  'Candidate not found',
  'Application not found',
  'Interview step not found',
]);

const BAD_REQUEST_ERRORS = new Set([
  'Application does not belong to this candidate',
]);

export const updateCandidateStageController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const candidateId = parseInt(req.params.id);
  if (isNaN(candidateId)) {
    res.status(400).json({ error: 'Invalid candidate ID' });
    return;
  }

  const { applicationId, currentInterviewStep } = req.body;

  if (!Number.isInteger(applicationId) || applicationId <= 0) {
    res.status(400).json({ error: 'applicationId must be a positive integer' });
    return;
  }

  if (!Number.isInteger(currentInterviewStep) || currentInterviewStep <= 0) {
    res.status(400).json({ error: 'currentInterviewStep must be a positive integer' });
    return;
  }

  try {
    const updated = await updateCandidateStage(candidateId, applicationId, currentInterviewStep);
    res.json(updated);
  } catch (error) {
    if (error instanceof Error) {
      if (NOT_FOUND_ERRORS.has(error.message)) {
        res.status(404).json({ error: error.message });
        return;
      }
      if (BAD_REQUEST_ERRORS.has(error.message)) {
        res.status(400).json({ error: error.message });
        return;
      }
    }
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
