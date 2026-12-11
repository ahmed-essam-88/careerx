import Link from 'next/link';
import { Bookmark, MapPin } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDate, STATUS_LABELS , statusLabel} from '@/lib/utils';
import { toggleSaveJobAction } from '@/app/actions/jobs';
import { Badge, Card, EmptyState } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Saved jobs' };

export default async function SavedJobsPage() {
  const lang = await getLang();
  const user = await requireUser();
  const saved = await prisma.savedJob.findMany({
    where: { userId: user.id },
    include: { job: { include: { company: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Saved jobs", "الوظائف المحفوظة")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, `${saved.length} roles on your shortlist`, `${saved.length} وظيفة في قائمتك`)}</p>
      </div>
      {saved.length === 0 ? (
        <EmptyState title={t(lang, "Nothing saved yet", "مفيش حاجة محفوظة لسه")} body={t(lang, "Save a role from the job search to keep it here.", "احفظ وظيفة من البحث عشان تفضل هنا.")} action={<Link href="/dashboard/jobs" className="btn-primary btn-sm">{t(lang, "Find jobs", "دوّر على وظائف")}</Link>} />
      ) : (
        <div className="space-y-3">
          {saved.map(({ job }) => (
            <Card key={job.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/dashboard/jobs/${job.id}`} className="text-base font-semibold text-slate-900 hover:text-brand-700">{job.title}</Link>
                  <p className="text-sm text-slate-600">{job.company.name}</p>
                  <p className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><MapPin size={12} /> {job.location}{job.remote ? t(lang, ' · remote', ' · عن بعد') : ''}</span>
                    <span>{statusLabel(job.status, lang)} · {t(lang, "posted", "نُشر")} {formatDate(job.createdAt)}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {job.isSample ? <Badge tone="amber">{t(lang, "sample", "تجريبي")}</Badge> : null}
                  <form action={toggleSaveJobAction}>
                    <input type="hidden" name="jobId" value={job.id} />
                    <input type="hidden" name={t(lang, "back", "رجوع")} value="/dashboard/saved" />
                    <button className="btn-ghost btn-sm text-slate-500"><Bookmark size={13} fill="currentColor" /> {t(lang, "Remove", "إزالة")}</button>
                  </form>
                  <Link href={`/dashboard/jobs/${job.id}`} className="btn-primary btn-sm">{t(lang, "Open", "مفتوح")}</Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
