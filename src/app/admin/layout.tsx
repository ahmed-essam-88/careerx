import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { AppShell } from '@/components/AppShell';
import type { NavItem } from '@/components/SideNav';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const openReports = await prisma.report.count({ where: { status: 'OPEN' } });
  const pendingPayments = await prisma.order.count({ where: { status: 'AWAITING_VERIFICATION' } });

  const items: NavItem[] = [
    { href: '/admin', label: 'Overview', icon: 'dashboard' },
    { href: '/admin/users', label: 'Users', icon: 'people' },
    { href: '/admin/companies', label: 'Companies', icon: 'company' },
    { href: '/admin/jobs', label: 'Jobs', icon: 'jobs' },
    { href: '/admin/payments', label: 'Payments', icon: 'payments', badge: pendingPayments || undefined },
    { href: '/admin/reports', label: 'Reports', icon: 'reports', badge: openReports || undefined },
    { href: '/admin/settings', label: 'Settings', icon: 'settings' },
    { href: '/admin/audit', label: 'Audit & email log', icon: 'audit' },
    { href: '/dashboard', label: 'Candidate area', icon: 'user' },
  ];

  return <AppShell user={admin} items={items} area="Admin console">{children}</AppShell>;
}
