import Link from 'next/link';
import { FileText, Plus, Copy, Trash2, Star, Download } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getAccount } from '@/lib/account';
import { formatDateTime } from '@/lib/utils';
import { createCvFromProfileAction, deleteCvAction, duplicateCvAction, setDefaultCvAction } from '@/app/actions/cv';
import { Alert, Badge, Card, EmptyState, SectionTitle } from '@/components/ui';

export const metadata = { title: 'CV builder' };

export default async function CvListPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const params = await searchParams;
  const user = await requireUser();
  const account = await getAccount(user);
  const cvs = await prisma.cv.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }] });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">CV builder</h1>
          <p className="mt-1 text-sm text-slate-600">Multiple versions, live preview, PDF export. {account.cvLeft} of {account.plan.cvLimit} slots left.</p>
        </div>
        <form action={createCvFromProfileAction} className="flex flex-wrap items-end gap-2">
          <label className="block">
            <span className="label">New CV</span>
            <input name="title" className="input" placeholder="Frontend CV" />
          </label>
          <select name="template" className="select w-32" defaultValue="modern">
            <option value="modern">Modern</option>
            <option value="classic">Classic</option>
            <option value="compact">Compact</option>
          </select>
          <button className="btn-primary"><Plus size={15} /> Create</button>
        </form>
      </div>

      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <Alert tone="info" title="Built from your profile">
        A new CV is filled from your profile and saved skills. Edit anything in the builder - your profile is not changed by CV edits.
      </Alert>

      {cvs.length === 0 ? (
        <EmptyState title="No CVs yet" body="Create your first CV from your profile, then tailor it for each role." action={<Link href="/dashboard/profile" className="btn-secondary">Complete your profile first</Link>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cvs.map((cv) => (
            <Card key={cv.id} className="card-pad">
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-700"><FileText size={18} /></span>
                {cv.isDefault ? <Badge tone="mint"><Star size={11} /> Default</Badge> : <Badge>{cv.template}</Badge>}
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">{cv.title}</h3>
              <p className="mt-0.5 text-xs text-slate-500">Updated {formatDateTime(cv.updatedAt)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/dashboard/cv/${cv.id}`} className="btn-primary btn-sm">Edit</Link>
                <Link href={`/dashboard/cv/${cv.id}/print`} className="btn-secondary btn-sm"><Download size={13} /> PDF</Link>
                <form action={duplicateCvAction}><input type="hidden" name="id" value={cv.id} /><button className="btn-ghost btn-sm"><Copy size={13} /> Copy</button></form>
                {!cv.isDefault ? (
                  <form action={setDefaultCvAction}><input type="hidden" name="id" value={cv.id} /><button className="btn-ghost btn-sm"><Star size={13} /> Default</button></form>
                ) : null}
                <form action={deleteCvAction}><input type="hidden" name="id" value={cv.id} /><button className="btn-ghost btn-sm text-rose-600"><Trash2 size={13} /> Delete</button></form>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="card-pad">
        <SectionTitle title="How the export works" subtitle="No external service" />
        <p className="text-sm text-slate-600">
          The PDF is produced by your browser&apos;s print engine from the same A4 layout you see in the preview. That keeps the feature free and
          means your CV never leaves the server. If you need a server-rendered PDF later, the print route is the single place to swap in a renderer.
        </p>
      </Card>
    </div>
  );
}
