import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { normaliseCv } from '@/lib/cv';
import { CvPreview } from '@/components/CvPreview';
import { PrintTrigger } from '@/components/PrintTrigger';

export const metadata = { title: 'CV print view' };

export default async function CvPrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const cv = await prisma.cv.findFirst({ where: { id, userId: user.id } });
  if (!cv) notFound();

  return (
    <div className="print-root bg-slate-100 py-6">
      <PrintTrigger />
      <CvPreview data={normaliseCv(JSON.parse(cv.dataJson))} template={cv.template} accent={cv.accent} />
    </div>
  );
}
