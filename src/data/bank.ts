import type { Hack, Lesson, Question, SkillId } from '../types';
import { QUESTION_FILES } from './questions';
import hacksJson from './hacks.json';
import rwLessons from './lessons/rw.json';
import mathLessons from './lessons/math.json';

export const BANK: Question[] = QUESTION_FILES.flat();
export const QMAP: Map<string, Question> = new Map(BANK.map((q) => [q.id, q]));

export const HACKS: Hack[] = hacksJson as unknown as Hack[];
export const LESSONS: Lesson[] = [...(rwLessons as unknown as Lesson[]), ...(mathLessons as unknown as Lesson[])];

const TIER_ORDER = { gold: 0, silver: 1, bronze: 2 } as const;
const hackCache = new Map<SkillId, Hack[]>();

export function hacksForSkill(skill: SkillId): Hack[] {
  let v = hackCache.get(skill);
  if (!v) {
    v = HACKS.filter((h) => h.skills.includes(skill)).sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier]);
    hackCache.set(skill, v);
  }
  return v;
}

export function lessonFor(skill: SkillId): Lesson | undefined {
  return LESSONS.find((l) => l.skill === skill);
}

const bySkill = new Map<SkillId, Question[]>();
for (const q of BANK) {
  const arr = bySkill.get(q.skill) ?? [];
  arr.push(q);
  bySkill.set(q.skill, arr);
}
export function questionsForSkill(skill: SkillId): Question[] {
  return bySkill.get(skill) ?? [];
}
