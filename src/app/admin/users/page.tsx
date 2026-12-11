import Link from 'next/link';
import { prisma } from '@/lib/db';
import { setUserRoleAction, setUserStatusAction } from '@/app/actions/admin';
import { formatDate , statusLabel} from '@/lib/utils';
import { Alert, Badge, Card } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Users' };

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ q?: string; message?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const users = await prisma.user.findMany({
    where: params.q ? { OR: [{ email: { contains: params.q } }, { name: { contains: params.q } }] } : {},
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { _count: { select: { applications: true, cvs: true } }, subscription: true },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Users", "المستخدمين")}</h1>
          <p className="mt-1 text-sm text-slate-600">{t(lang, `${users.length} shown`, `${users.length} معروض`)}</p>
        </div>
        <form className="flex gap-2"><input name="q" defaultValue={params.q ?? ''} className="input" placeholder={t(lang, "Search name or email", "ابحث بالاسم أو الإيميل")} /><button className="btn-secondary">{t(lang, "Search", "بحث")}</button></form>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <Card className="overflow-hidden">
        <div className="table-wrap border-0">
          <table className="table">
            <thead><tr><th>{t(lang, "User", "المستخدم")}</th><th>{t(lang, "Role", "الدور")}</th><th>{t(lang, "Plan", "الخطة")}</th><th>{t(lang, "Status", "الحالة")}</th><th>{t(lang, "Activity", "النشاط")}</th><th>{t(lang, "Joined", "تاريخ الانضمام")}</th><th>{t(lang, "Actions", "إجراءات")}</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <p className="font-medium text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td>
                    <form action={setUserRoleAction} className="flex items-center gap-1">
                      <input type="hidden" name="userId" value={u.id} />
                      <select name="role" defaultValue={u.role} className="rounded border border-slate-300 px-1.5 py-1 text-xs">
                        {['USER', 'PREMIUM', 'ADMIN'].map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <button className="btn-ghost btn-sm">{t(lang, "Save", "احفظ")}</button>
                    </form>
                  </td>
                  <td className="text-slate-600">{u.subscription?.planCode ?? 'FREE'}</td>
                  <td><Badge tone={u.status === 'ACTIVE' ? 'mint' : 'rose'}>{statusLabel(u.status, lang)}</Badge></td>
                  <td className="text-xs text-slate-500">{t(lang, `${u._count.applications} applications · ${u._count.cvs} CVs`, `${u._count.applications} طلب · ${u._count.cvs} سيرة`)}</td>
                  <td className="text-slate-500">{formatDate(u.createdAt)}</td>
                  <td>
                    <form action={setUserStatusAction}>
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="hidden" name="status" value={u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'} />
                      <button className="btn-ghost btn-sm">{u.status === 'ACTIVE' ? t(lang, 'Suspend', 'إيقاف') : t(lang, 'Restore', 'إرجاع')}</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="text-xs text-slate-500">Granting a role here changes access immediately. <Link href="/admin/audit" className="text-brand-700 hover:underline">{t(lang, "Every change is logged.", "كل تغيير بيتسجل.")}</Link></p>
    </div>
  );
}
