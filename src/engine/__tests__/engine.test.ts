// Run: npx --yes tsx src/engine/__tests__/engine.test.ts
import assert from 'node:assert/strict';
import type { Difficulty, Question, SkillId, UserState } from '../../types';
import { SKILLS, SKILL_BY_ID, SKILL_IDS } from '../skills';
import { createInitialState, PSAT_PROFILE, psatDomainAccuracy, priorMastery } from '../seed';
import {
  BADGES,
  addDays,
  buildDailySet,
  completeDay,
  dayString,
  daysBetween,
  getInsights,
  levelFromXp,
  recordAttempt,
  startDay,
  DIFFICULTY_ADJ,
} from '../engine';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  ok - ${name}`);
}

// ---------------------------------------------------------------------------
// Deterministic RNG for the simulation
// ---------------------------------------------------------------------------
function rngFrom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rngFrom(12345);

// ---------------------------------------------------------------------------
// Synthetic bank: 10,000 questions, spread by test share (min 60 per skill)
// ---------------------------------------------------------------------------
function makeBank(total = 10_000): Question[] {
  const shareSum = SKILLS.reduce((a, s) => a + s.perTest, 0);
  const counts = SKILLS.map((s) => Math.max(60, Math.round((s.perTest / shareSum) * total)));
  const diff = total - counts.reduce((a, b) => a + b, 0);
  counts[SKILLS.findIndex((s) => s.id === 'words_in_context')] += diff;
  const bank: Question[] = [];
  SKILLS.forEach((s, i) => {
    for (let k = 0; k < counts[i]; k++) {
      bank.push({
        id: `${s.id}-${k}`,
        section: s.section,
        domain: s.domain,
        skill: s.id,
        difficulty: ((k % 3) + 1) as Difficulty,
        prompt: `fake ${s.id} #${k}`,
        choices: ['A', 'B', 'C', 'D'],
        answerIndex: 0,
        explanation: 'synthetic',
        source: 'template',
      });
    }
  });
  return bank;
}
const bank = makeBank();
const byId = new Map(bank.map((q) => [q.id, q]));
assert.equal(bank.length, 10_000);

// ---------------------------------------------------------------------------
// Unit tests
// ---------------------------------------------------------------------------
console.log('unit tests');

test('skills metadata covers all 30 skills', () => {
  assert.equal(SKILLS.length, 30);
  assert.equal(new Set(SKILL_IDS).size, 30);
  for (const s of SKILLS) assert.ok(s.perTest > 0 && s.targetSec > 0 && s.domainLabel);
});

test('initial state priors are sensible', () => {
  const s = createInitialState(0);
  assert.equal(s.dailyGoal, 15);
  assert.equal(s.freezes, 1);
  for (const id of SKILL_IDS) {
    const m = s.skills[id]!.mastery;
    assert.ok(m > 0.3 && m < 0.95, `${id} prior ${m}`);
  }
  assert.ok(s.skills.boundaries!.mastery < s.skills.words_in_context!.mastery);
  assert.ok(s.skills.right_triangles_trig!.mastery < s.skills.nonlinear_functions!.mastery);
  assert.equal(s.skills.boundaries!.pace, 'rushed');
  assert.equal(s.skills.linear_eq_one_var!.pace, 'slow');
  assert.equal(s.skills.ratios_rates_units!.pace, 'slow');
});

test('dayString uses local time; day math', () => {
  assert.equal(dayString(new Date(2026, 10, 12, 23, 59)), '2026-11-12');
  assert.equal(dayString(new Date(2026, 10, 13, 0, 1)), '2026-11-13');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(daysBetween('2027-03-13', '2027-03-15'), 2);
});

