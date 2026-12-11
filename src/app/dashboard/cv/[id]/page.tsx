import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getAccount } from '@/lib/account';
import { normaliseCv } from '@/lib/cv';
import { CvBuilder } from '@/components/CvBuilder';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Edit CV' };

export default async function CvEditPage({ params }: { params: Promise<{ id: string }> }) {
  const lang = await getLang();
  const { id } = await params;
  const user = await requireUser();
  const cv = await prisma.cv.findFirst({ where: { id, userId: user.id } });
  if (!cv) notFound();
  const account = await getAccount(user);

  return (
    <div className="space-y-4">
      <div className="no-print flex items-center justify-between">
        <Link href="/dashboard/cv" className="btn-ghost btn-sm"><ArrowLeft size={14} /> {t(lang, "All CVs", "كل السير")}</Link>
        <p className="text-xs text-slate-500">{t(lang, `${account.cvCount} of ${account.plan.cvLimit} CVs used`, `${account.cvCount} من ${account.plan.cvLimit} سيرة مستخدمة`)}</p>
      </div>
      <CvBuilder
        initial={normaliseCv(JSON.parse(cv.dataJson))}
        cvId={cv.id}
        initialTitle={cv.title}
        initialTemplate={cv.template}
        initialAccent={cv.accent}
        canCreate={account.cvLeft > 0}
      />
    </div>
  );
}
