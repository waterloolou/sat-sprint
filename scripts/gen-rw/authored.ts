// Converters for authored, passage-based skills.
import { RawQ, AQ, fromAQ } from './lib';
import type { SkillId, Difficulty } from '../../src/types';

// ---- Central ideas + text structure/purpose sets ----
// q entry: [code, correct, w1, w2, w3, why0, why1, why2, why3]
// codes: main | detail:<prompt> | purpose | structure | f<N> (function of Nth sentence) | tsp:<prompt> | ci:<prompt>
export interface PSet { d: Difficulty; p: string; q: string[][] }

const PROMPTS: Record<string, [SkillId, string]> = {
  main: ['central_ideas', 'Which choice best states the main idea of the text?'],
  purpose: ['text_structure_purpose', 'Which choice best states the main purpose of the text?'],
  structure: ['text_structure_purpose', 'Which choice best describes the overall structure of the text?'],
};
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];

export function fromPSets(sets: PSet[]): RawQ[] {
  const out: RawQ[] = [];
  for (const s of sets) {
    for (const e of s.q) {
      if (e.length !== 9) throw new Error('bad entry len ' + e.length + ' ' + e[0] + ' :: ' + s.p.slice(0, 60));
      let [code, ...rest] = e;
      let d = s.d;
      const m = code.match(/^(.*?)#([123])$/);
      if (m) { code = m[1]; d = Number(m[2]) as Difficulty; }
      let skill: SkillId, prompt: string;
      if (PROMPTS[code]) [skill, prompt] = PROMPTS[code];
      else if (/^f\d$/.test(code)) { skill = 'text_structure_purpose'; prompt = `Which choice best describes the function of the ${ORD[Number(code[1]) - 1]} sentence in the overall structure of the text?`; }
      else if (code.startsWith('detail:') || code.startsWith('ci:')) { skill = 'central_ideas'; prompt = code.slice(code.indexOf(':') + 1); }
      else if (code.startsWith('tsp:')) { skill = 'text_structure_purpose'; prompt = code.slice(4); }
      else throw new Error('bad code ' + code);
      const a: AQ = { d, q: prompt, c: rest.slice(0, 4) as any, e: rest.slice(4, 8) as any };
      out.push(fromAQ(skill, s.p, a));
    }
  }
  return out;
}

// ---- Simple single-question lists: [d, passage, prompt|code, c0..c3, e0..e3] ----
export type Item = [number, string, string, string, string, string, string, string, string, string, string];
export function fromItems(skill: SkillId, items: Item[], promptCodes: Record<string, string> = {}): RawQ[] {
  return items.map((it) => {
    if (it.length !== 11) throw new Error('bad item ' + it[1].slice(0, 50));
    const [d, p, pr, ...rest] = it;
    const prompt = promptCodes[pr] ?? pr;
    return fromAQ(skill, p, { d: d as Difficulty, q: prompt, c: rest.slice(0, 4) as any, e: rest.slice(4, 8) as any });
  });
}

// ---- Rhetorical synthesis: note set + several goals, each pointing at one sentence ----
// sentences: [text, whatItDoes]; goals: [goalText, indexOfCorrectSentence, difficulty]
export interface RSet { notes: string[]; s: [string, string][]; g: [string, number, number][] }
export function fromRSets(sets: RSet[]): RawQ[] {
  const out: RawQ[] = [];
  for (const r of sets) {
    if (r.s.length !== 4) throw new Error('RS needs 4 sentences: ' + r.notes[0]);
    const passage = 'While researching a topic, a student has taken the following notes:\n' + r.notes.map((n) => '• ' + n).join('\n');
    for (const [goal, ci, d] of r.g) {
      const others = [0, 1, 2, 3].filter((i) => i !== ci);
      out.push({
        skill: 'rhetorical_synthesis',
        difficulty: d as Difficulty,
        passage,
        prompt: `The student wants to ${goal}. Which choice most effectively uses relevant information from the notes to accomplish this goal?`,
        correct: r.s[ci][0],
        wrongs: others.map((i) => r.s[i][0]),
        why: `The goal is to ${goal}. This choice ${r.s[ci][1]}, which does exactly that.`,
        whyWrong: others.map((i) => `This choice ${r.s[i][1]}; it does not ${goal.replace(/^(\w+)/, (w) => w)}.`),
        lead: 'Strategy: Ignore which notes sound most interesting. Reread the goal, underline its key words (for example, "emphasize a similarity," "introduce to an unfamiliar audience," "present the study\'s findings"), and pick the only choice that does all of what the goal asks.',
        source: 'authored',
      });
    }
  }
  return out;
}

// ---- Evidence (textual) support/weaken pairs: one entry -> two questions ----
// c: [supports, weakens, irrelevant1, irrelevant2]; e: [why c0 supports, why c1 weakens, why c2 irrelevant, why c3 irrelevant]
export interface ETPair { d: Difficulty; p: string; who: string; c: [string, string, string, string]; e: [string, string, string, string] }
export function fromETPairs(pairs: ETPair[]): RawQ[] {
  const out: RawQ[] = [];
  for (const x of pairs) {
    out.push({
      skill: 'evidence_textual', difficulty: x.d, passage: x.p, source: 'authored',
      prompt: `Which finding, if true, would most directly support ${x.who}?`,
      correct: x.c[0], wrongs: [x.c[1], x.c[2], x.c[3]],
      why: x.e[0], whyWrong: ['This finding would weaken, not support, the claim. ' + x.e[1], x.e[2], x.e[3]],
      lead: 'Strategy: Restate the claim in your own words, then ask of each choice, "If this were true, would the claim be more likely?" Findings that are on topic but don\'t bear on the claim\'s specific prediction are traps.',
    });
    out.push({
      skill: 'evidence_textual', difficulty: (x.d === 1 ? 2 : x.d) as Difficulty, passage: x.p, source: 'authored',
      prompt: `Which finding, if true, would most directly weaken ${x.who}?`,
      correct: x.c[1], wrongs: [x.c[0], x.c[2], x.c[3]],
      why: x.e[1], whyWrong: ['This finding would support, not weaken, the claim. ' + x.e[0], x.e[2], x.e[3]],
      lead: 'Strategy: To weaken a claim, find the choice that, if true, makes the claim less likely—often a case where the predicted cause is present but the effect is not (or the reverse).',
    });
  }
  return out;
}

// ---- Cross-text pairs ----
export interface CTPair { d: Difficulty; t1: string; t2: string; q: string[][] } // q: [prompt, c0..c3, e0..e3]
export function fromCTPairs(pairs: CTPair[]): RawQ[] {
  const out: RawQ[] = [];
  for (const x of pairs) {
    const passage = `Text 1\n${x.t1}\n\nText 2\n${x.t2}`;
    for (const e of x.q) {
      if (e.length !== 9) throw new Error('bad ct entry ' + x.t1.slice(0, 40));
      const [pr, ...rest] = e;
      let prompt = pr, d = x.d;
      const m = pr.match(/^(.*)#([123])$/s);
      if (m) { prompt = m[1]; d = Number(m[2]) as Difficulty; }
      out.push(fromAQ('cross_text', passage, { d, q: prompt, c: rest.slice(0, 4) as any, e: rest.slice(4, 8) as any }));
    }
  }
  return out;
}