test('review ladder 1→3→7→16→35, lapse resets', () => {
  const q = bank[0];
  const t0 = new Date(2026, 10, 1, 12).getTime();
  const at = (d: number) => t0 + d * 86_400_000;
  let s = createInitialState(t0);
  s = recordAttempt(s, q, false, 30_000, '1', at(0));
  assert.deepEqual(s.review[0], { qid: q.id, dueDay: dayString(at(1)), interval: 1, lapses: 0 });
  let d = 1;
  for (const expected of [3, 7, 16, 35]) {
    s = recordAttempt(s, q, true, 30_000, '0', at(d));
    assert.equal(s.review[0].interval, expected);
    d += expected;
  }
  // early correct answer (not yet due) does not advance
  s = recordAttempt(s, q, true, 30_000, '0', at(d - 5));
  assert.equal(s.review[0].interval, 35);
  s = recordAttempt(s, q, false, 30_000, '2', at(d));
  assert.equal(s.review[0].interval, 1);
  assert.equal(s.review[0].lapses, 1);
  // climb again and graduate
  d += 1;
  for (const step of [3, 7, 16, 35]) {
    s = recordAttempt(s, q, true, 30_000, '0', at(d));
    d += step;
  }
  s = recordAttempt(s, q, true, 30_000, '0', at(d));
  assert.equal(s.review.length, 0, 'graduates after the 35-day review');
});

test('mastery moves the right way; slow-correct earns less', () => {
  const q = bank.find((x) => x.skill === 'boundaries' && x.difficulty === 2)!;
  const s0 = createInitialState(0);
  const m0 = s0.skills.boundaries!.mastery;
  const fast = recordAttempt(s0, q, true, 20_000, '0', 1000).skills.boundaries!.mastery;
  const slow = recordAttempt(s0, q, true, 200_000, '0', 1000).skills.boundaries!.mastery;
  const wrong = recordAttempt(s0, q, false, 20_000, '1', 1000).skills.boundaries!.mastery;
  assert.ok(fast > slow && slow > m0 && wrong < m0);
});

test('xp: difficulty base + speed bonus + streak multiplier', () => {
  const hard = bank.find((x) => x.skill === 'circles' && x.difficulty === 3)!;
  const s0 = createInitialState(0);
  assert.equal(recordAttempt(s0, hard, true, 30_000, '0', 1).xp, 25);
  assert.equal(recordAttempt(s0, hard, true, 300_000, '0', 1).xp, 20);
  assert.equal(recordAttempt(s0, hard, false, 30_000, '1', 1).xp, 2);
  assert.equal(recordAttempt({ ...s0, streak: 10 }, hard, true, 30_000, '0', 1).xp, Math.round(25 * 1.1));
});

test('streak / freeze logic', () => {
  let s = createInitialState(0);
  const d0 = '2026-12-01';
  s = completeDay(s, d0);
  assert.equal(s.streak, 1);
  assert.ok(s.badges.includes('first-day'));
  assert.equal(completeDay(s, d0), s, 'idempotent');
  s = completeDay(s, addDays(d0, 1));
  assert.equal(s.streak, 2);
  s = completeDay(s, addDays(d0, 3)); // one missed day, uses freeze
  assert.equal(s.streak, 3);
  assert.equal(s.freezes, 0);
  assert.ok(s.badges.includes('freeze-saver'));
  s = completeDay(s, addDays(d0, 5)); // missed day, no freeze → reset
  assert.equal(s.streak, 1);
  assert.equal(s.bestStreak, 3);
  let day = addDays(d0, 5);
  for (let i = 0; i < 6; i++) s = completeDay(s, (day = addDays(day, 1)));
  assert.equal(s.streak, 7);
  assert.equal(s.freezes, 1, 'freeze awarded at 7');
  s = { ...s, freezes: 3 };
  for (let i = 0; i < 7; i++) s = completeDay(s, (day = addDays(day, 1)));
  assert.equal(s.freezes, 3, 'max 3 freezes');
  s = completeDay(s, addDays(day, 3)); // two missed days → reset even with freezes
  assert.equal(s.streak, 1);
  assert.equal(s.freezes, 3);
});

test('levels & badges defined', () => {
  assert.deepEqual(levelFromXp(0), { level: 1, title: 'Pencil Sharpener', intoLevel: 0, forLevel: 200 });
  assert.equal(levelFromXp(200).level, 2);
  assert.equal(levelFromXp(499).level, 2);
  assert.equal(levelFromXp(500).level, 3);
  assert.ok(levelFromXp(1e7).title.length > 0);
  assert.ok(BADGES.length >= 15 && BADGES.every((b) => b.id && b.label && b.emoji));
});

