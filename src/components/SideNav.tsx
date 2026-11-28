'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, User, FileText, Sparkles, Briefcase, Bookmark, ClipboardList,
  GraduationCap, Bell, CreditCard, Building2, Users, ShieldCheck, Settings, ScrollText,
  ChartColumn, Flag, Wallet, Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number };

const ICONS = {
  dashboard: LayoutDashboard, user: User, cv: FileText, ai: Sparkles, jobs: Briefcase,
  saved: Bookmark, applications: ClipboardList, skills: GraduationCap, bell: Bell,
  billing: CreditCard, company: Building2, people: Users, shield: ShieldCheck,
  settings: Settings, audit: ScrollText, analytics: ChartColumn, reports: Flag,
  payments: Wallet, search: Search,
};

export function SideNav({ items, footer }: { items: NavItem[]; footer?: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === '/dashboard' || href === '/admin' || href === '/employer'
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        return (
          <Link key={item.href} href={item.href} className={cn('nav-link', isActive(item.href) && 'nav-link-active')}>
            <Icon size={17} strokeWidth={1.9} />
            <span className="flex-1">{item.label}</span>
            {item.badge ? (
              <span className="rounded-full bg-brand-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">{item.badge}</span>
            ) : null}
          </Link>
        );
      })}
      {footer}
    </nav>
  );
}
