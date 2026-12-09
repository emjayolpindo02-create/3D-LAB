import { RuleAssessmentQuestion } from './rulesData';

export const ASSESSMENT_SAMPLE_COUNT = 10;

function fisherYates<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Deterministic option ordering:
 * - Single words or formulas (no whitespace): alphabetical order.
 * - Multi-word phrases (contains whitespace): shortest to longest length (alphabetical tie-breaker).
 */
export function sortOptionsForValidator(options: readonly string[]): string[] {
  const trimmed = options.map((opt) => opt.trim());
  const hasPhrases = trimmed.some((opt) => /\s/.test(opt));

  return [...trimmed].sort((a, b) => {
    if (hasPhrases) {
      const lenDiff = a.length - b.length;
      if (lenDiff !== 0) return lenDiff;
    }
    return a.localeCompare(b, 'en', { sensitivity: 'base' }) || a.localeCompare(b, 'en');
  });
}

/**
 * Samples `count` (default 10) unique questions from a rule's assessment pool in shuffled order,
 * while preserving deterministic validator ordering on each question's 4 choices.
 */
export function shuffleAssessmentQuestions(
  questions: readonly RuleAssessmentQuestion[],
  rng: () => number = Math.random,
  count: number = ASSESSMENT_SAMPLE_COUNT,
): RuleAssessmentQuestion[] {
  const sampleSize = Math.min(count, questions.length);
  return fisherYates(questions, rng)
    .slice(0, sampleSize)
    .map((q) => ({
      ...q,
      options: sortOptionsForValidator(q.options),
    }));
}