test('buildDailySet: deterministic, handles tiny/odd banks', () => {
  const s = createInitialState(0);
  const a = buildDailySet(s, bank, '2026-12-01');
  assert.deepEqual(a, buildDailySet(s, bank, '2026-12-01'));
  assert.notDeepEqual(a, buildDailySet(s, bank, '2026-12-02'));
  assert.deepEqual(buildDailySet(s, [], '2026-12-01'), []);
  const tiny = bank.filter((q) => q.skill === 'boundaries').slice(0, 6);
  const t = buildDailySet(s, tiny, '2026-12-01');
  assert.equal(t.length, 6);
  assert.equal(new Set(t).size, 6);
  const mathOnly = bank.filter((q) => q.section === 'math');
  assert.equal(buildDailySet(s, mathOnly, '2026-12-01').length, 15);
});

test('startDay reuses existing set', () => {
  const s = startDay(createInitialState(0), bank, '2026-12-01');
  assert.equal(s.today!.qids.length, 15);
  assert.equal(startDay(s, bank, '2026-12-01'), s);
});

// ---------------------------------------------------------------------------
// 200-day simulation
// ---------------------------------------------------------------------------
console.log('\nsimulation (200 days, 10k bank)');

const truth = {} as Record<SkillId, number>;
const speed = {} as Record<SkillId, number>;
for (const s of SKILLS) {
  const sw = PSAT_PROFILE.sandweiss.skills[s.id];
  const psat = psatDomainAccuracy(s.domain);
  truth[s.id] = sw.total >= 2 ? 0.7 * psat + 0.3 * (sw.correct / sw.total) : psat;
  speed[s.id] = sw.total > 0 ? sw.avgSec : s.targetSec;
}
const truthStart = { ...truth };

const DAYS = 200;
const SKIP = new Set([50, 120, 121]);
const start = new Date(2026, 10, 13, 16, 0, 0).getTime(); // local 4pm
let state: UserState = createInitialState(start - 3600_000);
const masteryStart = Object.fromEntries(SKILL_IDS.map((s) => [s, state.skills[s]!.mastery])) as Record<SkillId, number>;

const countBySkill = Object.fromEntries(SKILL_IDS.map((s) => [s, 0])) as Record<SkillId, number>;
const daysBySkill = Object.fromEntries(SKILL_IDS.map((s) => [s, [] as number[]])) as Record<SkillId, number[]>;
const presented = new Set<string>();
const presentedOn = new Map<string, number[]>();
const missesOn: { qid: string; day: number }[] = [];
let illegalRepeats = 0;
let exhaustedRepeats = 0;
let reviewSlots = 0;
let maxBuildMs = 0;
let firstMonth = Object.fromEntries(SKILL_IDS.map((s) => [s, 0])) as Record<SkillId, number>;

for (let i = 0; i < DAYS; i++) {
  if (SKIP.has(i)) continue;
  const dayStart = start + i * 86_400_000;
  const day = dayString(dayStart);
  const dueBefore = new Set(state.review.filter((r) => r.dueDay <= day).map((r) => r.qid));
  const seenBefore = new Set(state.seenQids);

  const t0 = performance.now();
  state = startDay(state, bank, day);
  maxBuildMs = Math.max(maxBuildMs, performance.now() - t0);
  const qids = state.today!.qids;

  assert.equal(qids.length, 15, `day ${i}: n ids`);
  assert.equal(new Set(qids).size, 15, `day ${i}: unique`);
  const perSkillToday = new Map<SkillId, number>();
  let rw = 0;
  for (const id of qids) {
    const q = byId.get(id);
    assert.ok(q, `valid id ${id}`);
    perSkillToday.set(q.skill, (perSkillToday.get(q.skill) ?? 0) + 1);
    if (q.section === 'rw') rw++;
  }
  assert.ok(rw > 0 && rw < 15, `day ${i}: both sections (${rw} rw)`);
  assert.ok(Math.max(...perSkillToday.values()) <= 4, `day ${i}: ≤4 per skill`);

  for (const id of qids) {
    if (seenBefore.has(id)) {
      if (dueBefore.has(id)) reviewSlots++;
      else {
        const sk = byId.get(id)!.skill;
        const unseenLeft = bank.some((q) => q.skill === sk && !seenBefore.has(q.id));
        if (unseenLeft) illegalRepeats++;
        else exhaustedRepeats++;
      }
    }
  }

  let t = dayStart;
  for (const id of qids) {
    const q = byId.get(id)!;
    const p = Math.min(0.98, Math.max(0.03, truth[q.skill] + DIFFICULTY_ADJ[q.difficulty]));
    const correct = rand() < p;
    const target = SKILL_BY_ID[q.skill].targetSec;
    const sec = Math.max(8, speed[q.skill] * (0.7 + 0.6 * rand()));
    t += sec * 1000 + 5000;
    state = recordAttempt(state, q, correct, sec * 1000, correct ? '0' : '1', t);
    // slow learning: true skill and pace drift toward targets
    truth[q.skill] += 0.004 * (0.97 - truth[q.skill]);
    speed[q.skill] += 0.03 * (target * 0.9 - speed[q.skill]);
    countBySkill[q.skill]++;
    if (i < 30) firstMonth[q.skill]++;
    if (daysBySkill[q.skill].at(-1) !== i) daysBySkill[q.skill].push(i);
    if (!correct) missesOn.push({ qid: id, day: i });
    presented.add(id);
    const arr = presentedOn.get(id) ?? [];
    arr.push(i);
    presentedOn.set(id, arr);
  }
  assert.equal(state.today!.done, 15);
  state = completeDay(state, day);
}

