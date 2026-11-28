import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { assertSameOrigin, jsonError } from '@/lib/http';
import { AiUnavailableError, aiChat, getAiStatus } from '@/lib/ai';
import { AI_TOOLS, buildPrompt, type AiTool } from '@/lib/ai-prompts';
import { getAccount } from '@/lib/account';
import { readProfile, profileToPrompt } from '@/lib/profile';

export const maxDuration = 120;

export async function POST(request: Request) {
  const blocked = assertSameOrigin(request);
  if (blocked) return blocked;
  const user = await getSessionUser();
  if (!user) return jsonError('Sign in required', 401);

  const body = (await request.json().catch(() => null)) as
    | { tool?: string; targetRole?: string; jobData?: string; extra?: string; cvData?: string; weeks?: string; hoursPerWeek?: string }
    | null;
  if (!body) return jsonError('Invalid JSON body');

  const tool = AI_TOOLS.find((t) => t.id === body.tool)?.id as AiTool | undefined;
  if (!tool) return jsonError('Unknown AI tool');

  const account = await getAccount(user);
  if (account.aiLeft <= 0) {
    return jsonError(`You have used all ${account.plan.aiRunsPerMonth} AI runs in your ${account.plan.name} plan this month. Upgrade or wait for the next cycle.`, 402);
  }

  const status = await getAiStatus();
  if (!status.available) return jsonError(status.message, 503);

  const [profile, skills, certificates] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id } }),
    prisma.userSkill.findMany({ where: { userId: user.id }, include: { skill: true } }),
    prisma.certificate.findMany({ where: { userId: user.id }, select: { title: true } }),
  ]);
  const candidateData =
    body.cvData?.trim() ||
    profileToPrompt(user, readProfile(profile), skills.map((s) => ({ name: s.skill.name, level: s.level, verified: s.verified })), certificates.map((c) => c.title));

  const { system, user: prompt } = buildPrompt(tool, {
    candidateData,
    jobData: body.jobData,
    targetRole: body.targetRole,
    extra: body.extra,
    weeks: body.weeks,
    hoursPerWeek: body.hoursPerWeek,
  });

  const started = Date.now();
  try {
    const { text, model } = await aiChat([{ role: 'system', content: system }, { role: 'user', content: prompt }]);
    await prisma.aiRun.create({
      data: { userId: user.id, tool, provider: status.provider, model, ok: true, ms: Date.now() - started },
    });
    return NextResponse.json({ text, model, provider: status.provider, remaining: account.aiLeft - 1 });
  } catch (error) {
    const message = error instanceof AiUnavailableError ? error.message : 'The AI request failed.';
    await prisma.aiRun.create({
      data: { userId: user.id, tool, provider: status.provider, model: status.model, ok: false, error: message.slice(0, 400), ms: Date.now() - started },
    });
    return jsonError(message, 503);
  }
}
