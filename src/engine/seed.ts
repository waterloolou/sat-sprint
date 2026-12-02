// Seed priors for the student's skills from real score reports.
//
// Score <-> accuracy mapping (documented, shared with the score projection):
// a piecewise-linear table approximating the fraction of questions answered
// correctly that a section score (200–800 scale; PSAT uses the same vertical
// scale, capped at 760) corresponds to.

import type { DomainId, SkillId, SkillStat, UserState } from '../types';
import { SKILLS, SKILL_BY_ID } from './skills';

export const STATE_VERSION = 1;

/** [scaled score, expected accuracy] — monotone, used in both directions. */
export const SCORE_ACCURACY_TABLE: ReadonlyArray<readonly [number, number]> = [
  [200, 0.08],
  [300, 0.18],
  [400, 0.3],
  [500, 0.47],
  [600, 0.65],
  [650, 0.745],
  [700, 0.84],
  [750, 0.92],
  [800, 1.0],
];

export function scoreToAccuracy(score: number): number {
  const t = SCORE_ACCURACY_TABLE;
  if (score <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    if (score <= t[i][0]) {
      const [s0, a0] = t[i - 1];
      const [s1, a1] = t[i];
      return a0 + ((score - s0) / (s1 - s0)) * (a1 - a0);
    }
  }
  return t[t.length - 1][1];
}

export function accuracyToScore(acc: number): number {
  const t = SCORE_ACCURACY_TABLE;
  if (acc <= t[0][1]) return t[0][0];
  for (let i = 1; i < t.length; i++) {
    if (acc <= t[i][1]) {
      const [s0, a0] = t[i - 1];
      const [s1, a1] = t[i];
      return s0 + ((acc - a0) / (a1 - a0)) * (s1 - s0);
    }
  }
  return t[t.length - 1][0];
}

export interface SkillSample {
  correct: number;
  total: number;
  avgSec: number; // average seconds per question (0 if no questions)
}

export const PSAT_PROFILE = {
  psat: {
    name: 'PSAT/NMSQT',
    date: '2026-10',
    total: 1260,
    rw: 610,
    math: 650,
    scale: [160, 760] as const,
    domains: {
      information_ideas: [550, 600],
      craft_structure: [680, 760],
      expression_ideas: [610, 670],
      standard_english: [490, 540],
      algebra: [610, 670],
      advanced_math: [680, 760],
      psda: [680, 760],
      geometry_trig: [610, 670],
    } as Record<DomainId, readonly [number, number]>,
  },
  sandweiss: {
    name: 'Sandweiss practice SAT',
    date: '2026-10-17',
    total: 1130,
    rw: 470,
    math: 660,
    skills: {
      central_ideas: { correct: 2, total: 5, avgSec: 49 },
      evidence_textual: { correct: 3, total: 4, avgSec: 70 },
      evidence_quantitative: { correct: 4, total: 5, avgSec: 79 },
      inferences: { correct: 1, total: 2, avgSec: 77 },
      words_in_context: { correct: 9, total: 10, avgSec: 52 },
      text_structure_purpose: { correct: 3, total: 5, avgSec: 70 },
      cross_text: { correct: 0, total: 0, avgSec: 0 },
      rhetorical_synthesis: { correct: 2, total: 5, avgSec: 54 },
      transitions: { correct: 3, total: 5, avgSec: 35 },
      boundaries: { correct: 3, total: 5, avgSec: 25 },
      form_structure_sense: { correct: 5, total: 8, avgSec: 36 },
      linear_eq_one_var: { correct: 2, total: 2, avgSec: 355 },
      linear_eq_two_var: { correct: 4, total: 4, avgSec: 88 },
      linear_functions: { correct: 3, total: 3, avgSec: 47 },
      systems_linear: { correct: 2, total: 3, avgSec: 102 },
      linear_inequalities: { correct: 2, total: 2, avgSec: 49 },
      equivalent_expressions: { correct: 2, total: 2, avgSec: 77 },
      nonlinear_equations: { correct: 6, total: 6, avgSec: 95 },
      nonlinear_functions: { correct: 6, total: 7, avgSec: 42 },
      ratios_rates_units: { correct: 0, total: 2, avgSec: 194 },
      percentages: { correct: 1, total: 1, avgSec: 19 },
      one_var_data: { correct: 1, total: 2, avgSec: 102 },
      two_var_data: { correct: 1, total: 1, avgSec: 56 },
      probability: { correct: 0, total: 1, avgSec: 31 },
      sample_stats_moe: { correct: 0, total: 1, avgSec: 76 },
      evaluating_claims: { correct: 0, total: 0, avgSec: 0 },
      area_volume: { correct: 1, total: 2, avgSec: 190 },
      lines_angles_triangles: { correct: 2, total: 2, avgSec: 30 },
      right_triangles_trig: { correct: 0, total: 2, avgSec: 110 },
      circles: { correct: 1, total: 1, avgSec: 37 },
    } as Record<SkillId, SkillSample>,
  },
  paceTargets: { rw: 71, math: 95 },
  goal: { total: 1550, by: '2027-05', dailyQuestions: 15 },
} as const;

