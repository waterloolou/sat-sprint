// Structured sentence banks -> slot passages (consumed by genConventions).
// Each authored entry yields several distinct passages that test different rules.
import { hashStr, mulberry32, pick } from './lib';

const ADV: Record<string, string[]> = {
  contrast: ['however', 'nevertheless', 'even so'],
  cause: ['therefore', 'consequently', 'as a result', 'thus'],
  addition: ['moreover', 'furthermore', 'in addition', 'additionally'],
  example: ['for example', 'for instance'],
};
const CONJ: Record<string, string[]> = { contrast: ['but', 'yet'], cause: ['so'], addition: ['and'], example: [] };

function splitCtx(s: string): [string, string] {
  const i = s.indexOf('>>');
  return i >= 0 ? [s.slice(0, i).trim() + ' ', s.slice(i + 2).trim()] : ['', s.trim()];
}
function lastWord(s: string): [string, string] {
  const m = s.trim().match(/^(.*?)(\S+)$/s)!;
  return [m[1], m[2]];
}
function firstWord(s: string): [string, string] {
  const m = s.trim().match(/^(\S+)(.*)$/s)!;
  return [m[1], m[2]];
}

// A) independent-clause pairs: "rel ~ [ctx >>] S1 ~ S2"  (S2 begins lowercase, no connector)
export function icPairs(lines: string[]): string[] {
  const out: string[] = [];
  for (const L of lines) {
    const [rel, a, b] = L.split('~').map((x) => x.trim());
    const [ctx, s1] = splitCtx(a);
    const rnd = mulberry32(hashStr(L));
    const [pre, A] = lastWord(s1);
    const [B, post] = firstWord(b);
    out.push(`${ctx}${pre}{ic|${A}|${B}}${post}`);
    // second variant keeps the next word outside the blank so the passage differs from the first
    if (CONJ[rel].length && rnd() < 0.5) out.push(`${ctx}${pre}{fb|${pick(CONJ[rel], rnd)}|${A}|} ${B}${post}`);
    else out.push(`${ctx}${pre}{ca|${pick(ADV[rel], rnd)}|${A}|} ${B}${post}`);
  }
  return out;
}

// B) nonessential elements: "[ctx >>] before ~ element ~ after"
export function noness(lines: string[]): string[] {
  const out: string[] = [];
  for (const L of lines) {
    const [a, el, after] = L.split('~').map((x) => x.trim());
    const [ctx, before] = splitCtx(a);
    const [elPre, elLast] = lastWord(el);
    const [afterFirst, afterRest] = firstWord(after);
    const [bPre, bLast] = lastWord(before);
    const [elFirst, elRest] = firstWord(el);
    out.push(`${ctx}${before}, ${elPre}{close|,|${elLast}|${afterFirst}}${afterRest}`);
    out.push(`${ctx}${before}—${elPre}{close|—|${elLast}|${afterFirst}}${afterRest}`);
    out.push(`${ctx}${bPre}{open|,|${bLast}|${elFirst}}${elRest}, ${after}`);
  }
  return out;
}

// C) subjects: "[ctx >>] subjS ~ headS ~ catS ~ subjP ~ headP ~ catP ~ lemma:tense ~ rest"
// subjP may be "-" to skip the plural version. Also yields a no-punctuation subject/verb item.
import { agree } from './verbs';
export function subjects(lines: string[]): string[] {
  const out: string[] = [];
  for (const L of lines) {
    const parts = L.split('~').map((x) => x.trim());
    const [ctx, sS] = splitCtx(parts[0]);
    const [hS, cS, sP, hP, cP, lt, rest] = parts.slice(1);
    const [lemma, tense] = lt.split(':');
    if (sS !== '-') out.push(`${ctx}${sS} {sva|s|${tense}|${lemma}|${hS}|${cS}} ${rest}`);
    if (sP !== '-') out.push(`${ctx}${sP} {sva|p|${tense}|${lemma}|${hP}|${cP}} ${rest}`);
    // nosv on the longer subject, verb shown correctly
    const useP = sP !== '-' && (sS === '-' || sP.length > sS.length);
    const subj = useP ? sP : sS;
    if (subj.split(' ').length >= 5 && !/,/.test(subj)) {
      const v = agree(lemma, useP ? 'p' : 's', tense as any);
      const [pre, A] = lastWord(subj);
      const [vf, vrest] = firstWord(v);
      out.push(`${ctx}${pre}{nosv|${A}|${vf}}${vrest ? vrest : ''} ${rest}`);
    }
  }
  return out;
}

// D) lists: "[ctx >>] clause with announcing noun ~ verb phrase (no object) ~ list ~ rest"
export function lists(lines: string[]): string[] {
  const out: string[] = [];
  for (const L of lines) {
    const [a, vp, list, rest = ''] = L.split('~').map((x) => x.trim());
    const [ctx, clause] = splitCtx(a);
    const [pre, A] = lastWord(clause);
    let [B, lrest] = firstWord(list);
    const m = B.match(/^(.*?)([,.;]?)$/)!;
    B = m[1]; lrest = m[2] + lrest;
    const tail = lrest + (rest ? ' ' + rest : '');
    out.push(`${ctx}${pre}{colist|${A}|${B}}${tail}`);
    const [vpre, vA] = lastWord(vp);
    out.push(`${ctx}${vpre}{noco|${vA}|${B}}${tail}`);
  }
  return out;
}

// G) number-alternation sentences: "cat_sg|cat_pl ~ head_sg|head_pl ~ sentence"
// sentence uses [sg text|pl text] alternations and slots {V:lemma:tense} {P:pos|subj|obj} {O:sg:pl}
export function numbered(lines: string[]): string[] {
  const out: string[] = [];
  for (const L of lines) {
    const [cats, heads, sent] = L.split('~').map((x) => x.trim());
    const [cS, cP] = cats.split('|');
    const [hS, hP] = heads.split('|');
    for (const v of [0, 1]) {
      const n = v === 0 ? 's' : 'p';
      const cat = v === 0 ? cS : cP;
      const head = v === 0 ? hS : hP;
      if (cat === '-') continue;
      let t = sent.replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g, (_m, a, b) => (v === 0 ? a : b));
      t = t.replace(/\{V:([^:}]+):([^:}]+)\}/g, (_m, lemma, tense) => `{sva|${n}|${tense}|${lemma}|${head}|${cat}}`);
      t = t.replace(/\{P:([a-z]+)\}/g, (_m, ty) => `{pn|${ty}_${n}|${head}}`);
      t = t.replace(/\{O:([^:}]+):([^:}]+)\}/g, (_m, sg, pl) => `{${v === 0 ? 'ps' : 'pp'}|${sg}|${pl}}`);
      out.push(t);
    }
  }
  return out;
}

// E) introductory elements: "[ctx >>] intro ~ main clause"
export function intros(lines: string[]): string[] {
  return lines.map((L) => {
    const [a, main] = L.split('~').map((x) => x.trim());
    const [ctx, intro] = splitCtx(a);
    const [pre, A] = lastWord(intro);
    const [B, rest] = firstWord(main);
    return `${ctx}${pre}{intro|${A}|${B}}${rest}`;
  });
}

// F) restrictive: "[ctx >>] before ~ noun ~ name ~ after"
export function restrictives(lines: string[]): string[] {
  return lines.map((L) => {
    const [a, noun, name, after] = L.split('~').map((x) => x.trim());
    const [ctx, before] = splitCtx(a);
    return `${ctx}${before ? before + ' ' : ''}{restr|${noun}|${name}} ${after}`;
  });
}
