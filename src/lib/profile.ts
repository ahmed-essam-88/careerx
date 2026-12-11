import 'server-only';
import type { Profile, User } from '@prisma/client';
import { parseJson } from './utils';
import type { CvCertificate, CvData, CvEducation, CvExperience, CvLanguage, CvProject } from './cv';

export type EducationItem = { school: string; degree: string; field: string; start: string; end: string; grade: string; details: string };
export type ExperienceItem = { company: string; role: string; location: string; start: string; end: string; current: boolean; bullets: string[] };
export type ProjectItem = { name: string; description: string; tech: string; link: string };
export type CertificateItem = { name: string; issuer: string; year: string };
export type LanguageItem = { name: string; level: string };

export type ProfileData = {
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  languages: LanguageItem[];
  interests: string[];
};

export const EMPTY_PROFILE: ProfileData = { education: [], experience: [], projects: [], certificates: [], languages: [], interests: [] };

export function readProfile(profile: Profile | null): ProfileData {
  if (!profile) return EMPTY_PROFILE;
  return {
    education: parseJson<EducationItem[]>(profile.educationJson, []),
    experience: parseJson<ExperienceItem[]>(profile.experienceJson, []),
    projects: parseJson<ProjectItem[]>(profile.projectsJson, []),
    certificates: parseJson<CertificateItem[]>(profile.certificatesJson, []),
    languages: parseJson<LanguageItem[]>(profile.languagesJson, []),
    interests: parseJson<string[]>(profile.interestsJson, []),
  };
}

const CHECKS: Array<[string, string]> = [
  ['Add your full name', 'ضيف اسمك بالكامل'],
  ['Add a headline', 'ضيف عنوان مختصر'],
  ['Write a short professional summary', 'اكتب ملخص مهني قصير'],
  ['Add your location', 'ضيف مكانك'],
  ['Add a phone number', 'ضيف رقم موبايل'],
  ['Add education', 'ضيف تعليمك'],
  ['Add experience or a project', 'ضيف خبرة أو مشروع'],
  ['Add at least three skills', 'ضيف 3 مهارات على الأقل'],
  ['Create your first CV', 'اعمل أول سيرة'],
  ['Add a portfolio or profile link', 'ضيف رابط أعمال أو حساب مهني'],
];

export function completeness(user: User, data: ProfileData, extra: { skillCount: number; cvCount: number }, lang: 'en' | 'ar' = 'en'): { percent: number; missing: string[] } {
  const label = (i: number) => (lang === 'ar' ? CHECKS[i][1] : CHECKS[i][0]);
  const checks: Array<[boolean, string]> = [
    [Boolean(user.name), label(0)],
    [Boolean(user.headline), label(1)],
    [Boolean(user.summary && user.summary.length > 40), label(2)],
    [Boolean(user.location), label(3)],
    [Boolean(user.phone), label(4)],
    [data.education.length > 0, label(5)],
    [data.experience.length > 0 || data.projects.length > 0, label(6)],
    [extra.skillCount >= 3, label(7)],
    [extra.cvCount > 0, label(8)],
    [Boolean(user.linkedinUrl || user.githubUrl || user.portfolioUrl || user.websiteUrl), label(9)],
  ];
  const done = checks.filter(([ok]) => ok).length;
  return { percent: Math.round((done / checks.length) * 100), missing: checks.filter(([ok]) => !ok).map(([, label]) => label) };
}

export function cvFromProfile(user: User, data: ProfileData, skills: string[]): CvData {
  return {
    fullName: user.name,
    headline: user.headline ?? '',
    email: user.email,
    phone: user.phone ?? '',
    location: user.location ?? '',
    links: [user.linkedinUrl, user.githubUrl, user.portfolioUrl, user.websiteUrl].filter(Boolean) as string[],
    summary: user.summary ?? '',
    education: data.education.map((e): CvEducation => ({ school: e.school, degree: e.degree, field: e.field, start: e.start, end: e.end, grade: e.grade, details: e.details })),
    experience: data.experience.map((e): CvExperience => ({ company: e.company, role: e.role, location: e.location, start: e.start, end: e.end, current: e.current, bullets: e.bullets })),
    projects: data.projects.map((p): CvProject => ({ name: p.name, description: p.description, tech: p.tech, link: p.link })),
    skills,
    certificates: data.certificates.map((c): CvCertificate => ({ name: c.name, issuer: c.issuer, year: c.year })),
    languages: data.languages.map((l): CvLanguage => ({ name: l.name, level: l.level })),
    interests: data.interests,
  };
}

export function profileToPrompt(user: User, data: ProfileData, skills: Array<{ name: string; level: number; verified: boolean }>, certificates: string[]): string {
  const lines: string[] = [];
  lines.push(`Name: ${user.name}`);
  if (user.headline) lines.push(`Headline: ${user.headline}`);
  if (user.location) lines.push(`Location: ${user.location}`);
  if (user.summary) lines.push(`Summary: ${user.summary}`);
  if (skills.length) lines.push(`Skills: ${skills.map((s) => `${s.name} (level ${s.level}/5${s.verified ? ', assessed' : ''})`).join(', ')}`);
  if (certificates.length) lines.push(`CAREERX certificates: ${certificates.join(', ')}`);
  if (data.education.length) {
    lines.push('Education:');
    for (const e of data.education) lines.push(`- ${e.degree}${e.field ? ` in ${e.field}` : ''}, ${e.school} (${e.start}-${e.end})${e.grade ? `, grade ${e.grade}` : ''}`);
  }
  if (data.experience.length) {
    lines.push('Experience:');
    for (const e of data.experience) {
      lines.push(`- ${e.role} at ${e.company} (${e.start}-${e.current ? 'present' : e.end})${e.location ? `, ${e.location}` : ''}`);
      for (const b of e.bullets) lines.push(`  * ${b}`);
    }
  }
  if (data.projects.length) {
    lines.push('Projects:');
    for (const p of data.projects) lines.push(`- ${p.name}${p.tech ? ` [${p.tech}]` : ''}: ${p.description}${p.link ? ` (${p.link})` : ''}`);
  }
  if (data.languages.length) lines.push(`Languages: ${data.languages.map((l) => `${l.name} (${l.level})`).join(', ')}`);
  if (data.interests.length) lines.push(`Interests: ${data.interests.join(', ')}`);
  return lines.join('\n');
}