/** Weight of the PSAT domain prior, in pseudo-questions (strong). */
export const PSAT_PRIOR_WEIGHT = 12;
/** Each Sandweiss question counts as this many pseudo-questions (weak). */
export const SANDWEISS_WEIGHT = 0.5;

/** Accuracy implied by the midpoint of a PSAT domain band. */
export function psatDomainAccuracy(domain: DomainId): number {
  const [lo, hi] = PSAT_PROFILE.psat.domains[domain];
  return scoreToAccuracy((lo + hi) / 2);
}

/**
 * Beta-style blend: PSAT domain accuracy acts as a prior worth
 * PSAT_PRIOR_WEIGHT questions; Sandweiss results add SANDWEISS_WEIGHT per question.
 */
export function priorMastery(skill: SkillId): number {
  const meta = SKILL_BY_ID[skill];
  const p = psatDomainAccuracy(meta.domain);
  const s = PSAT_PROFILE.sandweiss.skills[skill];
  const m =
    (PSAT_PRIOR_WEIGHT * p + SANDWEISS_WEIGHT * s.correct) /
    (PSAT_PRIOR_WEIGHT + SANDWEISS_WEIGHT * s.total);
  return Math.round(m * 1000) / 1000;
}

/**
 * Pace flag: 'slow' when avg time > 1.4× target; 'rushed' when avg time
 * < 0.75× target while accuracy < 80% (fast + misses = careless).
 */
export function paceFlag(avgSec: number, targetSec: number, accuracy: number): 'ok' | 'slow' | 'rushed' {
  if (!(avgSec > 0)) return 'ok';
  if (avgSec > 1.4 * targetSec) return 'slow';
  if (avgSec < 0.75 * targetSec && accuracy < 0.8) return 'rushed';
  return 'ok';
}

export function createInitialState(now: number = Date.now()): UserState {
  const skills: Partial<Record<SkillId, SkillStat>> = {};
  for (const meta of SKILLS) {
    const s = PSAT_PROFILE.sandweiss.skills[meta.id];
    const mastery = priorMastery(meta.id);
    const stat: SkillStat = { attempts: 0, correct: 0, totalMs: 0, mastery };
    if (s.total > 0) {
      stat.emaMs = s.avgSec * 1000;
      stat.pace = paceFlag(s.avgSec, meta.targetSec, s.total >= 2 ? s.correct / s.total : mastery);
    } else {
      stat.pace = 'ok';
    }
    skills[meta.id] = stat;
  }
  return {
    version: STATE_VERSION,
    createdAt: now,
    xp: 0,
    streak: 0,
    bestStreak: 0,
    freezes: 1,
    dailyGoal: PSAT_PROFILE.goal.dailyQuestions,
    attempts: [],
    skills,
    review: [],
    seenQids: [],
    badges: [],
    completedDays: [],
  };
}
