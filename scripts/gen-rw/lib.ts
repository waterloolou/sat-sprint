// Shared helpers for the R&W generators.
import type { Question, SkillId, DomainId, Difficulty, DataTable } from '../../src/types';

export const DOMAIN: Record<string, DomainId> = {
  central_ideas: 'information_ideas',
  evidence_textual: 'information_ideas',
  evidence_quantitative: 'information_ideas',
  inferences: 'information_ideas',
  words_in_context: 'craft_structure',
  text_structure_purpose: 'craft_structure',
  cross_text: 'craft_structure',
  rhetorical_synthesis: 'expression_ideas',
  transitions: 'expression_ideas',
  boundaries: 'standard_english',
  form_structure_sense: 'standard_english',
};

export const ABBR: Record<string, string> = {
  central_ideas: 'ci',
  evidence_textual: 'et',
  evidence_quantitative: 'eq',
  inferences: 'inf',
  words_in_context: 'wic',
  text_structure_purpose: 'tsp',
  cross_text: 'ct',
  rhetorical_synthesis: 'rs',
  transitions: 'tr',
  boundaries: 'bnd',
  form_structure_sense: 'fss',
};

export const CONV_PROMPT = 'Which choice completes the text so that it conforms to the conventions of Standard English?';
export const TRANS_PROMPT = 'Which choice completes the text with the most logical transition?';
export const WIC_PROMPT = 'Which choice completes the text with the most logical and precise word or phrase?';
export const BLANK = '______';

// A "raw" question: correct answer + 3 wrong answers, each with a reason.
export interface RawQ {
  skill: SkillId;
  difficulty?: Difficulty;
  score?: number; // complexity score used to assign difficulty when difficulty is absent
  passage?: string;
  table?: DataTable;
  prompt: string;
  correct: string;
  wrongs: string[];
  why: string; // why the correct answer is right
  whyWrong: string[]; // parallel to wrongs
  lead?: string; // rule statement shown before the choice breakdown
  source: 'template' | 'authored';
  tag?: string; // sub-type, for stats
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick<T>(arr: T[], rnd: () => number): T {
  return arr[Math.floor(rnd() * arr.length)];
}

export const LETTERS = ['A', 'B', 'C', 'D'];

export function cap(s: string): string {
  return s.length ? s[0].toUpperCase() + s.slice(1) : s;
}

export function clean(s: string): string {
  return s.replace(/[ \t]+/g, ' ').replace(/ \n/g, '\n').trim();
}

// Turn a RawQ into a final Question with the correct answer at a given position.
export function finalize(r: RawQ, pos: number, id: string, rnd: () => number, difficulty: Difficulty): Question {
  const order = shuffle([0, 1, 2], rnd);
  const choices: string[] = [];
  const reasons: string[] = [];
  let wi = 0;
  for (let i = 0; i < 4; i++) {
    if (i === pos) {
      choices.push(r.correct);
      reasons.push(r.why);
    } else {
      const k = order[wi++];
      choices.push(r.wrongs[k]);
      reasons.push(r.whyWrong[k]);
    }
  }
  const parts: string[] = [];
  if (r.lead) parts.push(r.lead);
  parts.push(`Choice ${LETTERS[pos]} is correct. ${reasons[pos]}`);
  const wrongLines: string[] = [];
  for (let i = 0; i < 4; i++) if (i !== pos) wrongLines.push(`Choice ${LETTERS[i]} is incorrect. ${reasons[i]}`);
  parts.push(wrongLines.join('\n'));
  const q: Question = {
    id,
    section: 'rw',
    domain: DOMAIN[r.skill],
    skill: r.skill,
    difficulty,
    prompt: r.prompt,
    choices,
    answerIndex: pos,
    explanation: parts.join('\n\n'),
    hackIds: [],
    source: r.source,
  };
  if (r.passage !== undefined) q.passage = r.passage;
  if (r.table) q.table = r.table;
  // reorder keys for readability
  const out: any = { id: q.id, section: q.section, domain: q.domain, skill: q.skill, difficulty: q.difficulty };
  if (q.passage !== undefined) out.passage = q.passage;
  if (q.table) out.table = q.table;
  out.prompt = q.prompt;
  out.choices = q.choices;
  out.answerIndex = q.answerIndex;
  out.explanation = q.explanation;
  out.hackIds = q.hackIds;
  out.source = q.source;
  return out as Question;
}

// Authored compact question format used by data files.
// c[0] is ALWAYS the correct answer; e[i] explains c[i].
export interface AQ {
  d: Difficulty;
  q: string; // prompt
  c: [string, string, string, string];
  e: [string, string, string, string];
}

export function fromAQ(skill: SkillId, passage: string | undefined, a: AQ, table?: DataTable, lead?: string): RawQ {
  return {
    skill,
    difficulty: a.d,
    passage,
    table,
    prompt: a.q,
    correct: a.c[0],
    wrongs: a.c.slice(1),
    why: a.e[0],
    whyWrong: a.e.slice(1),
    lead,
    source: 'authored',
  };
}