const insights = getInsights(state, bank, start + (DAYS - 1) * 86_400_000 + 3600_000);

// Summary
const pad = (s: string, n: number) => s.padEnd(n);
console.log('\n  ' + pad('skill', 24) + pad('qs', 6) + pad('1st30d', 8) + pad('mastery', 16) + 'true acc');
for (const s of SKILL_IDS) {
  console.log(
    '  ' +
      pad(s, 24) +
      pad(String(countBySkill[s]), 6) +
      pad(String(firstMonth[s]), 8) +
      pad(`${masteryStart[s].toFixed(2)} → ${state.skills[s]!.mastery.toFixed(2)}`, 16) +
      `${truthStart[s].toFixed(2)} → ${truth[s].toFixed(2)}`,
  );
}
const p0 = getInsights(createInitialState(0), bank).projection;
console.log(
  `\n  projection: ${p0.rw.score}+${p0.math.score}=${p0.total} → ${insights.projection.rw.score}+${insights.projection.math.score}=${insights.projection.total} (estimate)`,
);
console.log(
  `  streak ${state.streak}, best ${state.bestStreak}, freezes ${state.freezes}, xp ${state.xp} (level ${levelFromXp(state.xp).level} "${levelFromXp(state.xp).title}")`,
);
console.log(`  badges: ${state.badges.join(', ')}`);
console.log(
  `  review slots used ${reviewSlots}, review queue ${state.review.length}, repeats outside review ${illegalRepeats} (+${exhaustedRepeats} after a skill ran out)`,
);
console.log(`  max startDay time in sim ${maxBuildMs.toFixed(1)} ms`);
console.log('  focus:', insights.focusMessage.join(' | '));
console.log('');

test('weak skills drilled clearly more than strong ones', () => {
  const weak: SkillId[] = ['boundaries', 'form_structure_sense', 'right_triangles_trig', 'central_ideas'];
  const strong: SkillId[] = ['words_in_context', 'nonlinear_functions', 'nonlinear_equations', 'equivalent_expressions'];
  // normalise by test share so a heavily-tested strong skill can't hide behind volume
  const rate = (s: SkillId) => countBySkill[s] / SKILL_BY_ID[s].perTest;
  const avg = (xs: SkillId[], f: (s: SkillId) => number) => xs.reduce((a, s) => a + f(s), 0) / xs.length;
  assert.ok(avg(weak, (s) => countBySkill[s]) > 1.5 * avg(strong, (s) => countBySkill[s]), 'raw counts');
  assert.ok(avg(weak, rate) > 2 * avg(strong, rate), 'per test-share');
  for (const w of weak) for (const st of strong) assert.ok(rate(w) > rate(st), `${w} vs ${st}`);
  assert.ok(countBySkill.boundaries > countBySkill.words_in_context);
});

test('every skill touched regularly (maintenance floor)', () => {
  for (const s of SKILL_IDS) {
    const d = daysBySkill[s];
    assert.ok(d.length >= 8, `${s} touched on ${d.length} days`);
    for (let k = 1; k < d.length; k++) assert.ok(d[k] - d[k - 1] <= 16, `${s} gap ${d[k] - d[k - 1]} at day ${d[k]}`);
    assert.ok(DAYS - 1 - d[d.length - 1] <= 16, `${s} recently touched`);
  }
});

