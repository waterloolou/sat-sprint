// Build all R&W question banks. Run: npx --yes tsx scripts/gen-rw/build.ts
import * as fs from 'fs';
import * as path from 'path';
import { RawQ, finalize, ABBR, mulberry32, hashStr, shuffle } from './lib';
import type { Difficulty, Question } from '../../src/types';
import { convQuestions } from './convAll';
import { genTransitions, framesFromPairs } from './transitions';
import { genWic, genMeaning } from './wic';
import { genQuant } from './quant';
import { fromPSets, fromItems, fromRSets } from './authored';
import { IC } from './data/bank1';
import t1 from './data/trans1';
import t2 from './data/trans2';
import t3 from './data/trans3';
import w1 from './data/wic1';
import w2, { MEANING } from './data/wic2';
import w3 from './data/wic3';
import { loadAuthored } from './authoredAll';

const OUT = path.join(__dirname, '../../src/data/questions');

function assignDifficulty(qs: RawQ[]): Difficulty[] {
  // authored difficulties are kept; template ones get 30/40/30 tertiles by complexity score
  const idx = qs.map((q, i) => i).filter((i) => qs[i].difficulty === undefined);
  idx.sort((a, b) => (qs[a].score ?? 0) - (qs[b].score ?? 0));
  const res: Difficulty[] = qs.map((q) => (q.difficulty ?? 2) as Difficulty);
  idx.forEach((qi, rank) => {
    const f = rank / idx.length;
    res[qi] = f < 0.3 ? 1 : f < 0.7 ? 2 : 3;
  });
  return res;
}

export function buildAll(): Record<string, Question[]> {
  const raw: RawQ[] = [
    ...convQuestions(),
    ...genTransitions([...t1, ...t2, ...t3, ...framesFromPairs(IC)]),
    ...genWic([...w1, ...w2, ...w3]),
    ...genMeaning(MEANING),
    ...genQuant(),
    ...loadAuthored(),
  ];
  // dedupe by passage+prompt
  const seen = new Set<string>();
  const bySkill: Record<string, RawQ[]> = {};
  let dups = 0;
  for (const q of raw) {
    const k = (q.passage ?? '') + '||' + q.prompt + '||' + JSON.stringify(q.table ?? '');
    if (seen.has(k)) { dups++; continue; }
    seen.add(k);
    (bySkill[q.skill] ||= []).push(q);
  }
  if (dups) console.log('removed duplicates:', dups);
  const out: Record<string, Question[]> = {};
  for (const [skill, qs] of Object.entries(bySkill)) {
    const rnd = mulberry32(hashStr(skill));
    // stable shuffle so sub-types are interleaved
    const order = shuffle(qs.map((_, i) => i), rnd);
    const ordered = order.map((i) => qs[i]);
    const diffs = assignDifficulty(ordered);
    const positions = shuffle(ordered.map((_, i) => i % 4), rnd);
    out[skill] = ordered.map((q, i) => finalize(q, positions[i], `rw-${ABBR[skill]}-${String(i + 1).padStart(5, '0')}`, rnd, diffs[i]));
  }
  return out;
}

if (require.main === module) {
  const out = buildAll();
  fs.mkdirSync(OUT, { recursive: true });
  let total = 0, bytes = 0;
  const diffTot = [0, 0, 0];
  let tpl = 0, auth = 0;
  for (const [skill, qs] of Object.entries(out)) {
    const file = path.join(OUT, `rw-${skill}.json`);
    const json = JSON.stringify(qs);
    fs.writeFileSync(file, json);
    bytes += json.length;
    total += qs.length;
    const d = [1, 2, 3].map((x) => qs.filter((q) => q.difficulty === x).length);
    d.forEach((v, i) => (diffTot[i] += v));
    qs.forEach((q) => (q.source === 'template' ? tpl++ : auth++));
    console.log(skill.padEnd(24), String(qs.length).padStart(5), ' diff', d.join('/'), ' src', qs[0].source);
  }
  console.log('TOTAL', total, 'diff', diffTot.join('/'), 'template', tpl, 'authored', auth, 'size', (bytes / 1e6).toFixed(2) + ' MB');
}
