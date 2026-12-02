// Generates src/data/questions/math-<skill>.json from the template generators.
// Run: npx --yes tsx scripts/gen-math/generate.ts [skillFilter...] [--dry] [--sample N]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Difficulty, Question } from '../../src/types';
import { build, SkillDef, Template } from './lib';
import { ALL_SKILLS } from './skills';
const proc = (globalThis as unknown as { process: { argv: string[]; exit(c: number): never } }).process;

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', '..', 'src', 'data', 'questions');
const args = proc.argv.slice(2);
const dry = args.includes('--dry');
const sampleN = args.includes('--sample') ? Number(args[args.indexOf('--sample') + 1]) : 0;
const filters = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--sample');

export const SHARES: Record<Difficulty, number> = { 1: 0.3, 2: 0.4, 3: 0.3 };
const MAX_FAILS = 60;

export interface Prov { [qid: string]: [string, number] }

export function generateSkill(def: SkillDef, globalKeys: Set<string>, prov: Prov, log = true): Question[] {
  const out: Question[] = [];
  const perTemplate: Record<string, number> = {};
  let serial = 0;
  for (const d of [1, 2, 3] as Difficulty[]) {
    const ts = def.templates.filter((t) => t.diff === d);
    const target = Math.round(def.count * SHARES[d]);
    if (!ts.length) { console.warn(`!! ${def.skill}: no templates of difficulty ${d}`); continue; }
    const k = new Map<Template, number>(ts.map((t) => [t, 0]));
    const dead = new Set<Template>();
    let made = 0;
    while (made < target && dead.size < ts.length) {
      for (const t of ts) {
        if (made >= target) break;
        if (dead.has(t)) continue;
        let fails = 0;
        for (;;) {
          const kk = k.get(t)!;
          k.set(t, kk + 1);
          const b = build(t, kk);
          const key = b ? b.prompt + '|' + JSON.stringify(b.table ?? '') + '|' + [...(b.choices ?? [])].sort().join('|') : '';
          if (b && !globalKeys.has(key)) {
            globalKeys.add(key);
            serial++;
            const id = `m-${def.abbr}-${String(serial).padStart(5, '0')}`;
            const q: Question = { id, section: 'math', domain: def.domain, skill: def.skill, difficulty: d } as Question;
            if (b.passage) q.passage = b.passage;
            if (b.table) q.table = b.table;
            q.prompt = b.prompt;
            if (b.choices) { q.choices = b.choices; q.answerIndex = b.answerIndex; } else q.acceptedAnswers = b.acceptedAnswers;
            q.explanation = b.explanation;
            q.hackIds = [];
            q.source = 'template';
            out.push(q);
            prov[id] = [t.id, kk];
            perTemplate[t.id] = (perTemplate[t.id] ?? 0) + 1;
            made++;
            break;
          }
          if (++fails >= MAX_FAILS) { dead.add(t); break; }
        }
      }
    }
    if (made < target && log) console.warn(`!! ${def.skill} d${d}: only ${made}/${target} (templates saturated)`);
  }
  if (log) console.log(`${def.skill.padEnd(24)} ${String(out.length).padStart(4)}  templates=${def.templates.length}  ` + Object.entries(perTemplate).map(([a, b]) => `${a.split('.')[1]}:${b}`).join(' '));
  return out;
}

const isMain = proc.argv[1] && fileURLToPath(import.meta.url) === proc.argv[1];
if (isMain) {
  const keys = new Set<string>();
  const prov: Prov = {};
  mkdirSync(outDir, { recursive: true });
  let total = 0;
  for (const def of ALL_SKILLS) {
    if (filters.length && !filters.some((f) => def.skill.includes(f) || def.abbr === f)) continue;
    const qs = generateSkill(def, keys, prov);
    total += qs.length;
    if (sampleN) {
      const step = Math.max(1, Math.floor(qs.length / sampleN));
      for (let i = 0; i < qs.length; i += step) console.log(JSON.stringify(qs[i], null, 1));
    }
    if (!dry) writeFileSync(join(outDir, `math-${def.skill}.json`), '[\n' + qs.map((q) => JSON.stringify(q)).join(',\n') + '\n]\n');
  }
  if (!dry && !filters.length) writeFileSync(join(here, 'out', 'provenance.json'), JSON.stringify(prov));
  console.log('TOTAL', total);
}
