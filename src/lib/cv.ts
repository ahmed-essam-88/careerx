export type CvEducation = { school: string; degree: string; field: string; start: string; end: string; grade: string; details: string };
export type CvExperience = { company: string; role: string; location: string; start: string; end: string; current: boolean; bullets: string[] };
export type CvProject = { name: string; description: string; tech: string; link: string };
export type CvCertificate = { name: string; issuer: string; year: string };
export type CvLanguage = { name: string; level: string };

export type CvData = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
  summary: string;
  education: CvEducation[];
  experience: CvExperience[];
  projects: CvProject[];
  skills: string[];
  certificates: CvCertificate[];
  languages: CvLanguage[];
  interests: string[];
};

export const CV_TEMPLATES = [
  { id: 'modern', name: 'Modern', description: 'Colour accent, clean two-column header.' },
  { id: 'classic', name: 'Classic', description: 'Serif, ATS-friendly single column.' },
  { id: 'compact', name: 'Compact', description: 'Dense layout for experienced candidates.' },
] as const;

export type CvTemplateId = (typeof CV_TEMPLATES)[number]['id'];

export const emptyCv = (name = ''): CvData => ({
  fullName: name,
  headline: '',
  email: '',
  phone: '',
  location: '',
  links: [],
  summary: '',
  education: [],
  experience: [],
  projects: [],
  skills: [],
  certificates: [],
  languages: [],
  interests: [],
});

export function normaliseCv(raw: unknown): CvData {
  const base = emptyCv();
  if (!raw || typeof raw !== 'object') return base;
  const v = raw as Partial<CvData>;
  return {
    fullName: String(v.fullName ?? ''),
    headline: String(v.headline ?? ''),
    email: String(v.email ?? ''),
    phone: String(v.phone ?? ''),
    location: String(v.location ?? ''),
    links: Array.isArray(v.links) ? v.links.map(String).filter(Boolean).slice(0, 6) : [],
    summary: String(v.summary ?? ''),
    education: Array.isArray(v.education) ? (v.education as CvEducation[]).slice(0, 8) : [],
    experience: Array.isArray(v.experience)
      ? (v.experience as CvExperience[]).map((e) => ({ ...e, bullets: Array.isArray(e.bullets) ? e.bullets.filter(Boolean).slice(0, 10) : [] })).slice(0, 10)
      : [],
    projects: Array.isArray(v.projects) ? (v.projects as CvProject[]).slice(0, 8) : [],
    skills: Array.isArray(v.skills) ? v.skills.map(String).filter(Boolean).slice(0, 40) : [],
    certificates: Array.isArray(v.certificates) ? (v.certificates as CvCertificate[]).slice(0, 10) : [],
    languages: Array.isArray(v.languages) ? (v.languages as CvLanguage[]).slice(0, 8) : [],
    interests: Array.isArray(v.interests) ? v.interests.map(String).filter(Boolean).slice(0, 12) : [],
  };
}

export function cvToPlainText(cv: CvData): string {
  const lines: string[] = [];
  lines.push(cv.fullName);
  if (cv.headline) lines.push(cv.headline);
  lines.push([cv.email, cv.phone, cv.location, ...cv.links].filter(Boolean).join(' | '));
  if (cv.summary) lines.push('', 'SUMMARY', cv.summary);
  if (cv.experience.length) {
    lines.push('', 'EXPERIENCE');
    for (const e of cv.experience) {
      lines.push(`${e.role} - ${e.company}${e.location ? `, ${e.location}` : ''} (${e.start} - ${e.current ? 'Present' : e.end})`);
      for (const b of e.bullets) lines.push(`- ${b}`);
    }
  }
  if (cv.education.length) {
    lines.push('', 'EDUCATION');
    for (const e of cv.education) lines.push(`${e.degree}${e.field ? ` in ${e.field}` : ''} - ${e.school} (${e.start} - ${e.end})${e.grade ? `, ${e.grade}` : ''}`);
  }
  if (cv.projects.length) {
    lines.push('', 'PROJECTS');
    for (const p of cv.projects) lines.push(`${p.name}${p.tech ? ` (${p.tech})` : ''}: ${p.description}${p.link ? ` ${p.link}` : ''}`);
  }
  if (cv.skills.length) lines.push('', 'SKILLS', cv.skills.join(', '));
  if (cv.certificates.length) {
    lines.push('', 'CERTIFICATES');
    for (const c of cv.certificates) lines.push(`${c.name} - ${c.issuer}${c.year ? ` (${c.year})` : ''}`);
  }
  if (cv.languages.length) lines.push('', 'LANGUAGES', cv.languages.map((l) => `${l.name} (${l.level})`).join(', '));
  if (cv.interests.length) lines.push('', 'INTERESTS', cv.interests.join(', '));
  return lines.join('\n');
}
