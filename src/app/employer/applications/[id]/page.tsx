import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { FileText, Mail, Phone, MapPin, Download, ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { scheduleInterviewAction, updateApplicationStageAction } from '@/app/actions/employer';
import { sendApplicationMessageAction } from '@/app/actions/messages';
import { formatDateTime, STATUS_LABELS, timeAgo } from '@/lib/utils';
import { Alert, Badge, Card, Field, SectionTitle } from '@/components/ui';

export const metadata = { title: 'Applicant' };

export default async function EmployerApplicationPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ message?: string; error?: string }> }) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id } });
  if (!membership) redirect('/employer/onboarding');

  const application = await prisma.application.findFirst({
    where: { id, job: { companyId: membership.companyId } },
    include: {
      user: { include: { profile: true, skills: { include: { skill: true } }, certificates: true } },
      job: true,
      cv: true,
      events: { orderBy: { createdAt: 'asc' } },
      interviews: { orderBy: { scheduledAt: 'asc' } },
      messages: { include: { sender: true }, orderBy: { createdAt: 'asc' } },
    },
  });
  if (!application) notFound();

  return (
    <div className="space-y-5">
      <Link href="/employer/applications" className="btn-ghost btn-sm"><ArrowLeft size={14} /> All applicants</Link>
      {query.message ? <Alert tone="success">{query.message}</Alert> : null}
      {query.error ? <Alert tone="error">{query.error}</Alert> : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <Card className="card-pad">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-semibold text-slate-900">{application.user.name}</h1>
                <p className="text-sm text-slate-600">{application.user.headline ?? 'Candidate'}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1"><Mail size={12} /> {application.user.email}</span>
                  {application.user.phone ? <span className="inline-flex items-center gap-1"><Phone size={12} /> {application.user.phone}</span> : null}
                  {application.user.location ? <span className="inline-flex items-center gap-1"><MapPin size={12} /> {application.user.location}</span> : null}
                </div>
              </div>
              <Badge tone={application.status === 'OFFER' || application.status === 'HIRED' ? 'mint' : application.status === 'REJECTED' ? 'rose' : 'brand'}>
                {STATUS_LABELS[application.status] ?? application.status}
              </Badge>
            </div>
            <p className="mt-3 text-sm text-slate-600">Applied for <Link href={`/employer/jobs/${application.job.id}`} className="text-brand-700 hover:underline">{application.job.title}</Link> {timeAgo(application.createdAt)}</p>

            {application.user.summary ? (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Summary</p>
                <p className="mt-1 text-sm text-slate-700">{application.user.summary}</p>
              </div>
            ) : null}

            {application.user.skills.length ? (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skills</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {application.user.skills.map((s) => <span key={s.id} className={s.verified ? 'badge-mint' : 'badge-slate'}>{s.skill.name} · {s.level}/5</span>)}
                </div>
              </div>
            ) : null}

            {application.coverLetter ? (
              <div className="mt-4 rounded-lg bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cover letter</p>
                <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{application.coverLetter}</p>
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
              {application.cv ? <Link href={`/dashboard/cv/${application.cv.id}/print`} className="btn-secondary btn-sm"><Download size={13} /> {application.cv.title}</Link> : null}
              {application.documentId ? <a href={`/api/files/${application.documentId}`} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-sm"><FileText size={13} /> Attachment</a> : null}
            </div>
          </Card>

          <Card className="card-pad">
            <SectionTitle title="Timeline" />
            <ol className="relative space-y-4 border-l border-slate-200 pl-5">
              {application.events.map((event) => (
                <li key={event.id}>
                  <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-brand-500" />
                  <p className="text-sm font-medium text-slate-800">{STATUS_LABELS[event.status] ?? event.status}</p>
                  {event.note ? <p className="text-xs text-slate-600">{event.note}</p> : null}
                  <p className="text-xs text-slate-400">{formatDateTime(event.createdAt)}</p>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="card-pad">
            <SectionTitle title="Messages" />
            {application.messages.length === 0 ? <p className="text-sm text-slate-500">No messages yet.</p> : null}
            <div className="space-y-2">
              {application.messages.map((m) => (
                <div key={m.id} className={`rounded-lg px-3 py-2 text-sm ${m.senderId === user.id ? 'bg-brand-50 text-brand-900' : 'bg-slate-50 text-slate-800'}`}>
                  <p className="text-xs font-medium text-slate-500">{m.sender.name} · {timeAgo(m.createdAt)}</p>
                  <p className="whitespace-pre-line">{m.body}</p>
                </div>
              ))}
            </div>
            <form action={sendApplicationMessageAction} className="mt-3 flex gap-2">
              <input type="hidden" name="applicationId" value={application.id} />
              <input type="hidden" name="back" value={`/employer/applications/${application.id}`} />
              <input name="body" className="input" placeholder="Write to the candidate" />
              <button className="btn-primary">Send</button>
            </form>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="card-pad">
            <SectionTitle title="Move stage" />
            <form action={updateApplicationStageAction} className="space-y-3">
              <input type="hidden" name="id" value={application.id} />
              <Field label="New stage" htmlFor="status">
                <select id="status" name="status" className="select" defaultValue="REVIEWING">
                  {['REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'].map((s) => <option key={s} value={s}>{STATUS_LABELS[s] ?? s}</option>)}
                </select>
              </Field>
              <Field label="Note to candidate" htmlFor="note" hint="Included in the notification email and the timeline.">
                <input id="note" name="note" className="input" />
              </Field>
              <button className="btn-primary w-full">Update stage</button>
            </form>
          </Card>

          <Card className="card-pad">
            <SectionTitle title="Schedule interview" />
            <form action={scheduleInterviewAction} className="space-y-3">
              <input type="hidden" name="applicationId" value={application.id} />
              <Field label="Date and time" htmlFor="scheduledAt"><input id="scheduledAt" name="scheduledAt" type="datetime-local" className="input" required /></Field>
              <Field label="Mode" htmlFor="mode">
                <select id="mode" name="mode" className="select">
                  <option value="ONLINE">Online</option>
                  <option value="ONSITE">On site</option>
                  <option value="PHONE">Phone</option>
                </select>
              </Field>
              <Field label="Location or meeting link" htmlFor="location"><input id="location" name="location" className="input" /></Field>
              <Field label="Notes" htmlFor="notes"><textarea id="notes" name="notes" className="textarea" rows={2} /></Field>
              <button className="btn-secondary w-full">Schedule</button>
            </form>
            {application.interviews.length ? (
              <div className="mt-4 space-y-2">
                {application.interviews.map((i) => (
                  <div key={i.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                    <p className="font-medium text-slate-800">{formatDateTime(i.scheduledAt)}</p>
                    <p className="text-xs text-slate-500">{i.mode.toLowerCase()}{i.location ? ` · ${i.location}` : ''} · {i.status.toLowerCase()}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </div>
  );
}
