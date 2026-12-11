import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { AppShell } from '@/components/AppShell';
import type { NavItem } from '@/components/SideNav';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const user = await requireUser();
  const unread = await prisma.notification.count({ where: { userId: user.id, readAt: null } });

  const items: NavItem[] = [
    { href: '/dashboard', label: t(lang, 'Overview', 'نظرة عامة'), icon: 'dashboard' },
    { href: '/dashboard/profile', label: t(lang, 'Profile', 'البيانات'), icon: 'user' },
    { href: '/dashboard/cv', label: t(lang, 'CV builder', 'محرر السيرة'), icon: 'cv' },
    { href: '/dashboard/ai', label: t(lang, 'Career assistant', 'المساعد المهني'), icon: 'ai' },
    { href: '/dashboard/jobs', label: t(lang, 'Find jobs', 'دوّر على وظائف'), icon: 'jobs' },
    { href: '/dashboard/saved', label: t(lang, 'Saved jobs', 'الوظائف المحفوظة'), icon: 'saved' },
    { href: '/dashboard/applications', label: t(lang, 'Applications', 'الطلبات'), icon: 'applications' },
    { href: '/dashboard/skills', label: t(lang, 'Skills & learning', 'المهارات والتعلم'), icon: 'skills' },
    { href: '/dashboard/notifications', label: t(lang, 'Notifications', 'التنبيهات'), icon: 'bell', badge: unread || undefined },
    { href: '/dashboard/billing', label: t(lang, 'Plan & billing', 'الخطة والفوترة'), icon: 'billing' },
  ];

  return <AppShell user={user} items={items} area={t(lang, "Candidate workspace", "مساحة المتقدم")}>{children}</AppShell>;
}
