import { prisma } from '@/lib/db';
import { formatDateTime , statusLabel} from '@/lib/utils';
import { Badge, Card, SectionTitle } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Audit & email log' };

export default async function AdminAuditPage() {
  const lang = await getLang();
  const [logs, emails] = await Promise.all([
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 60, include: { actor: true } }),
    prisma.emailLog.findMany({ orderBy: { createdAt: 'desc' }, take: 30 }),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Audit & email log", "سجل العمليات والبريد")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "Every sensitive action is recorded. Email is logged even when SMTP is off.", "كل عملية حساسة بتتسجل، والبريد بيتسجل حتى لو الإرسال مقفول.")}</p>
      </div>

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Audit log", "سجل العمليات")} subtitle={t(lang, `${logs.length} recent entries`, `${logs.length} سجل حديث`)} />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>{t(lang, "Action", "العملية")}</th><th>{t(lang, "Entity", "العنصر")}</th><th>{t(lang, "Actor", "المنفّذ")}</th><th>{t(lang, "IP", "IP")}</th><th>{t(lang, "When", "الوقت")}</th></tr></thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="font-mono text-xs">{log.action}</td>
                  <td className="text-xs text-slate-600">{log.entity}{log.entityId ? ` · ${log.entityId.slice(0, 10)}…` : ''}</td>
                  <td className="text-xs">{log.actor?.email ?? 'system'}</td>
                  <td className="text-xs text-slate-500">{log.ip ?? '—'}</td>
                  <td className="text-xs text-slate-500">{formatDateTime(log.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Email log", "سجل البريد")} subtitle={t(lang, "Verification, reset and notification mail", "بريد التوثيق والإعادة والتنبيهات")} />
        <div className="space-y-2">
          {emails.map((email) => (
            <details key={email.id} className="rounded-lg border border-slate-200 px-3 py-2">
              <summary className="flex cursor-pointer items-center justify-between text-sm">
                <span className="font-medium text-slate-800">{email.subject}</span>
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  <Badge tone={email.status === 'SENT' ? 'mint' : email.status === 'FAILED' ? 'rose' : 'slate'}>{statusLabel(email.status, lang)}</Badge>
                  {formatDateTime(email.createdAt)}
                </span>
              </summary>
              <p className="mt-2 text-xs text-slate-500">{t(lang, 'To:', 'إلى:')} {email.to}</p>
              <pre className="mt-1 whitespace-pre-wrap rounded bg-slate-50 p-2 text-xs text-slate-700">{email.body}</pre>
            </details>
          ))}
          {emails.length === 0 ? <p className="text-sm text-slate-500">{t(lang, "No email yet.", "مفيش بريد لسه.")}</p> : null}
        </div>
      </Card>
    </div>
  );
}
