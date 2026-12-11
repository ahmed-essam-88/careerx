import Link from 'next/link';
import { ClipboardList } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDate, STATUS_LABELS , statusLabel} from '@/lib/utils';
import { Badge, Card, EmptyState } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Applications' };

export default async function ApplicationsPage() {
  const lang = await getLang();
  const user = await requireUser();
  const applications = await prisma.application.findMany({
    where: { userId: user.id },
    include: { job: { include: { company: true } }, interviews: true },
    orderBy: { updatedAt: 'desc' },
  });

  const active = applications.filter((a) => !['WITHDRAWN', 'REJECTED', 'HIRED'].includes(a.status));
  const closed = applications.filter((a) => ['WITHDRAWN', 'REJECTED', 'HIRED'].includes(a.status));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Applications", "الطلبات")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, `${active.length} active · ${closed.length} closed`, `${active.length} نشط · ${closed.length} مقفول`)}</p>
      </div>
      {applications.length === 0 ? (
        <EmptyState title={t(lang, "No applications yet", "مفيش طلبات لسه")} body={t(lang, "Apply to a role and every stage will be tracked here.", "قدّم على وظيفة وكل مرحلة هتتسجل هنا.")} action={<Link href="/dashboard/jobs" className="btn-primary btn-sm">{t(lang, "Browse jobs", "اتفرج على الوظائف")}</Link>} />
      ) : (
        <Card className="overflow-hidden">
          <div className="table-wrap border-0">
            <table className="table">
              <thead><tr><th>{t(lang, "Role", "الدور")}</th><th>{t(lang, "Company", "الشركة")}</th><th>{t(lang, "Stage", "المرحلة")}</th><th>{t(lang, "Next step", "الخطوة التالية")}</th><th>{t(lang, "Updated", "آخر تحديث")}</th></tr></thead>
              <tbody>
                {applications.map((a) => {
                  const nextInterview = a.interviews.find((i) => i.status === 'SCHEDULED' && i.scheduledAt.getTime() > Date.now());
                  return (
                    <tr key={a.id}>
                      <td className="font-medium text-slate-900"><Link href={`/dashboard/applications/${a.id}`} className="hover:underline">{a.job.title}</Link></td>
                      <td className="text-slate-600">{a.job.company.name}</td>
                      <td><Badge tone={a.status === 'OFFER' || a.status === 'HIRED' ? 'mint' : a.status === 'REJECTED' || a.status === 'WITHDRAWN' ? 'rose' : 'brand'}>{statusLabel(a.status, lang)}</Badge></td>
                      <td className="text-slate-600">{nextInterview ? `${t(lang, 'Interview', 'مقابلة')} ${formatDate(nextInterview.scheduledAt)}` : '—'}</td>
                      <td className="text-slate-500">{formatDate(a.updatedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {applications.length ? (
        <p className="flex items-center gap-2 text-xs text-slate-500"><ClipboardList size={13} /> {t(lang, "Stage changes, interviews and messages are all recorded per application.", "تغييرات المرحلة والمقابلات والرسائل كلها بتتسجل لكل طلب.")}</p>
      ) : null}
    </div>
  );
}
