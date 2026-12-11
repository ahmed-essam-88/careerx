import Link from 'next/link';
import { Bell } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { timeAgo } from '@/lib/utils';
import { Card, EmptyState } from '@/components/ui';
import { markAllReadAction } from '@/app/actions/notifications';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Notifications' };

export default async function NotificationsPage() {
  const lang = await getLang();
  const user = await requireUser();
  const notifications = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 50 });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Notifications", "التنبيهات")}</h1>
          <p className="mt-1 text-sm text-slate-600">{notifications.filter((n) => !n.readAt).length} unread</p>
        </div>
        <form action={markAllReadAction}><button className="btn-secondary btn-sm">{t(lang, "Mark all as read", "علّم الكل كمقروء")}</button></form>
      </div>
      {notifications.length === 0 ? (
        <EmptyState title={t(lang, "Nothing yet", "مفيش حاجة لسه")} body={t(lang, "Application updates, interview invitations and messages appear here.", "تحديثات الطلبات ودعوات المقابلات والرسائل بتظهر هنا.")} />
      ) : (
        <Card className="divide-y divide-slate-100">
          {notifications.map((n) => (
            <div key={n.id} className={`flex gap-3 px-5 py-4 ${n.readAt ? '' : 'bg-brand-50/40'}`}>
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500"><Bell size={15} /></span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900">{n.href ? <Link href={n.href} className="hover:underline">{n.title}</Link> : n.title}</p>
                {n.body ? <p className="text-sm text-slate-600">{n.body}</p> : null}
                <p className="mt-0.5 text-xs text-slate-400">{timeAgo(n.createdAt, lang)}</p>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
