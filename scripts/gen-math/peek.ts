// Print k sample instances per template (human-readable) for review. Usage: tsx peek.ts <abbr|template-prefix> [k]
import { build } from './lib';
import { ALL_SKILLS } from './skills';
const [flt, kArg] = process.argv.slice(2);
const K = Number(kArg ?? 1);
for (const def of ALL_SKILLS) for (const t of def.templates) {
  if (flt && !(def.abbr === flt || t.id.startsWith(flt))) continue;
  let shown = 0;
  for (let k = 0; shown < K && k < 50; k++) {
    const b = build(t, k * 7 + 3);
    if (!b) continue;
    shown++;
    console.log(`\n### ${t.id} d${t.diff} #${k * 7 + 3}`);
    if (b.table) console.log('TABLE', JSON.stringify(b.table));
    console.log(b.prompt);
    if (b.choices) b.choices.forEach((c, i) => console.log(`  ${'ABCD'[i]}${i === b.answerIndex ? '*' : ' '} ${c}`));
    else console.log('  GRID:', b.acceptedAnswers!.join(' | '));
    console.log('  EXPL:', b.explanation);
  }
}
