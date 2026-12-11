import { prisma } from '@/lib/db';
import { setCompanyVerificationAction } from '@/app/actions/admin';
import { formatDate , statusLabel} from '@/lib/utils';
import { Alert, Badge, Card } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Companies' };

export default async function AdminCompaniesPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const companies = await prisma.company.findMany({ orderBy: [{ verificationStatus: 'asc' }, { createdAt: 'desc' }], include: { _count: { select: { jobs: true } }, members: { include: { user: true } } } });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Companies", "الشركات")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "Verify real employers. Sample companies are seed data.", "أكد أصحاب العمل الحقيقيين. الشركات التجريبية من سكربت البداية.")}</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}
      <Card className="overflow-hidden">
        <div className="table-wrap border-0">
          <table className="table">
            <thead><tr><th>{t(lang, "Company", "الشركة")}</th><th>{t(lang, "Owner", "المالك")}</th><th>{t(lang, "Jobs", "الوظائف")}</th><th>{t(lang, "Status", "الحالة")}</th><th>{t(lang, "Created", "تاريخ الإنشاء")}</th><th>{t(lang, "Decision", "القرار")}</th></tr></thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c.id}>
                  <td>
                    <p className="font-medium text-slate-900">{c.name} {c.isSample ? <span className="badge-amber ml-1">{t(lang, "sample", "تجريبي")}</span> : null}</p>
                    <p className="text-xs text-slate-500">{c.industry ?? '—'} · {c.location ?? '—'}</p>
                  </td>
                  <td className="text-xs text-slate-600">{c.members[0]?.user.email ?? '—'}</td>
                  <td>{c._count.jobs}</td>
                  <td><Badge tone={c.verificationStatus === 'VERIFIED' ? 'mint' : c.verificationStatus === 'REJECTED' ? 'rose' : 'amber'}>{statusLabel(c.verificationStatus, lang)}</Badge></td>
                  <td className="text-slate-500">{formatDate(c.createdAt)}</td>
                  <td>
                    <div className="flex gap-1">
                      {['VERIFIED', 'REJECTED', 'PENDING'].map((status) => (
                        <form key={status} action={setCompanyVerificationAction}>
                          <input type="hidden" name="companyId" value={c.id} />
                          <input type="hidden" name="status" value={status} />
                          <button className="btn-ghost btn-sm">{status.toLowerCase()}</button>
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
