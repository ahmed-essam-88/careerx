import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getAccount } from '@/lib/account';
import { getAiStatus } from '@/lib/ai';
import { AI_TOOLS, type AiTool } from '@/lib/ai-prompts';
import { AiAssistant } from '@/components/AiAssistant';
import { Alert } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Career assistant' };
export const dynamic = 'force-dynamic';

export default async function AiPage({ searchParams }: { searchParams: Promise<{ tool?: string; jobId?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await requireUser();
  const account = await getAccount(user);
  const status = await getAiStatus();

  const initialTool = (AI_TOOLS.find((t) => t.id === params.tool)?.id ?? 'cv-review') as AiTool;
  let initialJob = '';
  let initialRole = '';
  if (params.jobId) {
    const job = await prisma.job.findUnique({ where: { id: params.jobId }, include: { company: true } });
    if (job) {
      initialJob = `${job.title} at ${job.company.name}\nLocation: ${job.location}${job.remote ? ' (remote)' : ''}\nLevel: ${job.experienceLevel}\n\n${job.description}\n\nRequirements:\n${job.requirements ?? ''}`;
      initialRole = job.title;
    }
  }

  const [profile, skillCount] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id } }),
    prisma.userSkill.count({ where: { userId: user.id } }),
  ]);
  const profileReady = Boolean(user.headline && skillCount > 0 && profile);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Career assistant", "المساعد المهني")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "Eight tools, one local model. Grounded in your profile, honest about gaps.", "تمانية أدوات وموديل محلي واحد، مبني على بياناتك وصريح في النواقص.")}</p>
      </div>
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      {!status.available ? (
        <Alert tone="warn" title={t(lang, "Local AI is not reachable yet", "المساعد المحلي مش متاح لسه")}>
          {status.message}
        </Alert>
      ) : null}
      <AiAssistant
        status={status}
        remaining={account.aiLeft}
        initialTool={initialTool}
        initialJob={initialJob}
        initialRole={initialRole}
        profileReady={profileReady}
      />
    </div>
  );
}
