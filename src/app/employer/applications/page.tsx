import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDate, STATUS_LABELS , statusLabel} from '@/lib/utils';
import { Badge, Card, EmptyState } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Applicants' };

export default async function EmployerApplicationsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id } });
  if (!membership) redirect('/employer/onboarding');

  const applications = await prisma.application.findMany({
    where: { job: { companyId: membership.companyId }, ...(params.status ? { status: params.status } : {}) },
    include: { user: true, job: true, interviews: true },
    orderBy: { createdAt: 'desc' },
  });

  const stages = ['SUBMITTED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Applicants", "المتقدمين")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, `${applications.length} applications`, `${applications.length} طلب`)}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/employer/applications" className={`btn-secondary btn-sm ${!params.status ? 'ring-1 ring-brand-400' : ''}`}>{t(lang, "All", "الكل")}</Link>
        {stages.map((s) => (
          <Link key={s} href={`/employer/applications?status=${s}`} className={`btn-secondary btn-sm ${params.status === s ? 'ring-1 ring-brand-400' : ''}`}>{statusLabel(s, lang)}</Link>
        ))}
      </div>

      {applications.length === 0 ? (
        <EmptyState title={t(lang, "No applications in this view", "مفيش طلبات في العرض ده")} body={t(lang, "Applications appear here as candidates apply to your published jobs.", "الطلبات بتظهر هنا لما المتقدمين يقدموا على وظائفك المنشورة.")} />
      ) : (
        <Card className="overflow-hidden">
          <div className="table-wrap border-0">
            <table className="table">
              <thead><tr><th>{t(lang, "Candidate", "متقدم")}</th><th>{t(lang, "Role", "الدور")}</th><th>{t(lang, "Stage", "المرحلة")}</th><th>{t(lang, "Applied", "متقدم")}</th><th></th></tr></thead>
              <tbody>
                {applications.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <p className="font-medium text-slate-900">{a.user.name}</p>
                      <p className="text-xs text-slate-500">{a.user.headline ?? a.user.email}</p>
                    </td>
                    <td className="text-slate-600">{a.job.title}</td>
                    <td><Badge tone={a.status === 'OFFER' || a.status === 'HIRED' ? 'mint' : a.status === 'REJECTED' || a.status === 'WITHDRAWN' ? 'rose' : 'brand'}>{statusLabel(a.status, lang)}</Badge></td>
                    <td className="text-slate-500">{formatDate(a.createdAt)}</td>
                    <td className="text-right"><Link href={`/employer/applications/${a.id}`} className="btn-secondary btn-sm">{t(lang, "Open", "مفتوح")}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
