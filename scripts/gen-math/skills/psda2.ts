import { F, Frac, Rng, SkillDef, Template, approx, big, cap, dec, eqz, evSafe, fmt, name, numOf, pair, plug, plus, rhs, terms, valOf, MINUS } from '../lib';

const N = (v: number | Frac) => fmt(v);
const D = (v: number, p = 2) => dec(v, p);
const L = (a: number | Frac, b: number | Frac, v = 'x') => terms([[a, v], [b, '']]);
/** decimal-coefficient linear expression, e.g. "−2.33x + 38.5" */
const Ld = (m: number, b: number, v = 'x') => {
  const mm = Math.abs(m) === 1 ? (m < 0 ? MINUS : '') : D(m, 3);
  const head = `${mm}${v}`;
  return b === 0 ? head : `${head} ${b < 0 ? MINUS : '+'} ${D(Math.abs(b), 3)}`;
};

// ============================== two_var_data ==============================
const BF = [
  { x: 'hours studied', y: 'test score', xu: 'hour', yu: 'points', m: [2, 8], b: [45, 70], xr: [0, 8], dec: 1 },
  { x: 'outdoor temperature, in °F', y: 'number of iced drinks sold', xu: 'degree Fahrenheit', yu: 'drinks', m: [2, 9], b: [-120, -20], xr: [60, 100], dec: 1 },
  { x: 'age of a car, in years', y: 'resale value, in thousands of dollars', xu: 'year', yu: 'thousand dollars', m: [-3, -1], b: [25, 40], xr: [1, 10], dec: 2 },
  { x: 'number of employees', y: 'monthly revenue, in thousands of dollars', xu: 'employee', yu: 'thousand dollars', m: [3, 12], b: [10, 60], xr: [5, 40], dec: 1 },
  { x: 'elevation, in hundreds of meters', y: 'boiling point of water, in °C', xu: 'hundred meters', yu: 'degrees Celsius', m: [-0.4, -0.2], b: [99, 100], xr: [0, 30], dec: 2 },
  { x: 'number of practice sessions', y: 'free throws made out of 50', xu: 'practice session', yu: 'free throws', m: [0.5, 2], b: [15, 25], xr: [2, 15], dec: 1 },
  { x: 'screen time per day, in hours', y: 'hours of sleep per night', xu: 'hour of screen time', yu: 'hours of sleep', m: [-0.6, -0.2], b: [8.5, 9.5], xr: [1, 8], dec: 2 },
  { x: 'length of a fish, in centimeters', y: 'weight of the fish, in grams', xu: 'centimeter', yu: 'grams', m: [10, 30], b: [-200, -50], xr: [15, 40], dec: 1 },
] as const;
function bfLine(r: Rng) {
  const c = r.pick(BF);
  const m = Math.round((c.m[0] + r() * (c.m[1] - c.m[0])) * 10 ** c.dec) / 10 ** c.dec;
  const b = Math.round((c.b[0] + r() * (c.b[1] - c.b[0])) * 10) / 10;
  if (m === 0) return null;
  return { c, m, b };
}
const tvd: Template[] = [
  {
    id: 'tvd.predict', diff: 1,
    gen: (r) => {
      const z = bfLine(r); if (!z) return null;
      const { c, m, b } = z;
      const x = r.int(c.xr[0], c.xr[1]);
      const y = Math.round((m * x + b) * 1000) / 1000;
      return {
        prompt: `A scatterplot shows the relationship between ${c.x}, x, and ${c.y}, y, for a group of data. The line of best fit is y = ${Ld(m, b)}. What is the predicted ${c.y.split(',')[0]} when x = ${x}?`,
        answer: D(y, 3), value: y,
        distractors: [D(m + b + x, 3), D(m * x - b, 3), D((x - b) / m, 3), D(b, 3)],
        explanation: `Plug x = ${x} into the line: ${D(m, 3)}(${x})${plus(b)} = ${D(y, 3)}. Trap: solving for x instead of plugging x in.`,
        check: (s) => plug(s, (v) => approx(v, evSafe(Ld(m, b), { x }), 1e-6)),
      };
    },
  },
  {
    id: 'tvd.slopeInterp', diff: 2, pGrid: 0,
    gen: (r) => {
      const z = bfLine(r); if (!z) return null;
      const { c, m, b } = z;
      const up = m > 0, mm = D(Math.abs(m), 3);
      const truth = `For each increase of 1 ${c.xu} in ${c.x.split(',')[0]}, the predicted ${c.y.split(',')[0]} ${up ? 'increases' : 'decreases'} by ${mm} ${c.yu}.`;
      return {
        prompt: `The line of best fit for data relating ${c.x}, x, to ${c.y}, y, is y = ${Ld(m, b)}. Which statement is the best interpretation of the slope of the line?`,
        answer: truth,
        distractors: [`For each increase of 1 ${c.xu} in ${c.x.split(',')[0]}, the predicted ${c.y.split(',')[0]} ${up ? 'decreases' : 'increases'} by ${mm} ${c.yu}.`, `The predicted ${c.y.split(',')[0]} is ${D(b, 3)} ${c.yu} when ${c.x.split(',')[0]} is 0.`, `For each increase of 1 ${c.yu.replace(/s$/, '')} in ${c.y.split(',')[0]}, the ${c.x.split(',')[0]} ${up ? 'increases' : 'decreases'} by ${mm}.`, `Every data point lies exactly ${mm} ${c.yu} above the line.`],
        explanation: `Slope = change in y per 1-unit change in x. Here the slope is ${D(m, 3)}, so each additional ${c.xu} ${up ? 'raises' : 'lowers'} the PREDICTED ${c.y.split(',')[0]} by ${mm} ${c.yu}. Trap: confusing the slope with the y-intercept (${D(b, 3)}) or reversing x and y.`,
        check: (s) => { const mt = s.match(/predicted .* (increases|decreases) by ([\d.]+) /); return !!mt && s.startsWith('For each increase of 1 ' + c.xu) && eqz((mt[1] === 'increases' ? 1 : -1) * Number(mt[2]), Math.round(m * 1000) / 1000); },
      };
    },
  },
  {
    id: 'tvd.interceptInterp', diff: 2, pGrid: 0,
    gen: (r) => {
      const z = bfLine(r); if (!z) return null;
      const { c, m, b } = z;
      const xs = c.x.split(',')[0], ys = c.y.split(',')[0];
      const truth = `The predicted ${ys} when the ${xs} is 0 is ${D(b, 3)} ${c.yu}.`;
      return {
        prompt: `The line of best fit for data relating ${c.x}, x, to ${c.y}, y, is y = ${Ld(m, b)}. What is the best interpretation of ${D(b, 3)} in this context?`,
        answer: truth,
        distractors: [`The predicted change in ${ys} for each 1-${c.xu} increase in ${xs} is ${D(b, 3)} ${c.yu}.`, `The predicted ${xs} when the ${ys} is 0 is ${D(b, 3)}.`, `The greatest ${ys} in the data set is ${D(b, 3)} ${c.yu}.`, `The average ${ys} in the data set is ${D(b, 3)} ${c.yu}.`],
        explanation: `The y-intercept is the predicted y-value when x = 0. So ${D(b, 3)} is the predicted ${ys} when ${xs} is 0 (even if that's outside the data). Trap: the slope (${D(m, 3)}) is the change per unit, not the intercept.`,
        check: (s) => s === truth,
      };
    },
  },
  {
    id: 'tvd.residual', diff: 2,
    gen: (r) => {
      const z = bfLine(r); if (!z) return null;
      const { c, m, b } = z;
      const x = r.int(c.xr[0], c.xr[1]);
      const pred = Math.round((m * x + b) * 1000) / 1000;
      const resid = r.nz(-15, 15) * (Math.abs(m) < 1 ? 0.1 : 1);
      const actual = Math.round((pred + resid) * 1000) / 1000;
      const askOver = resid > 0;
      const ans = Math.round(Math.abs(resid) * 1000) / 1000;
      return {
        prompt: `For data relating ${c.x}, x, to ${c.y}, y, the line of best fit is y = ${Ld(m, b)}. One data point is (${x}, ${D(actual, 3)}). By how much is the actual ${c.y.split(',')[0]} for this data point ${askOver ? 'greater' : 'less'} than the value predicted by the line?`,
        answer: D(ans, 3), value: ans,
        distractors: [D(pred, 3), D(actual, 3), D(Math.abs(actual - (m + b)), 3), D(ans * 2, 3)],
        explanation: `Predicted at x = ${x}: ${D(m, 3)}(${x})${plus(b)} = ${D(pred, 3)}. Actual − predicted = ${D(actual, 3)} − ${D(pred, 3)} = ${D(actual - pred, 3)}, so the actual value is ${D(ans, 3)} ${askOver ? 'above' : 'below'} the line (this difference is the residual).`,
        check: (s) => plug(s, (v) => approx(v, Math.abs(actual - (m * x + b)), 1e-6)),
      };
    },
  },
  {
    id: 'tvd.bestFitChoice', diff: 2, pGrid: 0,
    gen: (r) => {
      const m = r.nz(-6, 6) * r.pick([0.5, 1]), b = r.int(-10, 30);
      const kx = r.pick([1, 2]); const xs = [1, 2, 3, 4, 5, 6].map((x) => x * kx);
      const ys = xs.map((x) => Math.round((m * x + b + (r() - 0.5) * 2 * Math.max(1, Math.abs(m) * 0.6)) * 10) / 10);
      const eqS = (mm: number, bb: number) => `y = ${Ld(Math.round(mm * 10) / 10, Math.round(bb * 10) / 10)}`;
      const sse = (s: string) => xs.reduce((acc, x, i) => acc + (evSafe(rhs(s), { x }) - ys[i]) ** 2, 0);
      // least squares
      const mx = xs.reduce((a, c) => a + c, 0) / xs.length, my = ys.reduce((a, c) => a + c, 0) / ys.length;
      const sl = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
      const ic = my - sl * mx;
      const best = sse(eqS(sl, ic));
      return {
        prompt: `The table shows six data points. Which equation best models the data?`,
        table: { headers: ['x', 'y'], rows: xs.map((x, i) => [String(x), D(ys[i], 1)]) },
        answer: eqS(m, b),
        distractors: [eqS(-m, b), eqS(m, -b === b ? b + 10 : -b), eqS(1 / m, b), eqS(m, b + Math.max(8, Math.abs(m) * 5))],
        explanation: `Estimate the slope from the ends of the table: (${D(ys[5], 1)} − ${D(ys[0], 1)})/(${xs[5]} − ${xs[0]}) ≈ ${D((ys[5] - ys[0]) / (xs[5] - xs[0]), 2)}, so the slope is about ${D(m, 1)}; the intercept is about ${D(b, 1)}. Desmos: enter the table and type y₁ ~ mx₁ + b for the regression (m ≈ ${D(sl, 2)}, b ≈ ${D(ic, 2)}). Trap: picking a line with the right intercept but the wrong slope sign.`,
        check: (s) => { const e = sse(s); return Number.isFinite(e) && e <= best * 2 + xs.length * Math.max(1, (Math.abs(m) * 0.6) ** 2) * 1.2; },
      };
    },
  },
  {
    id: 'tvd.association', diff: 1, pGrid: 0,
    gen: (r) => {
      const kind = r.pick(['pos', 'neg', 'none'] as const);
      const xs = [2, 4, 6, 8, 10, 12, 14, 16];
      let ys: number[];
      if (kind === 'none') ys = r.shuffle([12, 30, 18, 25, 14, 28, 20, 16].map((v) => v + r.int(-2, 2)));
      else { const m = (kind === 'pos' ? 1 : -1) * r.int(2, 5), b = kind === 'pos' ? r.int(0, 20) : r.int(90, 120); ys = xs.map((x) => m * x + b + r.int(-3, 3)); }
      const corr = (() => { const mx = xs.reduce((a, b) => a + b) / 8, my = ys.reduce((a, b) => a + b) / 8; const sxy = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0), sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0), syy = ys.reduce((a, y) => a + (y - my) ** 2, 0); return sxy / Math.sqrt(sxx * syy); })();
      if (kind === 'none' && Math.abs(corr) > 0.3) return null;
      const labels = { pos: 'A positive linear association', neg: 'A negative linear association', none: 'No apparent association' };
      return {
        prompt: `The table shows eight pairs of values of x and y. Which choice best describes the association between x and y?`,
        table: { headers: ['x', ...xs.map(String)], rows: [['y', ...ys.map(String)]] },
        answer: labels[kind], order: 'keep',
        distractors: [...Object.values(labels).filter((l) => l !== labels[kind]), 'A perfect linear relationship with no variation'],
        explanation: kind === 'none' ? `As x increases, y goes up and down with no consistent pattern, so there is no apparent association.` : `As x increases, y tends to ${kind === 'pos' ? 'increase' : 'decrease'} at a roughly constant rate, so the association is ${kind === 'pos' ? 'positive' : 'negative'} and linear (not perfect — the points vary a little). Desmos: plot the table and look at the trend.`,
        check: (s) => s === (corr > 0.8 ? labels.pos : corr < -0.8 ? labels.neg : Math.abs(corr) < 0.3 ? labels.none : '?'),
      };
    },
  },
  {
    id: 'tvd.expModel', diff: 3,
    gen: (r) => {
      const ctx = r.pick([['years since 2015', 'number of electric cars registered in a county'], ['weeks since a video was posted', 'number of views'], ['days since a culture was started', 'area of mold, in square millimeters'], ['decades since 1950', 'population of a city, in thousands'], ['months since launch', 'number of app users']]);
      const pctv = r.pick([4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50]), a = r.int(2, 90) * 10;
      const b = 1 + pctv / 100;
      const ask = r.chance(0.5) ? 'pct' : 'pred';
      const x = r.int(1, 3);
      const pred = Math.round(a * b ** x * 1000) / 1000;
      return {
        prompt: `A model for the data relating ${ctx[0]}, x, to the ${ctx[1]}, y, is y = ${big(a)}(${D(b, 2)})^x. ${ask === 'pct' ? `According to the model, by what percent does the predicted ${ctx[1]} increase for each increase of 1 in x?` : `What is the predicted ${ctx[1]} when x = ${x}?`}`,
        answer: ask === 'pct' ? String(pctv) : D(pred, 3), value: ask === 'pct' ? pctv : pred,
        distractors: ask === 'pct' ? [D(b * 100, 0), D(pctv / 100, 2), D(a * pctv / 100, 2), String(pctv * 2)] : [D(a * b * x, 3), D(a + b ** x, 3), D(a * (b - 1) * x + a, 3), D(a * b ** (x + 1), 3)],
        explanation: ask === 'pct' ? `The growth factor is ${D(b, 2)} = 1 + ${D(pctv / 100, 2)}, so each 1-unit increase in x multiplies the prediction by ${D(b, 2)}, a ${pctv}% increase. Trap: answering ${D(b * 100, 0)}.` : `y = ${big(a)}(${D(b, 2)})${['', '¹', '²', '³'][x]} = ${D(pred, 3)}. Trap: multiplying ${D(b, 2)} by ${x} instead of using an exponent.`,
        check: (s) => plug(s, (v) => ask === 'pct' ? eqz(v, (b - 1) * 100) : approx(v, a * Math.pow(b, x), 1e-6)),
      };
    },
  },
  {
    id: 'tvd.compareFits', diff: 3,
    gen: (r) => {
      const ctx = r.pick([['Store A', 'Store B', 'weeks since opening', 'weekly sales, in hundreds of dollars'], ['Plant species A', 'Plant species B', 'days after planting', 'height, in centimeters'], ['City A', 'City B', 'years since 2000', 'population, in thousands']]);
      const x0 = r.int(2, 20), y0 = r.int(20, 120);
      const m1 = r.int(1, 9), m2 = m1 + r.int(1, 6);
      const b1 = y0 - m1 * x0, b2 = y0 - m2 * x0;
      return {
        prompt: `For ${ctx[0]}, the line of best fit relating ${ctx[2]}, x, to ${ctx[3]}, y, is y = ${Ld(m1, b1)}. For ${ctx[1]}, it is y = ${Ld(m2, b2)}. For what value of x do the two lines predict the same ${ctx[3].split(',')[0]}?`,
        answer: String(x0), value: x0,
        distractors: [D((b1 + b2) / (m1 + m2), 2), String(y0), D(Math.abs(b2 - b1) / (m1 + m2), 2), String(x0 + 1)],
        explanation: `Set the predictions equal: ${Ld(m1, b1)} = ${Ld(m2, b2)} → ${m2 - m1}x = ${b1 - b2} → x = ${x0}. Trap: answering the shared y-value (${y0}). Desmos: graph both lines and click the intersection.`,
        check: (s) => plug(s, (x) => eqz(m1 * x + b1, m2 * x + b2)),
      };
    },
  },
  {
    id: 'tvd.largestResidual', diff: 3, pGrid: 0,
    gen: (r) => {
      const m = r.nz(-5, 5), b = r.int(5, 40);
      const xs = [1, 2, 3, 4, 5];
      const res = r.shuffle([0.5, -1, 1.5, -2, 0]);
      const bigI = r.int(0, 4);
      res[bigI] = r.sign() * r.int(5, 9);
      const ys = xs.map((x, i) => m * x + b + res[i]);
      return {
        prompt: `The table shows five data points. The line of best fit for the data is y = ${Ld(m, b)}. For which value of x does the data point have the residual with the greatest absolute value?`,
        table: { headers: ['x', ...xs.map(String)], rows: [['y', ...ys.map((y) => D(y, 1))]] },
        answer: `x = ${xs[bigI]}`, order: 'keep',
        distractors: xs.filter((_, i) => i !== bigI).map((x) => `x = ${x}`).slice(0, 4),
        explanation: `Residual = actual − predicted. Predicted values: ${xs.map((x) => D(m * x + b, 1)).join(', ')}. Residuals: ${res.map((v) => D(v, 1)).join(', ')}. The largest in absolute value is at x = ${xs[bigI]} (${D(res[bigI], 1)}). Trap: picking the largest y-value instead of the largest distance from the line.`,
        check: (s) => { const mt = s.match(/^x = (\d+)$/); if (!mt) return false; const x = Number(mt[1]); const rs = xs.map((xx, i) => Math.abs(ys[i] - (m * xx + b))); return rs[x - 1] === Math.max(...rs); },
      };
    },
  },
  {
    id: 'tvd.predictReverse', diff: 2,
    gen: (r) => {
      const z = bfLine(r); if (!z) return null;
      const { c, m, b } = z;
      const x = r.int(c.xr[0], c.xr[1]);
      const y = Math.round((m * x + b) * 1000) / 1000;
      if (!eqz(y, m * x + b)) return null;
      return {
        prompt: `The line of best fit for data relating ${c.x}, x, to ${c.y}, y, is y = ${Ld(m, b)}. According to the line, what value of x corresponds to a predicted ${c.y.split(',')[0]} of ${D(y, 3)}?`,
        answer: String(x), value: x,
        distractors: [D(m * y + b, 2), D((y + b) / m, 2), D(y / m, 2), String(x + 1)],
        explanation: `Set ${D(y, 3)} = ${Ld(m, b)}: ${D(m, 3)}x = ${D(y - b, 3)}, so x = ${x}. Trap: plugging ${D(y, 3)} in for x.`,
        check: (s) => plug(s, (v) => approx(m * v + b, y, 1e-6)),
      };
    },
  },
];

