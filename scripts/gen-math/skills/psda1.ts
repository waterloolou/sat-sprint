import { F, Frac, SkillDef, Template, approx, big, cap, dec, eqz, evSafe, fmt, gcd, lcm, money, name, numOf, plug, rhs, MINUS } from '../lib';

const N = (v: number | Frac) => fmt(v);
export const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
export const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export const sd = (a: number[]) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
const expand = (vals: number[], freqs: number[]) => vals.flatMap((v, i) => Array(freqs[i]).fill(v));
const D = (v: number, p = 2) => dec(v, p);

// ============================== ratios_rates_units ==============================
const ITEMS = [
  ['notebooks', 'notebook'], ['bags of rice', 'bag of rice'], ['bottles of juice', 'bottle of juice'], ['packs of batteries', 'pack of batteries'],
  ['tiles', 'tile'], ['candles', 'candle'], ['bus passes', 'bus pass'], ['bags of soil', 'bag of soil'], ['concert posters', 'concert poster'], ['jars of honey', 'jar of honey'],
];
const rru: Template[] = [
  {
    id: 'rru.unitPrice', diff: 1,
    gen: (r) => {
      const [pl] = r.pick(ITEMS);
      const unitC = r.int(3, 60) * 25; // cents
      const b = r.int(2, 9); let c = r.int(3, 24); if (c === b) c++;
      const cost = (unitC * b) / 100, ans = (unitC * c) / 100;
      return {
        prompt: `At a store, ${b} ${pl} cost ${money(cost, true)}. At this rate, what is the cost, in dollars, of ${c} ${pl}?`,
        answer: money(ans, !Number.isInteger(ans)), value: ans,
        distractors: [money(cost * c, true), money((cost / c) * b, true), money(ans + unitC / 100, true), money(cost + (c - b), true)],
        explanation: `Unit price: ${money(cost, true)} ÷ ${b} = ${money(unitC / 100, true)} each. Then ${c} × ${money(unitC / 100, true)} = ${money(ans, true)}. Proportion setup: ${D(cost)}/${b} = x/${c}. Trap: multiplying the total price by ${c}.`,
        check: (s) => plug(s.replace('$', ''), (v) => eqz(v * b, cost * c)),
      };
    },
  },
  {
    id: 'rru.ratioSplit', diff: 1,
    gen: (r) => {
      const ctx = r.pick([['red', 'blue', 'marbles in a jar'], ['fiction', 'nonfiction', 'books on a shelf'], ['sophomores', 'juniors', 'students in a club'], ['oak', 'maple', 'trees in a park'], ['cats', 'dogs', 'animals at a shelter'], ['vans', 'cars', 'vehicles in a lot']]);
      const a = r.int(1, 9), b = r.int(1, 9); if (a === b || gcd(a, b) !== 1) return null;
      const k = r.int(3, 30), T = (a + b) * k;
      const askA = r.chance(0.5);
      const ans = askA ? a * k : b * k;
      return {
        prompt: `The ratio of ${ctx[0]} to ${ctx[1]} among the ${T} ${ctx[2]} is ${a} to ${b}. If each one is either ${ctx[0].replace(/s$/, '')} or ${ctx[1].replace(/s$/, '')}, how many ${askA ? ctx[0] : ctx[1]} are there?`,
        answer: String(ans), value: ans,
        distractors: [String(askA ? b * k : a * k), D((T * (askA ? a : b)) / Math.max(a, b), 2), String(T - (askA ? a : b)), String(k)],
        explanation: `${a} + ${b} = ${a + b} parts, so each part is ${T}/${a + b} = ${k}. ${askA ? ctx[0] : ctx[1]}: ${askA ? a : b} × ${k} = ${ans}. Trap: dividing by ${askA ? b : a} instead of the total number of parts.`,
        check: (s) => plug(s, (v) => eqz(v / (T - v), askA ? a / b : b / a)),
      };
    },
  },
  {
    id: 'rru.speedTime', diff: 1,
    gen: (r) => {
      const who = r.pick(['A train', 'A cyclist', 'A delivery drone', 'A ferry', 'A car on the highway', 'A runner']);
      const rate = r.int(1, 7) * 12, mins = r.int(1, 11) * 5;
      const dist = (rate * mins) / 60;
      if (!Number.isInteger(dist * 2)) return null;
      const askD = r.chance(0.6);
      if (askD) {
        return {
          prompt: `${who} travels at a constant speed of ${rate} miles per hour. How many miles does it travel in ${mins} minutes?`,
          answer: D(dist), value: dist,
          distractors: [D(rate * mins), D(rate / mins, 2), D(mins / rate, 2), D(dist * 2)],
          explanation: `${mins} minutes = ${mins}/60 hour = ${D(mins / 60, 4)} hour. Distance = ${rate} × ${mins}/60 = ${D(dist)} miles. Trap: multiplying ${rate} by ${mins} without converting minutes to hours.`,
          check: (s) => plug(s, (v) => eqz(v / rate * 60, mins)),
        };
      }
      return {
        prompt: `${who} travels ${D(dist)} miles in ${mins} minutes at a constant speed. What is its speed in miles per hour?`,
        answer: String(rate), value: rate,
        distractors: [D(dist / mins, 3), D(dist * mins, 2), D(dist * 60, 2), D(rate / 2)],
        explanation: `Speed = ${D(dist)} miles ÷ (${mins}/60) hour = ${D(dist)} × ${D(60 / mins, 4)} = ${rate} mph. Trap: dividing by ${mins} gives miles per minute.`,
        check: (s) => plug(s, (v) => eqz(v * mins / 60, dist)),
      };
    },
  },
  {
    id: 'rru.recipe', diff: 1,
    gen: (r) => {
      const ctx = r.pick([['cups of flour', 'cookies'], ['teaspoons of yeast', 'loaves of bread'], ['ounces of paint', 'square feet of wall'], ['grams of fertilizer', 'plants'], ['liters of water', 'servings of soup'], ['scoops of protein powder', 'smoothies']]);
      const a = r.int(2, 9), b = r.int(2, 12) * r.pick([2, 3, 4]), c = r.int(2, 15) * r.pick([2, 3, 4]);
      if (b === c) return null;
      const ans = F(a * c, b);
      if (ans.d > 4) return null;
      return {
        prompt: `A recipe uses ${a} ${ctx[0]} for every ${b} ${ctx[1]}. At this rate, how many ${ctx[0]} are needed for ${c} ${ctx[1]}?`,
        answer: N(ans), value: ans,
        distractors: [N(F(b * c, a)), N(F(a * b, c)), N(F(a + c - b)), N(ans.add(1))],
        explanation: `Set up a proportion: ${a}/${b} = x/${c}, so x = ${a} × ${c}/${b} = ${N(ans)}. Trap: flipping the ratio (${b}/${a}).`,
        check: (s) => plug(s, (v) => eqz(v / c, a / b)),
      };
    },
  },
  {
    id: 'rru.convChain', diff: 2,
    gen: (r) => {
      const v = r.int(0, 3);
      if (v === 0) {
        const k = r.int(1, 6), fps = 22 * k, mph = 15 * k;
        return {
          prompt: `An object moves at a constant speed of ${fps} feet per second. What is this speed in miles per hour? (1 mile = 5,280 feet)`,
          answer: String(mph), value: mph,
          distractors: [D(fps / 5280, 4), D((fps * 60) / 5280, 2), D(fps * 3600, 0), D(fps * 5280 / 3600, 2)],
          explanation: `${fps} ft/s × 3,600 s/h = ${big(fps * 3600)} ft/h. Divide by 5,280 ft/mi: ${big(fps * 3600)}/5,280 = ${mph} mph. Trap: converting seconds to minutes only (×60) instead of to hours (×3,600). Keep units in fractions so they cancel.`,
          check: (s) => plug(s, (x) => eqz(x * 5280 / 3600, fps)),
        };
      }
      if (v === 1) {
        const k = r.int(1, 12), ms = 5 * k, kmh = 18 * k;
        const toKmh = r.chance(0.5);
        return {
          prompt: toKmh ? `A sprinter's top speed is ${ms} meters per second. What is this speed in kilometers per hour?` : `A car travels at ${kmh} kilometers per hour. What is this speed in meters per second?`,
          answer: String(toKmh ? kmh : ms), value: toKmh ? kmh : ms,
          distractors: toKmh ? [D(ms * 60 / 1000, 2), D(ms / 3.6, 2), D(ms * 3600, 0), D(ms * 36, 0)] : [D(kmh * 3.6, 2), D(kmh * 1000 / 60, 2), D(kmh / 36, 2), D(kmh / 60, 2)],
          explanation: toKmh ? `${ms} m/s × 3,600 s/h = ${big(ms * 3600)} m/h; ÷ 1,000 m/km = ${kmh} km/h (shortcut: × 3.6). Trap: using 60 instead of 3,600 seconds per hour.` : `${kmh} km/h × 1,000 m/km = ${big(kmh * 1000)} m/h; ÷ 3,600 s/h = ${ms} m/s (shortcut: ÷ 3.6). Trap: multiplying by 3.6 instead of dividing.`,
          check: (s) => plug(s, (x) => toKmh ? eqz(x / 3.6, ms) : eqz(x * 3.6, kmh)),
        };
      }
      if (v === 2) {
        const ipm = r.int(2, 30) * 12 / 12 * r.pick([1, 2, 3]), fph = ipm * 5;
        return {
          prompt: `A snail-tracking robot crawls ${ipm} inches per minute. At this rate, how many feet does it travel per hour? (12 inches = 1 foot)`,
          answer: String(fph), value: fph,
          distractors: [String(ipm * 60), D(ipm / 12, 2), D(ipm * 12 * 60, 0), D(ipm * 60 / 144, 2)],
          explanation: `${ipm} in/min × 60 min/h = ${ipm * 60} in/h; ÷ 12 in/ft = ${fph} ft/h. Trap: stopping at ${ipm * 60} (still in inches).`,
          check: (s) => plug(s, (x) => eqz(x * 12 / 60, ipm)),
        };
      }
      // gallons per minute to quarts per second style (4 quarts/gal)
      const gpm = r.int(1, 20) * 15, qps = (gpm * 4) / 60;
      return {
        prompt: `A pump moves water at ${gpm} gallons per minute. How many quarts per second is this? (1 gallon = 4 quarts)`,
        answer: D(qps), value: qps,
        distractors: [D(gpm * 4 * 60, 0), D(gpm / 4 / 60, 4), D(gpm / 60, 2), D(gpm * 4, 0)],
        explanation: `${gpm} gal/min × 4 qt/gal = ${gpm * 4} qt/min; ÷ 60 s/min = ${D(qps)} qt/s. Trap: multiplying by 60 instead of dividing (there are fewer quarts per second than per minute).`,
        check: (s) => plug(s, (x) => eqz(x * 60 / 4, gpm)),
      };
    },
  },
  {
    id: 'rru.mapScale', diff: 2,
    gen: (r) => {
      const u = r.pick([['inch', 'inches', 'miles'], ['centimeter', 'centimeters', 'kilometers']]);
      const k = r.pick([2, 4, 5, 8, 10, 12, 15, 20, 25, 40, 50]);
      const mapD = r.int(2, 30) / 2, real = mapD * k;
      const toReal = r.chance(0.55);
      return {
        prompt: toReal ? `On a map, 1 ${u[0]} represents ${k} ${u[2]}. Two cities are ${D(mapD)} ${u[1]} apart on the map. What is the actual distance between the cities, in ${u[2]}?` : `On a map, 1 ${u[0]} represents ${k} ${u[2]}. Two landmarks are actually ${D(real)} ${u[2]} apart. How many ${u[1]} apart are they on the map?`,
        answer: D(toReal ? real : mapD), value: toReal ? real : mapD,
        distractors: toReal ? [D(mapD / k, 3), D(mapD + k), D(real * 2), D(real / 2)] : [D(real * k), D(real - k), D(mapD * 2), D(mapD + 1)],
        explanation: toReal ? `Multiply: ${D(mapD)} × ${k} = ${D(real)} ${u[2]}.` : `Divide: ${D(real)} ÷ ${k} = ${D(mapD)} ${u[1]}.` + ` Trap: doing the opposite operation — check if the answer size makes sense.`,
        check: (s) => plug(s, (x) => toReal ? eqz(x / k, mapD) : eqz(x * k, real)),
      };
    },
  },
  {
    id: 'rru.density', diff: 2,
    gen: (r) => {
      if (r.chance(0.5)) {
        const mat = r.pick([['aluminum', 2.7], ['granite', 2.75], ['oak wood', 0.75], ['ice', 0.92], ['copper', 8.96], ['glass', 2.5], ['steel', 7.85]] as const);
        const l = r.int(2, 12), w = r.int(2, 10), h = r.int(2, 8), V = l * w * h, m = Math.round(mat[1] * V * 100) / 100;
        const askMass = r.chance(0.6);
        return {
          prompt: askMass ? `The density of ${mat[0]} is ${mat[1]} grams per cubic centimeter. What is the mass, in grams, of a rectangular block of ${mat[0]} measuring ${l} cm by ${w} cm by ${h} cm?` : `A rectangular block measuring ${l} cm by ${w} cm by ${h} cm has a mass of ${D(m)} grams. What is the density of the block, in grams per cubic centimeter?`,
          answer: D(askMass ? m : mat[1]), value: askMass ? m : mat[1],
          distractors: askMass ? [D(V / mat[1], 2), D(mat[1] * (l + w + h), 2), D(V, 0), D(mat[1] * l * w, 2)] : [D(V / m, 4), D(m / (l + w + h), 2), D(m / (l * w), 2), D(m * V / 1000, 2)],
          explanation: `Volume = ${l} × ${w} × ${h} = ${V} cm³. ${askMass ? `Mass = density × volume = ${mat[1]} × ${V} = ${D(m)} g.` : `Density = mass/volume = ${D(m)}/${V} = ${mat[1]} g/cm³.`} Trap: dividing in the wrong order.`,
          check: (s) => plug(s, (x) => askMass ? approx(x / V, mat[1]) : approx(x * V, m)),
        };
      }
      const sqmi = r.int(2, 60) * 5, dens = r.int(20, 900);
      const pop = sqmi * dens;
      const askPop = r.chance(0.5);
      const place = r.pick(['county', 'island', 'district', 'nature reserve town']);
      return {
        prompt: askPop ? `A ${place} has an area of ${sqmi} square miles and a population density of ${dens} people per square mile. What is the population of the ${place}?` : `A ${place} with an area of ${sqmi} square miles has a population of ${big(pop)}. What is its population density, in people per square mile?`,
        answer: askPop ? String(pop) : String(dens), value: askPop ? pop : dens,
        distractors: askPop ? [D(dens / sqmi, 2), String(pop / 10), String(sqmi + dens), String(pop * 2)] : [D(sqmi / pop, 5), String(pop - sqmi), D(pop / (sqmi * 10), 2), String(dens * 2)],
        explanation: askPop ? `Population = density × area = ${dens} × ${sqmi} = ${big(pop)}.` : `Density = population ÷ area = ${big(pop)} ÷ ${sqmi} = ${dens} people per square mile.`,
        check: (s) => plug(s, (x) => askPop ? eqz(x / sqmi, dens) : eqz(x * sqmi, pop)),
      };
    },
  },
  {
    id: 'rru.ratioChange', diff: 2,
    gen: (r) => {
      const ctx = r.pick([['boys', 'girls', 'a robotics club', 'boys'], ['red tulips', 'yellow tulips', 'a garden bed', 'red tulips'], ['sedans', 'trucks', 'a dealership lot', 'sedans'], ['comedies', 'dramas', 'a film festival lineup', 'comedies']]);
      const a = r.int(1, 5), b = r.int(2, 7); if (gcd(a, b) !== 1 || a >= b) return null;
      const k = r.int(2, 12), n = r.int(2, 20);
      const A = a * k + n, B = b * k; const g = gcd(A, B), c = A / g, d = B / g;
      if (c + d > 30 || (c === a && d === b)) return null;
      return {
        prompt: `In ${ctx[2]}, the ratio of ${ctx[0]} to ${ctx[1]} is ${a} : ${b}. After ${n} more ${ctx[3]} are added (and nothing else changes), the ratio becomes ${c} : ${d}. How many ${ctx[0]} were there originally?`,
        answer: String(a * k), value: a * k,
        distractors: [String(b * k), String(A), String(k), String(a * k + b * k)],
        explanation: `Let the original counts be ${a}k and ${b}k. Then (${a}k + ${n})/(${b}k) = ${c}/${d} → ${d}(${a}k + ${n}) = ${c}·${b}k → ${d * a}k + ${d * n} = ${c * b}k → k = ${k}. Original ${ctx[0]}: ${a}·${k} = ${a * k}. Trap: answering the new count (${A}).`,
        check: (s) => plug(s, (x) => { const kk = x / a; return Number.isInteger(kk) && eqz((x + n) * d, c * b * kk); }),
      };
    },
  },
  {
    id: 'rru.areaUnits', diff: 2,
    gen: (r) => {
      if (r.chance(0.6)) {
        const l = r.int(2, 8) * 3, w = r.int(2, 7) * 3, p = r.int(8, 45);
        const sqyd = (l * w) / 9;
        return {
          prompt: `Carpet costs ${money(p)} per square yard. A rectangular room measures ${l} feet by ${w} feet. What is the cost, in dollars, of carpet to cover the entire floor? (1 yard = 3 feet)`,
          answer: money(sqyd * p), value: sqyd * p,
          distractors: [money(((l * w) / 3) * p), money(l * w * p), money(sqyd * p * 3), money(((l + w) * 2 / 3) * p)],
          explanation: `Area = ${l} × ${w} = ${l * w} ft². A square yard is 3 ft × 3 ft = 9 ft², so ${l * w}/9 = ${sqyd} yd². Cost = ${sqyd} × ${money(p)} = ${money(sqyd * p)}. Trap: dividing by 3 instead of 9 — square units convert by the square of the factor.`,
          check: (s) => plug(s.replace('$', ''), (x) => eqz((x / p) * 9, l * w)),
        };
      }
      const m2 = r.int(2, 40) / 4;
      const cm2 = m2 * 10000;
      return {
        prompt: `A solar panel has an area of ${D(m2)} square meters. What is its area in square centimeters? (1 meter = 100 centimeters)`,
        answer: String(cm2), value: cm2,
        distractors: [D(m2 * 100, 2), D(m2 * 1000, 2), D(m2 * 1000000, 0), D(m2 / 100, 4)],
        explanation: `1 m² = 100 cm × 100 cm = 10,000 cm². So ${D(m2)} × 10,000 = ${big(cm2)} cm². Trap: multiplying by only 100.`,
        check: (s) => plug(s, (x) => eqz(x / 10000, m2)),
      };
    },
  },
  {
    id: 'rru.combined', diff: 2,
    gen: (r) => {
      const ctx = r.pick([['Printer A', 'Printer B', 'pages', 'minute'], ['Machine A', 'Machine B', 'bottles', 'hour'], ['Volunteer team A', 'Volunteer team B', 'care packages', 'hour'], ['Oven A', 'Oven B', 'pizzas', 'hour']]);
      const a = r.int(3, 30), b = r.int(3, 30), t = r.int(2, 12), total = (a + b) * t;
      return {
        prompt: `${ctx[0]} produces ${a} ${ctx[2]} per ${ctx[3]} and ${ctx[1]} produces ${b} ${ctx[2]} per ${ctx[3]}. Working together at these rates, how many ${ctx[3]}s will it take them to produce ${big(total)} ${ctx[2]}?`,
        answer: String(t), value: t,
        distractors: [D(total / a, 2), D(total / ((a + b) / 2), 2), D(total / Math.abs(a - b || 1), 2), String(t + 1)],
        explanation: `Combined rate = ${a} + ${b} = ${a + b} ${ctx[2]} per ${ctx[3]}. Time = ${big(total)}/${a + b} = ${t} ${ctx[3]}s. Trap: averaging the rates instead of adding them.`,
        check: (s) => plug(s, (x) => eqz(x * a + x * b, total)),
      };
    },
  },
  {
    id: 'rru.together', diff: 3,
    gen: (r) => {
      const ctx = r.pick([['pipe A', 'pipe B', 'fill a pool'], ['painter A', 'painter B', 'paint a fence'], ['robot A', 'robot B', 'sort a shipment'], ['harvester A', 'harvester B', 'harvest a field']]);
      const h1 = r.int(2, 12), h2 = r.int(2, 15); if (h1 === h2) return null;
      const t = F(h1 * h2, h1 + h2);
      if (t.d > 8) return null;
      return {
        prompt: `Working alone, ${ctx[0]} can ${ctx[2]} in ${h1} hours, and ${ctx[1]} can do the same job in ${h2} hours. Working together at these rates, how many hours will it take them to ${ctx[2]}?`,
        answer: N(t), value: t,
        distractors: [N(F(h1 + h2, 2)), N(F(h1 + h2)), N(F(Math.abs(h1 - h2))), N(F(h1 + h2, h1 * h2))],
        explanation: `Rates: 1/${h1} and 1/${h2} job per hour. Together: 1/${h1} + 1/${h2} = ${N(F(h1 + h2, h1 * h2))} job per hour. Time = 1 ÷ that = ${N(t)} hours (≈ ${D(t.val(), 2)}). Trap: averaging the times — together must be FASTER than the faster worker.`,
        check: (s) => plug(s, (x) => eqz(x / h1 + x / h2, 1)),
      };
    },
  },
  {
    id: 'rru.fuelTrip', diff: 3,
    gen: (r) => {
      const mpg = r.pick([20, 25, 30, 32, 40]), price = r.int(28, 52) / 10, gallons = r.int(2, 12);
      const miles = mpg * gallons, km = miles * 1.6;
      const cost = Math.round(gallons * price * 100) / 100;
      return {
        prompt: `A car gets ${mpg} miles per gallon of gas, and gas costs ${money(price, true)} per gallon. What is the cost, in dollars, of the gas needed to drive ${big(km)} kilometers? (Use 1 mile = 1.6 kilometers.)`,
        answer: money(cost, true), value: cost,
        distractors: [money((km / mpg) * price, true), money(((km * 1.6) / mpg) * price, true), money(gallons * price / 1.6, true), money(miles * price / 10, true)],
        explanation: `${big(km)} km ÷ 1.6 = ${big(miles)} miles. ${big(miles)} ÷ ${mpg} mpg = ${gallons} gallons. ${gallons} × ${money(price, true)} = ${money(cost, true)}. Trap: forgetting to convert kilometers to miles first. Chain it: km × (1 mi/1.6 km) × (1 gal/${mpg} mi) × ($/gal).`,
        check: (s) => plug(s.replace('$', ''), (x) => approx(x / price * mpg * 1.6, km, 1e-6)),
      };
    },
  },
  {
    id: 'rru.threeRatio', diff: 3,
    gen: (r) => {
      const p = r.int(1, 7), q = r.int(2, 9), s0 = r.int(1, 7), t = r.int(2, 9);
      if (gcd(p, q) !== 1 || gcd(s0, t) !== 1 || p === q || s0 === t) return null;
      // a:b = p:q, b:c = s:t → a:c = p s : q t
      const A = p * s0, C = q * t, g = gcd(A, C);
      const a = A / g, c = C / g;
      if (a === c) return null;
      const ctx = r.pick([['almonds', 'cashews', 'peanuts', 'a trail mix'], ['violins', 'cellos', 'flutes', 'an orchestra'], ['sedans', 'SUVs', 'minivans', 'a rental fleet'], ['hydrogen', 'carbon', 'oxygen', 'a compound sample']]);
      const asGrid = r.chance(0.4);
      return {
        prompt: `In ${ctx[3]}, the ratio of ${ctx[0]} to ${ctx[1]} is ${p} to ${q}, and the ratio of ${ctx[1]} to ${ctx[2]} is ${s0} to ${t}. ${asGrid ? `The ratio of ${ctx[0]} to ${ctx[2]} can be written as k to 1. What is the value of k?` : `What is the ratio of ${ctx[0]} to ${ctx[2]}?`}`,
        answer: asGrid ? N(F(a, c)) : `${a} to ${c}`, value: asGrid ? F(a, c) : undefined, gridOnly: asGrid,
        distractors: asGrid ? [] : [`${p * t / gcd(p * t, q * s0)} to ${q * s0 / gcd(p * t, q * s0)}`, p + s0 === q + t ? `${p * s0} to ${q}` : `${p + s0} to ${q + t}`, `${c} to ${a}`, `${p} to ${t}`],
        explanation: `Make ${ctx[1]} match: ${ctx[0]} : ${ctx[1]} = ${p * s0} : ${q * s0} and ${ctx[1]} : ${ctx[2]} = ${q * s0} : ${q * t}. So ${ctx[0]} : ${ctx[2]} = ${p * s0} : ${q * t}${g > 1 ? ` = ${a} : ${c}` : ''}${asGrid ? `, i.e. k = ${a}/${c}` : ''}. Trap: combining ${p}:${t} directly without matching the middle term.`,
        check: (z) => { if (asGrid) return plug(z, (x) => eqz(x, (p / q) * (s0 / t))); const m = z.match(/^(\d+) to (\d+)$/); return !!m && eqz(Number(m[1]) / Number(m[2]), (p / q) * (s0 / t)); },
      };
    },
  },
  {
    id: 'rru.cubicUnits', diff: 3,
    gen: (r) => {
      if (r.chance(0.5)) {
        const l = r.int(2, 8) * 3, w = r.int(2, 6) * 3, depthIn = r.pick([4, 6, 12, 18]);
        const cuft = l * w * depthIn / 12; const cuyd = cuft / 27;
        if (!Number.isInteger(cuyd * 4)) return null;
        const p = r.int(90, 180);
        return {
          prompt: `A contractor is pouring a concrete slab ${l} feet long, ${w} feet wide, and ${depthIn} inches thick. Concrete costs ${money(p)} per cubic yard. What is the cost of the concrete, in dollars? (1 yard = 3 feet, 1 foot = 12 inches)`,
          answer: money(cuyd * p, !Number.isInteger(cuyd * p)), value: cuyd * p,
          distractors: [money(cuft / 9 * p, true), money(cuft / 3 * p, true), money(l * w * depthIn / 27 * p, true), money(cuft * p, true)],
          explanation: `Thickness: ${depthIn} in = ${D(depthIn / 12, 3)} ft. Volume = ${l} × ${w} × ${D(depthIn / 12, 3)} = ${D(cuft)} ft³. 1 yd³ = 27 ft³, so ${D(cuft)}/27 = ${D(cuyd)} yd³. Cost = ${D(cuyd)} × ${money(p)} = ${money(cuyd * p, true)}. Trap: dividing by 9 or 3 — cubic units convert by 3³ = 27.`,
          check: (s) => plug(s.replace('$', ''), (x) => approx((x / p) * 27 * 12, l * w * depthIn)),
        };
      }
      const a = r.int(2, 5), b = r.int(2, 4), c = r.pick([0.5, 1, 1.5, 2]);
      const cuft = a * b * c, cuin = cuft * 1728;
      return {
        prompt: `A storage box is ${a} feet long, ${b} feet wide, and ${D(c)} feet tall. What is its volume, in cubic inches? (1 foot = 12 inches)`,
        answer: String(cuin), value: cuin,
        distractors: [D(cuft * 12, 2), D(cuft * 144, 2), D(cuft * 36, 2), D(cuft * 1000, 2)],
        explanation: `Volume = ${a} × ${b} × ${D(c)} = ${D(cuft)} ft³. 1 ft³ = 12 × 12 × 12 = 1,728 in³, so ${D(cuft)} × 1,728 = ${big(cuin)} in³. Trap: multiplying by 12 only once.`,
        check: (s) => plug(s, (x) => eqz(x, a * 12 * b * 12 * c * 12)),
      };
    },
  },
  {
    id: 'rru.inverse', diff: 3,
    gen: (r) => {
      const ctx = r.pick([['workers', 'days', 'build a stage'], ['pumps', 'hours', 'drain a reservoir'], ['volunteers', 'hours', 'pack a shipment of food boxes'], ['harvesting machines', 'days', 'harvest a crop']]);
      const w1 = r.int(2, 12), d1 = r.int(2, 20), w2 = r.int(2, 16);
      if (w1 === w2) return null;
      const d2 = F(w1 * d1, w2);
      if (d2.d > 4) return null;
      return {
        prompt: `It takes ${w1} ${ctx[0]} ${d1} ${ctx[1]} to ${ctx[2]}. Assuming every one works at the same constant rate, how many ${ctx[1]} would it take ${w2} ${ctx[0]} to do the same job?`,
        answer: N(d2), value: d2,
        distractors: [N(F(w2 * d1, w1)), N(F(d1 + w1 - w2)), N(F(w1 * w2, d1)), N(d2.add(1))],
        explanation: `Total work = ${w1} × ${d1} = ${w1 * d1} ${ctx[0].replace(/s$/, '')}-${ctx[1]}. With ${w2} ${ctx[0]}: ${w1 * d1}/${w2} = ${N(d2)} ${ctx[1]}. More workers → less time (inverse variation). Trap: setting up a direct proportion.`,
        check: (s) => plug(s, (x) => eqz(x * w2, w1 * d1)),
      };
    },
  },
  {
    id: 'rru.perUnitCompare', diff: 2,
    gen: (r) => {
      const prod = r.pick(['olive oil', 'laundry detergent', 'shampoo', 'coffee beans', 'maple syrup', 'cereal']);
      const oa = r.pick([8, 10, 12, 16, 20]), ob = r.pick([24, 30, 32, 40, 48]);
      const ca = r.int(10, 60), cb = ca - r.int(1, 8); // cents per ounce
      if (cb <= 0) return null;
      const pa = (oa * ca) / 100, pb = (ob * cb) / 100;
      return {
        prompt: `Store A sells a ${oa}-ounce bottle of ${prod} for ${money(pa, true)}. Store B sells a ${ob}-ounce bottle of the same ${prod} for ${money(pb, true)}. How many cents less per ounce is the price at Store B than at Store A?`,
        answer: String(ca - cb), value: ca - cb,
        distractors: [D((pb - pa) * 100, 0), D((ob - oa), 0), D(((pb - pa) / (ob - oa)) * 100, 2), String(ca - cb + 2)],
        explanation: `Store A: ${money(pa, true)}/${oa} = ${ca}¢ per ounce. Store B: ${money(pb, true)}/${ob} = ${cb}¢ per ounce. Difference: ${ca - cb}¢. Trap: comparing total prices instead of unit prices.`,
        check: (s) => plug(s, (x) => eqz(x, (pa / oa - pb / ob) * 100)),
      };
    },
  },
];

