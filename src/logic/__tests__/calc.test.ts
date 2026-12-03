import assert from 'node:assert/strict';
import { evaluate, makeFn, analyze, fmt, fmtFraction, fmtExact } from '../calc';

const D = { mode: 'deg' as const };
const R = { mode: 'rad' as const };
const near = (a: number, b: number, msg: string) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} vs ${b}`);
const cases: [string, number, any?][] = [
  ['2+3*4', 14], ['(2+3)*4', 20], ['2^3^2', 512], ['-2^2', -4], ['2^-1', 0.5], ['2(3+4)', 14],
  ['(1+2)(3+4)', 21], ['2π', 2 * Math.PI], ['3sin(30)', 1.5], ['sin30', 0.5], ['√16', 4], ['√(9)+1', 4],
  ['sqrt2^2', 2], ['10%', 0.1], ['5!', 120], ['cos(60)', 0.5], ['tan(45)', 1], ['asin(0.5)', 30],
  ['sin(π/6)', 0.5, R], ['log(1000)', 3], ['ln(e)', 1], ['(-8)^(1/3)', -2], ['abs(-3.5)', 3.5],
  ['3 × 4 ÷ 2', 6], ['12/4/3', 1], ['1.5e3', 1500], ['2ans', 10, { mode: 'deg', ans: 5 }], ['(2+3', 5],
  ['sin(180)', 0], ['4/3π2^3', (4 / 3) * Math.PI * 8],
];
for (const [src, want, env] of cases) near(evaluate(src, env ?? D), want, src);
for (const bad of ['2+', '*3', 'foo(2)', 'sin', '1..2', '']) assert.throws(() => evaluate(bad, D), bad);
assert.throws(() => evaluate('2x', D), /Graph/);
assert.equal(fmt(0.1 + 0.2), '0.3');
assert.equal(fmtFraction(0.75), '3/4');
assert.equal(fmtFraction(-2 / 3), '−2/3');
assert.equal(fmtExact(5 * Math.sqrt(3)), '5√3');
assert.equal(fmtExact((2 * Math.PI) / 3), '2π/3');

// graphing: system intersection, quadratic zeros + vertex, double root
const f1 = makeFn('2x+1', 'deg')!, f2 = makeFn('-x+7', 'deg')!;
const pts = analyze([f1, f2], ['y1', 'y2'], -10, 10);
const inter = pts.find((p) => p.kind === 'intersection')!;
near(inter.x, 2, 'intersection x'); near(inter.y, 5, 'intersection y');
const q = analyze([makeFn('x^2-6x+5', 'deg')!], ['y1'], -10, 10);
assert.deepEqual(q.filter((p) => p.kind === 'zero').map((p) => p.x), [1, 5]);
const v = q.find((p) => p.kind === 'min')!; near(v.x, 3, 'vertex x'); near(v.y, -4, 'vertex y');
const dbl = analyze([makeFn('(x-2)^2', 'deg')!], ['y1'], -10, 10).filter((p) => p.kind === 'zero');
assert.equal(dbl.length, 1); near(dbl[0].x, 2, 'double root');
const tan = analyze([makeFn('tan(x)', 'rad')!], ['y1'], -2, 2).filter((p) => p.kind === 'zero');
assert.equal(tan.length, 1, 'tan asymptote not a zero');
console.log('calc tests passed:', cases.length, 'evals + graph checks');
