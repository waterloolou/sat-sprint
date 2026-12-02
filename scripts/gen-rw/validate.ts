// Validate R&W question banks and lessons. Run: npx --yes tsx scripts/gen-rw/validate.ts [--sample N]
import * as fs from 'fs';
import * as path from 'path';
import { DOMAIN, ABBR, CONV_PROMPT, TRANS_PROMPT, WIC_PROMPT, mulberry32 } from './lib';

const QDIR = path.join(__dirname, '../../src/data/questions');
const LFILE = path.join(__dirname, '../../src/data/lessons/rw.json');
const SKILLS = Object.keys(DOMAIN);
const errors: string[] = [];
const warn: string[] = [];
const err = (id: string, m: string) => errors.push(`${id}: ${m}`);

const ids = new Set<string>();
const pp = new Map<string, string>();
let total = 0, bytes = 0;
const all: any[] = [];
for (const skill of SKILLS) {
  const f = path.join(QDIR, `rw-${skill}.json`);
  if (!fs.existsSync(f)) { errors.push('missing file ' + f); continue; }
  const raw = fs.readFileSync(f, 'utf8');
  bytes += raw.length;
  const qs = JSON.parse(raw);
  if (!Array.isArray(qs)) { errors.push(f + ' not an array'); continue; }
  const pos = [0, 0, 0, 0];
  for (const q of qs) {
    total++;
    all.push(q);
    const id = q.id ?? '(no id)';
    const s = JSON.stringify(q);
    if (/undefined|NaN|\[object/.test(s)) err(id, 'contains undefined/NaN/[object');
    if (typeof q.id !== 'string' || !new RegExp(`^rw-${ABBR[skill]}-\\d{5}$`).test(q.id)) err(id, 'bad id format');
    if (ids.has(q.id)) err(id, 'duplicate id'); ids.add(q.id);
    if (q.section !== 'rw') err(id, 'section');
    if (q.skill !== skill) err(id, 'skill mismatch with file');
    if (q.domain !== DOMAIN[skill]) err(id, 'domain/skill pairing');
    if (![1, 2, 3].includes(q.difficulty)) err(id, 'difficulty');
    if (typeof q.prompt !== 'string' || !q.prompt.trim()) err(id, 'prompt');
    if (!Array.isArray(q.choices) || q.choices.length !== 4) err(id, 'choices != 4');
    else {
      if (q.choices.some((c: any) => typeof c !== 'string' || !c.trim())) err(id, 'empty choice');
      if (new Set(q.choices.map((c: string) => c.trim().toLowerCase())).size !== 4) err(id, 'choices not distinct');
    }
    if (!Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex > 3) err(id, 'answerIndex');
    else pos[q.answerIndex]++;
    if (typeof q.explanation !== 'string' || q.explanation.trim().length < 20) err(id, 'explanation');
    if (!['template', 'authored'].includes(q.source)) err(id, 'source');
    if (!Array.isArray(q.hackIds)) err(id, 'hackIds');
    if (q.acceptedAnswers) err(id, 'acceptedAnswers on MC');
    const p = q.passage ?? '';
    if (!p.trim()) err(id, 'empty passage');
    const blanks = (p.match(/______/g) || []).length;
    if (['boundaries', 'form_structure_sense', 'transitions'].includes(skill) && blanks !== 1) err(id, `blank count ${blanks}`);
    if (skill === 'words_in_context' && q.prompt === WIC_PROMPT && blanks !== 1) err(id, 'wic blank count');
    if (['boundaries', 'form_structure_sense'].includes(skill) && q.prompt !== CONV_PROMPT) err(id, 'conventions prompt');
    if (skill === 'transitions' && q.prompt !== TRANS_PROMPT) err(id, 'transitions prompt');
    if (skill === 'cross_text' && !(p.startsWith('Text 1\n') && p.includes('\n\nText 2\n'))) err(id, 'cross_text format');
    if (skill === 'evidence_quantitative') {
      const t = q.table;
      if (!t || !Array.isArray(t.headers) || !Array.isArray(t.rows) || t.rows.some((r: any[]) => r.length !== t.headers.length)) err(id, 'bad table');
    }
    if (skill === 'rhetorical_synthesis' && !p.startsWith('While researching a topic, a student has taken the following notes:')) err(id, 'rs format');
    if (/[*#`]|\\\(|\$\$/.test(p + q.prompt + q.choices?.join(''))) warn.push(`${id}: markdown/latex-like character`);
    const words = p.replace(/^Text 1\n|\n\nText 2\n/g, ' ').split(/\s+/).filter(Boolean).length;
    if (skill !== 'rhetorical_synthesis' && skill !== 'cross_text' && skill !== 'evidence_quantitative' && (words < 8 || words > 175)) warn.push(`${id}: passage length ${words}`);
    const key = p + '||' + q.prompt + '||' + JSON.stringify(q.table ?? '');
    if (pp.has(key)) err(id, 'duplicate passage+prompt with ' + pp.get(key)); else pp.set(key, id);
  }
  // answer balance: each position within ±20% of the mean (and at least within 3 for tiny sets)
  const mean = qs.length / 4;
  const bad = pos.some((c) => Math.abs(c - mean) > Math.max(3, mean * 0.2));
  console.log(`${skill.padEnd(24)} n=${String(qs.length).padStart(4)}  answerIndex dist ${pos.join('/')}${bad ? '  <-- UNBALANCED' : ''}`);
  if (bad) errors.push(skill + ' answer positions unbalanced');
}

// lessons
if (!fs.existsSync(LFILE)) errors.push('missing lessons file');
else {
  const L = JSON.parse(fs.readFileSync(LFILE, 'utf8'));
  const sk = L.map((l: any) => l.skill);
  for (const s of SKILLS) if (sk.filter((x: string) => x === s).length !== 1) errors.push('lesson count for ' + s);
  if (L.length !== SKILLS.length) errors.push('lesson total ' + L.length);
  for (const l of L) {
    if (!l.title || !l.whatItTests || !l.howToSolve?.length || !l.commonTraps?.length || !l.workedExample?.prompt || !l.workedExample?.answer) errors.push('lesson incomplete ' + l.skill);
    if (['boundaries', 'form_structure_sense'].includes(l.skill) && !(l.rules?.length >= 12)) errors.push('cheat sheet too short ' + l.skill);
  }
}

console.log(`\nTotal ${total} questions, ${(bytes / 1e6).toFixed(2)} MB`);
if (bytes > 5.2e6) errors.push('total size over ~5 MB');
if (warn.length) console.log(`${warn.length} warnings, e.g.\n  ` + warn.slice(0, 8).join('\n  '));
if (errors.length) { console.log(`\n${errors.length} ERRORS:\n  ` + errors.slice(0, 40).join('\n  ')); process.exitCode = 1; }
else console.log('\nAll checks passed.');

// optional random sample for manual review
const si = process.argv.indexOf('--sample');
if (si > 0) {
  const n = Number(process.argv[si + 1] || 40);
  const rnd = mulberry32(Number(process.argv[si + 2] || 7));
  const L = 'ABCD';
  for (let i = 0; i < n; i++) {
    const q = all[Math.floor(rnd() * all.length)];
    console.log(`\n=== ${q.id} (${q.skill}, d${q.difficulty})\n${q.passage}${q.table ? '\n' + JSON.stringify(q.table) : ''}\nQ: ${q.prompt}\n${q.choices.map((c: string, j: number) => `${L[j]}${j === q.answerIndex ? '*' : ' '} ${c}`).join('\n')}`);
    if (process.argv.includes('--expl')) console.log('EXPL: ' + q.explanation);
  }
}
