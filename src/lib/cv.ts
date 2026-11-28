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

const str = (v: unknown, max = 400) => (typeof v === 'string' ? v.slice(0, max) : v == null ? '' : String(v).slice(0, max));
const strList = (v: unknown, max: number, maxLen = 300) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map((x) => str(x, maxLen)).slice(0, max) : [];
const objList = <T,>(v: unknown, max: number, map: (item: Record<string, unknown>) => T): T[] =>
  Array.isArray(v) ? v.filter((x) => x && typeof x === 'object').slice(0, max).map((x) => map(x as Record<string, unknown>)) : [];

/** Coerces untrusted input (AI output, form JSON) into a CvData with only strings and arrays. */
export function normaliseCv(raw: unknown): CvData {
  if (!raw || typeof raw !== 'object') return emptyCv();
  const v = raw as Record<string, unknown>;
  return {
    fullName: str(v.fullName, 120),
    headline: str(v.headline, 160),
    email: str(v.email, 160),
    phone: str(v.phone, 60),
    location: str(v.location, 120),
    links: strList(v.links, 6),
    summary: str(v.summary, 2000),
    education: objList<CvEducation>(v.education, 8, (e) => ({
      school: str(e.school, 160), degree: str(e.degree, 160), field: str(e.field, 160),
      start: str(e.start, 40), end: str(e.end, 40), grade: str(e.grade, 80), details: str(e.details, 600),
    })),
    experience: objList<CvExperience>(v.experience, 10, (e) => ({
      company: str(e.company, 160), role: str(e.role, 160), location: str(e.location, 120),
      start: str(e.start, 40), end: str(e.end, 40), current: Boolean(e.current), bullets: strList(e.bullets, 10),
    })),
    projects: objList<CvProject>(v.projects, 8, (item) => ({
      name: str(item.name, 160), description: str(item.description, 800), tech: str(item.tech, 200), link: str(item.link, 300),
    })),
    skills: strList(v.skills, 40, 60),
    certificates: objList<CvCertificate>(v.certificates, 10, (c) => ({
      name: str(c.name, 200), issuer: str(c.issuer, 160), year: str(c.year, 20),
    })),
    languages: objList<CvLanguage>(v.languages, 8, (l) => ({ name: str(l.name, 80), level: str(l.level, 80) })),
    interests: strList(v.interests, 12, 80),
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
