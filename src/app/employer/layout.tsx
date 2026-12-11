import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { AppShell } from '@/components/AppShell';
import type { NavItem } from '@/components/SideNav';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export default async function EmployerLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id }, include: { company: true } });

  const items: NavItem[] = membership
    ? [
        { href: '/employer', label: t(lang, 'Overview', 'نظرة عامة'), icon: 'dashboard' },
        { href: '/employer/company', label: t(lang, 'Company profile', 'ملف الشركة'), icon: 'company' },
        { href: '/employer/jobs', label: t(lang, 'Job listings', 'قوائم الوظائف'), icon: 'jobs' },
        { href: '/employer/applications', label: t(lang, 'Applicants', 'المتقدمين'), icon: 'people' },
        { href: '/employer/analytics', label: t(lang, 'Analytics', 'التحليلات'), icon: 'analytics' },
        { href: '/dashboard', label: t(lang, 'Candidate area', 'مساحة المتقدم'), icon: 'user' },
      ]
    : [
        { href: '/employer/onboarding', label: t(lang, 'Create company', 'إنشاء شركة'), icon: 'company' },
        { href: '/dashboard', label: t(lang, 'Candidate area', 'مساحة المتقدم'), icon: 'user' },
      ];

  return <AppShell user={user} items={items} area={t(lang, "Employer workspace", "مساحة صاحب العمل")}>{children}</AppShell>;
}