test('reviews resurface missed questions', () => {
  assert.ok(reviewSlots > 200, `review slots ${reviewSlots}`);
  const eligible = missesOn.filter((m) => m.day < DAYS - 6);
  let back = 0;
  for (const m of eligible) {
    const later = presentedOn.get(m.qid)!.filter((d) => d > m.day);
    if (later.length && later[0] - m.day <= 4) back++;
  }
  const frac = back / eligible.length;
  console.log(`    ${(frac * 100).toFixed(0)}% of misses resurfaced within 4 days`);
  assert.ok(frac > 0.75, `resurface rate ${frac}`);
});

test('no question repeats outside review mechanism', () => {
  assert.equal(illegalRepeats, 0);
  assert.equal(exhaustedRepeats, 0);
});

test('streak & freezes over the simulation', () => {
  // days 0–49 (50), day 50 skipped → freeze, 51–119 (+69) = 119; 120–121 skipped → reset; 122–199 = 78
  assert.equal(state.bestStreak, 119);
  assert.equal(state.streak, 78);
  assert.ok(state.badges.includes('streak-100') && state.badges.includes('freeze-saver'));
  assert.equal(state.completedDays!.length, DAYS - SKIP.size);
});

test('mastery tracks improvement', () => {
  for (const s of ['boundaries', 'form_structure_sense', 'central_ideas', 'right_triangles_trig'] as SkillId[])
    assert.ok(state.skills[s]!.mastery > masteryStart[s], `${s} improved`);
  // well-sampled skills should track the simulated student's true accuracy
  const drilled = SKILL_IDS.filter((s) => countBySkill[s] >= 100);
  const mae = drilled.reduce((a, s) => a + Math.abs(state.skills[s]!.mastery - truth[s]), 0) / drilled.length;
  console.log(`    mastery vs true accuracy MAE on ${drilled.length} drilled skills: ${mae.toFixed(3)}`);
  assert.ok(mae < 0.08, `MAE ${mae}`);
  assert.ok(insights.projection.total > p0.total);
});

test('insights shape', () => {
  assert.equal(insights.skills.length, 30);
  assert.equal(insights.domains.length, 8);
  assert.equal(insights.history.length, 60);
  assert.ok(insights.history.filter((h) => h.completed).length >= 58);
  assert.ok(insights.missed.length > 0);
  assert.equal(new Set(insights.missed.map((m) => m.qid)).size, insights.missed.length);
  for (let k = 1; k < insights.missed.length; k++) assert.ok(insights.missed[k - 1].missedAt >= insights.missed[k].missedAt);
  assert.ok(insights.missed.some((m) => m.corrected));
  assert.ok(insights.time.avgSecondsBySection.rw! > 0 && insights.time.avgSecondsBySection.math! > 0);
  assert.ok(insights.projection.rw.score >= 200 && insights.projection.rw.score <= 800);
  assert.ok(insights.focusMessage.length >= 2);
  assert.equal(state.attempts.length <= 5000, true);
});

test('performance: buildDailySet < 50 ms with 10k bank', () => {
  const fresh = [...bank]; // new array → index cache miss
  let t = performance.now();
  buildDailySet(state, fresh, '2027-06-01');
  const cold = performance.now() - t;
  t = performance.now();
  for (let k = 0; k < 50; k++) buildDailySet(state, fresh, addDays('2027-06-01', k));
  const warm = (performance.now() - t) / 50;
  console.log(`    cold ${cold.toFixed(1)} ms, warm avg ${warm.toFixed(2)} ms`);
  assert.ok(cold < 50 && warm < 50);
});

test('priors blend PSAT strongly, Sandweiss weakly', () => {
  // words_in_context: PSAT 720 mid + 9/10 → close to PSAT; boundaries: PSAT 515 mid + 3/5
  assert.ok(Math.abs(priorMastery('words_in_context') - psatDomainAccuracy('craft_structure')) < 0.03);
  assert.ok(Math.abs(priorMastery('right_triangles_trig') - psatDomainAccuracy('geometry_trig')) < 0.1);
});

console.log(`\n${passed} tests passed`);
