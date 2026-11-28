'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { notify } from '@/lib/notify';
import { audit } from '@/lib/audit';
import { randomCode } from '@/lib/utils';

export async function addSkillAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const skillId = String(formData.get('skillId') ?? '');
  const level = Math.min(5, Math.max(1, Number(formData.get('level') ?? 2) || 2));
  const skill = await prisma.skill.findUnique({ where: { id: skillId } });
  if (!skill) redirect('/dashboard/skills?error=Pick%20a%20skill');
  await prisma.userSkill.upsert({
    where: { userId_skillId: { userId: user.id, skillId } },
    update: { level },
    create: { userId: user.id, skillId, level, source: 'SELF' },
  });
  await audit({ actorId: user.id, action: 'skill.add', entity: 'Skill', entityId: skillId, meta: { level } });
  redirect('/dashboard/skills?message=Skill%20saved');
}

export async function removeSkillAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const skillId = String(formData.get('skillId') ?? '');
  await prisma.userSkill.deleteMany({ where: { userId: user.id, skillId } });
  redirect('/dashboard/skills?message=Skill%20removed');
}

export async function submitAssessmentAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const assessmentId = String(formData.get('assessmentId') ?? '');
  const assessment = await prisma.assessment.findUnique({ where: { id: assessmentId }, include: { skill: true } });
  if (!assessment) redirect('/dashboard/skills?error=Assessment%20not%20found');

  const questions = JSON.parse(assessment.questionsJson) as Array<{ q: string; options: string[]; answer: number; explain?: string }>;
  let correct = 0;
  const answers: Array<{ question: number; chosen: number; correct: boolean }> = [];
  questions.forEach((q, index) => {
    const chosen = Number(formData.get(`q${index}`));
    const ok = chosen === q.answer;
    if (ok) correct += 1;
    answers.push({ question: index, chosen: Number.isFinite(chosen) ? chosen : -1, correct: ok });
  });

  const score = Math.round((correct / questions.length) * 100);
  const passed = score >= assessment.passScore;
  await prisma.assessmentAttempt.create({
    data: { userId: user.id, assessmentId, score, passed, answersJson: JSON.stringify(answers) },
  });

  if (passed) {
    await prisma.userSkill.upsert({
      where: { userId_skillId: { userId: user.id, skillId: assessment.skillId } },
      update: { level: Math.max(3, 3), verified: true, source: 'ASSESSMENT' },
      create: { userId: user.id, skillId: assessment.skillId, level: 3, verified: true, source: 'ASSESSMENT' },
    });
    const existing = await prisma.certificate.findFirst({ where: { userId: user.id, title: `${assessment.skill.name} assessment`, issuer: 'CAREERX' } });
    if (!existing) {
      await prisma.certificate.create({
        data: { userId: user.id, title: `${assessment.skill.name} assessment`, skillName: assessment.skill.name, score, code: randomCode('CX-') },
      });
    }
    await notify({ userId: user.id, type: 'CERTIFICATE', title: `Certificate earned: ${assessment.skill.name}`, body: `You scored ${score}% and passed.`, href: '/dashboard/skills' });
  }
  await audit({ actorId: user.id, action: 'assessment.submit', entity: 'Assessment', entityId: assessmentId, meta: { score, passed } });
  redirect(`/dashboard/skills?message=${encodeURIComponent(`Scored ${score}% - ${passed ? 'passed' : 'not passed'}`)}`);
}

export async function addProjectAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const title = String(formData.get('title') ?? '').trim().slice(0, 120);
  const description = String(formData.get('description') ?? '').trim().slice(0, 1200);
  if (!title || !description) redirect('/dashboard/skills?error=Project%20needs%20a%20title%20and%20description');
  await prisma.portfolioProject.create({
    data: {
      userId: user.id,
      title,
      description,
      url: String(formData.get('url') ?? '').slice(0, 300) || null,
      repoUrl: String(formData.get('repoUrl') ?? '').slice(0, 300) || null,
      skillsCsv: String(formData.get('skills') ?? '').slice(0, 300),
    },
  });
  await audit({ actorId: user.id, action: 'project.add', entity: 'PortfolioProject' });
  redirect('/dashboard/skills?message=Project%20added');
}

export async function removeProjectAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = String(formData.get('id') ?? '');
  await prisma.portfolioProject.deleteMany({ where: { id, userId: user.id } });
  redirect('/dashboard/skills?message=Project%20removed');
}
