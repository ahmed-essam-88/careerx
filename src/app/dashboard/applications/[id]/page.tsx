import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarClock, FileText, Download } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { withdrawApplicationAction } from '@/app/actions/jobs';
import { sendApplicationMessageAction } from '@/app/actions/messages';
import { formatDateTime, STATUS_LABELS, timeAgo , statusLabel, enumLabel} from '@/lib/utils';
import { Alert, Badge, Card, SectionTitle } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Application' };

export default async function ApplicationDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();

  const application = await prisma.application.findFirst({
    where: { id, userId: user.id },
    include: {
      job: { include: { company: true } },
      cv: true,
      events: { orderBy: { createdAt: 'asc' } },
      interviews: { orderBy: { scheduledAt: 'asc' } },
      messages: { include: { sender: true }, orderBy: { createdAt: 'asc' } },
    },
  });
  if (!application) notFound();

  return (
    <div className="space-y-5">
      <Link href="/dashboard/applications" className="btn-ghost btn-sm"><ArrowLeft size={14} /> {t(lang, "All applications", "كل الطلبات")}</Link>
      {query.message ? <Alert tone="success">{query.message}</Alert> : null}
      {query.error ? <Alert tone="error">{query.error}</Alert> : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <Card className="card-pad">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-semibold text-slate-900">{application.job.title}</h1>
                <p className="text-sm text-slate-600">{application.job.company.name} · {application.job.location}</p>
                <p className="mt-1 text-xs text-slate-500">{t(lang, 'Applied', 'اتقدّم')} {formatDateTime(application.createdAt)}</p>
              </div>
              <Badge tone={application.status === 'OFFER' || application.status === 'HIRED' ? 'mint' : application.status === 'REJECTED' || application.status === 'WITHDRAWN' ? 'rose' : 'brand'}>
                {statusLabel(application.status, lang)}
              </Badge>
            </div>
            {application.coverLetter ? (
              <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{t(lang, "Cover letter", "خطاب التقديم")}</p>
                <p className="whitespace-pre-line">{application.coverLetter}</p>
              </div>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/dashboard/jobs/${application.job.id}`} className="btn-secondary btn-sm">{t(lang, "View job", "اعرض الوظيفة")}</Link>
              {application.cv ? <Link href={`/dashboard/cv/${application.cv.id}/print`} className="btn-secondary btn-sm"><Download size={13} /> {application.cv.title}</Link> : null}
              {application.documentId ? <a href={`/api/files/${application.documentId}`} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-sm"><FileText size={13} /> {t(lang, "Attachment", "مرفق")}</a> : null}
              {!['HIRED', 'REJECTED', 'WITHDRAWN'].includes(application.status) ? (
                <form action={withdrawApplicationAction}>
                  <input type="hidden" name="id" value={application.id} />
                  <button className="btn-ghost btn-sm text-rose-600">{t(lang, "Withdraw", "سحب الطلب")}</button>
                </form>
              ) : null}
            </div>
          </Card>

          <Card className="card-pad">
            <SectionTitle title={t(lang, "Progress", "التقدم")} subtitle={t(lang, "Every stage change is recorded", "كل تغيير في المرحلة بيتسجل")} />
            <ol className="relative space-y-4 border-l border-slate-200 pl-5">
              {application.events.map((event) => (
                <li key={event.id}>
                  <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-brand-500" />
                  <p className="text-sm font-medium text-slate-800">{statusLabel(event.status, lang)}</p>
                  {event.note ? <p className="text-xs text-slate-600">{event.note}</p> : null}
                  <p className="text-xs text-slate-400">{formatDateTime(event.createdAt)}</p>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="card-pad">
            <SectionTitle title={t(lang, "Messages", "الرسائل")} subtitle={t(lang, "With the hiring team", "مع فريق التوظيف")} />
            {application.messages.length === 0 ? <p className="text-sm text-slate-500">{t(lang, "No messages yet.", "مفيش رسائل لسه.")}</p> : null}
            <div className="space-y-2">
              {application.messages.map((m) => (
                <div key={m.id} className={`rounded-lg px-3 py-2 text-sm ${m.senderId === user.id ? 'bg-brand-50 text-brand-900' : 'bg-slate-50 text-slate-800'}`}>
                  <p className="text-xs font-medium text-slate-500">{m.sender.name} · {timeAgo(m.createdAt, lang)}</p>
                  <p className="whitespace-pre-line">{m.body}</p>
                </div>
              ))}
            </div>
            <form action={sendApplicationMessageAction} className="mt-3 flex gap-2">
              <input type="hidden" name="applicationId" value={application.id} />
              <input type="hidden" name={t(lang, "back", "رجوع")} value={`/dashboard/applications/${application.id}`} />
              <input name="body" className="input" placeholder={t(lang, "Write a message", "اكتب رسالة")} />
              <button className="btn-primary">{t(lang, "Send", "إرسال")}</button>
            </form>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="card-pad">
            <SectionTitle title={t(lang, "Interviews", "المقابلات")} />
            {application.interviews.length === 0 ? <p className="text-sm text-slate-500">{t(lang, "No interviews scheduled yet.", "مفيش مقابلات متحددة لسه.")}</p> : null}
            <div className="space-y-2">
              {application.interviews.map((i) => (
                <div key={i.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                  <p className="flex items-center gap-1.5 font-medium text-slate-800"><CalendarClock size={14} /> {formatDateTime(i.scheduledAt)}</p>
                  <p className="text-xs text-slate-500">{enumLabel(i.mode, lang)}{i.location ? ` · ${i.location}` : ''} · {statusLabel(i.status, lang)}</p>
                  {i.notes ? <p className="mt-1 text-xs text-slate-600">{i.notes}</p> : null}
                </div>
              ))}
            </div>
          </Card>
          <Card className="card-pad">
            <SectionTitle title={t(lang, "Employer", "صاحب عمل")} />
            <p className="text-sm font-medium text-slate-900">{application.job.company.name}</p>
            <p className="text-xs text-slate-500">{application.job.company.industry ?? ''}</p>
            {application.job.company.about ? <p className="mt-2 text-sm text-slate-600">{application.job.company.about}</p> : null}
          </Card>
        </div>
      </div>
    </div>
  );
}
