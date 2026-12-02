import type { SkillId, UserState } from '../types';
import { questionsForSkill } from '../data/bank';

/** Pick `n` questions for an on-demand skill drill: unseen first, difficulty near current mastery. */
export function pickSkillDrill(state: UserState, skill: SkillId, n = 10): string[] {
  const pool = questionsForSkill(skill);
  if (!pool.length) return [];
  const seen = new Set(state.seenQids);
  const mastery = state.skills[skill]?.mastery ?? 0.5;
  const targetDiff = mastery < 0.45 ? 1 : mastery < 0.75 ? 2 : 3;
  const scored = pool.map((q) => ({
    id: q.id,
    score: (seen.has(q.id) ? 10 : 0) + Math.abs(q.difficulty - targetDiff) * 2 + Math.random() * 1.5,
  }));
  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, n).map((x) => x.id);
}

/** Most-recent missed questions that haven't been answered correctly since. */
export function missedQids(state: UserState): { qid: string; at: number; fixed: boolean }[] {
  const last = new Map<string, { at: number; correct: boolean; everMissed: boolean; missAt: number }>();
  for (const a of state.attempts) {
    const prev = last.get(a.qid);
    last.set(a.qid, {
      at: a.at,
      correct: a.correct,
      everMissed: (prev?.everMissed ?? false) || !a.correct,
      missAt: !a.correct ? a.at : prev?.missAt ?? 0,
    });
  }
  return [...last.entries()]
    .filter(([, v]) => v.everMissed)
    .map(([qid, v]) => ({ qid, at: v.missAt, fixed: v.correct }))
    .sort((a, b) => b.at - a.at);
}

export function pickReviewSet(state: UserState, n = 10): string[] {
  return missedQids(state)
    .filter((m) => !m.fixed)
    .slice(0, n)
    .map((m) => m.qid);
}
