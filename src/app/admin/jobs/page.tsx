import Link from 'next/link';
import { prisma } from '@/lib/db';
import { moderateJobAction } from '@/app/actions/admin';
import { formatDate, STATUS_LABELS , statusLabel} from '@/lib/utils';
import { Alert, Badge, Card } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Jobs moderation' };

export default async function AdminJobsPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: 'desc' }, include: { company: true, _count: { select: { applications: true } } }, take: 100 });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Jobs", "الوظائف")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "Moderate listings. Sample jobs come from the seed script.", "راجع الإعلانات. الوظائف التجريبية جاية من سكربت البداية.")}</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      <Card className="overflow-hidden">
        <div className="table-wrap border-0">
          <table className="table">
            <thead><tr><th>{t(lang, "Role", "الدور")}</th><th>{t(lang, "Company", "الشركة")}</th><th>{t(lang, "Status", "الحالة")}</th><th>{t(lang, "Applicants", "المتقدمين")}</th><th>{t(lang, "Created", "تاريخ الإنشاء")}</th><th>{t(lang, "Actions", "إجراءات")}</th></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td>
                    <Link href={`/dashboard/jobs/${j.id}`} className="font-medium text-slate-900 hover:underline">{j.title}</Link>
                    <p className="text-xs text-slate-500">{j.category} · {j.location}{j.remote ? t(lang, ' · remote', ' · عن بعد') : ''}</p>
                  </td>
                  <td className="text-slate-600">{j.company.name} {j.isSample ? <span className="badge-amber ml-1">{t(lang, "sample", "تجريبي")}</span> : null}</td>
                  <td><Badge tone={j.status === 'PUBLISHED' ? 'mint' : j.status === 'CLOSED' ? 'rose' : 'slate'}>{statusLabel(j.status, lang)}</Badge></td>
                  <td>{j._count.applications}</td>
                  <td className="text-slate-500">{formatDate(j.createdAt)}</td>
                  <td>
                    <div className="flex gap-1">
                      {['PUBLISHED', 'CLOSED'].map((status) => (
                        <form key={status} action={moderateJobAction}>
                          <input type="hidden" name="jobId" value={j.id} />
                          <input type="hidden" name="status" value={status} />
                          <button className="btn-ghost btn-sm">{status === 'PUBLISHED' ? t(lang, 'Publish', 'نشر') : t(lang, 'Close', 'قفل')}</button>
                        </form>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
