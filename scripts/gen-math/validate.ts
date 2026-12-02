// Validates the generated math bank. Run: npx --yes tsx scripts/gen-math/validate.ts
// 1) static schema/format checks on every src/data/questions/math-*.json question
// 2) regenerates every question from its template+seed (provenance) and re-verifies it with the
//    template's independent checker (plug-back / brute force / numeric evaluation), including
//    that every distractor is wrong and every accepted grid form is right
// 3) checks lessons/math.json
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Lesson, Question, SkillId } from '../../src/types';
import { build, Frac, isApproxForm, numOf, toFrac, F, Template } from './lib';
import { ALL_SKILLS } from './skills';
const proc = (globalThis as unknown as { process: { argv: string[]; exit(c: number): never } }).process;

const here = dirname(fileURLToPath(import.meta.url));
const qDir = join(here, '..', '..', 'src', 'data', 'questions');
const lessonFile = join(here, '..', '..', 'src', 'data', 'lessons', 'math.json');
const errors: string[] = [];
const err = (id: string, m: string) => { if (errors.length < 400) errors.push(`${id}: ${m}`); else if (errors.length === 400) errors.push('… (truncated)'); };

const DOMAIN_OF: Record<string, string> = {};
for (const d of ALL_SKILLS) DOMAIN_OF[d.skill] = d.domain;
const MATH_SKILLS = Object.keys(DOMAIN_OF) as SkillId[];
const TEMPLATES = new Map<string, Template>();
for (const d of ALL_SKILLS) for (const t of d.templates) TEMPLATES.set(t.id, t);