// ============================== percentages ==============================
const pct: Template[] = [
  {
    id: 'pct.of', diff: 1,
    gen: (r) => {
      const p = r.pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80, 120, 150]), n = r.int(2, 60) * 20 + r.pick([0, 0, 10]);
      if (n === 100) return null;
      const v = (p * n) / 100;
      if (!Number.isInteger(v * 10)) return null;
      return {
        prompt: r.pick([`What is ${p}% of ${big(n)}?`, `A school has ${big(n)} students, and ${p}% of them take the bus. How many students take the bus?`]).replace(/bus\. How many/, 'bus. How many'),
        answer: D(v), value: v,
        distractors: [D(n / p, 2), D(p * n, 0), D(n - v), D(v / 10)],
        explanation: `${p}% = ${D(p / 100, 2)}. ${D(p / 100, 2)} × ${big(n)} = ${D(v)}. Trap: dividing by ${p} instead of multiplying by ${p}/100.`,
        check: (s) => plug(s, (x) => eqz(x / n * 100, p)),
      };
    },
  },
  {
    id: 'pct.whatPct', diff: 1,
    gen: (r) => {
      const b = r.int(2, 40) * 10, p = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 55, 60, 65, 70, 75, 80, 85, 90, 95]);
      const a = (b * p) / 100;
      if (!Number.isInteger(a)) return null;
      const ctx = r.pick([[`Of the ${b} people surveyed, ${a} said they prefer tea.`, 'of the people surveyed prefer tea'], [`A team won ${a} of its ${b} games.`, 'of its games did the team win'], [`A ${b}-page book has ${a} pages of illustrations.`, 'of the pages are illustrations']]);
      return {
        prompt: `${ctx[0]} What percent ${ctx[1]}?`,
        answer: String(p), value: p,
        distractors: [D((b / a) * 100, 2), D(a / b, 2), String(b - a), String(100 - p)],
        explanation: `Percent = part/whole × 100 = ${a}/${b} × 100 = ${p}%. Trap: dividing whole by part.`,
        check: (s) => plug(s, (x) => eqz(x * b, a * 100)),
      };
    },
  },
  {
    id: 'pct.discount', diff: 1,
    gen: (r) => {
      const item = r.pick(['jacket', 'pair of headphones', 'bike helmet', 'backpack', 'lamp', 'video game', 'tent']);
      const P = r.int(4, 60) * 5, p = r.pick([10, 15, 20, 25, 30, 35, 40, 50, 60]);
      const sale = (P * (100 - p)) / 100;
      return {
        prompt: `A ${item} regularly priced at ${money(P)} is on sale for ${p}% off. What is the sale price, in dollars?`,
        answer: money(sale, !Number.isInteger(sale)), value: sale,
        distractors: [money((P * p) / 100, true), money(P - p, true), money(P * (1 + p / 100), true), money(P * (1 - p / 1000), true)],
        explanation: `${p}% off means you pay ${100 - p}%: ${D((100 - p) / 100)} × ${money(P)} = ${money(sale, true)}. Trap: ${money((P * p) / 100, true)} is the discount, not the sale price.`,
        check: (s) => plug(s.replace('$', ''), (x) => eqz(P - x, (P * p) / 100)),
      };
    },
  },
  {
    id: 'pct.change', diff: 2,
    gen: (r) => {
      const old = r.int(2, 50) * 20, p = r.pick([5, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 80, 125]), up = r.chance(0.5);
      if (!up && p >= 100) return null;
      const nw = (old * (100 + (up ? p : -p))) / 100;
      if (!Number.isInteger(nw)) return null;
      const ctx = r.pick(['The number of members in a club', 'The price of a concert ticket, in dollars,', 'The monthly rainfall, in millimeters,', 'A company\'s number of employees', 'The attendance at a museum']);
      return {
        prompt: `${ctx} changed from ${big(old)} to ${big(nw)}. By what percent did it ${up ? 'increase' : 'decrease'}?`,
        answer: String(p), value: p,
        distractors: [D((Math.abs(nw - old) / nw) * 100, 2), D(Math.abs(nw - old), 0), D((nw / old) * 100, 2), D(p / 100, 2)],
        explanation: `Percent change = |new − old| / old × 100 = ${big(Math.abs(nw - old))}/${big(old)} × 100 = ${p}%. Trap: dividing by the new value (${big(nw)}) instead of the original.`,
        check: (s) => plug(s, (x) => eqz(old * (1 + (up ? x : -x) / 100), nw)),
      };
    },
  },
  {
    id: 'pct.reverse', diff: 2,
    gen: (r) => {
      const P = r.int(4, 80) * 5, p = r.pick([4, 5, 8, 10, 15, 20, 25, 30, 40, 50]), up = r.chance(0.6);
      const nw = (P * (100 + (up ? p : -p))) / 100;
      if (!Number.isInteger(nw * 100)) return null;
      const ctx = r.pick([['a bike', 'after a'], ['a phone plan', 'after a'], ['a train ticket', 'after a'], ['a membership', 'after a']]);
      return {
        prompt: up ? `The price of ${ctx[0]} ${ctx[1]} ${p}% increase is ${money(nw, !Number.isInteger(nw))}. What was the price, in dollars, before the increase?` : `After a ${p}% discount, ${ctx[0]} costs ${money(nw, !Number.isInteger(nw))}. What was the original price, in dollars?`,
        answer: money(P), value: P,
        distractors: [money(up ? nw * (1 - p / 100) : nw * (1 + p / 100), true), money(up ? nw - p : nw + p, true), money(nw * p / 100, true), money(P + 5)],
        explanation: up ? `New = original × ${D(1 + p / 100)}, so original = ${money(nw, true)} ÷ ${D(1 + p / 100)} = ${money(P)}. Trap: subtracting ${p}% of the NEW price (${money(nw * (1 - p / 100), true)}) — the percent was taken of the original.` : `Sale = original × ${D(1 - p / 100)}, so original = ${money(nw, true)} ÷ ${D(1 - p / 100)} = ${money(P)}. Trap: adding ${p}% back to the sale price.`,
        check: (s) => plug(s.replace('$', ''), (x) => eqz(x * (1 + (up ? p : -p) / 100), nw)),
      };
    },
  },
  {
    id: 'pct.successive', diff: 2,
    gen: (r) => {
      const p = r.pick([10, 20, 25, 30, 40, 50]), q = r.pick([10, 20, 25, 30, 40, 50]);
      const order = r.chance(0.5);
      const factor = (1 + p / 100) * (1 - q / 100);
      const fin = Math.round(factor * 10000) / 100;
      const thing = r.pick(['the price of a stock', 'a store\'s monthly sales', 'the number of visitors to a park', 'the cost of a textbook']);
      return {
        prompt: order ? `${cap(thing)} increased by ${p}% and then decreased by ${q}%. The final value is what percent of the original value?` : `${cap(thing)} decreased by ${q}% and then increased by ${p}%. The final value is what percent of the original value?`,
        answer: D(fin), value: fin,
        distractors: [String(100 + p - q), D((1 + p / 100 - q / 100) * 100 + 1, 2), D((1 - p / 100) * (1 + q / 100) * 100, 2), D(100 - fin, 2)],
        explanation: `Multiply the factors: ${D(1 + p / 100)} × ${D(1 - q / 100)} = ${D(factor, 4)}, so the final value is ${D(fin)}% of the original. Trap: adding the percents (${100 + p - q}%) — each change applies to a different base.`,
        check: (s) => plug(s, (x) => approx(x, 100 * (100 + p) * (100 - q) / 10000)),
      };
    },
  },
  {
    id: 'pct.chain', diff: 3,
    gen: (r) => {
      const p = r.pick([20, 25, 40, 50, 60, 75, 80, 120, 125, 150, 200]), q = r.pick([10, 20, 30, 40, 50, 60, 80, 150]);
      const v = (p * q) / 100;
      if (!Number.isInteger(v * 10)) return null;
      return {
        prompt: `The number a is ${p}% of the number b, and b is ${q}% of the number c. The number a is what percent of c?`,
        answer: D(v), value: v,
        distractors: [String(p + q), D(p * q, 0), D((p / q) * 100, 2), D((q / p) * 100, 2)],
        explanation: `a = ${D(p / 100)}b and b = ${D(q / 100)}c, so a = ${D(p / 100)} × ${D(q / 100)}c = ${D(v / 100, 4)}c, which is ${D(v)}% of c. Trap: adding the percents. Tip: pick c = 100 and compute.`,
        check: (s) => plug(s, (x) => { const c = 100, b = c * q / 100, a = b * p / 100; return eqz(x, a); }),
      };
    },
  },
  {
    id: 'pct.compound', diff: 3, pGrid: 0,
    gen: (r) => {
      const P = r.int(2, 80) * 100, rr = r.pick([2, 3, 4, 5, 6, 7, 8, 10, 12]), up = r.chance(0.65);
      const ctx = up ? r.pick(['An investment', 'A savings account', 'The population of a city', 'The number of subscribers to a newsletter']) : r.pick(['The value of a laptop', 'The number of trees in a forest affected by drought', 'The value of a truck', 'The population of a species of frog']);
      const b = up ? 1 + rr / 100 : 1 - rr / 100;
      const e = (base: string) => `${big(P)}(${base})^n`;
      return {
        prompt: `${ctx} starts at ${/ccount|nvest|value/.test(ctx) ? money(P) : big(P)} and ${up ? 'increases' : 'decreases'} by ${rr}% each year. Which expression gives the amount after n years?`,
        answer: e(D(b)),
        distractors: [e(D(up ? 1 - rr / 100 : 1 + rr / 100)), e(D(rr / 100)), `${big(P)}(1 ${up ? '+' : MINUS} ${rr}n)`, `${big(P)} ${up ? '+' : MINUS} ${big(P * rr / 100)}n`, e(String(rr))],
        explanation: `A ${rr}% ${up ? 'increase' : 'decrease'} multiplies by ${D(b)} each year, so after n years the amount is ${e(D(b))}. Trap: ${up ? 'adding' : 'subtracting'} the same amount each year is linear, not exponential.`,
        check: (s) => [0, 1, 2, 5].every((n) => approx(evSafe(s.replace(/,/g, ''), { n }), P * b ** n, 1e-9)),
      };
    },
  },
  {
    id: 'pct.taxDiscount', diff: 3,
    gen: (r) => {
      const P = r.int(4, 60) * 10, d = r.pick([10, 20, 25, 30, 40]), t = r.pick([5, 6, 8, 10]);
      const T = Math.round(P * (1 - d / 100) * (1 + t / 100) * 100) / 100;
      if (!eqz(T, P * (1 - d / 100) * (1 + t / 100))) return null;
      const item = r.pick(['a pair of sneakers', 'a desk chair', 'a guitar', 'a winter coat', 'a printer']);
      return {
        prompt: `A store offers ${d}% off ${item}. After the discount, a ${t}% sales tax is applied to the sale price. If the final amount paid was ${money(T, true)}, what was the original price, in dollars, before the discount and tax?`,
        answer: money(P), value: P,
        distractors: [money(T / (1 - d / 100 + t / 100), true), money(T * (1 + d / 100) * (1 - t / 100), true), money(T / (1 - d / 100), true), money(T + T * (d - t) / 100, true)],
        explanation: `Final = P × ${D(1 - d / 100)} × ${D(1 + t / 100)} = ${D((1 - d / 100) * (1 + t / 100), 4)}P. So P = ${money(T, true)} ÷ ${D((1 - d / 100) * (1 + t / 100), 4)} = ${money(P)}. Trap: combining ${d}% off and ${t}% tax into a single ${d - t}% change.`,
        check: (s) => plug(s.replace('$', ''), (x) => approx(x * (100 - d) * (100 + t) / 10000, T)),
      };
    },
  },
  {
    id: 'pct.mixture', diff: 3,
    gen: (r) => {
      const V = r.int(2, 20) * 10, p = r.pick([5, 10, 15, 20, 25, 30]), q = r.pick([20, 25, 30, 40, 50, 60]);
      if (q <= p) return null;
      const x = (V * (q - p)) / (100 - q);
      if (!Number.isInteger(x * 2)) return null;
      const subst = r.pick(['acid', 'salt', 'sugar', 'alcohol']);
      return {
        prompt: `A ${V}-liter solution is ${p}% ${subst}. How many liters of pure ${subst} must be added to make a solution that is ${q}% ${subst}?`,
        answer: D(x), value: x,
        distractors: [D((V * (q - p)) / 100, 2), D(V * q / 100, 2), D((V * (q - p)) / q, 2), D(x * 2)],
        explanation: `${cap(subst)} now: ${D(V * p / 100)} L. After adding x L: (${D(V * p / 100)} + x)/(${V} + x) = ${D(q / 100)}. Solve: ${D(V * p / 100)} + x = ${D(V * q / 100)} + ${D(q / 100)}x → ${D(1 - q / 100)}x = ${D(V * (q - p) / 100)} → x = ${D(x)}. Trap: forgetting that the total volume also grows.`,
        check: (s) => plug(s, (v) => eqz((V * p / 100 + v) / (V + v), q / 100)),
      };
    },
  },
  {
    id: 'pct.moreThan', diff: 3,
    gen: (r) => {
      if (r.chance(0.5)) {
        const p = r.pick([25, 50, 100, 150, 300, 60, 400]);
        const ans = (p / (100 + p)) * 100;
        const val = F(p * 100, 100 + p);
        return {
          prompt: `The number of downloads of App X is ${p}% greater than the number of downloads of App Y. The number of downloads of App Y is what percent less than the number of downloads of App X?`,
          answer: N(val).includes('/') ? D(ans, 2) : N(val), value: val, mcOnly: !val.isInt() && val.d !== 2,
          distractors: [String(p), D(100 - p > 0 ? 100 - p : p / 2, 2), D(100 / (1 + p / 100), 2), D(ans + 10, 2)],
          explanation: `Let Y = 100. Then X = ${100 + p}. Y is ${p} less than X, and ${p}/${100 + p} = ${D(ans, 2)}% of X. Trap: assuming "percent more" and "percent less" are symmetric — they use different bases.`,
          check: (s) => plug(s, (v) => approx(v, (1 - 100 / (100 + p)) * 100, 1e-3)),
        };
      }
      const p = r.pick([10, 15, 20, 25, 30, 40, 60, 75, 150]), b = r.int(2, 40) * 20;
      const a = (b * (100 + p)) / 100;
      if (!Number.isInteger(a)) return null;
      return {
        prompt: `A theater sold ${p}% more tickets on Saturday than on Friday. If ${big(b)} tickets were sold on Friday, how many tickets were sold on Saturday?`,
        answer: String(a), value: a,
        distractors: [String((b * p) / 100), D(b / (1 - p / 100), 2), String(b + p), String(a + b)],
        explanation: `${p}% more than ${big(b)} = ${big(b)} × ${D(1 + p / 100)} = ${big(a)}. Trap: ${big((b * p) / 100)} is only the increase.`,
        check: (s) => plug(s, (v) => eqz((v - b) / b * 100, p)),
      };
    },
  },
];

