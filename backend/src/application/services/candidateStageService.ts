import { prisma } from '../../infrastructure/database';

export const updateCandidateStage = async (
  candidateId: number,
  applicationId: number,
  newStageId: number
) => {
  const candidate = await prisma.candidate.findUnique({ where: { id: candidateId } });
  if (!candidate) throw new Error('Candidate not found');

  const application = await prisma.application.findUnique({ where: { id: applicationId } });
  if (!application) throw new Error('Application not found');

  if (application.candidateId !== candidateId) {
    throw new Error('Application does not belong to this candidate');
  }

  const interviewStep = await prisma.interviewStep.findUnique({ where: { id: newStageId } });
  if (!interviewStep) throw new Error('Interview step not found');

  return prisma.application.update({
    where: { id: applicationId },
    data: { currentInterviewStep: newStageId },
  });
};
