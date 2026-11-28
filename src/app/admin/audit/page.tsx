import { prisma } from '@/lib/db';
import { formatDateTime } from '@/lib/utils';
import { Badge, Card, SectionTitle } from '@/components/ui';

export const metadata = { title: 'Audit & email log' };

export default async function AdminAuditPage() {
  const [logs, emails] = await Promise.all([
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 60, include: { actor: true } }),
    prisma.emailLog.findMany({ orderBy: { createdAt: 'desc' }, take: 30 }),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Audit & email log</h1>
        <p className="mt-1 text-sm text-slate-600">Every sensitive action is recorded. Email is logged even when SMTP is off.</p>
      </div>

      <Card className="card-pad">
        <SectionTitle title="Audit log" subtitle={`${logs.length} recent entries`} />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Action</th><th>Entity</th><th>Actor</th><th>IP</th><th>When</th></tr></thead>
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
        <SectionTitle title="Email log" subtitle="Verification, reset and notification mail" />
        <div className="space-y-2">
          {emails.map((email) => (
            <details key={email.id} className="rounded-lg border border-slate-200 px-3 py-2">
              <summary className="flex cursor-pointer items-center justify-between text-sm">
                <span className="font-medium text-slate-800">{email.subject}</span>
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  <Badge tone={email.status === 'SENT' ? 'mint' : email.status === 'FAILED' ? 'rose' : 'slate'}>{email.status.toLowerCase()}</Badge>
                  {formatDateTime(email.createdAt)}
                </span>
              </summary>
              <p className="mt-2 text-xs text-slate-500">To: {email.to}</p>
              <pre className="mt-1 whitespace-pre-wrap rounded bg-slate-50 p-2 text-xs text-slate-700">{email.body}</pre>
            </details>
          ))}
          {emails.length === 0 ? <p className="text-sm text-slate-500">No email yet.</p> : null}
        </div>
      </Card>
    </div>
  );
}
