import Link from 'next/link';
import { LogOut, ShieldCheck, ExternalLink } from 'lucide-react';
import type { User } from '@prisma/client';
import { SideNav, type NavItem } from './SideNav';
import { Avatar } from './ui';
import { logoutAction } from '@/app/actions/auth';

export function AppShell({
  user, items, children, area = 'Candidate workspace',
}: { user: User; items: NavItem[]; children: React.ReactNode; area?: string }) {
  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-ink px-4 py-5 lg:flex">
        <div>
          <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-400 to-mint-500 text-sm font-black text-ink">CX</span>
            <span className="text-sm font-bold tracking-wide text-white">CAREERX</span>
          </Link>
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">{area}</p>
          <SideNav items={items} />
        </div>
        <div className="mt-6 border-t border-white/10 pt-4">
          {user.role === 'ADMIN' ? (
            <Link href="/admin" className="nav-link"><ShieldCheck size={17} /> Admin console</Link>
          ) : null}
          <Link href="/employer" className="nav-link"><ExternalLink size={17} /> Employer area</Link>
          <div className="mt-3 flex items-center gap-2 px-1">
            <Avatar name={user.name} color={user.avatarColor} size={34} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-white">{user.name}</p>
              <p className="truncate text-[11px] text-slate-400">{user.email}</p>
            </div>
            <form action={logoutAction}>
              <button className="rounded p-1.5 text-slate-400 hover:bg-white/10 hover:text-white" title="Sign out" aria-label="Sign out">
                <LogOut size={16} />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Link href="/dashboard" className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-ink text-[11px] font-black text-white">CX</span>
              <span className="text-sm font-bold">CAREERX</span>
            </Link>
            <div className="flex items-center gap-2">
              <Link href="/dashboard/notifications" className="btn-ghost btn-sm">Alerts</Link>
              <form action={logoutAction}><button className="btn-ghost btn-sm">Sign out</button></form>
            </div>
          </div>
          <div className="flex gap-1 overflow-x-auto px-2 pb-2">
            {items.slice(0, 8).map((item) => (
              <Link key={item.href} href={item.href} className="whitespace-nowrap rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600">
                {item.label}
              </Link>
            ))}
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