// ============================== probability ==============================
const BAGS = [['marbles', 'bag'], ['tiles', 'box'], ['beads', 'jar'], ['cards', 'deck'], ['socks', 'drawer'], ['pens', 'cup'], ['raffle tickets', 'bin']];
const COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'white', 'black', 'orange'];
const TWOWAY = [
  { rows: ['Juniors', 'Seniors'], cols: ['Chose art', 'Chose music'], what: 'students', rowWord: 'a junior', rowWord2: 'a senior', colWord: 'chose art', colWord2: 'chose music' },
  { rows: ['Morning', 'Evening'], cols: ['Bus', 'Train'], what: 'commuters', rowWord: 'a morning commuter', rowWord2: 'an evening commuter', colWord: 'took the bus', colWord2: 'took the train' },
  { rows: ['Under 30', '30 or older'], cols: ['Prefers email', 'Prefers text'], what: 'survey respondents', rowWord: 'under 30', rowWord2: '30 or older', colWord: 'prefers email', colWord2: 'prefers text' },
  { rows: ['Fertilizer', 'No fertilizer'], cols: ['Flowered', 'Did not flower'], what: 'plants', rowWord: 'given fertilizer', rowWord2: 'not given fertilizer', colWord: 'flowered', colWord2: 'did not flower' },
  { rows: ['Sophomores', 'Freshmen'], cols: ['Plays a sport', 'No sport'], what: 'students', rowWord: 'a sophomore', rowWord2: 'a freshman', colWord: 'plays a sport', colWord2: 'does not play a sport' },
  { rows: ['Group A (vaccine)', 'Group B (placebo)'], cols: ['Got sick', 'Stayed healthy'], what: 'participants', rowWord: 'in Group A', rowWord2: 'in Group B', colWord: 'got sick', colWord2: 'stayed healthy' },
  { rows: ['Electric', 'Gas'], cols: ['Sedan', 'SUV'], what: 'cars in a lot', rowWord: 'electric', rowWord2: 'gas-powered', colWord: 'a sedan', colWord2: 'an SUV' },
];
function twoWay(r: Rng, lo = 5, hi = 60) {
  const c = r.pick(TWOWAY);
  const g = [[r.int(lo, hi), r.int(lo, hi)], [r.int(lo, hi), r.int(lo, hi)]];
  const rowT = g.map((x) => x[0] + x[1]), colT = [g[0][0] + g[1][0], g[0][1] + g[1][1]], T = rowT[0] + rowT[1];
  const table = { headers: ['', c.cols[0], c.cols[1], 'Total'], rows: [[c.rows[0], String(g[0][0]), String(g[0][1]), String(rowT[0])], [c.rows[1], String(g[1][0]), String(g[1][1]), String(rowT[1])], ['Total', String(colT[0]), String(colT[1]), String(T)]] };
  return { c, g, rowT, colT, T, table };
}
const cellOf = (table: { rows: string[][] }, i: number, j: number) => Number(table.rows[i][j + 1]);
const prb: Template[] = [
  {
    id: 'prb.bag', diff: 1,
    gen: (r) => {
      const [things, box] = r.pick(BAGS);
      const cols = r.sample(COLORS, 3), cnt = cols.map(() => r.int(2, 15));
      const T = cnt.reduce((a, b) => a + b, 0), i = r.int(0, 2);
      const p = F(cnt[i], T);
      return {
        prompt: `A ${box} contains ${cols.map((c, j) => `${cnt[j]} ${c}`).join(', ').replace(/, ([^,]*)$/, ', and $1')} ${things}. If one is chosen at random, what is the probability that it is ${cols[i]}?`,
        answer: N(p), value: p,
        distractors: [N(F(cnt[i], T - cnt[i])), N(F(T - cnt[i], T)), N(F(1, 3)), N(F(cnt[i], T + 1))],
        explanation: `Probability = favorable/total = ${cnt[i]}/${T}${p.d !== T ? ` = ${N(p)}` : ''}. Trap: dividing by the number of non-${cols[i]} ${things} (${T - cnt[i]}) instead of the total.`,
        check: (s) => plug(s, (v) => eqz(v * T, cnt[i])),
      };
    },
  },
  {
    id: 'prb.tableSimple', diff: 1,
    gen: (r) => {
      const { c, g, rowT, colT, T, table } = twoWay(r);
      const pickRow = r.chance(0.5);
      const i = r.int(0, 1), j = r.int(0, 1);
      const cell = r.chance(0.5);
      const num = cell ? g[i][j] : pickRow ? rowT[i] : colT[j];
      const desc = cell ? `is ${[c.rowWord, c.rowWord2][i]} and ${[c.colWord, c.colWord2][j]}` : pickRow ? `is ${[c.rowWord, c.rowWord2][i]}` : `${[c.colWord, c.colWord2][j]}`;
      return {
        prompt: `The table summarizes data about ${T} ${c.what}. If one of these ${c.what} is selected at random, what is the probability that the selected one ${desc}?`.replace('one is ', 'one is ').replace(/one (chose|took|prefers|flowered|did|plays|does|got|stayed|a sedan|an SUV)/, (m0, w) => (w.startsWith('a') ? `one is ${w}` : `one ${w}`)),
        table, answer: N(F(num, T)), value: F(num, T),
        distractors: [N(F(num, T - num)), N(F(T - num, T)), N(F(cell ? g[i][j] : num, cell ? rowT[i] : T + 0) .eq(F(num, T)) ? F(num, colT[j]) : F(g[i][j], rowT[i])), N(F(num, 100))],
        explanation: `Favorable: ${num}. Total: ${T}. Probability = ${num}/${T}${F(num, T).d !== T ? ` = ${N(F(num, T))}` : ''}. Trap: using a row or column total as the denominator when the question is about ALL ${c.what}.`,
        check: (s) => plug(s, (v) => eqz(v * cellOf(table, 2, 2), num)),
      };
    },
  },
  {
    id: 'prb.complement', diff: 1,
    gen: (r) => {
      const ctx = r.pick([['it will rain tomorrow', 'it will not rain tomorrow'], ['a randomly chosen light bulb is defective', 'the bulb is not defective'], ['a randomly selected flight is delayed', 'the flight is not delayed'], ['a spinner lands on blue', 'it does not land on blue']]);
      const asPct = r.chance(0.4);
      const p = asPct ? r.int(1, 19) * 5 : 0;
      const fr = asPct ? F(p, 100) : F(r.int(1, 11), r.pick([12, 8, 10, 20, 25]));
      if (fr.eq(0) || fr.val() >= 1) return null;
      const comp = F(1).sub(fr);
      return {
        prompt: asPct ? `The probability that ${ctx[0]} is ${p}%. What is the probability, as a decimal, that ${ctx[1]}?` : `The probability that ${ctx[0]} is ${N(fr)}. What is the probability that ${ctx[1]}?`,
        answer: asPct ? D(comp.val(), 2) : N(comp), value: comp,
        distractors: asPct ? [D(fr.val(), 2), D(100 - p, 0), D(1 / fr.val() / 10, 2), D(comp.val() / 2, 3)] : [N(fr), N(F(fr.d, fr.n)), N(F(fr.d - fr.n, fr.d + 1)), N(comp.div(2))],
        explanation: `P(not A) = 1 − P(A) = 1 − ${asPct ? D(fr.val(), 2) : N(fr)} = ${asPct ? D(comp.val(), 2) : N(comp)}. Trap: giving P(A) itself.`,
        check: (s) => plug(s, (v) => eqz(v + fr.val(), 1)),
      };
    },
  },
  {
    id: 'prb.listNumbers', diff: 1,
    gen: (r) => {
      const n = r.pick([10, 12, 15, 20, 24, 25, 30, 36, 40, 50]);
      const kind = r.pick(['mult', 'even', 'greater', 'square'] as const);
      const k = r.int(3, 7), t = r.int(3, n - 3);
      const ok = (x: number) => kind === 'mult' ? x % k === 0 : kind === 'even' ? x % 2 === 0 : kind === 'greater' ? x > t : Number.isInteger(Math.sqrt(x));
      const cnt = Array.from({ length: n }, (_, i) => i + 1).filter(ok).length;
      const p = F(cnt, n);
      const desc = kind === 'mult' ? `a multiple of ${k}` : kind === 'even' ? 'even' : kind === 'greater' ? `greater than ${t}` : 'a perfect square';
      return {
        prompt: `Each of the integers from 1 to ${n}, inclusive, is written on a separate card, and one card is drawn at random. What is the probability that the number on the card is ${desc}?`,
        answer: N(p), value: p,
        distractors: [N(F(cnt, n - cnt || 1)), N(F(n - cnt, n)), N(F(cnt + 1, n)), N(F(cnt - 1 || 2, n))],
        explanation: `Count the favorable numbers from 1 to ${n}: there are ${cnt}. Probability = ${cnt}/${n}${p.d !== n ? ` = ${N(p)}` : ''}. Trap: an off-by-one count${kind === 'greater' ? ` — "greater than ${t}" does not include ${t}` : ''}.`,
        check: (s) => plug(s, (v) => { let c = 0; for (let x = 1; x <= n; x++) if (ok(x)) c++; return eqz(v * n, c); }),
      };
    },
  },
  {
    id: 'prb.conditional', diff: 2,
    gen: (r) => {
      const { c, g, rowT, colT, table } = twoWay(r);
      const byRow = r.chance(0.5), i = r.int(0, 1), j = r.int(0, 1);
      const num = g[i][j], den = byRow ? rowT[i] : colT[j];
      const prompt = byRow
        ? `The table summarizes data about a group of ${c.what}. If one of the ${c.what} who ${[c.rowWord, c.rowWord2][i].startsWith('a ') || [c.rowWord, c.rowWord2][i].startsWith('an ') ? 'is ' + [c.rowWord, c.rowWord2][i] : 'is ' + [c.rowWord, c.rowWord2][i]} is selected at random, what is the probability that this one ${[c.colWord, c.colWord2][j]}?`
        : `The table summarizes data about a group of ${c.what}. Given that a randomly selected one of these ${c.what} ${[c.colWord, c.colWord2][j]}, what is the probability that it is ${[c.rowWord, c.rowWord2][i]}?`;
      const p = F(num, den);
      return {
        prompt: prompt.replace(/this one (a sedan|an SUV)/, 'this one is $1').replace(/these cars in a lot (a sedan|an SUV)/, 'these cars in a lot is $1'),
        table, answer: N(p), value: p,
        distractors: [N(F(num, byRow ? colT[j] : rowT[i])), N(F(num, Number(table.rows[2][3]))), N(F(den - num, den)), N(F(num, den - num))],
        explanation: `"Given" restricts you to one ${byRow ? 'row' : 'column'}: there are ${den} ${c.what} in it, and ${num} of them meet the condition. P = ${num}/${den}${p.d !== den ? ` = ${N(p)}` : ''}. Trap: dividing by the ${byRow ? 'column' : 'row'} total (${byRow ? colT[j] : rowT[i]}) or the grand total.`,
        check: (s) => plug(s, (v) => eqz(v * (byRow ? cellOf(table, i, 2) : cellOf(table, 2, j)), cellOf(table, i, j))),
      };
    },
  },
  {
    id: 'prb.missingCells', diff: 2,
    gen: (r) => {
      const { c, g, rowT, colT, T } = twoWay(r);
      // hide g[1][1] and rowT[1]; give colT
      const table = { headers: ['', c.cols[0], c.cols[1], 'Total'], rows: [[c.rows[0], String(g[0][0]), String(g[0][1]), String(rowT[0])], [c.rows[1], String(g[1][0]), '?', '?'], ['Total', String(colT[0]), String(colT[1]), String(T)]] };
      const p = F(g[1][1], T);
      return {
        prompt: `The partially completed table summarizes data about ${T} ${c.what}. If one of these ${c.what} is selected at random, what is the probability that it is in the "${c.rows[1]}" row and the "${c.cols[1]}" column?`,
        table, answer: N(p), value: p,
        distractors: [N(F(g[1][1], rowT[1])), N(F(colT[1], T)), N(F(rowT[1], T)), N(F(g[0][1], T))],
        explanation: `Fill in the missing cell: ${colT[1]} − ${g[0][1]} = ${g[1][1]}. Probability = ${g[1][1]}/${T}${p.d !== T ? ` = ${N(p)}` : ''}. Trap: using a row total as the denominator.`,
        check: (s) => plug(s, (v) => eqz(v * T, Number(table.rows[2][2]) - Number(table.rows[0][2]))),
      };
    },
  },
  {
    id: 'prb.independent', diff: 2,
    gen: (r) => {
      const v = r.int(0, 2);
      if (v === 0) {
        const a = r.int(1, 5), b = r.int(1, 5);
        const s1 = r.pick(['greater than', 'less than']), k = r.int(2, 5);
        const okv = (x: number) => (s1 === 'greater than' ? x > k : x < k);
        const c1 = [1, 2, 3, 4, 5, 6].filter(okv).length;
        const p = F(c1, 6).mul(F(1, 6));
        return {
          prompt: `Two fair six-sided dice, one red and one blue, are rolled. What is the probability that the red die shows a number ${s1} ${k} and the blue die shows a ${b}?`,
          answer: N(p), value: p,
          distractors: [N(F(c1, 6).add(F(1, 6))), N(F(c1 + 1, 36)), N(F(c1, 6)), N(F(1, 36))],
          explanation: `Independent events multiply: P(red ${s1} ${k}) = ${c1}/6 and P(blue = ${b}) = 1/6, so P = ${c1}/6 × 1/6 = ${N(p)}. Trap: adding the probabilities.`,
          check: (s) => plug(s, (x) => { let c = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (okv(i) && j === b) c++; return eqz(x * 36, c); }),
        };
        void a;
      }
      const secA = r.int(3, 8), hitA = r.int(1, secA - 1), secB = r.int(3, 8), hitB = r.int(1, secB - 1);
      const p = F(hitA * hitB, secA * secB);
      return {
        prompt: `Spinner A has ${secA} equal sections, ${hitA} of which are ${r.pick(COLORS)}. Spinner B has ${secB} equal sections, ${hitB} of which are marked with a star. Each spinner is spun once. What is the probability that spinner A lands on the colored section${hitA > 1 ? 's' : ''} and spinner B lands on a star?`.replace('on the colored sections', 'on a colored section').replace('on the colored section', 'on a colored section'),
        answer: N(p), value: p,
        distractors: [N(F(hitA, secA).add(F(hitB, secB))), N(F(hitA + hitB, secA + secB)), N(F(hitA * hitB, secA + secB)), N(F(1).sub(p))],
        explanation: `Independent: multiply. (${hitA}/${secA}) × (${hitB}/${secB}) = ${N(p)}. Trap: adding them.`,
        check: (s) => plug(s, (x) => eqz(x * secA * secB, hitA * hitB)),
      };
    },
  },
  {
    id: 'prb.noReplace', diff: 2,
    gen: (r) => {
      const [things, box] = r.pick(BAGS);
      const [c1, c2] = r.sample(COLORS, 2);
      const a = r.int(2, 9), b = r.int(2, 9), T = a + b;
      const p = F(a, T).mul(F(a - 1, T - 1));
      return {
        prompt: `A ${box} contains ${a} ${c1} ${things} and ${b} ${c2} ${things}. Two are chosen at random, one after the other, without replacement. What is the probability that both are ${c1}?`,
        answer: N(p), value: p,
        distractors: [N(F(a * a, T * T)), N(F(a, T).mul(F(a - 1, T))), N(F(2 * a - 1, 2 * T - 1)), N(F(a, T))],
        explanation: `First draw: ${a}/${T}. Second draw (one fewer ${c1}, one fewer total): ${a - 1}/${T - 1}. Multiply: ${N(p)}. Trap: using ${a}/${T} twice (that's WITH replacement).`,
        check: (s) => plug(s, (x) => { let fav = 0, tot = 0; for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) { if (i === j) continue; tot++; if (i < a && j < a) fav++; } return eqz(x * tot, fav); }),
      };
    },
  },
  {
    id: 'prb.pctTable', diff: 3,
    gen: (r) => {
      const ctx = r.pick([['students at a school', 'juniors', 'take physics', 'takes physics'], ['employees at a company', 'part-time workers', 'work remotely', 'works remotely'], ['visitors to a museum', 'members', 'take a guided tour', 'takes a guided tour'], ['customers at a bakery', 'regulars', 'buy coffee', 'buys coffee'], ['residents of a town', 'homeowners', 'have solar panels', 'has solar panels'], ['players in a chess league', 'adults', 'play online', 'plays online']]);
      const pA = r.pick([20, 25, 30, 40, 50, 60, 75]), pBgA = r.pick([10, 20, 30, 40, 50, 60, 80]), pBgN = r.pick([10, 20, 30, 40, 50, 60]);
      if (pBgA === pBgN) return null;
      const ask = r.pick(['and', 'given'] as const);
      const pAB = (pA / 100) * (pBgA / 100), pB = pAB + (1 - pA / 100) * (pBgN / 100);
      const val = ask === 'and' ? pAB : pAB / pB;
      const vf = ask === 'and' ? F(pA * pBgA, 10000) : F(pA * pBgA, pA * pBgA + (100 - pA) * pBgN);
      return {
        prompt: `Of the ${ctx[0]}, ${pA}% are ${ctx[1]}. Of the ${ctx[1]}, ${pBgA}% ${ctx[2]}. Of those who are not ${ctx[1]}, ${pBgN}% ${ctx[2]}. ${ask === 'and' ? `If one of these people is selected at random, what is the probability that the person is one of the ${ctx[1]} and ${ctx[3]}?` : `If a person who ${ctx[3]} is selected at random, what is the probability that the person is one of the ${ctx[1]}?`}`,
        answer: ask === 'and' ? D(val, 4) : N(vf), value: vf,
        distractors: ask === 'and' ? [D(pBgA / 100, 2), D((pA + pBgA) / 100 / 2, 3), D(pB, 4), D(pA / 100, 2)] : [N(F(pBgA, 100)), N(F(pA, 100)), N(F(pA * pBgA, 10000)), N(F(pBgA, pBgA + pBgN))],
        explanation: `Imagine 1,000 people: ${pA * 10} are ${ctx[1]}, and ${D(pA * pBgA / 10, 1)} of them ${ctx[2]}. Of the other ${1000 - pA * 10}, ${D((100 - pA) * pBgN / 10, 1)} ${ctx[2]}. ${ask === 'and' ? `P(both) = ${D(pA * pBgA / 10, 1)}/1,000 = ${D(val, 4)}.` : `Among the ${D(pB * 1000, 1)} who ${ctx[2]}, ${D(pA * pBgA / 10, 1)} are ${ctx[1]}: P = ${N(vf)} ≈ ${D(val, 3)}.`} Trap: using ${pBgA}% directly — that's a different conditional probability.`,
        check: (s) => plug(s, (v) => { const pop = 10000, A = pop * pA / 100, AB = A * pBgA / 100, NB = (pop - A) * pBgN / 100; return approx(v, ask === 'and' ? AB / pop : AB / (AB + NB), 1e-6); }),
      };
    },
  },
  {
    id: 'prb.reverseCond', diff: 3, pGrid: 0,
    gen: (r) => {
      const { c, g, rowT, colT, T, table } = twoWay(r, 8, 70);
      const i = r.int(0, 1), j = r.int(0, 1);
      const pAgB = F(g[i][j], colT[j]), pBgA = F(g[i][j], rowT[i]), pAnd = F(g[i][j], T), pA = F(rowT[i], T);
      const set = new Set([pAgB, pBgA, pAnd, pA].map(N));
      if (set.size < 4) return null;
      const rw = [c.rowWord, c.rowWord2][i], cw = [c.colWord, c.colWord2][j];
      return {
        prompt: `Based on the table, one of the ${c.what} who ${cw.match(/^(a |an )/) ? 'is ' + cw : cw} will be selected at random. What is the probability that this one is ${rw}?`,
        table, answer: N(pAgB),
        distractors: [N(pBgA), N(pAnd), N(pA)],
        explanation: `The condition is "${cw}", so the denominator is that column total (${colT[j]}). Of those, ${g[i][j]} are ${rw}: ${g[i][j]}/${colT[j]}${pAgB.d !== colT[j] ? ` = ${N(pAgB)}` : ''}. Trap: ${N(pBgA)} reverses the condition (it uses the ${c.rows[i]} row total ${rowT[i]}).`,
        check: (s) => plug(s, (v) => eqz(v * cellOf(table, 2, j), cellOf(table, i, j))),
      };
    },
  },
  {
    id: 'prb.expected', diff: 2,
    gen: (r) => {
      const ctx = r.pick([['a free-throw shooter makes a shot', 'shots', 'made'], ['a seed germinates', 'seeds planted', 'germinate'], ['a customer orders dessert', 'customers', 'order dessert'], ['a battery lasts more than 10 hours', 'batteries tested', 'last more than 10 hours'], ['a part from a factory is defective', 'parts produced', 'be defective']]);
      const pr = r.pick([F(1, 4), F(2, 5), F(3, 10), F(3, 4), F(7, 20), F(1, 8), F(5, 8), F(9, 25), F(4, 5)]);
      const n = pr.d * r.int(4, 60);
      const exp = pr.mul(n);
      const asPct = r.chance(0.5);
      return {
        prompt: `The probability that ${ctx[0]} is ${asPct ? D(pr.val() * 100, 1) + '%' : N(pr)}. Out of ${big(n)} ${ctx[1]}, how many are expected to ${ctx[2]}?`,
        answer: N(exp), value: exp,
        distractors: [N(F(n).sub(exp)), N(F(n).div(pr.d)), N(exp.add(pr.n)), D(n * pr.val() * 100, 0)],
        explanation: `Expected count = probability × number of trials = ${asPct ? D(pr.val(), 4) : N(pr)} × ${big(n)} = ${N(exp)}. Trap: answering the number expected NOT to ${ctx[2]} (${N(F(n).sub(exp))}).`,
        check: (s) => plug(s, (v) => eqz(v / n, pr.val())),
      };
    },
  },
  {
    id: 'prb.orRule', diff: 3,
    gen: (r) => {
      const { c, g, T, table } = twoWay(r);
      const i = r.int(0, 1), j = r.int(0, 1);
      const rowSum = g[i][0] + g[i][1], colSum = g[0][j] + g[1][j];
      const or = rowSum + colSum - g[i][j];
      const p = F(or, T);
      return {
        prompt: `If one of the ${T} ${c.what} in the table is selected at random, what is the probability that the selected one is in the "${c.rows[i]}" row or the "${c.cols[j]}" column (or both)?`,
        table, answer: N(p), value: p,
        distractors: [N(F(rowSum + colSum, T)), N(F(g[i][j], T)), N(F(rowSum, T)), N(F(T - or, T))],
        explanation: `P(A or B) = P(A) + P(B) − P(A and B) = (${rowSum} + ${colSum} − ${g[i][j]})/${T} = ${or}/${T}${p.d !== T ? ` = ${N(p)}` : ''}. Trap: adding the row and column totals counts the overlap cell (${g[i][j]}) twice.`,
        check: (s) => plug(s, (v) => { let cnt = 0; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) if (a === i || b === j) cnt += g[a][b]; return eqz(v * T, cnt); }),
      };
    },
  },
  {
    id: 'prb.geometric', diff: 3, pGrid: 0,
    gen: (r) => {
      const v = r.int(0, 2);
      if (v === 0) {
        const s = r.int(2, 20) * 2;
        const inside = r.chance(0.5);
        return {
          prompt: `A point is selected at random from the interior of a square with side length ${s}. A circle of diameter ${s} is drawn inside the square so that it touches all four sides. What is the probability that the point lies ${inside ? 'inside' : 'outside'} the circle?`,
          answer: inside ? 'π/4' : '(4 − π)/4',
          distractors: inside ? ['π/2', '1/4', '4/π', '(4 − π)/4'] : ['π/4', '(π − 1)/4', '1 − π', '1/4'],
          explanation: `Square area: ${s}² = ${s * s}. Circle radius ${s / 2}, area ${s * s / 4}π. P(inside) = ${s * s / 4}π/${s * s} = π/4${inside ? '' : `, so P(outside) = 1 − π/4 = (4 − π)/4`}. The side length cancels — the answer is the same for any square. Trap: using the diameter as the radius.`,
          check: (z) => { const val = valOf(z); return approx(val, inside ? Math.PI / 4 : 1 - Math.PI / 4); },
        };
      }
      if (v === 1) {
        const W = r.int(4, 20), H = r.int(4, 20), w = r.int(1, W - 1), h = r.int(1, H - 1);
        const p = F(w * h, W * H);
        return {
          prompt: `A dart lands at a random point on a rectangular board that is ${W} inches by ${H} inches. A rectangular target region on the board is ${w} inches by ${h} inches. What is the probability that the dart lands in the target region?`,
          answer: N(p), value: p,
          distractors: [N(F(w + h, W + H)), N(F(w, W)), N(F(W * H - w * h, W * H)), N(F(w * h, W + H))],
          explanation: `Probability = target area/board area = ${w * h}/${W * H}${p.d !== W * H ? ` = ${N(p)}` : ''}. Trap: comparing perimeters or a single side length.`,
          check: (z) => plug(z, (x) => eqz(x * W * H, w * h)),
        };
      }
      const R = r.int(4, 12), rr2 = r.int(1, R - 1);
      const p = F(rr2 * rr2, R * R);
      return {
        prompt: `A point is chosen at random inside a circle of radius ${R}. What is the probability that the point is also inside a smaller circle of radius ${rr2} with the same center?`,
        answer: N(p), value: p,
        distractors: [N(F(rr2, R)), N(F(R * R - rr2 * rr2, R * R)), N(F(2 * rr2, 2 * R + 1)), N(F(rr2 * rr2, R))],
        explanation: `Ratio of areas: π(${rr2})²/π(${R})² = ${rr2 * rr2}/${R * R}${p.d !== R * R ? ` = ${N(p)}` : ''}. Trap: using the ratio of radii (${rr2}/${R}) — areas scale with the SQUARE of the radius.`,
        check: (z) => plug(z, (x) => eqz(x * R * R, rr2 * rr2)),
      };
    },
  },
  {
    id: 'prb.addToReach', diff: 3,
    gen: (r) => {
      const [things, box] = r.pick(BAGS);
      const [c1, c2] = r.sample(COLORS, 2);
      const a = r.int(1, 10), b = r.int(5, 30);
      const target = r.pick([F(1, 2), F(1, 3), F(2, 5), F(3, 5), F(1, 4), F(3, 4), F(2, 3)]);
      // (a + x)/(a + b + x) = p/q → q(a + x) = p(a + b + x) → x(q − p) = p(a + b) − q a
      const x = F(target.n * (a + b) - target.d * a, target.d - target.n);
      if (!x.isInt() || x.n <= 0 || x.n > 60) return null;
      return {
        prompt: `A ${box} contains ${a} ${c1} ${things} and ${b} ${c2} ${things}. How many ${c1} ${things} must be added so that the probability of randomly choosing a ${c1} one is ${N(target)}?`,
        answer: N(x), value: x,
        distractors: [N(F(target.n * b - a)), N(F(target.n * (a + b)).div(target.d)), N(x.add(1)), N(x.sub(1))],
        explanation: `After adding x: (${a} + x)/(${a + b} + x) = ${N(target)}. Cross-multiply: ${target.d}(${a} + x) = ${target.n}(${a + b} + x) → ${target.d - target.n === 1 ? '' : target.d - target.n}x = ${target.n * (a + b) - target.d * a}${target.d - target.n === 1 ? '' : ` → x = ${N(x)}`}. Check: ${a + x.n}/${a + b + x.n} = ${N(F(a + x.n, a + b + x.n))} ✔. Trap: forgetting that the total also increases by x.`,
        check: (s) => plug(s, (v) => eqz((a + v) / (a + b + v), target.val())),
      };
    },
  },
  {
    id: 'prb.threeCol', diff: 2,
    gen: (r) => {
      const ctx = r.pick([
        { what: 'people at a farmers market', rows: ['Adults', 'Children'], rp: ['adults', 'children'], cols: ['Apples', 'Pears', 'Plums'], v: 'bought', nv: 'did not buy' },
        { what: 'students', rows: ['9th grade', '10th grade'], rp: ['9th graders', '10th graders'], cols: ['Spanish', 'French', 'Mandarin'], v: 'studies', nv: 'does not study' },
        { what: 'survey respondents', rows: ['City', 'Suburb'], rp: ['city respondents', 'suburb respondents'], cols: ['Bike', 'Car', 'Transit'], v: 'commutes by', nv: 'does not commute by' },
        { what: 'concert attendees', rows: ['Members', 'Nonmembers'], rp: ['members', 'nonmembers'], cols: ['Floor', 'Balcony', 'Lawn'], v: 'sat in the', nv: 'did not sit in the' },
      ]);
      const g = [[r.int(3, 40), r.int(3, 40), r.int(3, 40)], [r.int(3, 40), r.int(3, 40), r.int(3, 40)]];
      const rowT = g.map((x) => x[0] + x[1] + x[2]), colT = [0, 1, 2].map((j) => g[0][j] + g[1][j]), T = rowT[0] + rowT[1];
      const table = { headers: ['', ...ctx.cols, 'Total'], rows: [[ctx.rows[0], ...g[0].map(String), String(rowT[0])], [ctx.rows[1], ...g[1].map(String), String(rowT[1])], ['Total', ...colT.map(String), String(T)]] };
      const i = r.int(0, 1), j = r.int(0, 2);
      const notJ = r.chance(0.4);
      const num = notJ ? rowT[i] - g[i][j] : g[i][j];
      const den = rowT[i];
      const p = F(num, den);
      return {
        prompt: `The table summarizes the choices of ${T} ${ctx.what}. If one of the ${ctx.rp[i]} is selected at random, what is the probability that the selected person ${notJ ? ctx.nv : ctx.v} ${ctx.cols[j] === 'Spanish' || ctx.cols[j] === 'French' || ctx.cols[j] === 'Mandarin' ? ctx.cols[j] : ctx.cols[j].toLowerCase()}${ctx.v === 'sat in the' ? ' section' : ''}?`,
        table, answer: N(p), value: p,
        distractors: [N(F(notJ ? g[i][j] : rowT[i] - g[i][j], den)), N(F(num, T)), N(F(num, colT[j])), N(F(notJ ? T - colT[j] : g[i][j], T))],
        explanation: `Restrict to the ${ctx.rows[i]} row (${den}). ${notJ ? `Those who don't choose ${ctx.cols[j]}: ${den} − ${g[i][j]} = ${num}.` : `Those who choose ${ctx.cols[j]}: ${num}.`} P = ${num}/${den}${p.d !== den ? ` = ${N(p)}` : ''}. Trap: dividing by the grand total ${T}.`,
        check: (s) => plug(s, (v) => eqz(v * Number(table.rows[i][4]), notJ ? Number(table.rows[i][4]) - Number(table.rows[i][j + 1]) : Number(table.rows[i][j + 1]))),
      };
    },
  },
];