// ============================== one_var_data ==============================
const DATA_CTX = [
  ['the number of minutes', 'students spent on homework'], ['the number of points', 'a basketball player scored in each game'], ['the high temperature, in °F,', 'recorded each day for a week'],
  ['the number of books', 'members of a reading club read last summer'], ['the price, in dollars,', 'of several used bicycles'], ['the number of goals', 'a hockey team scored in each game'],
  ['the weight, in pounds,', 'of several puppies at a vet clinic'], ['the score', 'each student earned on a quiz'],
];
const ovd: Template[] = [
  {
    id: 'ovd.mean', diff: 1,
    gen: (r) => {
      const n = r.int(5, 8), base = r.int(5, 80);
      const vals = Array.from({ length: n }, () => base + r.int(-12, 15));
      const m = mean(vals);
      if (!Number.isInteger(m * 2)) return null;
      const c = r.pick(DATA_CTX);
      return {
        prompt: `The data below show ${c[0]} ${c[1]}: ${vals.join(', ')}. What is the mean of the data?`,
        answer: D(m), value: m,
        distractors: [D(median(vals)), D(vals.reduce((a, b) => a + b, 0) / (n - 1), 2), D(Math.max(...vals) - Math.min(...vals)), D(m + 1)],
        explanation: `Sum = ${vals.reduce((a, b) => a + b, 0)}. Divide by ${n} values: ${D(m)}. Trap: confusing the mean with the median (${D(median(vals))}). Desmos: type mean([${vals.join(',')}]).`,
        check: (s) => plug(s, (x) => eqz(x * n, vals.reduce((a, b) => a + b, 0))),
      };
    },
  },
  {
    id: 'ovd.median', diff: 1,
    gen: (r) => {
      const n = r.int(6, 10), base = r.int(5, 70);
      const vals = Array.from({ length: n }, () => base + r.int(-10, 25));
      const md = median(vals);
      const c = r.pick(DATA_CTX);
      return {
        prompt: `The list shows ${c[0]} ${c[1]}: ${vals.join(', ')}. What is the median of the data?`,
        answer: D(md), value: md,
        distractors: [D(vals[Math.floor(n / 2)]), D(mean(vals), 2), D((Math.max(...vals) + Math.min(...vals)) / 2), D(md + 1)],
        explanation: `Sort: ${[...vals].sort((a, b) => a - b).join(', ')}. With ${n} values, the median is ${n % 2 ? `the middle (${(n + 1) / 2}th) value` : `the average of the ${n / 2}th and ${n / 2 + 1}th values`}: ${D(md)}. Trap: picking the middle of the UNSORTED list.`,
        check: (s) => plug(s, (x) => { const srt = [...vals].sort((a, b) => a - b); const lo = srt.filter((v) => v < x).length, hi = srt.filter((v) => v > x).length; return lo <= n / 2 && hi <= n / 2 && eqz(x, median(srt)); }),
      };
    },
  },
  {
    id: 'ovd.rangeMode', diff: 1,
    gen: (r) => {
      const n = r.int(7, 11), base = r.int(10, 60);
      const vals = Array.from({ length: n }, () => base + r.int(-8, 12));
      const counts = new Map<number, number>(); vals.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
      const mx = Math.max(...counts.values());
      const modes = [...counts].filter(([, c]) => c === mx).map(([v]) => v);
      const askMode = r.chance(0.5);
      if (askMode && (modes.length !== 1 || mx < 2)) return null;
      const c = r.pick(DATA_CTX);
      const val = askMode ? modes[0] : Math.max(...vals) - Math.min(...vals);
      return {
        prompt: `The data set below shows ${c[0]} ${c[1]}: ${vals.join(', ')}. What is the ${askMode ? 'mode' : 'range'} of the data set?`,
        answer: String(val), value: val,
        distractors: askMode ? [String(median(vals)), D(mean(vals), 1), String(mx), String(Math.max(...vals))] : [String(Math.max(...vals)), String(vals[vals.length - 1] - vals[0]), D(median(vals)), String(val + 1)],
        explanation: askMode ? `The mode is the most frequent value: ${val} appears ${mx} times.` : `Range = max − min = ${Math.max(...vals)} − ${Math.min(...vals)} = ${val}. Trap: subtracting the last value from the first without sorting.`,
        check: (s) => plug(s, (x) => askMode ? vals.filter((v) => v === x).length === mx && modes.length === 1 : eqz(x, [...vals].sort((a, b) => b - a)[0] - [...vals].sort((a, b) => a - b)[0])),
      };
    },
  },
  {
    id: 'ovd.freqMedian', diff: 2,
    gen: (r) => {
      const start = r.int(0, 5), k = r.int(5, 6);
      const vals = Array.from({ length: k }, (_, i) => start + i);
      const freqs = vals.map(() => r.int(1, 9));
      const data = expand(vals, freqs);
      const md = median(data);
      const what = r.pick(['Number of pets', 'Number of siblings', 'Books read', 'Hours of sleep (extra)', 'Number of club meetings attended', 'Movies watched']);
      return {
        prompt: `The frequency table summarizes a data set. What is the median of the data?`,
        table: { headers: [what, 'Frequency'], rows: vals.map((v, i) => [String(v), String(freqs[i])]) },
        answer: D(md), value: md,
        distractors: [D(median(freqs)), D(vals[Math.floor(k / 2)]), D(mean(data), 2), D(vals[freqs.indexOf(Math.max(...freqs))]), D(md + 1)],
        explanation: `There are ${data.length} values. ${data.length % 2 ? `The median is the ${(data.length + 1) / 2}th value` : `The median averages the ${data.length / 2}th and ${data.length / 2 + 1}th values`}. Counting up the cumulative frequencies, that lands on ${D(md)}. Trap: taking the median of the frequency column (${D(median(freqs))}).`,
        check: (s) => plug(s, (x) => { const srt = [...data].sort((a, b) => a - b), n = srt.length; const m = n % 2 ? srt[(n - 1) / 2] : (srt[n / 2 - 1] + srt[n / 2]) / 2; return eqz(x, m); }),
      };
    },
  },
  {
    id: 'ovd.missingForMean', diff: 1,
    gen: (r) => {
      const n = r.int(3, 6), target = r.int(70, 92);
      const vals = Array.from({ length: n }, () => target + r.int(-12, 10));
      const need = target * (n + 1) - vals.reduce((a, b) => a + b, 0);
      if (need < 40 || need > 100) return null;
      const who = name(r);
      return {
        prompt: `${who}'s scores on the first ${n} tests were ${vals.join(', ')}. What score does ${who} need on the next test so that the mean of all ${n + 1} scores is ${target}?`,
        answer: String(need), value: need,
        distractors: [String(target), D(target * n - vals.reduce((a, b) => a + b, 0) + target, 0) === String(need) ? String(need + n) : String(target * n - vals.reduce((a, b) => a + b, 0)), D(2 * target - mean(vals), 1), String(need + 1)],
        explanation: `Needed total = ${target} × ${n + 1} = ${target * (n + 1)}. Current total = ${vals.reduce((a, b) => a + b, 0)}. Needed score = ${target * (n + 1)} − ${vals.reduce((a, b) => a + b, 0)} = ${need}. Trap: using ${n} tests instead of ${n + 1} for the target total.`,
        check: (s) => plug(s, (x) => eqz(mean([...vals, x]), target)),
      };
    },
  },
  {
    id: 'ovd.freqMean', diff: 2,
    gen: (r) => {
      const k = r.int(4, 5), start = r.int(0, 6), step = r.pick([1, 1, 2, 5]);
      const vals = Array.from({ length: k }, (_, i) => start + i * step);
      const freqs = vals.map(() => r.int(1, 10));
      const data = expand(vals, freqs), m = mean(data);
      if (!Number.isInteger(m * 10)) return null;
      const what = r.pick(['Number of goals', 'Days absent', 'Number of texts sent (tens)', 'Points scored', 'Cups of coffee']);
      return {
        prompt: `The frequency table shows the distribution of a data set. What is the mean of the data set?`,
        table: { headers: [what, 'Frequency'], rows: vals.map((v, i) => [String(v), String(freqs[i])]) },
        answer: D(m), value: m,
        distractors: [D(mean(vals), 2), D(mean(freqs), 2), D(data.reduce((a, b) => a + b, 0) / k, 2), D(median(data), 2)],
        explanation: `Multiply each value by its frequency and add: ${vals.map((v, i) => `${v}·${freqs[i]}`).join(' + ')} = ${data.reduce((a, b) => a + b, 0)}. Divide by the total frequency ${data.length}: ${D(m)}. Trap: averaging just the ${k} listed values (${D(mean(vals), 2)}).`,
        check: (s) => plug(s, (x) => eqz(x * freqs.reduce((a, b) => a + b, 0), vals.reduce((acc, v, i) => acc + v * freqs[i], 0))),
      };
    },
  },
  {
    id: 'ovd.weightedMean', diff: 2,
    gen: (r) => {
      const n1 = r.int(5, 40), n2 = r.int(5, 40), m1 = r.int(60, 95), m2 = r.int(60, 95);
      if (m1 === m2) return null;
      const m = (n1 * m1 + n2 * m2) / (n1 + n2);
      if (!Number.isInteger(m * 10)) return null;
      const ctx = r.pick([['first-period class', 'second-period class', 'test score', 'students'], ['morning shift', 'evening shift', 'number of orders handled', 'workers'], ['junior varsity team', 'varsity team', 'height, in inches,', 'players'], ['east orchard', 'west orchard', 'apple yield, in pounds,', 'trees'], ['Saturday group', 'Sunday group', 'hike length, in kilometers,', 'hikers']]);
      return {
        prompt: `The mean ${ctx[2]} of the ${n1} ${ctx[3]} in the ${ctx[0]} is ${m1}. The mean ${ctx[2]} of the ${n2} ${ctx[3]} in the ${ctx[1]} is ${m2}. What is the mean ${ctx[2]} of all ${n1 + n2} ${ctx[3]} combined?`,
        answer: D(m, 2), value: Math.round(m * 10) / 10,
        distractors: [D((m1 + m2) / 2, 2), D((n2 * m1 + n1 * m2) / (n1 + n2), 2), D((n1 * m1 + n2 * m2) / 2, 2), D(m + 1, 2)],
        explanation: `Total = ${n1}×${m1} + ${n2}×${m2} = ${n1 * m1 + n2 * m2}. Divide by ${n1 + n2}: ${D(m, 2)}. Trap: averaging the two means (${D((m1 + m2) / 2, 2)}) ignores group sizes — the bigger group pulls harder.`,
        check: (s) => plug(s, (x) => eqz(x * (n1 + n2), n1 * m1 + n2 * m2)),
      };
    },
  },
  {
    id: 'ovd.outlierEffect', diff: 2, pGrid: 0,
    gen: (r) => {
      const n = r.int(6, 9), base = r.int(20, 60);
      const vals = Array.from({ length: n }, () => base + r.int(-8, 8));
      const hi = r.chance(0.7);
      const out = hi ? base + r.int(40, 120) : Math.max(1, base - r.int(30, 50));
      const all = [...vals, out];
      const dm = mean(vals) - mean(all), dmed = median(vals) - median(all);
      const word = (d: number) => (Math.abs(d) < 1e-9 ? 'stays the same' : d > 0 ? 'increases' : 'decreases');
      const stmt = (a: string, b: string) => `The mean ${a} and the median ${b}.`;
      const truth = stmt(word(dm), word(dmed));
      const options = ['increases', 'decreases', 'stays the same'];
      const ds: string[] = [];
      for (const a of options) for (const b of options) { const s0 = stmt(a, b); if (s0 !== truth) ds.push(s0); }
      const c = r.pick(DATA_CTX);
      return {
        prompt: `A data set of ${n + 1} values shows ${c[0]} ${c[1]}: ${all.join(', ')}. If the value ${out} is removed, which statement best describes the effect on the mean and median of the data set?`,
        answer: truth, distractors: r.shuffle(ds),
        explanation: `${out} is an outlier ${hi ? 'far above' : 'far below'} the rest. Mean: ${D(mean(all), 2)} → ${D(mean(vals), 2)} (${word(dm)}). Median: ${D(median(all), 2)} → ${D(median(vals), 2)} (${word(dmed)}). An outlier pulls the mean a lot but barely affects the median.`,
        check: (s) => s === stmt(word(mean(vals) - mean(all)), word(median(vals) - median(all))),
      };
    },
  },
  {
    id: 'ovd.sdCompare', diff: 2, pGrid: 0,
    gen: (r) => {
      const m = r.int(20, 80), n = 7;
      const spreadA = r.int(1, 3), spreadB = r.int(6, 12);
      const mk = (s: number) => { const d = [-3, -2, -1, 0, 1, 2, 3].map((x) => m + x * s); return d; };
      let A = mk(spreadA), B = mk(spreadB);
      const swap = r.chance(0.5);
      if (swap) [A, B] = [B, A];
      const ctx = r.pick([['Class A', 'Class B', 'quiz scores'], ['Store A', 'Store B', 'daily sales (in units)'], ['City A', 'City B', 'daily high temperatures (°F)'], ['Team A', 'Team B', 'points per game']]);
      const truth = sd(A) > sd(B) ? `${ctx[0]}` : `${ctx[1]}`;
      return {
        prompt: `The table shows ${ctx[2]} for ${ctx[0]} and ${ctx[1]}. Both data sets have a mean of ${m}. Which data set has the greater standard deviation?`,
        table: { headers: ['Data set', 'Values'], rows: [[ctx[0], A.join(', ')], [ctx[1], B.join(', ')]] },
        answer: `${truth}`, order: 'keep',
        distractors: [truth === ctx[0] ? ctx[1] : ctx[0], 'The standard deviations are equal.', 'There is not enough information to tell.'],
        explanation: `Standard deviation measures spread around the mean. ${truth}'s values range from ${Math.min(...(truth === ctx[0] ? A : B))} to ${Math.max(...(truth === ctx[0] ? A : B))}, much farther from ${m}, so it has the greater standard deviation. No calculation needed — compare how spread out the values are. Trap: equal means do NOT mean equal spread.`,
        check: (s) => s === (sd(A) > sd(B) ? ctx[0] : ctx[1]),
      };
    },
  },
  {
    id: 'ovd.addValue', diff: 3,
    gen: (r) => {
      const n = r.int(4, 15), m1 = r.int(10, 80), d = r.nz(-4, 5);
      const m2 = m1 + d, x = m2 * (n + 1) - m1 * n;
      if (x <= 0) return null;
      const ctx = r.pick([['a list of', 'numbers'], ['a set of', 'test scores'], ['a set of', 'package weights, in ounces'], ['a list of', 'daily temperatures, in °F']]);
      const remove = r.chance(0.35);
      if (remove) {
        // mean of n+1 is m2, after removing x mean is m1
        return {
          prompt: `The mean of ${n + 1} numbers is ${m2}. When one number is removed, the mean of the remaining ${n} numbers is ${m1}. What number was removed?`,
          answer: N(x), value: x,
          distractors: [N(m2 - m1), N(m2 * n - m1 * n), N(m2 + m1), N(x + n)],
          explanation: `Total before: ${n + 1} × ${m2} = ${(n + 1) * m2}. Total after: ${n} × ${m1} = ${n * m1}. Removed number = ${(n + 1) * m2} − ${n * m1} = ${x}. Trap: subtracting the means.`,
          check: (s) => plug(s, (v) => eqz(((n + 1) * m2 - v) / n, m1)),
        };
      }
      return {
        prompt: `The mean of ${ctx[0]} ${n} ${ctx[1]} is ${m1}. When one more value is added, the mean becomes ${m2}. What value was added?`,
        answer: N(x), value: x,
        distractors: [N(m2), N(m2 - m1), N(m2 * n - m1 * n), N(x - d)],
        explanation: `Old total = ${n} × ${m1} = ${n * m1}. New total = ${n + 1} × ${m2} = ${(n + 1) * m2}. Added value = ${(n + 1) * m2} − ${n * m1} = ${x}. Trap: thinking the new value equals the new mean.`,
        check: (s) => plug(s, (v) => eqz((n * m1 + v) / (n + 1), m2)),
      };
    },
  },
  {
    id: 'ovd.changeValue', diff: 3,
    gen: (r) => {
      const n = r.int(5, 20), k = r.int(1, 8) * n / r.pick([1, 2, 4, 5]);
      if (!Number.isInteger(k) || k <= 0 || k > 200) return null;
      const ask = r.pick(['mean', 'median', 'range'] as const);
      const c = r.pick(DATA_CTX);
      const val = ask === 'mean' ? F(k, n) : ask === 'median' ? F(0) : F(k);
      return {
        prompt: `A data set consists of ${n} different values showing ${c[0]} ${c[1]}. The greatest value is increased by ${k}. By how much does the ${ask} of the data set increase?`,
        answer: N(val), value: val,
        distractors: [N(F(k)), N(F(k, n - 1)), N(F(0)), N(F(k, 2))],
        explanation: ask === 'mean' ? `The total increases by ${k}, so the mean increases by ${k}/${n} = ${N(val)}.` : ask === 'median' ? `The greatest value is not the middle value (n = ${n}), and it stays the greatest, so the median does not change: 0.` : `The maximum goes up by ${k} and the minimum stays the same, so the range increases by ${k}.`,
        check: (s) => plug(s, (v) => { const data = Array.from({ length: n }, (_, i) => 10 + 3 * i); const d2 = [...data]; d2[n - 1] += k; const f = ask === 'mean' ? mean : ask === 'median' ? median : (a: number[]) => Math.max(...a) - Math.min(...a); return eqz(v, f(d2) - f(data)); }),
      };
    },
  },
  {
    id: 'ovd.meanMedianDiff', diff: 3,
    gen: (r) => {
      const k = 5, start = r.int(0, 3);
      const vals = Array.from({ length: k }, (_, i) => start + i);
      const freqs = vals.map(() => r.int(1, 8));
      const tot = freqs.reduce((a, b) => a + b, 0); if (tot > 30) return null; if (![10, 20, 25, 16, 8, 5, 4, 12, 15, 24, 30].includes(tot)) freqs[4] += [10, 20, 25, 30].find((t) => t >= tot)! - tot;
      const data = expand(vals, freqs);
      const diff = mean(data) - median(data);
      if (!eqz(Math.round(diff * 100), diff * 100) || Math.abs(diff) < 0.1) return null;
      const askAbs = diff > 0 ? 'mean minus the median' : 'median minus the mean';
      const val = Math.abs(diff);
      return {
        prompt: `The frequency table summarizes the number of hours each member of a club volunteered last month. What is the ${askAbs} of the data?`,
        table: { headers: ['Hours volunteered', 'Number of members'], rows: vals.map((v, i) => [String(v), String(freqs[i])]) },
        answer: D(val, 2), value: Math.round(val * 100) / 100,
        distractors: [D(Math.abs(mean(vals) - median(data)), 2), D(Math.abs(mean(data) - median(freqs)), 2), D(val + 0.5, 2), D(mean(data), 2)],
        explanation: `Total members = ${data.length}. Mean = ${data.reduce((a, b) => a + b, 0)}/${data.length} = ${D(mean(data), 3)}. Median = ${D(median(data))}. Difference = ${D(val, 2)}. Trap: using the frequency column as data.`,
        check: (s) => plug(s, (x) => eqz(x, Math.abs(mean(data) - median(data)))),
      };
    },
  },
  {
    id: 'ovd.transform', diff: 3,
    gen: (r) => {
      const mu = r.int(10, 60), sg = r.int(2, 9), c = r.pick([2, 3, 4, 5]), d = r.nz(-10, 15);
      const ask = r.pick(['mean', 'sd', 'range'] as const);
      const range0 = r.int(10, 40);
      const val = ask === 'mean' ? c * mu + d : ask === 'sd' ? c * sg : c * range0;
      const given = ask === 'range' ? `a range of ${range0}` : `a mean of ${mu} and a standard deviation of ${sg}`;
      return {
        prompt: `A data set has ${given}. Each value in the data set is multiplied by ${c}, and then ${d > 0 ? d + ' is added to' : -d + ' is subtracted from'} each result. What is the ${ask === 'sd' ? 'standard deviation' : ask} of the new data set?`,
        answer: N(val), value: val,
        distractors: ask === 'mean' ? [N(c * mu), N(mu + d), N(c * (mu + d))] : ask === 'sd' ? [N(c * sg + d), N(sg), N(sg + d)] : [N(c * range0 + d), N(range0), N(range0 + d)],
        explanation: `Multiplying every value by ${c} multiplies the mean, SD, and range by ${c}. Adding or subtracting a constant shifts the mean but does NOT change spread (SD, range). So the new ${ask === 'sd' ? 'standard deviation' : ask} is ${N(val)}. Trap: ${ask === 'mean' ? 'forgetting the shift' : 'applying the shift to a measure of spread'}.`,
        check: (s) => plug(s, (x) => { const data = ask === 'range' ? [0, range0, range0 / 2] : [mu - sg, mu + sg]; const nd = data.map((v) => c * v + d); const f = ask === 'mean' ? mean(nd) : ask === 'sd' ? sd(nd) : Math.max(...nd) - Math.min(...nd); return eqz(x, f); }),
      };
    },
  },
  {
    id: 'ovd.fiveNum', diff: 1,
    gen: (r) => {
      const mn = r.int(0, 30), q1 = mn + r.int(2, 15), md = q1 + r.int(1, 12), q3 = md + r.int(1, 12), mx = q3 + r.int(2, 25);
      const ask = r.chance(0.5) ? 'IQR' : 'range';
      const val = ask === 'IQR' ? q3 - q1 : mx - mn;
      const c = r.pick(DATA_CTX);
      return {
        prompt: `A box plot summarizes ${c[0]} ${c[1]}. The minimum is ${mn}, the first quartile is ${q1}, the median is ${md}, the third quartile is ${q3}, and the maximum is ${mx}. What is the ${ask === 'IQR' ? 'interquartile range' : 'range'} of the data?`,
        answer: String(val), value: val,
        distractors: ask === 'IQR' ? [String(mx - mn), String(q3 - md), String(md - q1), String(q3 + q1)] : [String(q3 - q1), String(mx), String(mx - md), String(mx + mn)],
        explanation: ask === 'IQR' ? `IQR = Q3 − Q1 = ${q3} − ${q1} = ${val}. Trap: max − min is the range, not the IQR.` : `Range = max − min = ${mx} − ${mn} = ${val}. Trap: Q3 − Q1 is the IQR.`,
        check: (s) => plug(s, (x) => eqz(x, ask === 'IQR' ? q3 - q1 : mx - mn)),
      };
    },
  },
  {
    id: 'ovd.histInterval', diff: 2, pGrid: 0,
    gen: (r) => {
      const w = r.pick([5, 10, 20]), lo = r.int(0, 6) * w;
      const bins = Array.from({ length: 5 }, (_, i) => [lo + i * w, lo + (i + 1) * w]);
      const counts = bins.map(() => r.int(1, 12));
      const n = counts.reduce((a, b) => a + b, 0);
      if (n % 2 === 0) return null; // odd → median is a single data value in one bin
      const pos = (n + 1) / 2;
      let cum = 0, idx = 0;
      for (let i = 0; i < counts.length; i++) { cum += counts[i]; if (cum >= pos) { idx = i; break; } }
      const lab = (i: number) => `${bins[i][0]} to less than ${bins[i][1]}`;
      const what = r.pick(['commute times (in minutes)', 'ages (in years)', 'test scores', 'resting heart rates (in beats per minute)']);
      const modeIdx = counts.indexOf(Math.max(...counts));
      return {
        prompt: `The table summarizes the ${what} of ${n} people, grouped into intervals. Which interval contains the median?`,
        table: { headers: ['Interval', 'Frequency'], rows: bins.map((_, i) => [lab(i), String(counts[i])]) },
        answer: lab(idx), order: 'keep',
        distractors: [0, 1, 2, 3, 4].filter((i) => i !== idx).sort((a, b) => (a === modeIdx ? -1 : b === modeIdx ? 1 : a === 2 ? -1 : 0)).map(lab),
        explanation: `With ${n} values, the median is the ${pos}th. Cumulative counts: ${counts.map((c, i) => counts.slice(0, i + 1).reduce((a, b) => a + b, 0)).join(', ')}. The ${pos}th value falls in ${lab(idx)}. Trap: choosing the tallest bar (that's the mode interval) or the middle interval.`,
        check: (s) => { let c2 = 0; for (let i = 0; i < counts.length; i++) { c2 += counts[i]; if (c2 >= (n + 1) / 2) return s === lab(i); } return false; },
      };
    },
  },
];

export const PSDA1: SkillDef[] = [
  { skill: 'ratios_rates_units', domain: 'psda', abbr: 'rru', count: 450, templates: rru },
  { skill: 'percentages', domain: 'psda', abbr: 'pct', count: 260, templates: pct },
  { skill: 'one_var_data', domain: 'psda', abbr: 'ovd', count: 350, templates: ovd },
];
void lcm; void numOf; void rhs; void big;
