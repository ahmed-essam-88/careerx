import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { readProfile } from '@/lib/profile';
import { ProfileEditor } from '@/components/ProfileEditor';
import { changePasswordAction } from '@/app/actions/auth';
import { Alert, Card, SectionTitle } from '@/components/ui';

export const metadata = { title: 'Profile' };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const params = await searchParams;
  const user = await requireUser();
  const profileRow = await prisma.profile.findUnique({ where: { userId: user.id } });
  const sections = readProfile(profileRow);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-600">One source of truth for your CV, applications and AI assistance.</p>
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
        <SectionTitle title="Account security" subtitle={`${user.email} · ${user.emailVerified ? 'email verified' : 'email not verified'}`} />
        <form action={changePasswordAction} className="grid gap-3 sm:grid-cols-3">
          <input className="input" type="password" name="current" placeholder="Current password" required autoComplete="current-password" />
          <input className="input" type="password" name="password" placeholder="New password" required autoComplete="new-password" />
          <input className="input" type="password" name="confirm" placeholder="Confirm new password" required autoComplete="new-password" />
          <div className="sm:col-span-3">
            <button className="btn-secondary">Change password</button>
            <span className="ml-3 text-xs text-slate-500">Changing your password signs out every other session.</span>
          </div>
        </form>
      </Card>
    </div>
  );
}
