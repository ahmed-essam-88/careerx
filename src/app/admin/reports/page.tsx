import { prisma } from '@/lib/db';
import { resolveReportAction } from '@/app/actions/admin';
import { formatDateTime , statusLabel} from '@/lib/utils';
import { Alert, Badge, Card } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Reports' };

export default async function AdminReportsPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const reports = await prisma.report.findMany({ orderBy: [{ status: 'asc' }, { createdAt: 'desc' }], include: { reporter: true }, take: 100 });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Reports", "البلاغات")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "Complaints about jobs, companies or users.", "شكاوى عن وظائف أو شركات أو مستخدمين.")}</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {reports.length === 0 ? <Card className="card-pad"><p className="text-sm text-slate-500">{t(lang, "No reports.", "مفيش بلاغات.")}</p></Card> : (
        <div className="space-y-3">
          {reports.map((r) => (
            <Card key={r.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{r.targetType} · {r.reason}</p>
                  <p className="text-xs text-slate-500">{t(lang, 'Target', 'الهدف')} {r.targetId} · {t(lang, 'reported by', 'بلّغ عنه')} {r.reporter.email} · {formatDateTime(r.createdAt)}</p>
                  {r.details ? <p className="mt-1 text-sm text-slate-700">{r.details}</p> : null}
                </div>
                <Badge tone={r.status === 'OPEN' ? 'amber' : r.status === 'RESOLVED' ? 'mint' : 'slate'}>{statusLabel(r.status, lang)}</Badge>
              </div>
              {r.status === 'OPEN' ? (
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <form action={resolveReportAction} className="flex flex-1 items-end gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <input name="resolution" className="input" placeholder={t(lang, "Resolution note", "ملاحظة الحل")} />
                    <input type="hidden" name="status" value="RESOLVED" />
                    <button className="btn-primary btn-sm">{t(lang, "Resolve", "حل")}</button>
                  </form>
                  <form action={resolveReportAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value="DISMISSED" />
                    <button className="btn-ghost btn-sm">{t(lang, "Dismiss", "تجاهل")}</button>
                  </form>
                </div>
              ) : r.resolution ? <p className="mt-2 text-xs text-slate-500">{t(lang, 'Resolution:', 'الحل:')} {r.resolution}</p> : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
