import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { AppShell } from '@/components/AppShell';
import type { NavItem } from '@/components/SideNav';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await prisma.notification.count({ where: { userId: user.id, readAt: null } });

  const items: NavItem[] = [
    { href: '/dashboard', label: 'Overview', icon: 'dashboard' },
    { href: '/dashboard/profile', label: 'Profile', icon: 'user' },
    { href: '/dashboard/cv', label: 'CV builder', icon: 'cv' },
    { href: '/dashboard/ai', label: 'AI assistant', icon: 'ai' },
    { href: '/dashboard/jobs', label: 'Find jobs', icon: 'jobs' },
    { href: '/dashboard/saved', label: 'Saved jobs', icon: 'saved' },
    { href: '/dashboard/applications', label: 'Applications', icon: 'applications' },
    { href: '/dashboard/skills', label: 'Skills & learning', icon: 'skills' },
    { href: '/dashboard/notifications', label: 'Notifications', icon: 'bell', badge: unread || undefined },
    { href: '/dashboard/billing', label: 'Plan & billing', icon: 'billing' },
  ];

  return <AppShell user={user} items={items} area="Candidate workspace">{children}</AppShell>;
}
