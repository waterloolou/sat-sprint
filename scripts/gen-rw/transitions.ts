// Transitions generator: authored frames "family[:Correct word] | text with ^ at the blank".
import { RawQ, TRANS_PROMPT, BLANK, mulberry32, hashStr, pick, shuffle, cap, clean } from './lib';

const CORRECT: Record<string, string[]> = {
  contrast: ['However,'],
  contrastc: ['By contrast,', 'In contrast,', 'However,'],
  concession: ['Nevertheless,', 'Even so,', 'Still,', 'Nonetheless,'],
  cause: ['Therefore,', 'As a result,', 'Consequently,', 'Thus,', 'For this reason,'],
  addition: ['Moreover,', 'Furthermore,', 'In addition,', 'Additionally,'],
  emphasis: ['In fact,', 'Indeed,'],
  similarity: ['Similarly,', 'Likewise,'],
  example: ['For example,', 'For instance,'],
  specification: ['Specifically,'],
  restatement: ['In other words,', 'That is,'],
  sequence: ['Later,'],
  instead: ['Instead,'],
  simult: ['Meanwhile,', 'At the same time,'],
  conclusion: ['Ultimately,', 'In sum,'],
};
const DISTRACT: Record<string, string[]> = {
  contrast: ['However,', 'By contrast,'],
  concession: ['Nevertheless,', 'Even so,'],
  cause: ['Therefore,', 'As a result,', 'Consequently,'],
  addition: ['Moreover,', 'Furthermore,', 'In addition,'],
  similarity: ['Similarly,', 'Likewise,'],
  example: ['For example,', 'For instance,'],
  specification: ['Specifically,'],
  instead: ['Instead,'],
  restatement: ['In other words,'],
};
const ALLOWED: Record<string, string[]> = {
  contrast: ['cause', 'addition', 'similarity', 'example', 'specification'],
  contrastc: ['cause', 'addition', 'similarity', 'example'],
  concession: ['cause', 'addition', 'similarity', 'example', 'specification'],
  instead: ['cause', 'addition', 'similarity', 'example'],
  cause: ['contrast', 'concession', 'similarity', 'example', 'instead'],
  conclusion: ['contrast', 'similarity', 'example', 'instead'],
  addition: ['contrast', 'cause', 'example', 'instead', 'concession'],
  emphasis: ['contrast', 'concession', 'instead', 'similarity'],
  similarity: ['contrast', 'cause', 'example', 'instead'],
  example: ['contrast', 'cause', 'similarity', 'concession', 'instead'],
  specification: ['contrast', 'cause', 'similarity', 'concession'],
  restatement: ['contrast', 'concession', 'similarity', 'addition'],
  sequence: ['similarity', 'example', 'restatement', 'specification'],
  simult: ['cause', 'example', 'instead', 'restatement'],
};
const MEANING: Record<string, string> = {
  contrast: 'a contrast between the two ideas',
  contrastc: 'a contrast between two things being compared',
  concession: 'that a point holds true despite what was just said',
  cause: 'that what follows is a result or consequence of what came before',
  addition: 'that an additional point of the same kind is being added',
  emphasis: 'that what follows strengthens or intensifies the previous point',
  similarity: 'that what follows is similar or parallel to what came before',
  example: 'that what follows is an example of the previous claim',
  specification: 'that what follows gives a more precise detail about the previous statement',
  restatement: 'that what follows restates the previous idea in different words',
  sequence: 'a later step in a sequence of events',
  instead: 'that what follows replaces or is an alternative to what was just mentioned',
  simult: 'that something else is happening at the same time',
  conclusion: 'a final outcome or summing up of what came before',
};
const REL: Record<string, string> = {
  contrast: 'presents an idea that runs against the previous one',
  contrastc: 'describes something that differs from what was just described',
  concession: 'states something that remains true despite the obstacle or drawback just mentioned',
  cause: 'describes a consequence of what came before',
  addition: 'adds another point that supports the same idea',
  emphasis: 'goes further, intensifying the previous point',
  similarity: 'describes a parallel case that resembles the first',
  example: 'gives a specific example of the general claim before it',
  specification: 'narrows the previous statement down to a precise detail',
  restatement: 'restates the previous idea in plainer terms',
  sequence: 'describes what happened next in time',
  instead: 'describes what happened in place of what was expected or rejected',
  simult: 'describes something happening at the same time in another place or context',
  conclusion: 'states the final outcome of the situation described',
};
const BASE: Record<string, number> = {
  contrast: 1.3, contrastc: 1.9, concession: 2.6, cause: 1.5, addition: 1.4, emphasis: 2.7, similarity: 2.1, example: 1.1,
  specification: 2.6, restatement: 2.6, sequence: 1.7, instead: 2.4, simult: 2.6, conclusion: 2.4,
};

