import { describe, expect, it } from 'vitest';
import { cvToPlainText, emptyCv, normaliseCv } from '@/lib/cv';

describe('normaliseCv', () => {
  it('fills missing fields from a partial object', () => {
    const cv = normaliseCv({ fullName: 'Ahmed Essam', skills: ['TypeScript'] });
    expect(cv.fullName).toBe('Ahmed Essam');
    expect(cv.skills).toEqual(['TypeScript']);
    expect(cv.education).toEqual([]);
    expect(cv.experience).toEqual([]);
    expect(cv.languages).toEqual([]);
  });

  it('survives junk input', () => {
    const cv = normaliseCv('not json');
    expect(cv).toEqual(emptyCv(''));
    expect(normaliseCv(null).fullName).toBe('');
  });

  it('keeps nested entries and drops wrong types', () => {
    const cv = normaliseCv({
      fullName: 'Sam',
      experience: [{ company: 'Acme', role: 'Dev', bullets: ['shipped a thing', 42] }],
      education: [{ school: 'Uni', degree: 'BSc' }],
      skills: 'nope',
    });
    expect(cv.experience).toHaveLength(1);
    expect(cv.experience[0].company).toBe('Acme');
    expect(cv.experience[0].bullets).toEqual(['shipped a thing']);
    expect(cv.education[0].degree).toBe('BSc');
    expect(cv.skills).toEqual([]);
  });
});

describe('cvToPlainText', () => {
  it('renders sections and skips empty ones', () => {
    const cv = normaliseCv({
      fullName: 'Ahmed Essam',
      headline: 'Backend engineer',
      email: 'a@example.com',
      summary: 'Builds APIs.',
      skills: ['Node', 'SQL'],
      experience: [{ company: 'Acme', role: 'Engineer', start: '2024', end: '2025', bullets: ['Cut latency 40%'] }],
    });
    const text = cvToPlainText(cv);
    expect(text).toContain('Ahmed Essam');
    expect(text).toContain('Backend engineer');
    expect(text).toContain('Cut latency 40%');
    expect(text).toContain('Node');
    expect(text).not.toContain('undefined');
    expect(text).not.toContain('EDUCATION');
  });
});
