import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { AppShell } from '@/components/AppShell';
import type { NavItem } from '@/components/SideNav';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const admin = await requireAdmin();
  const openReports = await prisma.report.count({ where: { status: 'OPEN' } });
  const pendingPayments = await prisma.order.count({ where: { status: 'AWAITING_VERIFICATION' } });

  const items: NavItem[] = [
    { href: '/admin', label: t(lang, 'Overview', 'نظرة عامة'), icon: 'dashboard' },
    { href: '/admin/users', label: t(lang, 'Users', 'المستخدمين'), icon: 'people' },
    { href: '/admin/companies', label: t(lang, 'Companies', 'الشركات'), icon: 'company' },
    { href: '/admin/jobs', label: t(lang, 'Jobs', 'الوظائف'), icon: 'jobs' },
    { href: '/admin/payments', label: t(lang, 'Payments', 'المدفوعات'), icon: 'payments', badge: pendingPayments || undefined },
    { href: '/admin/reports', label: t(lang, 'Reports', 'البلاغات'), icon: 'reports', badge: openReports || undefined },
    { href: '/admin/settings', label: t(lang, 'Settings', 'الإعدادات'), icon: 'settings' },
    { href: '/admin/audit', label: t(lang, 'Audit & email log', 'سجل العمليات والبريد'), icon: 'audit' },
    { href: '/dashboard', label: t(lang, 'Candidate area', 'مساحة المتقدم'), icon: 'user' },
  ];

  return <AppShell user={admin} items={items} area={t(lang, "Admin console", "لوحة الإدارة")}>{children}</AppShell>;
}
