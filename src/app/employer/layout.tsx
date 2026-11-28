import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { AppShell } from '@/components/AppShell';
import type { NavItem } from '@/components/SideNav';

export default async function EmployerLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const membership = await prisma.companyMember.findFirst({ where: { userId: user.id }, include: { company: true } });

  const items: NavItem[] = membership
    ? [
        { href: '/employer', label: 'Overview', icon: 'dashboard' },
        { href: '/employer/company', label: 'Company profile', icon: 'company' },
        { href: '/employer/jobs', label: 'Job listings', icon: 'jobs' },
        { href: '/employer/applications', label: 'Applicants', icon: 'people' },
        { href: '/employer/analytics', label: 'Analytics', icon: 'analytics' },
        { href: '/dashboard', label: 'Candidate area', icon: 'user' },
      ]
    : [
        { href: '/employer/onboarding', label: 'Create company', icon: 'company' },
        { href: '/dashboard', label: 'Candidate area', icon: 'user' },
      ];

  return <AppShell user={user} items={items} area="Employer workspace">{children}</AppShell>;
}