// ============================== sample_stats_moe ==============================
const SURVEYS = [
  { pop: 'registered voters in a city', n: 'voters', trait: 'support a new park bond', unit: 'voters', N: [40000, 250000] },
  { pop: 'students at a large high school', n: 'students', trait: 'would join an esports club', unit: 'students', N: [1500, 4000] },
  { pop: 'households in a county', n: 'households', trait: 'own at least one electric vehicle', unit: 'households', N: [20000, 90000] },
  { pop: 'employees at a tech company', n: 'employees', trait: 'prefer a four-day work week', unit: 'employees', N: [2000, 9000] },
  { pop: 'trees in a state forest', n: 'trees', trait: 'show signs of beetle damage', unit: 'trees', N: [50000, 300000] },
  { pop: 'customers of a streaming service', n: 'customers', trait: 'watch at least one documentary per month', unit: 'customers', N: [60000, 400000] },
  { pop: 'residents of a coastal town', n: 'residents', trait: 'favor building a sea wall', unit: 'residents', N: [8000, 30000] },
];
const sse: Template[] = [
  {
    id: 'sse.estimateCount', diff: 1,
    gen: (r) => {
      const s = r.pick(SURVEYS);
      const n = r.pick([80, 100, 120, 150, 200, 250, 300, 400, 500]), k = r.int(Math.floor(n * 0.1), Math.floor(n * 0.9));
      const Npop = Math.round(r.int(s.N[0], s.N[1]) / n) * n;
      const est = (k / n) * Npop;
      if (!Number.isInteger(est)) return null;
      return {
        prompt: `A random sample of ${n} ${s.n} was selected from the ${big(Npop)} ${s.pop}. Of those sampled, ${k} said they ${s.trait}. Based on the sample, which is the best estimate of the number of ${s.pop.split(' in ')[0].split(' at ')[0].split(' of ')[0]} who ${s.trait}?`,
        answer: big(est), value: est,
        distractors: [big(k), big(Npop - est), big(Math.round(Npop / k)), big(Math.round(est / 10))],
        explanation: `Sample proportion: ${k}/${n} = ${D(k / n, 4)}. Apply it to the population: ${D(k / n, 4)} × ${big(Npop)} = ${big(est)}. Trap: answering the sample count ${k}.`,
        check: (z) => plug(z, (v) => eqz(v / Npop, k / n)),
      };
    },
  },
  {
    id: 'sse.interval', diff: 1, pGrid: 0,
    gen: (r) => {
      const s = r.pick(SURVEYS);
      const p = r.int(20, 75), m = r.int(2, 6);
      const iv = (a: number, b: number) => `Between ${a}% and ${b}%`;
      return {
        prompt: `Based on a random sample, researchers estimate that ${p}% of ${s.pop} ${s.trait}, with an associated margin of error of ${m}%. Which interval is most plausible for the actual percent of all ${s.pop} who ${s.trait}?`,
        answer: iv(p - m, p + m),
        distractors: [iv(p, p + m), iv(p - 2 * m, p + 2 * m), iv(p - m / 2, p + m / 2).replace(/\.5/g, '.5'), iv(p + m, p + 3 * m)],
        explanation: `A margin of error goes both ways: ${p}% ± ${m}% gives ${p - m}% to ${p + m}%. Trap: only adding the margin (${p}% to ${p + m}%).`,
        check: (z) => { const mt = z.match(/Between ([\d.]+)% and ([\d.]+)%/); return !!mt && eqz(Number(mt[1]), p - m) && eqz(Number(mt[2]), p + m); },
      };
    },
  },
  {
    id: 'sse.unbiased', diff: 1, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        { goal: 'the average number of hours students at a high school sleep on school nights', good: 'Assign each student at the school a number and use a random number generator to select 120 students.', bad: ['Survey the first 120 students who arrive at school in the morning.', 'Survey 120 students who are members of the school\'s track team.', 'Post an online survey and use the first 120 responses.'] },
        { goal: 'the percent of residents of a city who use public transit', good: 'Randomly select 400 addresses from a list of all residential addresses in the city and survey one adult at each.', bad: ['Survey 400 people waiting at bus stops downtown.', 'Survey 400 people at the city\'s largest shopping mall parking garage.', 'Ask 400 readers of a transit blog to respond.'] },
        { goal: 'the mean weight of apples in a harvest of 5,000 crates', good: 'Number every crate, randomly select 50 crates, and weigh a randomly chosen apple from each.', bad: ['Weigh 50 apples from the top crate in the warehouse.', 'Weigh the 50 largest apples a worker can find.', 'Weigh 50 apples from the crates nearest the loading door.'] },
        { goal: 'how satisfied all customers of an airline are with their flights', good: 'Select a random sample of 600 customers from the airline\'s full list of passengers last year and contact each one.', bad: ['Use the 600 most recent comments left on the airline\'s complaint page.', 'Survey 600 passengers in the airline\'s first-class lounge.', 'Survey 600 frequent flyers in the airline\'s rewards program only.'] },
        { goal: 'the percent of a town\'s registered voters who favor a new library', good: 'Randomly select 300 names from the complete list of the town\'s registered voters.', bad: ['Survey 300 people leaving the current library.', 'Survey 300 people at a book fair.', 'Survey 300 members of the town\'s library board mailing list.'] },
      ]);
      const n = r.pick([40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600]);
      const sub = (t: string) => t.replace(/\b(120|400|50|600|300)\b/g, String(n));
      ctx.good = sub(ctx.good); ctx.bad = ctx.bad.map(sub);
      return {
        prompt: `A researcher wants to estimate ${ctx.goal}. Which method of selecting a sample is most likely to produce an unbiased estimate?`,
        answer: ctx.good, distractors: ctx.bad,
        explanation: `An unbiased estimate needs a RANDOM sample from the ENTIRE population, so every member has an equal chance to be picked. The other methods select groups that are likely different from the whole population (convenience or self-selected samples).`,
        check: (z) => z === ctx.good,
      };
    },
  },
  {
    id: 'sse.sampleSizeEffect', diff: 2, pGrid: 0,
    gen: (r) => {
      const s = r.pick(SURVEYS);
      const n1 = r.pick([100, 200, 300, 400, 500]), k = r.pick([2, 3, 4]), up = r.chance(0.7);
      const n2 = up ? n1 * k : n1;
      const n1b = up ? n1 : n1 * k;
      const truth = up ? 'The margin of error would most likely decrease.' : 'The margin of error would most likely increase.';
      return {
        prompt: `A survey of a random sample of ${n1b} ${s.pop} estimated the percent who ${s.trait}, with a margin of error. If the survey were repeated using a random sample of ${n2 === n1b ? n1 : n2} ${s.n} from the same population, which statement is most likely true?`,
        answer: truth,
        distractors: [up ? 'The margin of error would most likely increase.' : 'The margin of error would most likely decrease.', 'The margin of error would stay exactly the same.', 'The estimate would be exactly equal to the true percent.'],
        explanation: `Larger random samples give more precise estimates, so the margin of error shrinks as sample size grows (and grows when the sample is smaller). Here the sample size ${up ? 'increases' : 'decreases'} from ${n1b} to ${n2 === n1b ? n1 : n2}. No sample guarantees the exact true value.`,
        check: (z) => z === ((n2 === n1b ? n1 : n2) > n1b ? 'The margin of error would most likely decrease.' : 'The margin of error would most likely increase.'),
      };
    },
  },
  {
    id: 'sse.plausibleMean', diff: 2, rangeAnswer: true, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([['the mean commute time, in minutes, of workers in a city', 1], ['the mean number of books read per year by adults in a town', 1], ['the mean height, in centimeters, of a species of sunflower', 1], ['the mean weekly allowance, in dollars, of teenagers in a district', 0.5]] as const);
      const est = r.int(12, 80) + (ctx[1] < 1 ? 0.5 : 0), moe = r.int(2, 6) + r.pick([0, 0.5]);
      const ok = Math.round((est + (r() * 2 - 1) * moe * 0.8) * 10) / 10;
      const bads = [est + moe + r.int(1, 4), est - moe - r.int(1, 4), est + 2 * moe + 1, est - 2 * moe - 0.5].map((v) => Math.round(v * 10) / 10);
      return {
        prompt: `Based on a random sample, ${ctx[0]} is estimated to be ${D(est, 1)}, with a margin of error of ${D(moe, 1)}. Which of the following is a plausible value for the actual ${ctx[0].replace(/^the /, '')}?`,
        answer: D(ok, 1), order: 'sort',
        distractors: bads.map((v) => D(v, 1)),
        explanation: `Plausible values lie within ${D(est, 1)} ± ${D(moe, 1)}, i.e. from ${D(est - moe, 1)} to ${D(est + moe, 1)}. Only ${D(ok, 1)} is in that interval.`,
        check: (z) => plug(z, (v) => v >= est - moe - 1e-9 && v <= est + moe + 1e-9),
      };
    },
  },
  {
    id: 'sse.generalize', diff: 2, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        { sub: 'members of a city\'s public library', big: 'all residents of the city', t: 'read at least one book per month', other: 'all residents of the state' },
        { sub: 'students enrolled in a high school\'s AP classes', big: 'all students at the high school', t: 'study more than 10 hours per week', other: 'all high school students in the country' },
        { sub: 'customers at one location of a coffee chain', big: 'all customers of the coffee chain', t: 'prefer oat milk', other: 'all coffee drinkers in the region' },
        { sub: 'season-ticket holders of a baseball team', big: 'all fans of the team', t: 'want a new stadium', other: 'all residents of the team\'s city' },
        { sub: 'adults who visit a fitness center', big: 'all adults in the town', t: 'exercise at least three times a week', other: 'all adults in the country' },
      ]);
      const n = r.pick([150, 200, 250, 300, 400]), p = r.int(30, 85);
      const truth = `It is reasonable to conclude that about ${p}% of all ${ctx.sub} ${ctx.t}.`;
      return {
        prompt: `A random sample of ${n} ${ctx.sub} was surveyed, and ${p}% said they ${ctx.t}. Which conclusion is best supported by the survey?`,
        answer: truth,
        distractors: [`It is reasonable to conclude that about ${p}% of ${ctx.big} ${ctx.t}.`, `It is reasonable to conclude that about ${p}% of ${ctx.other} ${ctx.t}.`, `Exactly ${p}% of all ${ctx.sub} ${ctx.t}.`],
        explanation: `The sample was random but drawn ONLY from ${ctx.sub}, so the result can be generalized only to that group — not to ${ctx.big} or ${ctx.other}. It's an estimate, so "exactly" is too strong.`,
        check: (z) => z === truth,
      };
    },
  },
  {
    id: 'sse.compareIntervals', diff: 3, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([['Town A', 'Town B', 'mean household water use, in gallons per day'], ['School X', 'School Y', 'mean number of hours students spend on homework per week'], ['Region 1', 'Region 2', 'mean rainfall per storm, in millimeters'], ['Brand P', 'Brand Q', 'mean battery life, in hours']]);
      const a = r.int(20, 80), m1 = r.int(2, 6), m2 = r.int(2, 6);
      const overlap = r.chance(0.5);
      const b = overlap ? a + r.int(1, Math.max(1, m1 + m2 - 1)) : a + m1 + m2 + r.int(1, 6);
      const NO = `The data do not provide convincing evidence that the two population means differ, because the intervals overlap.`;
      const YES = `The data provide convincing evidence that the two population means differ, because the intervals do not overlap.`;
      const truth = overlap ? NO : YES, other = overlap ? YES : NO;
      return {
        prompt: `Independent random samples were taken from ${ctx[0]} and ${ctx[1]} to estimate the ${ctx[2]}. For ${ctx[0]}, the estimate is ${a} with a margin of error of ${m1}. For ${ctx[1]}, the estimate is ${b} with a margin of error of ${m2}. Which statement is most appropriate?`,
        answer: truth,
        distractors: [other, `The ${ctx[2].split(',')[0]} for ${ctx[1]} is exactly ${b - a} greater than for ${ctx[0]}.`, `The ${ctx[2].split(',')[0]} for both places must be between ${a} and ${b}.`],
        explanation: `${ctx[0]}: ${a - m1} to ${a + m1}. ${ctx[1]}: ${b - m2} to ${b + m2}. ${overlap ? 'These intervals overlap, so the true means could be equal — no convincing evidence of a difference.' : 'These intervals do not overlap, so it is reasonable to conclude the true means differ.'}`,
        check: (z) => { const ov = a + m1 >= b - m2; return z === (ov ? NO : YES); },
      };
    },
  },
  {
    id: 'sse.estimateTotal', diff: 2,
    gen: (r) => {
      const ctx = r.pick([['households in a town', 'spent on groceries last week, in dollars', 'total amount spent on groceries last week by all households'], ['trees in an orchard', 'apples produced', 'total number of apples produced by all trees'], ['members of a gym', 'visits last month', 'total number of visits last month by all members'], ['students at a school', 'hours of volunteer service last year', 'total number of volunteer hours by all students']]);
      const Npop = r.int(4, 90) * 50, mn = r.int(6, 90) + r.pick([0, 0.5]);
      const n = r.pick([40, 50, 60, 80, 100]);
      const tot = Npop * mn;
      return {
        prompt: `A random sample of ${n} of the ${big(Npop)} ${ctx[0]} found a mean of ${D(mn, 1)} for ${ctx[1]}. Based on this sample, which is the best estimate of the ${ctx[2]}?`,
        answer: big(tot), value: tot,
        distractors: [big(n * mn), big(Npop + mn), big(Math.round(Npop / mn)), big(tot / 10)],
        explanation: `Estimate = mean × population size = ${D(mn, 1)} × ${big(Npop)} = ${big(tot)}. Trap: multiplying by the sample size ${n} (that's only the sample's total).`,
        check: (z) => plug(z, (v) => eqz(v / Npop, mn)),
      };
    },
  },
  {
    id: 'sse.interpretMoE', diff: 3, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([['the mean number of hours of sleep per night', 'adults in a city', 'hours', 5, 9, 0.5], ['the mean monthly phone bill', 'customers of a cell company', 'dollars', 35, 95, 6], ['the mean number of steps walked per day', 'employees at a hospital', 'steps', 5000, 11000, 600], ['the mean time spent reading per week', 'students at a university', 'hours', 3, 12, 1.5], ['the mean wait time at an emergency room', 'patients at a hospital', 'minutes', 20, 90, 8]] as const);
      const est = r.int(ctx[3], ctx[4]) + (ctx[5] < 1 ? r.pick([0, 0.5]) : 0), m = Math.max(ctx[5] < 1 ? 0.5 : 1, Math.round(r.int(1, 4) * ctx[5] * (ctx[5] < 1 ? 2 : 1)) / (ctx[5] < 1 ? 2 : 1));
      const lo = big(est - m), hi = big(est + m);
      const truth = `It is plausible that ${ctx[0]} for all ${ctx[1]} is between ${lo} and ${hi} ${ctx[2]}.`;
      return {
        prompt: `A random sample of ${ctx[1]} was used to estimate ${ctx[0]}. The sample mean was ${big(est)} ${ctx[2]}, and the margin of error at the 95% confidence level was ${big(m)} ${ctx[2]}. Which statement is the best interpretation of these results?`,
        answer: truth,
        distractors: [`About 95% of all ${ctx[1]} have a value between ${lo} and ${hi} ${ctx[2]}.`, `${ctx[0].replace('the mean', 'The mean')} for all ${ctx[1]} is exactly ${big(est)} ${ctx[2]}.`, `Every person in the sample had a value between ${lo} and ${hi} ${ctx[2]}.`],
        explanation: `A margin of error describes uncertainty about the POPULATION MEAN, not individual values. So the true mean for all ${ctx[1]} is plausibly between ${lo} and ${hi}. Trap: "95% of individuals" misreads what the interval is about.`,
        check: (z) => z === truth,
      };
    },
  },
  {
    id: 'sse.biasType', diff: 2, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        { s: 'A radio host asked listeners to call in and say whether they support a new tax. Of the 800 callers, 70% opposed the tax.', good: 'People who chose to call in may feel more strongly than the general population, so the sample is not representative.', bad: ['The sample size of 800 is too small to draw any conclusion.', 'The results prove that 70% of the population opposes the tax.', 'The host should have asked fewer people.'] },
        { s: 'To estimate how often residents of a city eat out, a researcher surveyed 300 people standing in line at popular restaurants.', good: 'People in line at restaurants likely eat out more often than typical residents, so the estimate is likely too high.', bad: ['The estimate is unbiased because 300 people is a large sample.', 'The estimate is likely too low because restaurant customers rarely eat out.', 'There is no bias as long as every person answered honestly.'] },
        { s: 'A website posted a poll asking visitors whether they enjoy video games. Of 2,000 responses, 92% said yes. The website is a gaming news site.', good: 'Visitors to a gaming news site are more likely than the general public to enjoy video games, so the sample is biased.', bad: ['2,000 responses guarantee an accurate estimate for everyone.', 'The poll is biased only because it was posted online at night.', 'The results show that 92% of all people enjoy video games.'] },
        { s: 'A school mailed a survey about lunch options to 500 randomly selected families, but only 60 families returned it.', good: 'With so few responses, the families who replied may differ from those who did not (nonresponse bias).', bad: ['The original sample was not random, so any result is invalid.', 'The 60 responses represent all families exactly.', 'Mailing surveys always produces unbiased results.'] },
      ]);
      const k = r.pick([2, 3, 4, 5, 6, 8, 10, 12]);
      const pctV = r.int(55, 95), rr = r.int(5, 25);
      ctx.s = ctx.s.replace('800 callers', `${big(k * 100)} callers`).replace('70%', `${pctV}%`).replace('300 people', `${k * 50} people`).replace('2,000 responses', `${big(k * 250)} responses`).replace('92%', `${pctV}%`).replace('500 randomly', `${k * 100} randomly`).replace('only 60 families', `only ${Math.round(k * 100 * rr / 100)} families`);
      ctx.bad = ctx.bad.map((b) => b.replace('800', big(k * 100)).replace('70%', `${pctV}%`).replace('300 people', `${k * 50} people`).replace('2,000', big(k * 250)).replace('92%', `${pctV}%`).replace('The 60 responses', `The ${Math.round(k * 100 * rr / 100)} responses`));
      return {
        prompt: `${ctx.s} Which statement best explains why the results may not be representative?`,
        answer: ctx.good, distractors: ctx.bad,
        explanation: `The key question is HOW the sample was chosen. ${ctx.good} Bigger samples don't fix a biased selection method.`,
        check: (z) => z === ctx.good,
      };
    },
  },
  {
    id: 'sse.countRange', diff: 3,
    gen: (r) => {
      const s = r.pick(SURVEYS);
      const p = r.int(20, 70), m = r.int(2, 6);
      const Npop = r.int(2, 90) * 100;
      const ask = r.chance(0.5) ? 'min' : 'max';
      const val = ((ask === 'min' ? p - m : p + m) / 100) * Npop;
      if (!Number.isInteger(val)) return null;
      return {
        prompt: `A random sample of ${s.pop} found that ${p}% ${s.trait}, with a margin of error of ${m} percentage points. If there are ${big(Npop)} ${s.unit} in the population, what is the ${ask === 'min' ? 'least' : 'greatest'} plausible number of ${s.unit} who ${s.trait}, based on the survey?`,
        answer: big(val), value: val,
        distractors: [big((p / 100) * Npop), big(((ask === 'min' ? p + m : p - m) / 100) * Npop), big(((ask === 'min' ? p - 2 * m : p + 2 * m) / 100) * Npop), big(Npop * m / 100)],
        explanation: `Plausible percents: ${p - m}% to ${p + m}%. The ${ask === 'min' ? 'least' : 'greatest'} is ${ask === 'min' ? p - m : p + m}% of ${big(Npop)} = ${big(val)}. Trap: using the point estimate ${p}% alone.`,
        check: (z) => plug(z, (v) => eqz(v, Npop * (p + (ask === 'min' ? -m : m)) / 100)),
      };
    },
  },
  {
    id: 'sse.moeFromInterval', diff: 2,
    gen: (r) => {
      const ctx = r.pick(['the mean weight, in pounds, of a breed of dog', 'the percent of voters who support a measure', 'the mean number of minutes customers wait on hold', 'the mean daily high temperature, in °F, in a city in May']);
      const est = r.int(20, 80) + r.pick([0, 0.5]), m = r.int(2, 9) + r.pick([0, 0.5]);
      const ask = r.chance(0.5) ? 'moe' : 'est';
      const lo = est - m, hi = est + m;
      return {
        prompt: `Researchers reported that a plausible interval for ${ctx} is from ${D(lo, 1)} to ${D(hi, 1)}, based on a sample estimate plus or minus its margin of error. What is the ${ask === 'moe' ? 'margin of error' : 'sample estimate'}?`,
        answer: D(ask === 'moe' ? m : est, 1), value: ask === 'moe' ? m : est,
        distractors: ask === 'moe' ? [D(2 * m, 1), D(lo, 1), D(est, 1), D(m / 2, 2)] : [D(m, 1), D(lo, 1), D(hi, 1), D(2 * m, 1)],
        explanation: `Estimate = midpoint = (${D(lo, 1)} + ${D(hi, 1)})/2 = ${D(est, 1)}. Margin of error = half the width = (${D(hi, 1)} − ${D(lo, 1)})/2 = ${D(m, 1)}. Trap: using the full width (${D(2 * m, 1)}) as the margin.`,
        check: (z) => plug(z, (v) => eqz(v, ask === 'moe' ? (hi - lo) / 2 : (hi + lo) / 2)),
      };
    },
  },
  {
    id: 'sse.twoStudies', diff: 3, pGrid: 0,
    gen: (r) => {
      const s = r.pick(SURVEYS);
      const nA = r.pick([200, 300, 400, 500]), k = r.pick([3, 4, 5]), nB = nA * k;
      const p1 = r.int(30, 70), p2 = p1 + r.int(-3, 3);
      const truth = `Study B's margin of error is most likely smaller than Study A's.`;
      return {
        prompt: `Study A surveyed a random sample of ${nA} ${s.pop} and found that ${p1}% ${s.trait}. Study B surveyed a random sample of ${big(nB)} ${s.pop} and found that ${p2}% ${s.trait}. Both studies used the same method. Which statement is most likely true?`,
        answer: truth,
        distractors: [`Study A's margin of error is most likely smaller than Study B's.`, `The two studies most likely have the same margin of error.`, `Study B's estimate of ${p2}% must be exactly the true percent.`],
        explanation: `With the same method, the larger random sample (${big(nB)} vs ${nA}) gives a more precise estimate, so Study B's margin of error is most likely smaller. Neither study gives the exact true value.`,
        check: (z) => z === (nB > nA ? truth : ''),
      };
    },
  },
];

