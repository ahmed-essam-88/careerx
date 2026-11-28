import { describe, expect, it } from 'vitest';
import { scoreAssessment, type AssessmentQuestion } from '@/lib/assessment';

const questions: AssessmentQuestion[] = [
  { q: 'One?', options: ['a', 'b', 'c'], answer: 1 },
  { q: 'Two?', options: ['a', 'b'], answer: 0 },
  { q: 'Three?', options: ['a', 'b', 'c', 'd'], answer: 3 },
  { q: 'Four?', options: ['a', 'b'], answer: 1 },
];

describe('scoreAssessment', () => {
  it('scores a perfect attempt as 100 and passes it', () => {
    const result = scoreAssessment(questions, [1, 0, 3, 1], 70);
    expect(result.score).toBe(100);
    expect(result.correct).toBe(4);
    expect(result.passed).toBe(true);
    expect(result.answers.every((a) => a.correct)).toBe(true);
  });

  it('rounds partial scores and applies the pass mark', () => {
    const result = scoreAssessment(questions, [1, 0, 0, 1], 70);
    expect(result.score).toBe(75);
    expect(result.passed).toBe(true);
    expect(scoreAssessment(questions, [1, 0, 0, 0], 70).passed).toBe(false);
  });

  it('treats blank, missing and out-of-range answers as wrong', () => {
    const result = scoreAssessment(questions, [null, undefined, 9, -1], 70);
    expect(result.score).toBe(0);
    expect(result.answers.map((a) => a.chosen)).toEqual([-1, -1, -1, -1]);
  });

  it('never passes an empty assessment', () => {
    const result = scoreAssessment([], [], 70);
    expect(result).toMatchObject({ score: 0, total: 0, passed: false });
  });
});
