import 'server-only';
import type { User } from '@prisma/client';
import { prisma } from './db';
import { parseJson } from './utils';

export type PlanFeatures = string[];

export type PlanLimits = {
  code: string;
  name: string;
  priceCents: number;
  currency: string;
  aiRunsPerMonth: number;
  cvLimit: number;
  jobPostsLimit: number;
  features: PlanFeatures;
};

const FALLBACK_PLANS: Record<string, PlanLimits> = {
  FREE: { code: 'FREE', name: 'Starter', priceCents: 0, currency: 'EGP', aiRunsPerMonth: 20, cvLimit: 2, jobPostsLimit: 1, features: ['20 AI runs / month', '2 saved CVs', 'Apply to unlimited jobs'] },
  PREMIUM: { code: 'PREMIUM', name: 'Premium', priceCents: 24900, currency: 'EGP', aiRunsPerMonth: 400, cvLimit: 30, jobPostsLimit: 10, features: ['400 AI runs / month', '30 saved CVs', 'Priority listing for employers', 'Unlimited cover letters'] },
};

export async function getPlans(): Promise<PlanLimits[]> {
  const rows = await prisma.plan.findMany({ where: { active: true }, orderBy: { priceCents: 'asc' } });
  if (rows.length === 0) return Object.values(FALLBACK_PLANS);
  return rows.map((p) => ({
    code: p.code, name: p.name, priceCents: p.priceCents, currency: p.currency,
    aiRunsPerMonth: p.aiRunsPerMonth, cvLimit: p.cvLimit, jobPostsLimit: p.jobPostsLimit,
    features: parseJson<string[]>(p.featuresJson, []),
  }));
}

export async function getAccount(user: User) {
  const subscription = await prisma.subscription.findUnique({ where: { userId: user.id } });
  const planCode = user.role === 'ADMIN' ? 'ADMIN' : subscription?.status === 'ACTIVE' ? subscription.planCode : 'FREE';
  const plans = await getPlans();
  const plan = plans.find((p) => p.code === planCode) ?? FALLBACK_PLANS.FREE;
  const isAdmin = user.role === 'ADMIN';
  const limits: PlanLimits = isAdmin
    ? { ...plan, code: 'ADMIN', name: 'Administrator', aiRunsPerMonth: 100000, cvLimit: 1000, jobPostsLimit: 1000 }
    : plan;

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [aiUsed, cvCount] = await Promise.all([
    prisma.aiRun.count({ where: { userId: user.id, ok: true, createdAt: { gte: monthStart } } }),
    prisma.cv.count({ where: { userId: user.id } }),
  ]);

  return {
    subscription, planCode: limits.code, plan: limits, plans, isAdmin,
    aiUsed, cvCount,
    aiLeft: Math.max(0, limits.aiRunsPerMonth - aiUsed),
    cvLeft: Math.max(0, limits.cvLimit - cvCount),
  };
}

export type Account = Awaited<ReturnType<typeof getAccount>>;
