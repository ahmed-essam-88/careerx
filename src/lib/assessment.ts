export type AssessmentQuestion = { q: string; options: string[]; answer: number; explain?: string };
export type AssessmentAnswer = { question: number; chosen: number; correct: boolean };

export type AssessmentResult = {
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  answers: AssessmentAnswer[];
};

/** Grades an assessment. A blank or out-of-range choice counts as wrong. */
export function scoreAssessment(
  questions: AssessmentQuestion[],
  chosen: Array<number | null | undefined>,
  passScore = 70,
): AssessmentResult {
  const total = questions.length;
  const answers: AssessmentAnswer[] = questions.map((q, index) => {
    const pick = chosen[index];
    const valid = typeof pick === 'number' && Number.isInteger(pick) && pick >= 0 && pick < q.options.length;
    const value = valid ? (pick as number) : -1;
    return { question: index, chosen: value, correct: value === q.answer };
  });
  const correct = answers.filter((a) => a.correct).length;
  const score = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { score, correct, total, passed: total > 0 && score >= passScore, answers };
}
