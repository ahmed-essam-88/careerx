import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { submitAssessmentAction } from '@/app/actions/skills';
import { Card } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Assessment' };

export default async function AssessmentPage({ params }: { params: Promise<{ id: string }> }) {
  const lang = await getLang();
  const { id } = await params;
  await requireUser();
  const assessment = await prisma.assessment.findUnique({ where: { id }, include: { skill: true } });
  if (!assessment) notFound();
  const questions = JSON.parse(assessment.questionsJson) as Array<{ q: string; options: string[] }>;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link href="/dashboard/skills" className="btn-ghost btn-sm">{t(lang, "← Skills & learning", "← المهارات والتعلم")}</Link>
      <Card className="card-pad">
        <h1 className="text-xl font-semibold text-slate-900">{assessment.title}</h1>
        <p className="mt-1 text-sm text-slate-600">{assessment.description}</p>
        <p className="mt-1 text-xs text-slate-500">{t(lang, `${questions.length} questions · pass mark ${assessment.passScore}% · no time limit`, `${questions.length} سؤال · درجة النجاح ${assessment.passScore}% · بدون وقت`)}</p>

        <form action={submitAssessmentAction} className="mt-5 space-y-5">
          <input type="hidden" name="assessmentId" value={assessment.id} />
          {questions.map((q, index) => (
            <fieldset key={index} className="rounded-lg border border-slate-200 p-4">
              <legend className="px-1 text-sm font-medium text-slate-800">{index + 1}. {q.q}</legend>
              <div className="mt-2 space-y-1.5">
                {q.options.map((option, oi) => (
                  <label key={oi} className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="radio" name={`q${index}`} value={oi} required className="h-4 w-4" /> {option}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <button className="btn-primary w-full">{t(lang, "Submit answers", "سلّم الإجابات")}</button>
        </form>
      </Card>
    </div>
  );
}
