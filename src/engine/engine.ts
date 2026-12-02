// Adaptive engine — pure functions, no React Native imports.

import type {
  Attempt,
  Difficulty,
  DomainId,
  Question,
  ReviewItem,
  Section,
  SkillId,
  SkillStat,
  UserState,
} from '../types';
import { DOMAINS, SECTION_PACE, SKILLS, SKILL_BY_ID, SKILL_IDS, skillsInDomain } from './skills';
import { accuracyToScore, PSAT_PROFILE, priorMastery } from './seed';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const MAX_ATTEMPTS_LOG = 5000;
export const REVIEW_LADDER = [1, 3, 7, 16, 35] as const;
export const MAX_REVIEWS_PER_DAY = 4;
/** Review queue is bounded: past this, the stalest (oldest-due) items are dropped. */
export const MAX_REVIEW_QUEUE = 150;
export const MAX_PER_SKILL_PER_DAY = 4;
export const MAX_FREEZES = 3;
/** A skill not practised for this many days gets a maintenance slot. */
export const MAINTENANCE_DAYS = 10;
export const MAINTENANCE_SLOTS = 2;
/** Expected success rate we aim new questions at (desirable difficulty). */
export const TARGET_SUCCESS = 0.7;

/** Difficulty shifts expected success relative to skill mastery. */
export const DIFFICULTY_ADJ: Record<Difficulty, number> = { 1: 0.15, 2: 0, 3: -0.18 };
const XP_BASE: Record<Difficulty, number> = { 1: 10, 2: 15, 3: 20 };
const DAY_MS = 86_400_000;

// ---------------------------------------------------------------------------
// Day helpers (LOCAL time)
// ---------------------------------------------------------------------------

const pad = (n: number) => (n < 10 ? '0' + n : '' + n);