export function genTransitions(frames: string[]): RawQ[] {
  const out: RawQ[] = [];
  for (const F of frames) {
    const bar = F.indexOf('|');
    const head = F.slice(0, bar).trim();
    const text = F.slice(bar + 1).trim();
    const [fam, forced] = head.split(':').map((s) => s.trim());
    if (!ALLOWED[fam]) throw new Error('bad family ' + fam + ' in ' + F);
    const rnd = mulberry32(hashStr(F));
    const i = text.indexOf('^');
    if (i < 0 || text.indexOf('^', i + 1) >= 0) throw new Error('need exactly one ^: ' + F);
    const before = text.slice(0, i).trimEnd();
    const sentenceStart = before === '' || /[.?!]$/.test(before);
    const fmt = (w: string) => (sentenceStart ? w : w[0].toLowerCase() + w.slice(1));
    let correct = forced ? forced : pick(CORRECT[fam], rnd);
    if (!correct.endsWith(',')) correct += ',';
    const grp = (f: string) => (f === 'concession' ? 'contrast' : f);
    const fams: string[] = [];
    for (const f of shuffle(ALLOWED[fam], rnd)) if (fams.length < 3 && !fams.some((g) => grp(g) === grp(f))) fams.push(f);
    if (fams.length < 3) throw new Error('not enough distractor families for ' + fam);
    const wrongs = fams.map((f) => {
      const cands = DISTRACT[f].filter((w) => w.toLowerCase() !== correct.toLowerCase());
      return { f, w: pick(cands, rnd) };
    });
    const passage = clean(text.replace('^', BLANK));
    const words = passage.split(/\s+/).length;
    const c = fmt(correct);
    out.push({
      skill: 'transitions',
      score: BASE[fam] + Math.min(0.7, words / 110) + (rnd() - 0.5) * 0.5,
      passage,
      prompt: TRANS_PROMPT,
      correct: c,
      wrongs: wrongs.map((x) => fmt(x.w)),
      why: `The text after the blank ${REL[fam]}. "${c.replace(/,$/, '')}" signals ${MEANING[fam]}, which is exactly that relationship.`,
      whyWrong: wrongs.map((x) => `"${fmt(x.w).replace(/,$/, '')}" signals ${MEANING[x.f]}, but the text after the blank ${REL[fam]}.`),
      lead: 'Rule: A transition must match the logical relationship between the ideas it connects. Read the sentences before and after the blank, name the relationship (contrast, cause and effect, addition, example, and so on), and only then look at the choices.',
      source: 'template',
      tag: fam,
    });
  }
  return out;
}

// Derive extra frames from independent-clause pairs in the conventions bank.
export function framesFromPairs(lines: string[]): string[] {
  return lines.map((L) => {
    const [rel, a, b] = L.split('~').map((x) => x.trim());
    const s1 = a.includes('>>') ? a.split('>>')[1].trim() : a;
    return `${rel} | ${s1}. ^ ${b}`;
  });
}

export { cap };
