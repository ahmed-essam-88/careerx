import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { assertSameOrigin, jsonError } from '@/lib/http';
import { audit } from '@/lib/audit';
import type { ProfileData } from '@/lib/profile';

const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.slice(0, max) : '');
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

export async function PUT(request: Request) {
  const blocked = assertSameOrigin(request);
  if (blocked) return blocked;
  const user = await getSessionUser();
  if (!user) return jsonError('Sign in required', 401);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError('Invalid JSON body');
  }

  const basics = (body.basics ?? {}) as Record<string, unknown>;
  const sections = (body.sections ?? {}) as Record<string, unknown>;

  const data: ProfileData = {
    education: arr<ProfileData['education'][number]>(sections.education).slice(0, 8).map((e) => ({
      school: str(e.school, 120), degree: str(e.degree, 120), field: str(e.field, 120),
      start: str(e.start, 20), end: str(e.end, 20), grade: str(e.grade, 60), details: str(e.details, 600),
    })),
    experience: arr<ProfileData['experience'][number]>(sections.experience).slice(0, 10).map((e) => ({
      company: str(e.company, 120), role: str(e.role, 120), location: str(e.location, 120),
      start: str(e.start, 20), end: str(e.end, 20), current: Boolean(e.current),
      bullets: arr<string>(e.bullets).map((b) => str(b, 400)).filter(Boolean).slice(0, 10),
    })),
    projects: arr<ProfileData['projects'][number]>(sections.projects).slice(0, 8).map((p) => ({
      name: str(p.name, 120), description: str(p.description, 800), tech: str(p.tech, 200), link: str(p.link, 300),
    })),
    certificates: arr<ProfileData['certificates'][number]>(sections.certificates).slice(0, 10).map((c) => ({
      name: str(c.name, 160), issuer: str(c.issuer, 160), year: str(c.year, 10),
    })),
    languages: arr<ProfileData['languages'][number]>(sections.languages).slice(0, 8).map((l) => ({
      name: str(l.name, 60), level: str(l.level, 40),
    })),
    interests: arr<string>(sections.interests).map((i) => str(i, 60)).filter(Boolean).slice(0, 12),
  };

  const name = str(basics.name, 80).trim();
  if (name.length < 2) return jsonError('Your name is required');

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      headline: str(basics.headline, 120),
      summary: str(basics.summary, 2000),
      location: str(basics.location, 120),
      phone: str(basics.phone, 40),
      linkedinUrl: str(basics.linkedinUrl, 200),
      githubUrl: str(basics.githubUrl, 200),
      websiteUrl: str(basics.websiteUrl, 200),
      portfolioUrl: str(basics.portfolioUrl, 200),
      openToWork: basics.openToWork !== false,
      avatarColor: /^#[0-9a-fA-F]{6}$/.test(str(basics.avatarColor, 7)) ? str(basics.avatarColor, 7) : user.avatarColor,
    },
  });

  const payload = {
    educationJson: JSON.stringify(data.education),
    experienceJson: JSON.stringify(data.experience),
    projectsJson: JSON.stringify(data.projects),
    certificatesJson: JSON.stringify(data.certificates),
    languagesJson: JSON.stringify(data.languages),
    interestsJson: JSON.stringify(data.interests),
  };
  await prisma.profile.upsert({
    where: { userId: user.id },
    update: payload,
    create: { userId: user.id, ...payload },
  });

  await audit({ actorId: user.id, action: 'profile.update', entity: 'User', entityId: user.id });
  return NextResponse.json({ ok: true });
}
