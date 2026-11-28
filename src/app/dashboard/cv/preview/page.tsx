import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { cvFromProfile, readProfile } from '@/lib/profile';
import { CvPreview } from '@/components/CvPreview';
import { PrintTrigger } from '@/components/PrintTrigger';

export const metadata = { title: 'CV preview' };

export default async function CvPreviewPage() {
  const user = await requireUser();
  const [profileRow, skills] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id } }),
    prisma.userSkill.findMany({ where: { userId: user.id }, include: { skill: true } }),
  ]);
  const data = cvFromProfile(user, readProfile(profileRow), skills.map((s) => s.skill.name));

  return (
    <div className="print-root bg-slate-100 py-6">
      <PrintTrigger />
      <CvPreview data={data} template="modern" accent="#2442d8" />
    </div>
  );
}