/** YYYY-MM-DD in the device's local time zone. */
export function dayString(date: Date | number = new Date()): string {
  const d = typeof date === 'number' ? new Date(date) : date;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function dayIndex(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}

/** Whole days from a to b (b − a). */
export function daysBetween(a: string, b: string): number {
  return dayIndex(b) - dayIndex(a);
}

export function addDays(day: string, n: number): string {
  const d = new Date((dayIndex(day) + n) * DAY_MS);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

// ---------------------------------------------------------------------------
// Small utilities
// ---------------------------------------------------------------------------

const clamp = (x: number, lo: number, hi: number) => (x < lo ? lo : x > hi ? hi : x);

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getSkillStat(state: UserState, skill: SkillId): SkillStat {
  return state.skills[skill] ?? { attempts: 0, correct: 0, totalMs: 0, mastery: priorMastery(skill) };
}

/** Expected probability of answering a question of difficulty d at mastery m. */
export function expectedSuccess(m: number, d: Difficulty): number {
  return clamp(m + DIFFICULTY_ADJ[d], 0.05, 0.98);
}

function computePace(stat: SkillStat, skill: SkillId): 'ok' | 'slow' | 'rushed' {
  const ema = stat.emaMs;
  if (!ema) return 'ok';
  const ratio = ema / 1000 / SKILL_BY_ID[skill].targetSec;
  if (ratio > 1.4) return 'slow';
  if (ratio < 0.75 && stat.mastery < 0.8) return 'rushed';
  return 'ok';
}

/** Multiplier on drill weight for pace problems (slow up to 1.6×, rushed 1.3×). */
function paceFactor(stat: SkillStat, skill: SkillId): number {
  const pace = stat.pace ?? 'ok';
  if (pace === 'slow') {
    const ratio = (stat.emaMs ?? 0) / 1000 / SKILL_BY_ID[skill].targetSec;
    return 1 + 0.6 * clamp(ratio - 1, 0, 1);
  }
  if (pace === 'rushed') return 1.3;
  return 1;
}

// ---------------------------------------------------------------------------
// Badges & levels
// ---------------------------------------------------------------------------

export interface BadgeDef {
  id: string;
  label: string;
  emoji: string;
  description: string;
}

export const BADGES: BadgeDef[] = [
  { id: 'first-day', label: 'First Sprint', emoji: '🎉', description: 'Finish your first daily set.' },
  { id: 'streak-3', label: 'Warming Up', emoji: '🔥', description: '3-day streak.' },
  { id: 'streak-7', label: 'On Fire', emoji: '⚡', description: '7-day streak.' },
  { id: 'streak-30', label: 'Unstoppable', emoji: '🏆', description: '30-day streak.' },
  { id: 'streak-100', label: 'Centurion', emoji: '💯', description: '100-day streak.' },
  { id: 'freeze-saver', label: 'Saved by the Ice', emoji: '🧊', description: 'A streak freeze rescued your streak.' },
  { id: 'perfect-day', label: 'Flawless', emoji: '🎯', description: 'Every question in a daily set right on the first try.' },
  { id: 'speed-demon', label: 'Speed Demon', emoji: '🏎️', description: 'A daily set at ≥80% accuracy in under 75% of target time.' },
  { id: 'century', label: 'Century', emoji: '💪', description: 'Answer 100 questions.' },
  { id: 'thousand-club', label: 'Thousand Club', emoji: '🧠', description: 'Answer 1,000 questions.' },
  { id: 'comeback-kid', label: 'Comeback Kid', emoji: '🔁', description: 'Fix 10 questions you had missed.' },
  { id: 'grammar-guru', label: 'Grammar Guru', emoji: '✍️', description: 'Boundaries and Form/Structure/Sense mastery above 85%.' },
  { id: 'word-wizard', label: 'Word Wizard', emoji: '📚', description: 'Words in Context mastery above 90%.' },
  { id: 'info-sleuth', label: 'Info Sleuth', emoji: '🔍', description: 'Every Information & Ideas skill above 85%.' },
  { id: 'algebra-ace', label: 'Algebra Ace', emoji: '🧮', description: 'Every Algebra skill above 85%.' },
  { id: 'data-detective', label: 'Data Detective', emoji: '📊', description: 'Every Problem-Solving & Data skill above 85%.' },
  { id: 'geometry-genius', label: 'Geometry Genius', emoji: '📐', description: 'Every Geometry & Trig skill above 85%.' },
  { id: 'level-10', label: 'Double Digits', emoji: '🚀', description: 'Reach level 10.' },
  { id: 'projected-1400', label: '1400 Club', emoji: '📈', description: 'Projected score reaches 1400.' },
  { id: 'projected-1550', label: 'Goal Getter', emoji: '🌟', description: 'Projected score reaches 1550.' },
];

export const BADGE_BY_ID: Record<string, BadgeDef> = Object.fromEntries(BADGES.map((b) => [b.id, b]));

const LEVEL_TITLES = [
  'Pencil Sharpener',
  'Bubble Filler',
  'Scratch-Paper Scribbler',
  'Comma Wrangler',
  'Desmos Apprentice',
  'Passage Pilot',
  'Ratio Ranger',
  'Semicolon Samurai',
  'Equation Tamer',
  'Trig Trickster',
  'Evidence Hunter',
  'Curve Wrecker',
  '1400 Club',
  'Module-2 Monster',
  'Hard-Module Hero',
  'Score Sniper',
  '1500 Club',
  'Test-Day Titan',
  '1550 Contender',
  'Perfect-Score Phantom',
];

/** XP needed to go from level L to L+1: 200, 300, 400, ... */
const xpForLevel = (level: number) => 200 + 100 * (level - 1);

export function levelFromXp(xp: number): { level: number; title: string; intoLevel: number; forLevel: number } {
  let level = 1;
  let rest = Math.max(0, Math.floor(xp));
  while (rest >= xpForLevel(level)) {
    rest -= xpForLevel(level);
    level++;
  }
  return {
    level,
    title: LEVEL_TITLES[Math.min(Math.floor((level - 1) / 2), LEVEL_TITLES.length - 1)],
    intoLevel: rest,
    forLevel: xpForLevel(level),
  };
}

interface DayContext {
  day: string;
  usedFreeze?: boolean;
}

function evaluateBadges(state: UserState, ctx?: DayContext): string[] {
  const have = new Set(state.badges);
  const earn = (id: string, cond: boolean) => {
    if (cond && !have.has(id)) have.add(id);
  };
  const m = (s: SkillId) => getSkillStat(state, s).mastery;
  const allAbove = (domain: DomainId, t: number) => skillsInDomain(domain).every((s) => m(s.id) > t);
  const totalAnswered = SKILL_IDS.reduce((a, s) => a + getSkillStat(state, s).attempts, 0);

  earn('century', totalAnswered >= 100);
  earn('thousand-club', totalAnswered >= 1000);
  earn('grammar-guru', m('boundaries') > 0.85 && m('form_structure_sense') > 0.85);
  earn('word-wizard', m('words_in_context') > 0.9);
  earn('info-sleuth', allAbove('information_ideas', 0.85));
  earn('algebra-ace', allAbove('algebra', 0.85));
  earn('data-detective', allAbove('psda', 0.85));
  earn('geometry-genius', allAbove('geometry_trig', 0.85));
  earn('level-10', levelFromXp(state.xp).level >= 10);

  if (ctx) {
    earn('first-day', true);
    earn('streak-3', state.streak >= 3);
    earn('streak-7', state.streak >= 7);
    earn('streak-30', state.streak >= 30);
    earn('streak-100', state.streak >= 100);
    earn('freeze-saver', !!ctx.usedFreeze);

    // Day-level badges: first attempt of each question on that day.
    const firstByQ = new Map<string, Attempt>();
    for (let i = state.attempts.length - 1; i >= 0; i--) {
      const a = state.attempts[i];
      const d = dayString(a.at);
      if (d < ctx.day) break;
      if (d === ctx.day) firstByQ.set(a.qid, a); // walking backwards → ends on earliest
    }
    const dayAttempts = [...firstByQ.values()];
    const goal = Math.min(state.dailyGoal, state.today?.day === ctx.day ? state.today.qids.length : state.dailyGoal);
    if (dayAttempts.length >= Math.max(1, goal)) {
      const correct = dayAttempts.filter((a) => a.correct).length;
      earn('perfect-day', correct === dayAttempts.length);
      const pace =
        dayAttempts.reduce((acc, a) => acc + a.ms / 1000 / SKILL_BY_ID[a.skill].targetSec, 0) / dayAttempts.length;
      earn('speed-demon', correct / dayAttempts.length >= 0.8 && pace <= 0.75);
    }

    // Comeback: questions with a correct attempt after an earlier miss.
    if (!have.has('comeback-kid')) {
      const missed = new Set<string>();
      const fixed = new Set<string>();
      for (const a of state.attempts) {
        if (!a.correct) missed.add(a.qid);
        else if (missed.has(a.qid)) fixed.add(a.qid);
      }
      earn('comeback-kid', fixed.size >= 10);
    }

    const proj = projectScores(state);
    earn('projected-1400', proj.total >= 1400);
    earn('projected-1550', proj.total >= 1550);
  }
  return have.size === state.badges.length ? state.badges : [...have];
}

// ---------------------------------------------------------------------------
// recordAttempt
// ---------------------------------------------------------------------------

/** Mastery learning rate: larger while a skill has few in-app attempts. */
function learningRate(attempts: number): number {
  return 0.03 + 0.08 / (1 + attempts / 10);
}

export function recordAttempt(
  state: UserState,
  q: Question,
  correct: boolean,
  ms: number,
  chosen?: string,
  now: number = Date.now(),
): UserState {
  const today = dayString(now);
  const meta = SKILL_BY_ID[q.skill];
  const cleanMs = clamp(Math.round(ms), 0, 600_000);
  const targetMs = meta.targetSec * 1000;

  // Attempts log
  const attempt: Attempt = { qid: q.id, skill: q.skill, correct, ms: cleanMs, at: now };
  if (chosen !== undefined) attempt.chosen = chosen;
  const prevAttempts = state.attempts;
  const attempts =
    prevAttempts.length >= MAX_ATTEMPTS_LOG
      ? [...prevAttempts.slice(prevAttempts.length - MAX_ATTEMPTS_LOG + 1), attempt]
      : [...prevAttempts, attempt];

  // Skill stat + mastery (Elo-like against difficulty-adjusted expectation)
  const prev = getSkillStat(state, q.skill);
  const slow = correct && cleanMs > 1.5 * targetMs;
  const score = correct ? (slow ? 0.85 : 1) : 0;
  const expected = expectedSuccess(prev.mastery, q.difficulty);
  const mastery = clamp(prev.mastery + learningRate(prev.attempts) * (score - expected), 0.02, 0.97);
  const stat: SkillStat = {
    ...prev,
    attempts: prev.attempts + 1,
    correct: prev.correct + (correct ? 1 : 0),
    totalMs: prev.totalMs + cleanMs,
    mastery: Math.round(mastery * 10000) / 10000,
    lastSeen: now,
    emaMs: prev.emaMs ? Math.round(0.8 * prev.emaMs + 0.2 * cleanMs) : cleanMs,
  };
  stat.pace = computePace(stat, q.skill);

  // Review queue
  let review: ReviewItem[];
  const idx = state.review.findIndex((r) => r.qid === q.id);
  if (!correct) {
    const item: ReviewItem =
      idx >= 0
        ? { ...state.review[idx], interval: 1, dueDay: addDays(today, 1), lapses: state.review[idx].lapses + 1 }
        : { qid: q.id, interval: 1, dueDay: addDays(today, 1), lapses: 0 };
    review = idx >= 0 ? state.review.map((r, i) => (i === idx ? item : r)) : [...state.review, item];
  } else if (idx >= 0 && state.review[idx].dueDay <= today) {
    const cur = state.review[idx];
    const step = REVIEW_LADDER.findIndex((x) => x > cur.interval);
    if (step < 0) review = state.review.filter((_, i) => i !== idx); // graduated
    else
      review = state.review.map((r, i) =>
        i === idx ? { ...r, interval: REVIEW_LADDER[step], dueDay: addDays(today, REVIEW_LADDER[step]) } : r,
      );
  } else {
    review = state.review;
  }
  if (review.length > MAX_REVIEW_QUEUE) {
    review = [...review]
      .sort((a, b) => (a.dueDay < b.dueDay ? 1 : a.dueDay > b.dueDay ? -1 : 0))
      .slice(0, MAX_REVIEW_QUEUE);
  }

  // Seen list
  const seenQids = state.seenQids.includes(q.id) ? state.seenQids : [...state.seenQids, q.id];

  // XP: base by difficulty (+speed bonus under target) × small streak multiplier
  let gained = correct ? XP_BASE[q.difficulty] + (cleanMs <= targetMs ? 5 : 0) : 2;
  gained = Math.round(gained * (1 + Math.min(state.streak, 30) * 0.01));

  // Today's progress: count each question in today's set once
  let todayState = state.today;
  if (todayState && todayState.day === today && todayState.qids.includes(q.id) && todayState.done < todayState.qids.length) {
    let already = false;
    for (let i = prevAttempts.length - 1; i >= 0 && i >= prevAttempts.length - 200; i--) {
      const a = prevAttempts[i];
      if (dayString(a.at) !== today) break;
      if (a.qid === q.id) {
        already = true;
        break;
      }
    }
    if (!already) todayState = { ...todayState, done: todayState.done + 1 };
  }

  const next: UserState = {
    ...state,
    attempts,
    skills: { ...state.skills, [q.skill]: stat },
    review,
    seenQids,
    xp: state.xp + gained,
    today: todayState,
  };
  next.badges = evaluateBadges(next);
  return next;
}

// ---------------------------------------------------------------------------
// buildDailySet
// ---------------------------------------------------------------------------

interface BankIndex {
  byId: Map<string, Question>;
  bySkill: Map<SkillId, [Question[], Question[], Question[]]>; // [easy, medium, hard]
}

let indexCache: { bank: Question[]; len: number; index: BankIndex } | null = null;

function indexBank(bank: Question[]): BankIndex {
  if (indexCache && indexCache.bank === bank && indexCache.len === bank.length) return indexCache.index;
  const byId = new Map<string, Question>();
  const bySkill = new Map<SkillId, [Question[], Question[], Question[]]>();
  for (const q of bank) {
    if (!q || !q.id || !SKILL_BY_ID[q.skill]) continue;
    byId.set(q.id, q);
    let lists = bySkill.get(q.skill);
    if (!lists) bySkill.set(q.skill, (lists = [[], [], []]));
    const d = q.difficulty === 1 || q.difficulty === 3 ? q.difficulty : 2;
    lists[d - 1].push(q);
  }
  const index = { byId, bySkill };
  indexCache = { bank, len: bank.length, index };
  return index;
}

/**
 * Deterministic daily set: due reviews first (≤4), then maintenance slots for
 * stale skills, then weak-skill drills sampled with weight
 * (1 − mastery)² × perTest × paceFactor, capped at 4 per skill and with both
 * sections present. Difficulty is aimed at ~70% expected success.
 */
export function buildDailySet(state: UserState, bank: Question[], day: string, n = 15): string[] {
  const rng = mulberry32(hashString('sat-sprint:' + day));
  const { byId, bySkill } = indexBank(bank);
  if (byId.size === 0 || n <= 0) return [];
  const seen = new Set(state.seenQids);
  const inReview = new Set(state.review.map((r) => r.qid));

  const picked: string[] = [];
  const pickedSet = new Set<string>();
  const perSkill = new Map<SkillId, number>();
  const perSection: Record<Section, number> = { rw: 0, math: 0 };
  const usedFromSkill = new Map<SkillId, number>();

  const add = (q: Question) => {
    picked.push(q.id);
    pickedSet.add(q.id);
    perSkill.set(q.skill, (perSkill.get(q.skill) ?? 0) + 1);
    usedFromSkill.set(q.skill, (usedFromSkill.get(q.skill) ?? 0) + 1);
    perSection[q.section === 'math' ? 'math' : 'rw']++;
  };
  const skillSize = (s: SkillId) => {
    const l = bySkill.get(s);
    return l ? l[0].length + l[1].length + l[2].length : 0;
  };
  const hasRoom = (s: SkillId) => skillSize(s) - (usedFromSkill.get(s) ?? 0) > 0;

  // 1. Due reviews — items due today first (fresh misses before longer intervals),
  //    then the most recently due overdue items. Capacity is fixed, so stale
  //    backlog yields to fresh misses rather than starving them.
  const maxReviews = Math.min(MAX_REVIEWS_PER_DAY, Math.floor(n / 3));
  const due = state.review
    .filter((r) => r.dueDay <= day && byId.has(r.qid))
    .sort((a, b) => (a.dueDay < b.dueDay ? 1 : a.dueDay > b.dueDay ? -1 : 0) || a.interval - b.interval || b.lapses - a.lapses);
  for (const r of due) {
    if (picked.length >= maxReviews) break;
    const q = byId.get(r.qid)!;
    if ((perSkill.get(q.skill) ?? 0) >= MAX_PER_SKILL_PER_DAY) continue;
    add(q);
  }

  // Lazily computed: last attempt time per question (for re-using seen questions).
  let lastAt: Map<string, number> | null = null;
  const getLastAt = () => {
    if (!lastAt) {
      lastAt = new Map();
      for (const a of state.attempts) lastAt.set(a.qid, a.at);
    }
    return lastAt;
  };

  const pickQuestion = (skill: SkillId): Question | null => {
    const lists = bySkill.get(skill);
    if (!lists) return null;
    const m = getSkillStat(state, skill).mastery;
    const order = ([1, 2, 3] as Difficulty[]).sort(
      (a, b) => Math.abs(expectedSuccess(m, a) - TARGET_SUCCESS) - Math.abs(expectedSuccess(m, b) - TARGET_SUCCESS),
    );
    if (rng() < 0.25) [order[0], order[1]] = [order[1], order[0]]; // a little variety
    // Unseen first, in difficulty preference order.
    for (const d of order) {
      const list = lists[d - 1];
      if (list.length === 0) continue;
      const start = Math.floor(rng() * list.length);
      for (let k = 0; k < list.length; k++) {
        const q = list[(start + k) % list.length];
        if (!seen.has(q.id) && !pickedSet.has(q.id)) return q;
      }
    }
    // Everything seen: reuse the least-recently attempted (not queued for review).
    const la = getLastAt();
    let best: Question | null = null;
    let bestAt = Infinity;
    for (const d of order) {
      for (const q of lists[d - 1]) {
        if (pickedSet.has(q.id)) continue;
        const t = (la.get(q.id) ?? 0) + (inReview.has(q.id) ? 1e15 : 0);
        if (t < bestAt) {
          bestAt = t;
          best = q;
        }
      }
      if (best && bestAt < 1e15) return best;
    }
    return best;
  };

  // Section balance: both sections present when the bank has both.
  const sectionHas = (sec: Section) => SKILLS.some((s) => s.section === sec && skillSize(s.id) > 0);
  const bothSections = sectionHas('rw') && sectionHas('math');
  const minPerSection = bothSections ? Math.max(1, Math.round(n * 0.25)) : 0;

  const allowedSection = (sec: Section): boolean => {
    const remaining = n - picked.length;
    const needRw = Math.max(0, minPerSection - perSection.rw);
    const needMath = Math.max(0, minPerSection - perSection.math);
    if (sec === 'rw' && needMath > 0 && remaining <= needMath) return false;
    if (sec === 'math' && needRw > 0 && remaining <= needRw) return false;
    return true;
  };

  // 2. Maintenance: stale skills get a slot so every skill is touched regularly.
  const createdDay = dayString(state.createdAt);
  const staleness = (s: SkillId) => {
    const ls = getSkillStat(state, s).lastSeen;
    return ls ? daysBetween(dayString(ls), day) : MAINTENANCE_DAYS + Math.max(0, daysBetween(createdDay, day));
  };
  const stale = SKILL_IDS.filter((s) => skillSize(s) > 0 && staleness(s) >= MAINTENANCE_DAYS)
    .map((s) => ({ s, key: staleness(s) + rng() }))
    .sort((a, b) => b.key - a.key);
  let maint = 0;
  for (const { s } of stale) {
    if (maint >= MAINTENANCE_SLOTS || picked.length >= n) break;
    if ((perSkill.get(s) ?? 0) >= MAX_PER_SKILL_PER_DAY || !allowedSection(SKILL_BY_ID[s].section)) continue;
    const q = pickQuestion(s);
    if (q) {
      add(q);
      maint++;
    }
  }

  // 3. Weighted weak-skill drills.
  const weight = new Map<SkillId, number>();
  for (const meta of SKILLS) {
    if (skillSize(meta.id) === 0) continue;
    const st = getSkillStat(state, meta.id);
    const w = (1 - st.mastery) ** 2 * meta.perTest * paceFactor(st, meta.id) + 0.002 * meta.perTest;
    weight.set(meta.id, w * 0.65 ** (perSkill.get(meta.id) ?? 0));
  }

  let relaxCap = false;
  let relaxSection = false;
  while (picked.length < n) {
    const cands: SkillId[] = [];
    let total = 0;
    for (const [s, w] of weight) {
      if (!hasRoom(s)) continue;
      if (!relaxCap && (perSkill.get(s) ?? 0) >= MAX_PER_SKILL_PER_DAY) continue;
      if (!relaxSection && !allowedSection(SKILL_BY_ID[s].section)) continue;
      cands.push(s);
      total += w;
    }
    if (cands.length === 0) {
      if (!relaxCap) relaxCap = true;
      else if (!relaxSection) relaxSection = true;
      else break; // bank exhausted
      continue;
    }
    let r = rng() * total;
    let chosen = cands[cands.length - 1];
    for (const s of cands) {
      r -= weight.get(s)!;
      if (r <= 0) {
        chosen = s;
        break;
      }
    }
    const q = pickQuestion(chosen);
    if (!q) {
      weight.delete(chosen);
      continue;
    }
    add(q);
    weight.set(chosen, weight.get(chosen)! * 0.65);
  }

  return picked;
}

export function startDay(state: UserState, bank: Question[], day: string): UserState {
  if (state.today && state.today.day === day && state.today.qids.length > 0) return state;
  return { ...state, today: { day, qids: buildDailySet(state, bank, day, state.dailyGoal), done: 0 } };
}

// ---------------------------------------------------------------------------
// completeDay — streaks, freezes, badges
// ---------------------------------------------------------------------------

export function completeDay(state: UserState, day: string): UserState {
  const last = state.lastCompletedDay;
  if (last && daysBetween(last, day) <= 0) return state; // already done (or a past day)

  let streak: number;
  let freezes = state.freezes;
  let usedFreeze = false;
  if (!last) streak = 1;
  else {
    const gap = daysBetween(last, day);
    if (gap === 1) streak = state.streak + 1;
    else if (gap === 2 && freezes > 0) {
      freezes--;
      usedFreeze = true;
      streak = state.streak + 1;
    } else streak = 1;
  }
  if (streak % 7 === 0 && freezes < MAX_FREEZES) freezes++;

  const completedDays = [...(state.completedDays ?? []), day].slice(-1000);
  const next: UserState = {
    ...state,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
    freezes,
    lastCompletedDay: day,
    completedDays,
  };
  next.badges = evaluateBadges(next, { day, usedFreeze });
  return next;
}

// ---------------------------------------------------------------------------
// Insights
// ---------------------------------------------------------------------------

export type SkillStatus = 'weak' | 'improving' | 'solid' | 'mastered';

export interface SkillInsight {
  skill: SkillId;
  label: string;
  section: Section;
  domain: DomainId;
  accuracy: number | null; // in-app accuracy, null if no attempts
  attempts: number;
  avgSeconds: number | null;
  targetSeconds: number;
  pace: 'ok' | 'slow' | 'rushed';
  mastery: number;
  trend7d: number | null; // accuracy last 7 days − accuracy in the 30 days before
  status: SkillStatus;
  bankCount: number;
}

export interface DomainInsight {
  domain: DomainId;
  label: string;
  section: Section;
  mastery: number; // test-share weighted
  accuracy: number | null;
  attempts: number;
  weakestSkill: SkillId;
}

export interface MissedQuestion {
  qid: string;
  skill: SkillId;
  missedAt: number;
  corrected: boolean; // answered correctly after the latest miss
  inReview: boolean;
}

export interface DayHistory {
  day: string;
  questions: number;
  correct: number;
  accuracy: number | null;
  completed: boolean;
}

export interface SectionProjection {
  score: number;
  low: number;
  high: number;
  weightedMastery: number;
}

export interface ScoreProjection {
  rw: SectionProjection;
  math: SectionProjection;
  total: number;
  low: number;
  high: number;
  isEstimate: true;
  method: string;
}

export interface Insights {
  skills: SkillInsight[];
  weakest: SkillInsight[];
  domains: DomainInsight[];
  missed: MissedQuestion[];
  time: {
    avgSecondsBySection: Record<Section, number | null>;
    targetSecondsBySection: Record<Section, number>;
    slowest: { skill: SkillId; label: string; avgSeconds: number; targetSeconds: number; ratio: number }[];
  };
  history: DayHistory[];
  projection: ScoreProjection;
  reviewDue: number;
  totalAnswered: number;
  focusMessage: string[];
}

const round10 = (x: number) => Math.round(x / 10) * 10;

/**
 * Estimated SAT score per section (an ESTIMATE, not a prediction):
 * weighted mastery = Σ(mastery × perTest) / Σ perTest over the section's skills,
 * then mapped to 200–800 through SCORE_ACCURACY_TABLE (seed.ts), the same table
 * used to turn PSAT domain bands into priors. Range narrows as more questions
 * are answered (±60 → ±20).
 */
export function projectScores(state: UserState): ScoreProjection {
  const sec = (section: Section): SectionProjection => {
    let num = 0;
    let den = 0;
    let n = 0;
    for (const meta of SKILLS) {
      if (meta.section !== section) continue;
      const st = getSkillStat(state, meta.id);
      num += st.mastery * meta.perTest;
      den += meta.perTest;
      n += st.attempts;
    }
    const wm = den ? num / den : 0;
    const score = clamp(round10(accuracyToScore(wm)), 200, 800);
    const margin = round10(Math.max(20, 60 - n / 25));
    return {
      score,
      low: clamp(score - margin, 200, 800),
      high: clamp(score + margin, 200, 800),
      weightedMastery: Math.round(wm * 1000) / 1000,
    };
  };
  const rw = sec('rw');
  const math = sec('math');
  return {
    rw,
    math,
    total: rw.score + math.score,
    low: rw.low + math.low,
    high: rw.high + math.high,
    isEstimate: true,
    method: 'Share-weighted skill mastery mapped to 200–800 via a score↔accuracy table. Estimate only.',
  };
}

const fmtSec = (s: number) => `${Math.floor(s / 60)}:${pad(Math.round(s % 60))}`;

export function getInsights(state: UserState, bank: Question[], now: number = Date.now()): Insights {
  const { bySkill } = indexBank(bank);
  const today = dayString(now);
  const day7 = addDays(today, -6);
  const day37 = addDays(today, -36);
  const day60 = addDays(today, -59);

  // One pass over the attempt log.
  const recent = new Map<SkillId, { c: number; n: number }>();
  const before = new Map<SkillId, { c: number; n: number }>();
  const byDay = new Map<string, { n: number; c: number }>();
  const secTime: Record<Section, { ms: number; n: number }> = { rw: { ms: 0, n: 0 }, math: { ms: 0, n: 0 } };
  const lastMiss = new Map<string, Attempt>();
  const lastCorrectAt = new Map<string, number>();
  for (const a of state.attempts) {
    const d = dayString(a.at);
    const meta = SKILL_BY_ID[a.skill];
    if (!meta) continue;
    if (d >= day7) {
      const r = recent.get(a.skill) ?? { c: 0, n: 0 };
      r.n++;
      if (a.correct) r.c++;
      recent.set(a.skill, r);
    } else if (d >= day37) {
      const r = before.get(a.skill) ?? { c: 0, n: 0 };
      r.n++;
      if (a.correct) r.c++;
      before.set(a.skill, r);
    }
    if (d >= day60) {
      const h = byDay.get(d) ?? { n: 0, c: 0 };
      h.n++;
      if (a.correct) h.c++;
      byDay.set(d, h);
    }
    secTime[meta.section].ms += a.ms;
    secTime[meta.section].n++;
    if (a.correct) lastCorrectAt.set(a.qid, a.at);
    else lastMiss.set(a.qid, a);
  }

  const skills: SkillInsight[] = SKILLS.map((meta) => {
    const st = getSkillStat(state, meta.id);
    const r = recent.get(meta.id);
    const b = before.get(meta.id);
    const trend = r && b && r.n >= 5 && b.n >= 5 ? Math.round((r.c / r.n - b.c / b.n) * 1000) / 1000 : null;
    let status: SkillStatus;
    if (st.mastery >= 0.9) status = 'mastered';
    else if (st.mastery >= 0.75) status = 'solid';
    else if ((trend ?? 0) > 0.05 || st.mastery >= 0.6) status = 'improving';
    else status = 'weak';
    const lists = bySkill.get(meta.id);
    return {
      skill: meta.id,
      label: meta.label,
      section: meta.section,
      domain: meta.domain,
      accuracy: st.attempts ? Math.round((st.correct / st.attempts) * 1000) / 1000 : null,
      attempts: st.attempts,
      avgSeconds: st.attempts ? Math.round(st.totalMs / st.attempts / 100) / 10 : st.emaMs ? Math.round(st.emaMs / 100) / 10 : null,
      targetSeconds: meta.targetSec,
      pace: st.pace ?? 'ok',
      mastery: st.mastery,
      trend7d: trend,
      status,
      bankCount: lists ? lists[0].length + lists[1].length + lists[2].length : 0,
    };
  });

  const weakest = [...skills].sort(
    (a, b) => (1 - b.mastery) ** 2 * SKILL_BY_ID[b.skill].perTest - (1 - a.mastery) ** 2 * SKILL_BY_ID[a.skill].perTest,
  );

  const domains: DomainInsight[] = DOMAINS.map((d) => {
    const ss = skills.filter((s) => s.domain === d.id);
    let num = 0;
    let den = 0;
    let att = 0;
    let cor = 0;
    for (const s of ss) {
      const w = SKILL_BY_ID[s.skill].perTest;
      num += s.mastery * w;
      den += w;
      att += s.attempts;
      cor += getSkillStat(state, s.skill).correct;
    }
    return {
      domain: d.id,
      label: d.label,
      section: d.section,
      mastery: Math.round((num / den) * 1000) / 1000,
      accuracy: att ? Math.round((cor / att) * 1000) / 1000 : null,
      attempts: att,
      weakestSkill: ss.reduce((a, b) => (b.mastery < a.mastery ? b : a)).skill,
    };
  });

  const reviewSet = new Set(state.review.map((r) => r.qid));
  const missed: MissedQuestion[] = [...lastMiss.values()]
    .sort((a, b) => b.at - a.at)
    .map((a) => ({
      qid: a.qid,
      skill: a.skill,
      missedAt: a.at,
      corrected: (lastCorrectAt.get(a.qid) ?? 0) > a.at,
      inReview: reviewSet.has(a.qid),
    }));

  const completed = new Set(state.completedDays ?? []);
  const history: DayHistory[] = [];
  for (let i = 59; i >= 0; i--) {
    const d = addDays(today, -i);
    const h = byDay.get(d);
    history.push({
      day: d,
      questions: h?.n ?? 0,
      correct: h?.c ?? 0,
      accuracy: h && h.n ? Math.round((h.c / h.n) * 1000) / 1000 : null,
      completed: completed.has(d),
    });
  }

  const slowest = skills
    .filter((s) => s.avgSeconds !== null)
    .map((s) => ({
      skill: s.skill,
      label: s.label,
      avgSeconds: s.avgSeconds!,
      targetSeconds: s.targetSeconds,
      ratio: Math.round((s.avgSeconds! / s.targetSeconds) * 100) / 100,
    }))
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, 5);

  const projection = projectScores(state);
  const reviewDue = state.review.filter((r) => r.dueDay <= today).length;
  const totalAnswered = SKILL_IDS.reduce((a, s) => a + getSkillStat(state, s).attempts, 0);

  // Focus messages
  const focus: string[] = [];
  const top = weakest.slice(0, 3);
  focus.push(`Top priorities: ${top.map((s) => `${s.label} (${Math.round(s.mastery * 100)}%)`).join(', ')}.`);
  for (const s of skills) {
    if (s.pace === 'rushed' && s.avgSeconds !== null)
      focus.push(`You're rushing ${s.label}: ~${Math.round(s.avgSeconds)}s per question with misses. Slow down to ~${s.targetSeconds}s and check the rule before answering.`);
  }
  for (const s of slowest.filter((x) => x.ratio > 1.4).slice(0, 2))
    focus.push(`${s.label} is slow: ${fmtSec(s.avgSeconds)} vs a ${fmtSec(s.targetSeconds)} target. Learn the shortcut (Desmos, plug-in, or skip-and-return).`);
  if (reviewDue > 0) focus.push(`${reviewDue} missed question${reviewDue === 1 ? '' : 's'} due for review.`);
  const gap = PSAT_PROFILE.goal.total - projection.total;
  focus.push(
    gap > 0
      ? `Estimated score ~${projection.total} (estimate). About ${gap} points to the ${PSAT_PROFILE.goal.total} goal.`
      : `Estimated score ~${projection.total} (estimate). You're at the ${PSAT_PROFILE.goal.total} goal pace. Keep it steady.`,
  );

  return {
    skills,
    weakest,
    domains,
    missed,
    time: {
      avgSecondsBySection: {
        rw: secTime.rw.n ? Math.round(secTime.rw.ms / secTime.rw.n / 100) / 10 : null,
        math: secTime.math.n ? Math.round(secTime.math.ms / secTime.math.n / 100) / 10 : null,
      },
      targetSecondsBySection: { ...SECTION_PACE },
      slowest,
    },
    history,
    projection,
    reviewDue,
    totalAnswered,
    focusMessage: focus,
  };
}
