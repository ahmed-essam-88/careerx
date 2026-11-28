import Link from 'next/link';
import { prisma } from '@/lib/db';
import { formatDate } from '@/lib/utils';

export const metadata = { title: 'Certificate verification' };

export default async function VerifyCertificatePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const certificate = await prisma.certificate.findUnique({ where: { code }, include: { user: true } });

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-card">
        <Link href="/" className="text-sm font-bold tracking-wide text-slate-900">CAREERX</Link>
        <h1 className="mt-6 text-lg font-semibold text-slate-900">Certificate verification</h1>
        {certificate ? (
          <>
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              This certificate is valid.
            </div>
            <dl className="mt-5 space-y-2 text-left text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Holder</dt><dd className="font-medium text-slate-900">{certificate.user.name}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Certificate</dt><dd className="text-slate-800">{certificate.title}</dd></div>
              {certificate.skillName ? <div className="flex justify-between"><dt className="text-slate-500">Skill</dt><dd className="text-slate-800">{certificate.skillName}</dd></div> : null}
              {certificate.score ? <div className="flex justify-between"><dt className="text-slate-500">Score</dt><dd className="text-slate-800">{certificate.score}%</dd></div> : null}
              <div className="flex justify-between"><dt className="text-slate-500">Issued</dt><dd className="text-slate-800">{formatDate(certificate.issuedAt)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Code</dt><dd className="font-mono text-xs text-slate-700">{certificate.code}</dd></div>
            </dl>
          </>
        ) : (
          <>
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">No certificate matches this code.</div>
            <p className="mt-4 text-xs text-slate-500">Codes are case-sensitive. Check the link from the certificate email or the candidate profile.</p>
          </>
        )}
        <p className="mt-6 text-xs text-slate-400">CAREERX certificates confirm a passed assessment on this platform. They are not accredited qualifications.</p>
      </div>
    </div>
  );
}
