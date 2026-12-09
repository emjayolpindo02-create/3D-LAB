import { NOMENCLATURE_RULES, NomenclatureRule } from './rulesData';
import { RuleStatusItem } from './appsScriptClient';

export function computeStudentLevel(passedCount: number): number {
  return Math.max(1, Math.min(9, Math.floor(passedCount) + 1));
}

export function getPassedRuleCount(ruleStatusMap: Record<number, RuleStatusItem>): number {
  return NOMENCLATURE_RULES.filter((r) => Boolean(ruleStatusMap[r.id]?.passed)).length;
}

export function getUnlockedRuleCount(
  ruleStatusMap: Record<number, RuleStatusItem>,
  isSignedIn: boolean,
): number {
  return NOMENCLATURE_RULES.filter((r) => {
    if (!isSignedIn) return r.id === 1;
    return !(ruleStatusMap[r.id]?.locked ?? r.id !== 1);
  }).length;
}

/**
 * Returns the current unlocked subtopic to feature on the "NEW" tag near the professor.
 * Prioritizes the first unlocked rule that has not been passed yet; if all unlocked rules
 * are passed, falls back to the highest unlocked rule.
 */
export function getCurrentUnlockedRule(
  ruleStatusMap: Record<number, RuleStatusItem>,
  isSignedIn: boolean,
): NomenclatureRule {
  const unlockedRules = NOMENCLATURE_RULES.filter((r) => {
    if (!isSignedIn) return r.id === 1;
    return !(ruleStatusMap[r.id]?.locked ?? r.id !== 1);
  });

  const nextUnpassed = unlockedRules.find((r) => !ruleStatusMap[r.id]?.passed);
  if (nextUnpassed) return nextUnpassed;

  return unlockedRules[unlockedRules.length - 1] ?? NOMENCLATURE_RULES[0];
}

export function getProfessorMessages(
  studentName: string | null,
  passedCount: number,
  currentRule: NomenclatureRule,
): string[] {
  const displayName = studentName?.trim() || 'Chemist';

  const progressGreeting =
    passedCount === 0
      ? `Welcome, ${displayName}! Ready to name some compounds? Start with Rule ${currentRule.id}: ${currentRule.title}!`
      : passedCount >= 8
        ? `Bravo, ${displayName}! You passed all 8 of 8 rules — you are an IUPAC Nomenclature Master!`
        : `Great work, ${displayName}! You've passed ${passedCount} of 8 rules. Up next: Rule ${currentRule.id} (${currentRule.title})!`;

  return [
    progressGreeting,
    'Tip: Use the Criss-Cross method to swap ion charges into subscripts and keep formulas balanced!',
    'IUPAC Reminder: For variable metals like Fe or Pb, always put the Stock Roman numeral name first.',
    `Next Challenge: Open Rule ${currentRule.id} (${currentRule.title}) in the 3D Lab or take its 10-item quiz!`,
  ];
}
