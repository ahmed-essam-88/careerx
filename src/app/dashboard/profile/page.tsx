import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { readProfile } from '@/lib/profile';
import { ProfileEditor } from '@/components/ProfileEditor';
import { changePasswordAction } from '@/app/actions/auth';
import { Alert, Card, SectionTitle } from '@/components/ui';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";

export const metadata = { title: 'Profile' };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const lang = await getLang();
  const params = await searchParams;
  const user = await requireUser();
  const profileRow = await prisma.profile.findUnique({ where: { userId: user.id } });
  const sections = readProfile(profileRow);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Profile", "البيانات")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t(lang, "One source of truth for your CV, applications and assistant help.", "مصدر واحد لسيرتك وطلباتك ومساعدة المساعد.")}</p>
      </div>
      {params.message ? <Alert tone="success">{params.message}</Alert> : null}
      {params.error ? <Alert tone="error">{params.error}</Alert> : null}

      <ProfileEditor
        initialBasics={{
          name: user.name,
          headline: user.headline ?? '',
          summary: user.summary ?? '',
          location: user.location ?? '',
          phone: user.phone ?? '',
          linkedinUrl: user.linkedinUrl ?? '',
          githubUrl: user.githubUrl ?? '',
          websiteUrl: user.websiteUrl ?? '',
          portfolioUrl: user.portfolioUrl ?? '',
          openToWork: user.openToWork,
          avatarColor: user.avatarColor,
        }}
        initialSections={sections}
      />

      <Card className="card-pad">
        <SectionTitle title={t(lang, "Account security", "أمان الحساب")} subtitle={`${user.email} · ${user.emailVerified ? t(lang, 'email verified', 'الإيميل متأكد') : t(lang, 'email not verified', 'الإيميل مش متأكد')}`} />
        <form action={changePasswordAction} className="grid gap-3 sm:grid-cols-3">
          <input className="input" type="password" name={t(lang, "current", "الحالي")} placeholder={t(lang, "Current password", "كلمة السر الحالية")} required autoComplete="current-password" />
          <input className="input" type="password" name="password" placeholder={t(lang, "New password", "كلمة السر الجديدة")} required autoComplete="new-password" />
          <input className="input" type="password" name={t(lang, "confirm", "تأكيد")} placeholder={t(lang, "Confirm new password", "أكد كلمة السر الجديدة")} required autoComplete="new-password" />
          <div className="sm:col-span-3">
            <button className="btn-secondary">{t(lang, "Change password", "تغيير كلمة السر")}</button>
            <span className="ml-3 text-xs text-slate-500">{t(lang, "Changing your password signs out every other session.", "تغيير كلمة السر بيخرج كل الجلسات التانية.")}</span>
          </div>
        </form>
      </Card>
    </div>
  );
}