// ---------- 1. static checks ----------
const files = readdirSync(qDir).filter((f) => /^math-.*\.json$/.test(f)).sort();
let totalBytes = 0;
const all: Question[] = [];
for (const f of files) {
  const p = join(qDir, f);
  totalBytes += statSync(p).size;
  const raw = readFileSync(p, 'utf8');
  let arr: Question[];
  try { arr = JSON.parse(raw); } catch (e) { err(f, 'invalid JSON ' + e); continue; }
  if (!Array.isArray(arr)) { err(f, 'not an array'); continue; }
  const expectSkill = f.replace(/^math-|\.json$/g, '');
  for (const q of arr) { if (q.skill !== expectSkill) err(q.id, `in ${f} but skill=${q.skill}`); all.push(q); }
}
const BAD = /NaN|undefined|Infinity|\[object|null/;
const LONGFLOAT = /\d\.\d{7,}/;
const LATEX = /\\[a-zA-Z]|\$\$|\*\*|`|\\\(|\\\[/;
const ids = new Set<string>();
const keys = new Set<string>();
const strings = (q: Question) => [q.prompt, q.explanation, q.passage ?? '', ...(q.choices ?? []), ...(q.acceptedAnswers ?? []), ...(q.table ? [...q.table.headers, ...q.table.rows.flat(), q.table.caption ?? ''] : [])];
for (const q of all) {
  const id = q.id ?? '(no id)';
  if (!/^m-[a-z0-9]{3}-\d{5}$/.test(id)) err(id, 'bad id format');
  if (ids.has(id)) err(id, 'duplicate id'); ids.add(id);
  if (q.section !== 'math') err(id, 'section must be math');
  if (!MATH_SKILLS.includes(q.skill)) err(id, 'unknown skill ' + q.skill);
  if (DOMAIN_OF[q.skill] !== q.domain) err(id, `skill ${q.skill} not in domain ${q.domain}`);
  if (![1, 2, 3].includes(q.difficulty)) err(id, 'bad difficulty');
  if (q.source !== 'template') err(id, 'source must be template');
  if (!Array.isArray(q.hackIds)) err(id, 'hackIds must be an array');
  if (!q.prompt?.trim()) err(id, 'empty prompt');
  if (!q.explanation?.trim() || q.explanation.length < 25) err(id, 'explanation missing/too short');
  const allowed = new Set(['id', 'section', 'domain', 'skill', 'difficulty', 'passage', 'table', 'prompt', 'choices', 'answerIndex', 'acceptedAnswers', 'explanation', 'hackIds', 'source']);
  for (const k of Object.keys(q)) if (!allowed.has(k)) err(id, 'unexpected field ' + k);
  for (const s of strings(q)) {
    if (typeof s !== 'string') { err(id, 'non-string text field'); continue; }
    if (BAD.test(s)) err(id, `bad token in "${s.slice(0, 80)}"`);
    if (LONGFLOAT.test(s)) err(id, `unformatted float in "${s.slice(0, 80)}"`);
    if (LATEX.test(s)) err(id, `LaTeX/markdown in "${s.slice(0, 80)}"`);
    if (/[^\S\n]{2,}/.test(s)) err(id, `double space in "${s.slice(0, 60)}"`);
    if (/(^|[\s(=])-\d/.test(s.replace(/^-/, '')) && !q.acceptedAnswers?.includes(s)) err(id, `ASCII minus in "${s.slice(0, 60)}"`);
  }
  if (q.table) {
    const w = q.table.headers.length;
    if (!w || !q.table.rows.length || q.table.rows.some((r) => r.length !== w)) err(id, 'ragged/empty table');
  }
  if (q.choices) {
    if (q.acceptedAnswers) err(id, 'MC must not have acceptedAnswers');
    if (q.choices.length !== 4) err(id, 'MC needs exactly 4 choices');
    if (q.choices.some((c) => !c?.trim())) err(id, 'empty choice');
    if (new Set(q.choices.map((c) => c.trim().toLowerCase())).size !== q.choices.length) err(id, 'duplicate choices');
    if (!Number.isInteger(q.answerIndex) || q.answerIndex! < 0 || q.answerIndex! > 3) err(id, 'bad answerIndex');
  } else {
    if (q.answerIndex !== undefined) err(id, 'grid-in must not have answerIndex');
    if (!q.acceptedAnswers?.length) err(id, 'grid-in needs acceptedAnswers');
    for (const a of q.acceptedAnswers ?? []) {
      const neg = /^[-−]/.test(a);
      if (a.length > (neg ? 6 : 5)) err(id, `grid answer too long "${a}"`);
      if (!/^[-−]?(\d+(\.\d+)?|\.\d+|\d+\/\d+)$/.test(a)) err(id, `grid answer not gridable "${a}"`);
    }
  }
  const key = q.prompt + '|' + JSON.stringify(q.table ?? '') + '|' + [...(q.choices ?? [])].sort().join('|');
  if (keys.has(key)) err(id, 'duplicate question (prompt+choices)');
  keys.add(key);
}

// ---------- 2. template re-verification ----------
const prov: Record<string, [string, number]> = JSON.parse(readFileSync(join(here, 'out', 'provenance.json'), 'utf8'));
const perT: Record<string, { n: number; fail: number }> = {};
let verified = 0;
for (const q of all) {
  const pv = prov[q.id];
  if (!pv) { err(q.id, 'no provenance'); continue; }
  const [tid, k] = pv;
  const t = TEMPLATES.get(tid);
  const st = (perT[tid] ??= { n: 0, fail: 0 });
  st.n++;
  const fail = (m: string) => { st.fail++; err(q.id, `[${tid}] ${m}`); };
  if (!t) { fail('unknown template'); continue; }
  let b;
  try { b = build(t, k); } catch (e) { fail('rebuild threw ' + e); continue; }
  if (!b) { fail('rebuild returned null'); continue; }
  if (b.prompt !== q.prompt) { fail('prompt differs on regeneration'); continue; }
  if (JSON.stringify(b.choices ?? null) !== JSON.stringify(q.choices ?? null)) { fail('choices differ on regeneration'); continue; }
  const ok = (s: string) => { try { return b!.check(s); } catch { return false; } };
  if (q.choices) {
    q.choices.forEach((c, i) => {
      const res = ok(c);
      if (i === q.answerIndex && !res) fail(`checker rejects keyed answer "${c}"`);
      if (i !== q.answerIndex && res) fail(`checker accepts distractor "${c}"`);
    });
    // sanity: checker must reject a perturbed numeric answer (catches always-true checkers)
    const keyed = q.choices[q.answerIndex!];
    const v = numOf(keyed);
    if (!Number.isNaN(v) && !t.rangeAnswer) for (const p of [v + 1, v - 0.75, v * 1.5 + 0.37]) if (ok(String(Math.round(p * 1e6) / 1e6))) fail(`checker accepts perturbed value ${p}`);
    if (ok('') || ok('zzz')) fail('checker accepts garbage');
  } else {
    const acc = q.acceptedAnswers!;
    const fv = b.value!;
    const V = fv.val();
    if (!ok(V.toFixed(12))) fail(`checker rejects exact value ${V}`);
    for (const a of acc) {
      if (isApproxForm(a, fv)) { const d = (a.split('.')[1] ?? '').length; if (d < 3 || Math.abs(numOf(a) - V) > 10 ** -d + 1e-9) fail(`approx form "${a}" not a valid rounding/truncation of ${V}`); }
      else if (!ok(a)) fail(`checker rejects accepted "${a}"`);
      if (Math.abs(numOf(a) - V) > 1e-3 * Math.max(1, Math.abs(V))) fail(`accepted "${a}" far from exact ${V}`);
    }
    if (!t.rangeAnswer) for (const p of [V + 1, V - 0.75, V * 1.5 + 0.37]) if (ok(String(Math.round(p * 1e6) / 1e6))) fail(`checker accepts perturbed value ${p}`);
    if (ok('') || ok('zzz')) fail('checker accepts garbage');
  }
  verified++;
}
void Frac;

// ---------- 3. lessons ----------
let lessons: Lesson[] = [];
try { lessons = JSON.parse(readFileSync(lessonFile, 'utf8')); } catch (e) { err('lessons', 'cannot read lessons/math.json ' + e); }
const seen = new Set<string>();
for (const l of lessons) {
  const id = 'lesson:' + l.skill;
  if (!MATH_SKILLS.includes(l.skill)) err(id, 'unknown skill');
  if (seen.has(l.skill)) err(id, 'duplicate lesson'); seen.add(l.skill);
  if (!l.title?.trim() || !l.whatItTests?.trim()) err(id, 'missing title/whatItTests');
  if (!Array.isArray(l.howToSolve) || l.howToSolve.length < 3) err(id, 'howToSolve needs ≥3 steps');
  if (!Array.isArray(l.commonTraps) || l.commonTraps.length < 2) err(id, 'commonTraps needs ≥2');
  if (l.rules && l.rules.some((r) => !r.rule?.trim() || !r.example?.trim())) err(id, 'bad rule');
  const w = l.workedExample;
  if (!w?.prompt?.trim() || !w.answer?.trim() || !w.walkthrough?.trim()) err(id, 'incomplete worked example');
  if (w?.choices && w.choices.length !== 4) err(id, 'worked example choices must be 4');
  const txt = JSON.stringify(l);
  if (BAD.test(txt.replace(/"rules":null/g, ''))) err(id, 'bad token');
  if (LATEX.test(txt.replace(/\\n/g, '').replace(/\\"/g, ''))) err(id, 'LaTeX/markdown');
}
for (const s of MATH_SKILLS) if (!seen.has(s)) err('lessons', 'missing lesson for ' + s);

// ---------- report ----------
const bySkill: Record<string, { n: number; d: number[]; grid: number }> = {};
for (const q of all) { const s = (bySkill[q.skill] ??= { n: 0, d: [0, 0, 0], grid: 0 }); s.n++; s.d[q.difficulty - 1]++; if (!q.choices) s.grid++; }
console.log('skill'.padEnd(24), 'n', 'd1/d2/d3', 'grid', 'templates');
for (const d of ALL_SKILLS) { const s = bySkill[d.skill]; if (s) console.log(d.skill.padEnd(24), s.n, s.d.join('/'), s.grid, d.templates.length); }
const grid = all.filter((q) => !q.choices).length;
console.log(`questions: ${all.length}  MC: ${all.length - grid}  grid-in: ${grid} (${((grid / all.length) * 100).toFixed(1)}%)  templates: ${TEMPLATES.size}`);
console.log(`re-verified by template checkers: ${verified}/${all.length}; templates with failures: ${Object.entries(perT).filter(([, v]) => v.fail).map(([k, v]) => `${k}(${v.fail}/${v.n})`).join(', ') || 'none'}`);
console.log(`lessons: ${lessons.length}`);
console.log(`total question JSON size: ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
if (errors.length) { console.log(`\n${errors.length} ERRORS:`); for (const e of errors.slice(0, 120)) console.log('  ' + e); proc.exit(1); }
console.log('\nALL CHECKS PASSED');
