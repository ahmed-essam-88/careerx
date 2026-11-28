import { describe, expect, it } from 'vitest';
import { csvToList, formatMoney, initials, listToCsv, parseJson, randomCode, slugify, truncate } from '@/lib/utils';

describe('utils', () => {
  it('slugifies labels', () => {
    expect(slugify('  Senior Backend Engineer ')).toBe('senior-backend-engineer');
    expect(slugify('C++ / Rust & Go')).toBe('c-rust-go');
  });

  it('round-trips csv lists', () => {
    expect(csvToList('a, b ,,c')).toEqual(['a', 'b', 'c']);
    expect(csvToList(null)).toEqual([]);
    expect(listToCsv(['a', 'b'])).toBe('a,b');
    expect(csvToList(listToCsv(['a', 'b']))).toEqual(['a', 'b']);
  });

  it('parses json with a fallback instead of throwing', () => {
    expect(parseJson<number[]>('[1,2]', [])).toEqual([1, 2]);
    expect(parseJson<number[]>('{oops', [])).toEqual([]);
    expect(parseJson<number[]>(null, [])).toEqual([]);
  });

  it('formats money in minor units', () => {
    expect(formatMoney(24900, 'EGP')).toContain('249');
    expect(formatMoney(0, 'EGP')).toContain('0');
  });

  it('builds initials, codes and truncation', () => {
    expect(initials('Ahmed Essam')).toBe('AE');
    expect(randomCode('CX-')).toMatch(/^CX-[A-Z0-9]{6,}$/);
    expect(truncate('abcdefghij', 4)).toBe('abc…');
    expect(truncate('abc', 10)).toBe('abc');
  });
});