// ============================== evaluating_claims ==============================
const STUDIES = [
  { g: 'doing a daily 20-minute meditation session', gc: 'not meditating', out: 'stress scores', popAll: 'adults in the city', people: 'adults', dir: 'lower' },
  { g: 'using a new math tutoring app', gc: 'using only the standard textbook', out: 'final exam scores', popAll: 'ninth graders in the district', people: 'ninth graders', dir: 'higher' },
  { g: 'eating a high-protein breakfast', gc: 'eating a standard breakfast', out: 'mid-morning energy ratings', popAll: 'employees at the company', people: 'employees', dir: 'higher' },
  { g: 'wearing blue-light-blocking glasses in the evening', gc: 'wearing regular clear glasses', out: 'hours of sleep', popAll: 'college students at the university', people: 'college students', dir: 'more' },
  { g: 'taking a 15-minute walk after lunch', gc: 'not taking a scheduled walk', out: 'afternoon blood sugar levels', popAll: 'adult patients at the clinic', people: 'adult patients', dir: 'lower' },
  { g: 'listening to classical music while studying', gc: 'studying in silence', out: 'memory-test scores', popAll: 'students at the high school', people: 'students', dir: 'higher' },
  { g: 'wearing a new type of running shoe', gc: 'wearing a standard running shoe', out: '5-kilometer race times', popAll: 'members of the running club', people: 'club members', dir: 'faster' },
  { g: 'drinking a sports drink during practice', gc: 'drinking only water during practice', out: 'endurance-test results', popAll: 'athletes in the league', people: 'athletes', dir: 'better' },
  { g: 'using a standing desk', gc: 'using a regular desk', out: 'reported back-pain levels', popAll: 'office workers at the firm', people: 'office workers', dir: 'lower' },
  { g: 'taking a 20-minute afternoon nap', gc: 'not napping', out: 'evening reaction-time scores', popAll: 'residents of the town', people: 'residents', dir: 'better' },
] as const;
type Study = (typeof STUDIES)[number];
type Design = { sample: boolean; assign: boolean };
const rule = (d: Design) => ({ causal: d.assign, general: d.sample });
const C = {
  causePop: (s: Study) => `${cap(s.g)} causes ${s.dir} ${s.out} for ${s.popAll}.`,
  causePart: (s: Study) => `${cap(s.g)} causes ${s.dir} ${s.out} for ${s.people} like those in the study, but the result may not apply to all ${s.popAll}.`,
  assocPop: (s: Study) => `Among ${s.popAll}, ${s.g} is associated with ${s.dir} ${s.out}, but it cannot be concluded that it causes the difference.`,
  none: (s: Study) => `No conclusion about cause and effect can be drawn, and the results cannot be generalized to all ${s.popAll}.`,
};
function designPrompt(s: Study, d: Design, n: number) {
  const sel = d.sample ? `Researchers selected a random sample of ${n} ${s.popAll}.` : `Researchers recruited ${n} ${s.people} who volunteered for a study.`;
  const asg = d.assign ? ` Each participant was randomly assigned either to ${s.g} or to ${s.gc}.` : ` Each participant chose for themselves between ${s.g} and ${s.gc}.`;
  return `${sel}${asg} The group ${s.g} had ${s.dir} ${s.out}, on average, and the difference was statistically significant.`;
}
function claimTruth(s: Study, d: Design) {
  const z = rule(d);
  return z.causal && z.general ? C.causePop(s) : z.causal ? C.causePart(s) : z.general ? C.assocPop(s) : C.none(s);
}
const evcDesign = (id: string, diff: 1 | 2 | 3, d: Design): Template => ({
  id, diff, pGrid: 0,
  gen: (r) => {
    const s = r.pick(STUDIES), n = r.pick([60, 80, 100, 120, 150, 200, 240, 300]);
    const truth = claimTruth(s, d);
    return {
      prompt: `${designPrompt(s, d, n)} Which conclusion is most appropriate based on the study design?`,
      answer: truth,
      distractors: [C.causePop(s), C.causePart(s), C.assocPop(s), C.none(s)].filter((x) => x !== truth),
      explanation: `Two questions: (1) Random assignment to treatments? ${d.assign ? 'Yes → cause-and-effect conclusions are allowed.' : 'No → only an association, not causation.'} (2) Random sample from the population? ${d.sample ? `Yes → results generalize to all ${s.popAll}.` : `No (volunteers) → results apply only to ${s.people} like those in the study.`}`,
      check: (z) => {
        const want = rule(d);
        const map: Record<string, { causal: boolean; general: boolean }> = { [C.causePop(s)]: { causal: true, general: true }, [C.causePart(s)]: { causal: true, general: false }, [C.assocPop(s)]: { causal: false, general: true }, [C.none(s)]: { causal: false, general: false } };
        const got = map[z];
        return !!got && got.causal === want.causal && got.general === want.general;
      },
    };
  },
});
const evc: Template[] = [
  evcDesign('evc.bothRandom', 2, { sample: true, assign: true }),
  evcDesign('evc.volExperiment', 2, { sample: false, assign: true }),
  evcDesign('evc.observational', 3, { sample: true, assign: false }),
  evcDesign('evc.neither', 3, { sample: false, assign: false }),
  {
    id: 'evc.correlation', diff: 1, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        ['students who eat breakfast', 'have higher grades', 'eating breakfast', 'higher grades'], ['cities with more trees', 'have lower summer temperatures', 'having more trees', 'lower temperatures'],
        ['people who own dogs', 'walk more steps per day', 'owning a dog', 'more steps'], ['teens who play an instrument', 'score higher on memory tests', 'playing an instrument', 'higher memory scores'],
        ['towns with more libraries', 'have higher literacy rates', 'having more libraries', 'higher literacy'], ['shoppers who use a store app', 'spend more per visit', 'using the app', 'higher spending'],
        ['adults who drink more water', 'report fewer headaches', 'drinking more water', 'fewer headaches'], ['students who sit near the front of class', 'earn higher test scores', 'sitting near the front', 'higher test scores'],
        ['households with gardens', 'eat more vegetables', 'having a garden', 'eating more vegetables'], ['employees who bike to work', 'take fewer sick days', 'biking to work', 'fewer sick days'],
        ['children who read before bed', 'have larger vocabularies', 'reading before bed', 'larger vocabularies'], ['neighborhoods with more streetlights', 'report fewer burglaries', 'having more streetlights', 'fewer burglaries'],
      ]);
      const n = r.pick([150, 200, 300, 400, 500, 800, 1000, 1200]);
      const truth = `There is an association between ${ctx[2]} and ${ctx[3]}, but the data do not show that one causes the other.`;
      return {
        prompt: `A researcher collected data from a random sample of ${big(n)} cases and found that ${ctx[0]} tend to ${ctx[1]}. No treatments were assigned. Which statement is best supported by the data?`,
        answer: truth,
        distractors: [`${cap(ctx[2])} causes ${ctx[3]}.`, `${cap(ctx[3])} causes ${ctx[2]}.`, `There is no relationship between ${ctx[2]} and ${ctx[3]}.`],
        explanation: `This is an observational study — nothing was randomly assigned — so it can show an association but not cause and effect. Other factors could explain the link. Trap: "tend to" data never proves causation.`,
        check: (z) => z === truth,
      };
    },
  },
  {
    id: 'evc.biasSurvey', diff: 1, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        ['how many hours per week residents of a town exercise', 'members leaving a local gym', 'Gym members likely exercise more than typical residents, so the estimate is likely too high.'],
        ['the average amount of money city residents spend on books', 'customers in a bookstore', 'Bookstore customers likely spend more on books than typical residents, so the estimate is likely too high.'],
        ['how often students at a school skip breakfast', 'students in the cafeteria during the school\'s free breakfast program', 'Students at a breakfast program are less likely to skip breakfast, so the estimate is likely too low.'],
        ['support for a new bike lane among city residents', 'cyclists at a bike-repair shop', 'Cyclists are more likely to support bike lanes than typical residents, so support is likely overestimated.'],
        ['the percent of adults in a county who own a pet', 'shoppers at a pet-supply store', 'Pet-store shoppers are more likely to own pets than typical adults, so the estimate is likely too high.'],
        ['how many hours per night teenagers in a district sleep', 'students in a 6:30 a.m. zero-period class', 'Students who choose a very early class may sleep differently than typical teenagers, so the sample is not representative.'],
        ['interest in a new skate park among town residents', 'people at the current skate park', 'Skate-park visitors are more likely to want a new skate park than typical residents, so interest is likely overestimated.'],
        ['the average commute time of workers in a metro area', 'riders on one express train', 'Riders of one express train share similar commutes that may not reflect all workers, so the sample is not representative.'],
        ['how often residents of a city attend concerts', 'fans waiting outside a concert hall', 'Concert-goers attend concerts more often than typical residents, so the estimate is likely too high.'],
        ['the percent of students at a school who are vegetarian', 'students at the school\'s vegetarian cooking club', 'Members of a vegetarian cooking club are far more likely to be vegetarian, so the estimate is likely too high.'],
      ]);
      const n = r.pick([50, 80, 100, 150, 200, 250, 300, 400]);
      return {
        prompt: `To estimate ${ctx[0]}, a researcher surveyed ${n} ${ctx[1]}. Which statement best describes a problem with this method?`,
        answer: ctx[2],
        distractors: [`A sample of ${n} people is always too small to estimate anything.`, 'There is no problem, because every person surveyed was an adult.', `The survey would be unbiased if the researcher had asked ${big(n * 10)} of the same kind of people.`],
        explanation: `The sample isn't representative: it was taken from a group that differs from the population on exactly the thing being measured. A larger sample from the same biased source doesn't fix that.`,
        check: (z) => z === ctx[2],
      };
    },
  },
  {
    id: 'evc.fixDesign', diff: 3, pGrid: 0,
    gen: (r) => {
      const s = r.pick(STUDIES);
      const truth = `Randomly assign participants either to ${s.g} or to ${s.gc}.`;
      const n = r.pick([100, 150, 200, 250, 300, 400, 500, 600]);
      return {
        prompt: `A researcher surveyed a random sample of ${n} ${s.popAll} and found that those ${s.g} reported ${s.dir} ${s.out}. The researcher wants to determine whether ${s.g} CAUSES ${s.dir} ${s.out}. Which change to the study design would best allow this conclusion?`,
        answer: truth,
        distractors: [`Survey a random sample of ${big(n * 4)} ${s.popAll} instead.`, `Survey only ${s.people} who are already ${s.g}.`, `Ask participants whether they believe ${s.g} affects their ${s.out}.`],
        explanation: `Cause-and-effect conclusions require an experiment with random assignment to treatment and control groups, which balances other factors between the groups. A larger survey still only shows association.`,
        check: (z) => z === truth,
      };
    },
  },
  {
    id: 'evc.scope', diff: 2, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        ['School A', 'students at School A', 'all students in the state', 'all teenagers in the country', 'favor a later start time'],
        ['Maple County', 'registered voters in Maple County', 'all registered voters in the country', 'all residents of the state', 'support a new transit line'],
        ['a regional hospital', 'nurses at the regional hospital', 'all nurses in the country', 'all hospital employees in the state', 'prefer 12-hour shifts'],
        ['Lakeview Middle School', 'seventh graders at Lakeview Middle School', 'all middle school students in the district', 'all students at Lakeview Middle School', 'read graphic novels'],
      ]);
      const n = r.pick([100, 150, 200, 300]), p = r.int(25, 80);
      return {
        prompt: `A random sample of ${n} ${ctx[1]} was surveyed, and ${p}% said they ${ctx[4]}. To which group can the results of the survey most appropriately be generalized?`,
        answer: `All ${ctx[1]}`,
        distractors: [cap(ctx[2]), cap(ctx[3]), `Only the ${n} ${ctx[1]} who were surveyed`],
        explanation: `A random sample represents the population it was drawn from — here, ${ctx[1]}. It can't be stretched to larger or different groups, but it does say more than just the ${n} people surveyed.`,
        check: (z) => z === `All ${ctx[1]}`,
      };
    },
  },
  {
    id: 'evc.extrapolate', diff: 2, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        { x: 'daily study time', u: 'hours', lo: [1, 2], hi: [3, 5], far: [10, 14], y: 'exam score' },
        { x: 'age', u: 'years', lo: [18, 25], hi: [35, 45], far: [75, 90], y: 'resting heart rate' },
        { x: 'temperature', u: '°F', lo: [45, 55], hi: [75, 85], far: [105, 120], y: 'ice cream sales' },
        { x: 'fertilizer amount', u: 'kilograms', lo: [1, 2], hi: [4, 6], far: [20, 30], y: 'crop yield' },
        { x: 'car age', u: 'years', lo: [1, 2], hi: [6, 8], far: [25, 35], y: 'resale value' },
        { x: 'advertising budget', u: 'thousand dollars', lo: [5, 10], hi: [30, 40], far: [200, 300], y: 'monthly sales' },
      ]);
      const lo = r.int(ctx.lo[0], ctx.lo[1]), hi = r.int(ctx.hi[0], ctx.hi[1]), far = r.int(ctx.far[0], ctx.far[1]);
      const u = ctx.u === '°F' ? '°F' : ' ' + ctx.u;
      const truth = `The prediction may be unreliable because ${far}${u} is far outside the range of the data used to make the model.`;
      return {
        prompt: `A researcher used data with ${ctx.x} between ${lo}${u} and ${hi}${u} to create a linear model predicting ${ctx.y}. The researcher then used the model to predict ${ctx.y} for a ${ctx.x} of ${far}${u}. Which statement best evaluates this prediction?`,
        answer: truth,
        distractors: [`The prediction is reliable because the model is linear.`, `The prediction is reliable as long as the sample was random.`, `The prediction must be exact because it comes from a line of best fit.`],
        explanation: `Using a model far outside the range of the observed data (${lo}–${hi}${u}) is extrapolation: the pattern may not continue. Random sampling and linearity inside the range don't guarantee the trend holds beyond it.`,
        check: (z) => z === truth,
      };
    },
  },
];

export const PSDA2: SkillDef[] = [
  { skill: 'two_var_data', domain: 'psda', abbr: 'tvd', count: 240, templates: tvd },
  { skill: 'probability', domain: 'psda', abbr: 'prb', count: 400, templates: prb },
  { skill: 'sample_stats_moe', domain: 'psda', abbr: 'sse', count: 350, templates: sse },
  { skill: 'evaluating_claims', domain: 'psda', abbr: 'evc', count: 160, templates: evc },
];
void name; void numOf; void pair; void MINUS;
