import {
  F, Frac, Rng, SkillDef, Template, approx, big, cap, co, dec, eqz, ev, evSafe, fmt, gcd, money, name, numOf, pair, plug, plus,
  poly, rad, rel, rhs, sameFn, shift, simpRad, sup, terms, MINUS,
} from '../lib';

const N = (v: number | Frac) => fmt(v);
const L = (a: number | Frac, b: number | Frac, v = 'x') => terms([[a, v], [b, '']]);
const pe = (c: number[], x: number) => c.reduce((acc, k) => acc * x + k, 0);
const okF = (f: Frac, d = 12, n = 999) => f.d <= d && Math.abs(f.n) <= n;
function sameFnPos(s: string, f: (v: Record<string, number>) => number, vars = ['x']): boolean {
  for (const t of [0.6, 1.3, 2.2, 3.7, 5.1]) {
    const v: Record<string, number> = {};
    vars.forEach((n, i) => (v[n] = t + i * 0.45));
    const a = evSafe(s, v), b = f(v);
    if (!Number.isFinite(a) || !approx(a, b, 1e-6)) return false;
  }
  return true;
}
const mono = (c: number, xe: number, ye: number) => {
  const part = (v: string, e: number) => (e === 0 ? '' : e === 1 ? v : v + sup(e));
  const body = part('x', xe) + part('y', ye);
  if (!body) return N(c);
  return (c === 1 ? '' : c === -1 ? MINUS : N(c)) + body;
};

// ============================== equivalent_expressions ==============================
const eqx: Template[] = [
  {
    id: 'eqx.addSub', diff: 1, pGrid: 0,
    gen: (r) => {
      const A = [r.nz(-9, 9), r.int(-12, 12), r.int(-15, 15)], B = [r.nz(-9, 9), r.int(-12, 12), r.int(-15, 15)];
      const sub = r.chance(0.65);
      const res = A.map((a, i) => (sub ? a - B[i] : a + B[i]));
      if (res[0] === 0) return null;
      const alt = A.map((a, i) => (sub ? a + B[i] : a - B[i]));
      const partial = A.map((a, i) => (sub ? (i === 0 ? a - B[i] : a + B[i]) : a + B[i]));
      return {
        prompt: `Which expression is equivalent to (${poly(A)}) ${sub ? MINUS : '+'} (${poly(B)})?`,
        answer: poly(res),
        distractors: [poly(alt), poly(partial), poly(res.map((v, i) => (i === 2 ? -v : v))), poly([res[0], res[1] + 1, res[2]])],
        explanation: `${sub ? 'Distribute the negative to every term in the second polynomial, then combine' : 'Combine'} like terms: x²: ${N(A[0])} ${sub ? MINUS : '+'} ${N(B[0])} = ${N(res[0])}; x: ${N(A[1])} ${sub ? MINUS : '+'} ${N(B[1])} = ${N(res[1])}; constants: ${N(A[2])} ${sub ? MINUS : '+'} ${N(B[2])} = ${N(res[2])}. Result: ${poly(res)}. ${sub ? 'Trap: only subtracting the first term of the second polynomial.' : ''} Desmos: graph the original and each choice — the matching graph overlaps.`,
        check: (s) => sameFn(s, ({ x }) => pe(A, x) + (sub ? -1 : 1) * pe(B, x)),
      };
    },
  },
  {
    id: 'eqx.distribute', diff: 1, pGrid: 0,
    gen: (r) => {
      const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.int(-9, 9), d = r.int(2, 7), e = r.nz(-6, 6), f = r.nz(-9, 9);
      const X = a * b - d * e, C = a * c + d * f;
      if (X === 0) return null;
      return {
        prompt: `Which of the following is equivalent to ${a}(${L(b, c)}) ${MINUS} ${d}(${L(e, -f)})?`,
        answer: L(X, C),
        distractors: [L(a * b - d * e, a * c - d * f), L(a * b + d * e, a * c + d * f), L(a * b - e, a * c + f), L(X, -C)],
        explanation: `Distribute: ${a}(${L(b, c)}) = ${L(a * b, a * c)} and ${MINUS}${d}(${L(e, -f)}) = ${L(-d * e, d * f)}. Combine: ${L(X, C)}. Trap: ${MINUS}${d} times ${MINUS}${Math.abs(f)} is positive.`,
        check: (s) => sameFn(s, ({ x }) => a * (b * x + c) - d * (e * x - f)),
      };
    },
  },
  {
    id: 'eqx.binomial', diff: 1, pGrid: 0,
    gen: (r) => {
      const a = r.int(1, 6), b = r.nz(-9, 9), c = r.int(1, 6), d = r.nz(-9, 9);
      const res = [a * c, a * d + b * c, b * d];
      if (res[1] === 0) return null;
      return {
        prompt: `Which expression is equivalent to (${L(a, b)})(${L(c, d)})?`,
        answer: poly(res),
        distractors: [poly([a * c, 0, b * d]), poly([a * c, a * d - b * c, b * d]), poly([a * c, b + d, b * d]), poly([a * c, res[1], -b * d])],
        explanation: `FOIL: first ${N(a * c)}x², outer ${N(a * d)}x, inner ${N(b * c)}x, last ${N(b * d)}. Middle terms combine to ${N(res[1])}x, giving ${poly(res)}. Trap: skipping the middle (outer + inner) terms.`,
        check: (s) => sameFn(s, ({ x }) => (a * x + b) * (c * x + d)),
      };
    },
  },
  {
    id: 'eqx.factor', diff: 2, pGrid: 0,
    gen: (r) => {
      const a = r.pick([1, 1, 2, 3]), b = r.nz(-9, 9), c = r.pick([1, 1, 2, 5]), d = r.nz(-9, 9);
      const res = [a * c, a * d + b * c, b * d];
      if (res[1] === 0 || gcd(a, b) !== 1 || gcd(c, d) !== 1) return null;
      const f = (p: number, q: number, s: number, t: number) => `(${L(p, q)})(${L(s, t)})`;
      return {
        prompt: `Which of the following is equivalent to ${poly(res)}?`,
        answer: f(a, b, c, d),
        distractors: [f(a, -b, c, -d), f(a, d, c, b), f(a, -b, c, d), f(a, b, c, -d)],
        explanation: `Check by expanding: (${L(a, b)})(${L(c, d)}) = ${poly(res)} ✔. The constant ${N(b * d)} must be ${N(b)}·${N(d)} and the middle term ${N(res[1])}x = ${N(a * d)}x + ${N(b * c)}x. Trap: right numbers, wrong signs. Desmos: graph the expression and each choice; or compare x-intercepts.`,
        check: (s) => sameFn(s, ({ x }) => pe(res, x)),
      };
    },
  },
  {
    id: 'eqx.exponents', diff: 2, pGrid: 0,
    gen: (r) => {
      const v = r.int(0, 2);
      if (v === 0) {
        const c1 = r.int(2, 9), c2 = r.int(2, 6), a = r.int(1, 7), b = r.int(1, 5), c = r.int(1, 6), d = r.int(0, 4);
        const div = r.chance(0.5);
        if (div) {
          const C = c1 * c2;
          if (a <= c) return null;
          const ans = mono(c1, a - c + 0, b + d - d); // (C x^a y^(b+d)) / (c2 x^c y^d) = c1 x^(a-c) y^b
          return {
            prompt: `Which expression is equivalent to (${mono(C, a, b + d)})/(${mono(c2, c, d)}), where x and y are positive?`,
            answer: ans,
            distractors: [mono(c1, a + c, b), mono(C - c2, a - c, b), mono(c1, Math.round(a / c) || 1, b + 2 * d), mono(c1, a - c, b + d)],
            explanation: `Divide coefficients: ${C}/${c2} = ${c1}. Subtract exponents: x^${a}/x^${c} = x^${a - c}${d ? `, y^${b + d}/y^${d} = y^${b}` : ''}. Result: ${ans}. Trap: dividing exponents instead of subtracting.`.replace(/\^(\d+)/g, (_, e) => sup(Number(e))),
            check: (s) => sameFnPos(s, ({ x, y }) => (C * x ** a * y ** (b + d)) / (c2 * x ** c * y ** d), ['x', 'y']),
          };
        }
        const ans = mono(c1 * c2, a + c, b + d);
        return {
          prompt: `Which expression is equivalent to (${mono(c1, a, b)})(${mono(c2, c, d)})?`,
          answer: ans,
          distractors: [mono(c1 * c2, a * c, b * d || b + d + 1), mono(c1 + c2, a + c, b + d), mono(c1 * c2, a + c + 1, b + d), mono(c1 * c2, a * c + 1, b + d)],
          explanation: `Multiply coefficients (${c1}·${c2} = ${c1 * c2}) and ADD exponents of like bases: ${ans}. Trap: multiplying the exponents.`,
          check: (s) => sameFnPos(s, ({ x, y }) => c1 * x ** a * y ** b * c2 * x ** c * y ** d, ['x', 'y']),
        };
      }
      if (v === 1) {
        const c = r.int(2, 5), a = r.int(1, 5), b = r.int(1, 4), n = r.pick([2, 3]);
        const ans = mono(c ** n, a * n, b * n);
        return {
          prompt: `Which expression is equivalent to (${mono(c, a, b)})${sup(n)}?`,
          answer: ans,
          distractors: [mono(c * n, a * n, b * n), mono(c ** n, a + n, b + n), mono(c, a * n, b * n), mono(c ** n, a ** n === a * n ? a * n + 1 : a ** n, b * n)],
          explanation: `Raise every factor to the ${n === 2 ? '2nd' : '3rd'} power: ${c}${sup(n)} = ${c ** n}, (x${sup(a)})${sup(n)} = x${sup(a * n)}, (y${sup(b)})${sup(n)} = y${sup(b * n)}. Trap: multiplying the coefficient by ${n} instead of raising it to the power.`,
          check: (s) => sameFnPos(s, ({ x, y }) => (c * x ** a * y ** b) ** n, ['x', 'y']),
        };
      }
      const n = r.pick([2, 3, 4]), m = r.int(1, 9);
      if (m % n === 0) return null;
      const root = n === 2 ? '√' : n === 3 ? '∛' : '∜';
      const fr = F(m, n);
      const e = (p: number, q: number) => (q === 1 ? `x${sup(p)}` : `x^(${p}/${q})`);
      const flip = r.chance(0.5);
      if (flip) {
        return {
          prompt: `For x > 0, which expression is equivalent to ${root}(x${sup(m)})?`,
          answer: e(fr.n, fr.d),
          distractors: [e(n, m), `x^(${m * n})`, e(m - n > 0 ? m - n : m + n, 1), `x^(${m}/${n + 1})`],
          explanation: `A root is a fractional exponent: the ${n === 2 ? 'square' : n === 3 ? 'cube' : 'fourth'} root of x${sup(m)} is x^(${m}/${n}) = ${e(fr.n, fr.d)}. Rule: ⁿ√(x^m) = x^(m/n) — power on top, root on the bottom. Trap: flipping it to x^(${n}/${m}).`,
          check: (s) => sameFnPos(s, ({ x }) => x ** (m / n)),
        };
      }
      return {
        prompt: `For x > 0, which expression is equivalent to x^(${m}/${n})?`,
        answer: `${root}(x${sup(m)})`,
        distractors: [(m >= 2 && m <= 4 ? ['', '', '√', '∛', '∜'][m] + `(x${sup(n)})` : `x${sup(m * n)}`), `x${sup(m)}/${n}`, `${n}√(x${sup(m)})`, `${root}(x${sup(m + n)})`],
        explanation: `x^(${m}/${n}) means the ${n === 2 ? 'square' : n === 3 ? 'cube' : 'fourth'} root of x${sup(m)}: ${root}(x${sup(m)}). Denominator = root index, numerator = power. Trap: swapping them.`,
        check: (s) => { const t = s.replace('∛', 'CBRT').replace('∜', 'QRT'); const vals = [0.7, 1.8, 3.1]; return vals.every((x) => { let val: number; const m3 = t.match(/^CBRT\((.+)\)$/), m4 = t.match(/^QRT\((.+)\)$/); if (m3) val = Math.cbrt(ev(m3[1], { x })); else if (m4) val = Math.sqrt(Math.sqrt(ev(m4[1], { x }))); else val = ev(t, { x }); return approx(val, x ** (m / n)); }); },
      };
    },
  },
  {
    id: 'eqx.findConst', diff: 2,
    gen: (r) => {
      if (r.chance(0.5)) {
        const a = r.int(1, 5), b = r.nz(-9, 9), k = r.nz(-9, 9);
        const res = [a, a * k + b, b * k];
        return {
          prompt: `(${L(a, b)})(x + k) = ${poly(res)}\nIn the given equation, k is a constant. The equation is true for all values of x. What is the value of k?`,
          answer: N(k), value: k,
          distractors: [N(-k), N(res[1] - b), N(b * k), N(F(res[2], a))],
          explanation: `Match constant terms: ${N(b)}·k = ${N(b * k)}, so k = ${N(k)}. Check the x-term: ${a}k + ${N(b)} = ${N(res[1])} ✔. Trap: matching only the x-coefficient without accounting for ${a}k.`,
          check: (s) => plug(s, (kk) => [0, 1, 2].every((x) => eqz((a * x + b) * (x + kk), pe(res, x)))),
        };
      }
      const p = r.int(2, 6), q = r.nz(-9, 9), s0 = r.int(2, 6), t = r.nz(-9, 9);
      const A = p * s0, B = p * t + q * s0, C = q * t;
      return {
        prompt: `(ax${plus(q)})(${L(s0, t)}) = ${A}x² + bx${plus(C)}\nIn the given equation, a and b are constants. If the equation is true for all values of x, what is the value of b?`,
        answer: N(B), value: B,
        distractors: [N(p), N(p * t - q * s0), N(q * s0), N(B + p)],
        explanation: `Leading terms: a·${s0} = ${A}, so a = ${p}. Expand: (${L(p, q)})(${L(s0, t)}) = ${A}x² + (${N(p * t)} + ${N(q * s0)})x${plus(C)}. So b = ${N(B)}. Trap: answering a = ${p}.`,
        check: (z) => plug(z, (bb) => { const aa = A / s0; return [0, 1, -2].every((x) => eqz((aa * x + q) * (s0 * x + t), A * x * x + bb * x + C)); }),
      };
    },
  },
  {
    id: 'eqx.diffSquares', diff: 2, pGrid: 0,
    gen: (r) => {
      const a = r.int(1, 9), b = r.int(1, 12), pw = r.pick([1, 1, 2]), useY = r.chance(0.5);
      if (a === b && !useY) return null;
      const X = pw === 1 ? 'x' : 'x²';
      const lhs = `${N(a * a)}${pw === 1 ? 'x²' : 'x⁴'} ${MINUS} ${N(b * b)}${useY ? 'y²' : ''}`.replace(/^1x/, 'x');
      const f = (s1: string, s2: string) => `(${co(a)}${X} ${s1} ${b}${useY ? 'y' : ''})(${co(a)}${X} ${s2} ${b}${useY ? 'y' : ''})`;
      return {
        prompt: `Which expression is equivalent to ${lhs}?`,
        answer: f(MINUS, '+'),
        distractors: [f(MINUS, MINUS), f('+', '+'), `(${co(a * a)}${X} ${MINUS} ${b}${useY ? 'y' : ''})(${co(a * a)}${X} + ${b}${useY ? 'y' : ''})`.replace('(1x', '(x'), `(${co(a)}${X} ${MINUS} ${b * b}${useY ? 'y' : ''})(${co(a)}${X} + ${b * b}${useY ? 'y' : ''})`],
        explanation: `Difference of squares: A² ${MINUS} B² = (A ${MINUS} B)(A + B). Here A = ${co(a)}${X} and B = ${b}${useY ? 'y' : ''}, so the answer is ${f(MINUS, '+')}. Trap: (A ${MINUS} B)² gives a middle term.`,
        check: (s) => sameFn(s, ({ x, y }) => a * a * x ** (2 * pw) - b * b * (useY ? y * y : 1), ['x', 'y']),
      };
    },
  },
  {
    id: 'eqx.rationalAdd', diff: 3, pGrid: 0,
    gen: (r) => {
      const p = r.nz(-8, 8); let q = r.nz(-8, 8); if (q === p) q = p + 1 || 3;
      const A = r.int(1, 6), B = r.int(1, 6), sub = r.chance(0.4);
      // A/(x+p) ± B/(x+q) = ((A ± B)x + (Aq ± Bp)) / ((x+p)(x+q))
      const nx = sub ? A - B : A + B, nc = sub ? A * q - B * p : A * q + B * p;
      if (nx === 0) return null;
      const den = `(${L(1, p)})(${L(1, q)})`;
      const fr = (num: string, d = den) => `(${num})/(${d})`;
      return {
        prompt: `Which expression is equivalent to ${A}/(${L(1, p)}) ${sub ? MINUS : '+'} ${B}/(${L(1, q)}), for x > ${Math.max(-p, -q, 0)}?`,
        answer: fr(L(nx, nc)),
        distractors: [`${sub ? A - B : A + B}/(${L(2, p + q)})`, fr(L(nx, sub ? A * p - B * q : A * p + B * q)), fr(L(sub ? A + B : A - B, sub ? A * q + B * p : A * q - B * p)), fr(L(nx, nc), poly([1, p + q, 0]))],
        explanation: `Common denominator ${den}: ${A}(${L(1, q)}) ${sub ? MINUS : '+'} ${B}(${L(1, p)}) = ${L(nx, nc)}. So the sum is ${fr(L(nx, nc))}. Trap: adding numerators and denominators straight across. Desmos: graph the original and the choice — they should overlap.`,
        check: (s) => sameFnPos(s, ({ x }) => A / (x + p + 10) + (sub ? -B : B) / (x + q + 10)) || [1.3, 2.7, 4.1, 9.9].every((t) => { const x = t + Math.max(-p, -q, 0); return approx(evSafe(s, { x }), A / (x + p) + (sub ? -B : B) / (x + q)); }),
      };
    },
  },
  {
    id: 'eqx.remainder', diff: 3,
    gen: (r) => {
      const a = r.int(1, 5), b = r.int(-12, 12), c = r.int(-20, 20), d = r.nz(-6, 6);
      // divide ax² + bx + c by (x + d)
      const q1 = a, q0 = b - a * d, R = c - q0 * d;
      if (R === 0) return null;
      const ask = r.chance(0.6) ? 'R' : 'q';
      return {
        prompt: `The expression (${poly([a, b, c])})/(${L(1, d)}) is equivalent to ${co(q1)}x + m + R/(${L(1, d)}), where m and R are constants and x ≠ ${N(-d)}. What is the value of ${ask === 'R' ? 'R' : 'm'}?`,
        answer: N(ask === 'R' ? R : q0), value: ask === 'R' ? R : q0,
        distractors: [N(ask === 'R' ? c + q0 * d : b + a * d), N(ask === 'R' ? -R : -q0), N(ask === 'R' ? c : b), N(ask === 'R' ? q0 : R)],
        explanation: `Long/synthetic division by (${L(1, d)}): quotient ${L(q1, q0)}, remainder ${N(R)}. Quick check for R: plug x = ${N(-d)} into the numerator: ${N(a)}(${N(d * d)}) ${MINUS} ${N(b * d)} + ${N(c)} = ${N(R)} (Remainder Theorem). So ${ask === 'R' ? 'R' : 'm'} = ${N(ask === 'R' ? R : q0)}. Trap: plugging in x = ${N(d)} instead of ${N(-d)}.`,
        check: (s) => plug(s, (v) => { const x = -d; const RR = a * x * x + b * x + c; const x0 = 3 - d; const mm = (pe([a, b, c], x0) - RR) / (x0 + d) - a * x0; return eqz(v, ask === 'R' ? RR : mm); }),
      };
    },
  },
  {
    id: 'eqx.completeSquare', diff: 3,
    gen: (r) => {
      const h = r.nz(-9, 9), k = r.int(-30, 30), a = r.pick([1, 1, 1, 2, 3]);
      // a x² − 2a h x + a h² + k = a(x − h)² + k
      const B = -2 * a * h, C = a * h * h + k;
      const ask = r.pick(['k', 'h', 'hk'] as const);
      const val = ask === 'k' ? k : ask === 'h' ? h : h + k;
      const target = `${co(a)}(x ${MINUS} h)² + k`;
      return {
        prompt: `${poly([a, B, C])} = ${target}\nThe given equation is true for all values of x, where h and k are constants. What is the value of ${ask === 'hk' ? 'h + k' : ask}?`,
        answer: N(val), value: val,
        distractors: [N(ask === 'k' ? C : ask === 'h' ? -h : -h + k), N(ask === 'k' ? C - h * h : ask === 'h' ? B : h + C), N(ask === 'k' ? -k : ask === 'h' ? 2 * h : h - k), N(val + a)],
        explanation: `${a > 1 ? `Factor ${a} from the x-terms: ${a}(x² ${MINUS} ${N(2 * h)}x) + ${N(C)}. ` : ''}Half of the x-coefficient: h = ${N(h)}. Then ${co(a)}(x ${MINUS} ${N(h)})² = ${poly([a, B, a * h * h])}, so k = ${N(C)} ${MINUS} ${N(a * h * h)} = ${N(k)}. ${ask === 'hk' ? `h + k = ${N(val)}.` : ''} Desmos: graph the left side; the vertex is (h, k) = ${pair(h, k)}.`,
        check: (s) => plug(s, (v) => { const hh = -B / (2 * a), kk = pe([a, B, C], hh); return eqz(v, ask === 'k' ? kk : ask === 'h' ? hh : hh + kk); }),
      };
    },
  },
  {
    id: 'eqx.literal', diff: 2, pGrid: 0,
    gen: (r) => {
      const F_ = r.pick([
        { ctx: 'The perimeter P of a rectangle with length L and width W is given by', f: 'P = 2L + 2W', t: 'W', ans: 'W = (P − 2L)/2', ds: ['W = P − L', 'W = (P − L)/2', 'W = 2P − 2L'], vars: ['P', 'L'] },
        { ctx: 'The volume V of a cylinder with radius r and height h is given by', f: 'V = πr²h', t: 'h', ans: 'h = V/(πr²)', ds: ['h = Vπr²', 'h = (πr²)/V', 'h = V/(2πr)'], vars: ['V', 'r'] },
        { ctx: 'A temperature in degrees Fahrenheit F is related to degrees Celsius C by', f: 'F = (9/5)C + 32', t: 'C', ans: 'C = (5/9)(F − 32)', ds: ['C = (9/5)(F − 32)', 'C = (5/9)F − 32', 'C = (5/9)(F + 32)'], vars: ['F'] },
        { ctx: 'Simple interest I on principal P at annual rate r for t years is given by', f: 'I = Prt', t: 'r', ans: 'r = I/(Pt)', ds: ['r = IPt', 'r = (Pt)/I', 'r = I − Pt'], vars: ['I', 'P', 't'] },
        { ctx: 'The kinetic energy K of an object with mass m moving at speed v is given by', f: 'K = (1/2)mv²', t: 'm', ans: 'm = 2K/v²', ds: ['m = K/(2v²)', 'm = 2Kv²', 'm = (2K)/v'], vars: ['K', 'v'] },
        { ctx: 'The kinetic energy K of an object with mass m moving at speed v is given by', f: 'K = (1/2)mv²', t: 'v', ans: 'v = √(2K/m)', ds: ['v = √(K/(2m))', 'v = 2K/m', 'v = √(2Km)'], vars: ['K', 'm'] },
        { ctx: 'The amount A in an account after simple interest at rate r for t years on principal P is', f: 'A = P + Prt', t: 'P', ans: 'P = A/(1 + rt)', ds: ['P = A − rt', 'P = A/(rt)', 'P = (A − 1)/(rt)'], vars: ['A', 'r', 't'] },
        { ctx: 'The area A of a trapezoid with parallel sides b and c and height h is', f: 'A = (1/2)h(b + c)', t: 'h', ans: 'h = 2A/(b + c)', ds: ['h = A/(2(b + c))', 'h = 2A − (b + c)', 'h = (b + c)/(2A)'], vars: ['A', 'b', 'c'] },
        { ctx: 'The average speed s of a trip of distance d that takes time t is', f: 's = d/t', t: 't', ans: 't = d/s', ds: ['t = ds', 't = s/d', 't = d − s'], vars: ['d', 's'] },
        { ctx: 'In a lens, the focal length f, object distance u, and image distance v satisfy', f: '1/f = 1/u + 1/v', t: 'f', ans: 'f = uv/(u + v)', ds: ['f = u + v', 'f = (u + v)/(uv)', 'f = 1/u + v'], vars: ['u', 'v'] },
        { ctx: 'The circumference C of a circle with radius r is', f: 'C = 2πr', t: 'r', ans: 'r = C/(2π)', ds: ['r = 2πC', 'r = C − 2π', 'r = (2π)/C'], vars: ['C'] },
        { ctx: 'The density D of an object with mass m and volume V is', f: 'D = m/V', t: 'V', ans: 'V = m/D', ds: ['V = mD', 'V = D/m', 'V = m − D'], vars: ['m', 'D'] },
      ]);
      const wording = r.pick(['Which equation correctly gives', 'Which of the following expresses', 'Which equation is solved for']);
      const fix = (s: string) => s.replace(/−/g, '−');
      return {
        prompt: `${F_.ctx} ${F_.f}. ${wording} ${F_.t} in terms of ${F_.vars.join(F_.vars.length > 2 ? ', ' : ' and ').replace(/, ([^,]+)$/, ', and $1')}?`,
        answer: fix(F_.ans), distractors: F_.ds.map(fix),
        explanation: `Undo operations around ${F_.t} in reverse order. Starting from ${F_.f}, isolating ${F_.t} gives ${F_.ans}. Check with numbers: pick values for the other variables, compute ${F_.t}, and plug back into ${F_.f}. Trap: dividing or subtracting only part of an expression.`,
        check: (s) => {
          const [, tExpr] = s.split('=');
          const sample = [1.7, 2.9, 4.3];
          const [lf, rf] = F_.f.split('=');
          return sample.every((base) => {
            const vars: Record<string, number> = {};
            F_.vars.forEach((v, i) => (vars[v] = base + i * 1.1 + (v === 'A' || v === 'P' && F_.t === 'r' || v === 'K' || v === 'F' || v === 'I' || v === 'V' ? 5 : 0)));
            const tv = evSafe(tExpr, vars);
            if (!Number.isFinite(tv)) return false;
            const all = { ...vars, [F_.t]: tv };
            return approx(evSafe(lf, all), evSafe(rf, all), 1e-6);
          });
        },
      };
    },
  },
  {
    id: 'eqx.expBases', diff: 3, pGrid: 0,
    gen: (r) => {
      const base = r.pick([2, 3]);
      const p = r.pick([2, 3]); // big = base^p
      const big = base ** p;
      const k = r.int(1, 4), c = r.int(1, 5);
      // big^(k x) · base^c = base^(p k x + c)
      const shown = `${big}^(${co(k)}x) · ${base}${sup(c)}`;
      const ex = (m: number, n: number) => `${base}^(${L(m, n)})`;
      return {
        prompt: `Which expression is equivalent to ${shown}?`,
        answer: ex(p * k, c),
        distractors: [ex(k, c + p), ex(p * k, c * p), `${big * base}^(${L(k, c)})`, ex(k + p, c)],
        explanation: `Rewrite ${big} as ${base}${sup(p)}: (${base}${sup(p)})^(${co(k)}x) = ${base}^(${L(p * k, 0)}). Multiply by ${base}${sup(c)} by adding exponents: ${ex(p * k, c)}. Trap: multiplying the bases (${big}·${base}) — you can only combine exponents when the bases match.`,
        check: (s) => sameFn(s, ({ x }) => big ** (k * x) * base ** c),
      };
    },
  },
];

// ============================== nonlinear_equations ==============================
const QLAB = { 0: 'Zero', 1: 'Exactly one', 2: 'Exactly two' } as Record<number, string>;
const nle: Template[] = [
  {
    id: 'nle.sqrtK', diff: 1,
    gen: (r) => {
      const h = r.int(-9, 9), s = r.int(1, 12), a = r.pick([1, 1, 2, 3]);
      const pos = Math.max(h + s, h - s);
      if (pos <= 0) return null;
      const rhsV = a * s * s;
      return {
        prompt: `${co(a)}(${shift('x', h)})² = ${rhsV}\nWhat is the positive solution to the given equation?`.replace('(x)²', 'x²'),
        answer: N(pos), value: pos,
        distractors: [N(Math.min(h + s, h - s)), N(s), N(rhsV - h), N(s * s + h)],
        explanation: `${a > 1 ? `Divide by ${a}: (${shift('x', h)})² = ${s * s}. ` : ''}Take square roots: ${shift('x', h)} = ±${s}. So x = ${N(h)} ± ${s}: ${N(h + s)} or ${N(h - s)}. The positive one is ${N(pos)}. Trap: forgetting the ± or the shift by ${N(h)}.`,
        check: (z) => plug(z, (x) => x > 0 && eqz(a * (x - h) ** 2, rhsV)),
      };
    },
  },
  {
    id: 'nle.factored', diff: 1,
    gen: (r) => {
      const p = r.int(-12, 12), q = r.int(-12, 12);
      if (p === q) return null;
      const coeffs = [1, -(p + q), p * q];
      const ask = r.pick(['pos', 'sum', 'greater'] as const);
      if (ask === 'pos' && (p > 0) === (q > 0)) return null;
      const val = ask === 'pos' ? Math.max(p, q) : ask === 'sum' ? p + q : Math.max(p, q);
      return {
        prompt: `${poly(coeffs)} = 0\n${ask === 'pos' ? 'What is the positive solution to the given equation?' : ask === 'sum' ? 'What is the sum of the solutions to the given equation?' : 'What is the greater of the two solutions to the given equation?'}`,
        answer: N(val), value: val,
        distractors: [N(ask === 'sum' ? -(p + q) : -val), N(ask === 'sum' ? p * q : Math.min(p, q)), N(ask === 'sum' ? p - q : p * q), N(val + 1)],
        explanation: `Factor: (${shift('x', p)})(${shift('x', q)}) = 0, so x = ${N(p)} or x = ${N(q)}. ${ask === 'sum' ? `Sum = ${N(p + q)} (shortcut: sum of solutions = −b/a = ${N(p + q)}).` : `The answer is ${N(val)}.`} Trap: taking the signs from the factors instead of the solutions.`,
        check: (s) => plug(s, (x) => { const roots = [-12, -11, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((t) => pe(coeffs, t) === 0); return ask === 'sum' ? eqz(x, roots.reduce((a, b) => a + b, 0)) && roots.length === 2 : eqz(x, Math.max(...roots)) && pe(coeffs, x) === 0; }),
      };
    },
  },
  {
    id: 'nle.radical', diff: 1,
    gen: (r) => {
      const b = r.int(1, 12), a = r.int(-20, 20), m = r.pick([1, 1, 2, 3]), c = r.pick([0, 0, r.int(1, 9)]);
      // m√(x + a) + c = m b + c  → x = b² − a
      const x = b * b - a;
      const lhs = `${m === 1 ? '' : m}√(${L(1, a)})${c ? plus(c) : ''}`;
      return {
        prompt: `${lhs} = ${m * b + c}\nWhat is the solution to the given equation?`,
        answer: N(x), value: x,
        distractors: [N(b - a), N(b * b + a), N((m * b + c) ** 2 - a), N(b)],
        explanation: `${c ? `Subtract ${c}${m > 1 ? ', then' : ':'} ` : ''}${m > 1 ? `${c ? 'd' : 'D'}ivide by ${m}: ` : ''}√(${L(1, a)}) = ${b}. Square both sides: ${L(1, a)} = ${b * b}, so x = ${N(x)}. Check: √(${N(x + a)}) = ${b} ✔. Trap: squaring before isolating the root.`,
        check: (s) => plug(s, (v) => v + a >= 0 && eqz(m * Math.sqrt(v + a) + c, m * b + c)),
      };
    },
  },
  {
    id: 'nle.quadFormula', diff: 2, pGrid: 0,
    gen: (r) => {
      const h = F(r.nz(-6, 6), r.pick([1, 1, 2])), k = r.pick([2, 3, 5, 6, 7, 10, 11, 13]), div = h.d;
      // roots: h ± √k / div  → from (div x − h·div)² = k → div²x² − 2 h div² x + h²div² − k = 0
      const A = div * div, B = -2 * h.n * div, C = h.n * h.n - k;
      const g = gcd(gcd(A, Math.abs(B)), Math.abs(C));
      const co3 = [A / g, B / g, C / g];
      const hn = h.n;
      const fmtR = (p: number, q: number, d: number) => d === 1 ? `x = ${N(p)} ± √${q}` : `x = (${N(p)} ± √${q})/${d}`;
      return {
        prompt: `${poly(co3)} = 0\nWhat are the solutions to the given equation?`,
        answer: fmtR(hn, k, div),
        distractors: [fmtR(-hn, k, div), fmtR(hn, k * 4, div), div === 1 ? fmtR(hn, k, 2) : fmtR(hn, k, 1), fmtR(hn, k + 1, div)],
        explanation: `Quadratic formula: x = (${N(-co3[1])} ± √(${N(co3[1] * co3[1])} ${MINUS} 4(${co3[0]})(${N(co3[2])})))/${2 * co3[0]} = (${N(-co3[1])} ± √${co3[1] * co3[1] - 4 * co3[0] * co3[2]})/${2 * co3[0]}, which simplifies to ${fmtR(hn, k, div).slice(4)}. Trap: sign of −b. Desmos: graph y = ${poly(co3)} and compare the x-intercepts with each choice's decimal values.`,
        check: (s) => {
          const m = s.replace(/−/g, '-').match(/^x = \(?(-?\d+) ± √(\d+)\)?(?:\/(\d+))?$/);
          if (!m) return false;
          const p = Number(m[1]), q = Number(m[2]), d = Number(m[3] ?? 1);
          return [1, -1].every((sg) => approx(pe(co3, (p + sg * Math.sqrt(q)) / d), 0, 1e-9));
        },
      };
    },
  },
  {
    id: 'nle.lineParabola', diff: 2,
    gen: (r) => {
      const r1 = r.int(-6, 6), r2 = r.int(-6, 6), m = r.int(-5, 5), k = r.int(-10, 10);
      if (r1 === r2) return null;
      // x² + bx + c = m x + k  where x² + (b − m)x + (c − k) = (x − r1)(x − r2)
      const b = -(r1 + r2) + m, c = r1 * r2 + k;
      const ask = r.pick(['sumx', 'ypos', 'xpos'] as const);
      const xp = Math.max(r1, r2);
      const val = ask === 'sumx' ? r1 + r2 : ask === 'ypos' ? m * xp + k : xp;
      return {
        prompt: `y = ${poly([1, b, c])}\ny = ${L(m, k)}\n${ask === 'sumx' ? 'The graphs of the equations in the given system intersect at two points. What is the sum of the x-coordinates of the intersection points?' : ask === 'ypos' ? `The system has two solutions (x, y). For the solution with the greater x-value, what is the value of y?` : 'The given system has two solutions. What is the greater x-coordinate of the two solutions?'}`,
        answer: N(val), value: val,
        distractors: [N(ask === 'sumx' ? -(r1 + r2) : -val), N(ask === 'sumx' ? -b : ask === 'ypos' ? xp : m * xp + k), N(ask === 'sumx' ? r1 * r2 : Math.min(r1, r2)), N(val + 2)],
        explanation: `Set equal: ${poly([1, b, c])} = ${L(m, k)} → ${poly([1, b - m, c - k])} = 0 → (${shift('x', r1)})(${shift('x', r2)}) = 0. So x = ${N(r1)} or ${N(r2)}${ask === 'ypos' ? `; with x = ${N(xp)}, y = ${N(m * xp + k)}` : ''}. Answer: ${N(val)}. Desmos: graph both and click the two intersection points.`,
        check: (s) => plug(s, (v) => { const xs: number[] = []; for (let x = -20; x <= 20; x++) if (x * x + b * x + c === m * x + k) xs.push(x); return xs.length === 2 && eqz(v, ask === 'sumx' ? xs[0] + xs[1] : ask === 'ypos' ? m * xs[1] + k : xs[1]); }),
      };
    },
  },
  {
    id: 'nle.rational', diff: 2,
    gen: (r) => {
      const a = r.int(1, 9), c = r.int(1, 9), b = r.nz(-9, 9), d = r.nz(-9, 9);
      if (a === c || b === d) return null;
      const x = F(c * b - a * d, a - c);
      if (!okF(x, 4, 99) || x.eq(-b) || x.eq(-d)) return null;
      return {
        prompt: `${a}/(${L(1, b)}) = ${c}/(${L(1, d)})\nWhat value of x satisfies the given equation?`,
        answer: N(x), value: x,
        distractors: [N(F(a * d - c * b, a - c)), N(F(c * b - a * d, a + c)), N(F(c * d - a * b, a - c)), N(x.add(1))],
        explanation: `Cross-multiply: ${a}(${L(1, d)}) = ${c}(${L(1, b)}) → ${L(a, a * d)} = ${L(c, c * b)} → ${N(a - c)}x = ${N(c * b - a * d)} → x = ${N(x)}. It doesn't make a denominator 0, so it is valid. Trap: cross-multiplying ${a} with ${L(1, b)}.`,
        check: (s) => plug(s, (v) => eqz(a / (v + b), c / (v + d))),
      };
    },
  },
  {
    id: 'nle.expEq', diff: 2,
    gen: (r) => {
      const base = r.pick([2, 3, 5]);
      const p = r.int(1, 3), q = r.int(1, 3);
      if (p === q) return null;
      const B1 = base ** p, B2 = base ** q;
      if (B1 > 125 || B2 > 125) return null;
      const a = r.int(-4, 4), c = r.int(-4, 4);
      // B1^(x + a) = B2^(x + c) → p(x + a) = q(x + c) → x = (qc − pa)/(p − q)
      const x = F(q * c - p * a, p - q);
      if (!okF(x, 2, 40)) return null;
      return {
        prompt: `${B1}^(${L(1, a)}) = ${B2}^(${L(1, c)})\nWhat value of x satisfies the given equation?`,
        answer: N(x), value: x,
        distractors: [N(F(c - a)), N(x.neg()), N(F(q * a - p * c, p - q)), N(F(q * c - p * a, p + q))],
        explanation: `Rewrite with base ${base}: ${base}^(${p}(${L(1, a)})) = ${base}^(${q}(${L(1, c)})). Set exponents equal: ${L(p, p * a)} = ${L(q, q * c)} → x = ${N(x)}. Trap: setting x + ${N(a)} = x + ${N(c)} without converting the bases.`,
        check: (s) => plug(s, (v) => approx(Math.log(B1) * (v + a), Math.log(B2) * (v + c), 1e-9)),
      };
    },
  },
  {
    id: 'nle.absEq', diff: 2,
    gen: (r) => {
      const a = r.pick([1, 2, 3, 4]), b = r.int(-15, 15), c = r.int(1, 20);
      const s1 = F(b + c, a), s2 = F(b - c, a);
      const ask = r.pick(['sum', 'pos', 'prod'] as const);
      if (ask === 'pos' && (s1.val() > 0) === (s2.val() > 0)) return null;
      const val = ask === 'sum' ? s1.add(s2) : ask === 'pos' ? (s1.val() > 0 ? s1 : s2) : s1.mul(s2);
      if (!okF(val, 16, 999)) return null;
      return {
        prompt: `|${L(a, -b)}| = ${c}\nWhat is the ${ask === 'sum' ? 'sum of the solutions' : ask === 'pos' ? 'positive solution' : 'product of the solutions'} to the given equation?`,
        answer: N(val), value: val,
        distractors: [N(ask === 'sum' ? F(b + c, a) : ask === 'pos' ? (s1.val() > 0 ? s2 : s1) : s1.add(s2)), N(ask === 'sum' ? F(2 * c, a) : F(c + b)), N(val.neg()), N(ask === 'prod' ? F(c * c - b * b) : val.add(1))],
        explanation: `Split into two cases: ${L(a, -b)} = ${c} → x = ${N(s1)}, and ${L(a, -b)} = ${MINUS}${c} → x = ${N(s2)}. ${ask === 'sum' ? `Sum: ${N(val)}.` : ask === 'pos' ? `Positive: ${N(val)}.` : `Product: ${N(val)}.`} Trap: forgetting the negative case.`,
        check: (s) => plug(s, (v) => { const roots = [(b + c) / a, (b - c) / a].filter((t) => eqz(Math.abs(a * t - b), c)); return roots.length === 2 && eqz(v, ask === 'sum' ? roots[0] + roots[1] : ask === 'pos' ? Math.max(...roots) : roots[0] * roots[1]); }),
      };
    },
  },
  {
    id: 'nle.discCount', diff: 3, pGrid: 0,
    gen: (r) => {
      const kind = r.pick([0, 1, 2]);
      const a = r.nz(-4, 4), h = r.int(-6, 6);
      // a(x−h)² + k with sign controlling roots
      const kk = kind === 1 ? 0 : (kind === 2 ? -Math.sign(a) : Math.sign(a)) * r.int(1, 9);
      const co3 = [a, -2 * a * h, a * h * h + kk];
      // show in a rearranged form for variety
      const m = r.int(-5, 5), c = r.int(-9, 9);
      const lhs = poly([co3[0], co3[1] + m, co3[2] + c]);
      const eq = `${lhs} = ${L(m, c)}`;
      return {
        prompt: `${eq}\nHow many distinct real solutions does the given equation have?`,
        answer: QLAB[kind], order: 'keep',
        distractors: ['Zero', 'Exactly one', 'Exactly two', 'Infinitely many'].filter((z) => z !== QLAB[kind]),
        explanation: `Move everything to one side: ${poly(co3)} = 0. Discriminant b² ${MINUS} 4ac = ${N(co3[1] ** 2)} ${MINUS} 4(${N(co3[0])})(${N(co3[2])}) = ${N(co3[1] ** 2 - 4 * co3[0] * co3[2])}. ${kind === 0 ? 'Negative → zero real solutions.' : kind === 1 ? 'Zero → exactly one real solution.' : 'Positive → two real solutions.'} Desmos: graph both sides and count intersections.`,
        check: (s) => {
          // count sign changes / touches numerically
          const f = (x: number) => evSafe(lhs, { x }) - (m * x + c);
          let cnt = 0; const xs: number[] = [];
          for (let x = -40; x <= 40; x += 0.01) xs.push(x);
          for (let i = 1; i < xs.length; i++) { const f0 = f(xs[i - 1]), f1 = f(xs[i]); if (f0 === 0 || f0 * f1 < 0) cnt++; }
          const vx = h, touch = Math.abs(f(vx)) < 1e-9;
          const truth = touch ? 1 : cnt;
          return s === QLAB[truth];
        },
      };
    },
  },
  {
    id: 'nle.oneSolutionK', diff: 3,
    gen: (r) => {
      if (r.chance(0.5)) {
        const m = r.nz(-6, 6) * 2; // y = x² + k and y = m x touch → k = m²/4
        const a = r.pick([1, 1, 2]);
        const k = F(m * m, 4 * a);
        if (!k.isInt()) return null;
        return {
          prompt: `y = ${co(a)}x² + k\ny = ${L(m, 0)}\nIn the given system, k is a constant. If the system has exactly one real solution, what is the value of k?`,
          answer: N(k), value: k,
          distractors: [N(k.neg()), N(F(m, 2)), N(F(m * m)), N(k.mul(2))],
          explanation: `Set equal: ${co(a)}x² ${MINUS} ${N(m)}x + k = 0. Exactly one solution → discriminant 0: (${N(-m)})² ${MINUS} 4(${a})k = 0 → ${m * m} = ${4 * a}k → k = ${N(k)}. Desmos: add a slider for k and see when the line just touches the parabola.`.replace('− −', '+ '),
          check: (s) => plug(s, (kk) => eqz(m * m - 4 * a * kk, 0)),
        };
      }
      const c = r.int(1, 12) ** 2, a = r.pick([1, 4, 9]);
      const k = 2 * Math.sqrt(a * c);
      return {
        prompt: `${co(a)}x² ${MINUS} kx + ${c} = 0\nIn the given equation, k is a positive constant. The equation has exactly one real solution. What is the value of k?`,
        answer: N(k), value: k,
        distractors: [N(Math.sqrt(c)), N(4 * a * c), N(Math.sqrt(a * c)), N(k * k)],
        explanation: `One real solution means b² ${MINUS} 4ac = 0: k² ${MINUS} 4(${a})(${c}) = 0 → k² = ${4 * a * c} → k = ${k} (positive). It's a perfect square: (${co(Math.sqrt(a))}x ${MINUS} ${Math.sqrt(c)})². Trap: forgetting the 4 in 4ac.`,
        check: (s) => plug(s, (kk) => kk > 0 && eqz(kk * kk, 4 * a * c)),
      };
    },
  },
  {
    id: 'nle.vieta', diff: 3,
    gen: (r) => {
      const a = r.int(2, 7), b = r.int(-15, 15), c = r.int(-15, 15);
      if (b * b - 4 * a * c <= 0) return null;
      const D = b * b - 4 * a * c;
      if (Number.isInteger(Math.sqrt(D))) return null;
      const ask = r.chance(0.6) ? 'sum' : 'prod';
      const val = ask === 'sum' ? F(-b, a) : F(c, a);
      return {
        prompt: `${poly([a, b, c])} = 0\nWhat is the ${ask === 'sum' ? 'sum' : 'product'} of the solutions to the given equation?`,
        answer: N(val), value: val,
        distractors: [N(val.neg()), N(ask === 'sum' ? F(b, 1) : F(c)), N(ask === 'sum' ? F(c, a) : F(-b, a)), N(ask === 'sum' ? F(-b, 2 * a) : F(-c, a).add(1))],
        explanation: `For ax² + bx + c = 0, the ${ask === 'sum' ? 'sum of the solutions is −b/a' : 'product of the solutions is c/a'} = ${N(val)}. No need to find the messy roots (they involve √${D}). Trap: forgetting the negative in −b/a.`,
        check: (s) => plug(s, (v) => { const r1 = (-b + Math.sqrt(D)) / (2 * a), r2 = (-b - Math.sqrt(D)) / (2 * a); return approx(v, ask === 'sum' ? r1 + r2 : r1 * r2, 1e-9); }),
      };
    },
  },
  {
    id: 'nle.extraneous', diff: 3,
    gen: (r) => {
      const b = r.int(-5, 8), t = r.int(1, 7), rr = b + t, a = t * t - rr;
      const s = 2 * b + 1 - rr;
      if (s === rr || s - b >= 0 || s + a < 0) return null;
      const eq = `√(${L(1, a)}) = ${shift('x', b)}`;
      const asMC = r.chance(0.5);
      const set = (xs: number[]) => (xs.length ? xs.map(N).join(' and ') : 'There is no solution.');
      if (asMC) {
        return {
          prompt: `${eq}\nWhich of the following gives all solutions to the given equation?`,
          answer: `x = ${N(rr)} only`, mcOnly: true,
          distractors: [`x = ${N(s)} only`, `x = ${N(Math.min(rr, s))} and x = ${N(Math.max(rr, s))}`, 'There is no solution.', `x = ${N(-rr)} only`],
          explanation: `Square both sides: ${L(1, a)} = (${shift('x', b)})², so ${poly([1, -(2 * b + 1), b * b - a])} = 0 → x = ${N(rr)} or x = ${N(s)}. Check in the original: x = ${N(s)} makes the right side ${N(s - b)} < 0, but a square root can't be negative, so it's extraneous. Only x = ${N(rr)} works. ${set([rr])}`.replace(/ \d+$|  ?-?\d+$/, ''),
          check: (z) => { const m = z.match(/^x = (−?\d+) only$/); if (!m) return false; const v = numOf(m[1]); return v + a >= 0 && eqz(Math.sqrt(v + a), v - b) && !(s + a >= 0 && eqz(Math.sqrt(s + a), s - b)); },
        };
      }
      return {
        prompt: `${eq}\nWhat is the solution to the given equation?`,
        answer: N(rr), value: rr, gridOnly: true,
        distractors: [],
        explanation: `Square: ${L(1, a)} = (${shift('x', b)})² → ${poly([1, -(2 * b + 1), b * b - a])} = 0 → x = ${N(rr)} or ${N(s)}. Checking, x = ${N(s)} gives √${N(s + a)} = ${N(s - b)}, impossible, so it is extraneous. Answer: ${N(rr)}. Trap: keeping both roots after squaring.`,
        check: (z) => plug(z, (v) => v + a >= 0 && eqz(Math.sqrt(v + a), v - b)),
      };
    },
  },
  {
    id: 'nle.noRealC', diff: 3, rangeAnswer: true, pGrid: 0,
    gen: (r) => {
      const a = r.pick([1, 2, 3, 4]), b = r.nz(-6, 6) * 2;
      const crit = F(b * b, 4 * a); // no real when c > crit
      const cands: number[] = [];
      for (let c = Math.floor(crit.val()) - 12; c <= Math.ceil(crit.val()) + 12; c++) cands.push(c);
      const good = cands.filter((c) => c > crit.val() && c <= crit.val() + 6), bad = cands.filter((c) => c <= crit.val() && c >= crit.val() - 10);
      if (!good.length || bad.length < 3) return null;
      const ans = r.pick(good);
      return {
        prompt: `${poly([a, b, 0]).replace(/ $/, '')} + c = 0\nIn the given equation, c is a constant. For which of the following values of c does the equation have no real solutions?`.replace('+ c', '+ c').replace(/x \+ c/, 'x + c'),
        answer: N(ans), order: 'sort',
        distractors: r.sample(bad.filter((c) => c > crit.val() - 8), 6).map(N),
        explanation: `No real solutions when b² ${MINUS} 4ac < 0: ${b * b} ${MINUS} ${4 * a}c < 0 → c > ${N(crit)}. Only ${N(ans)} is greater than ${N(crit)}. Trap: reversing the inequality (c < ${N(crit)} gives two solutions).`,
        check: (s) => plug(s, (c) => b * b - 4 * a * c < 0),
      };
    },
  },
  {
    id: 'nle.horizTangent', diff: 3,
    gen: (r) => {
      const a = r.nz(-3, 3), h = r.int(-6, 6), k = r.int(-15, 15);
      const co3 = [a, -2 * a * h, a * h * h + k];
      return {
        prompt: `In the xy-plane, the line y = c intersects the graph of y = ${poly(co3)} at exactly one point. What is the value of c?`,
        answer: N(k), value: k,
        distractors: [N(co3[2]), N(h), N(-k), N(F(-co3[1], 2 * a))],
        explanation: `A horizontal line hits a parabola exactly once only at the vertex. The vertex x-coordinate is −b/(2a) = ${N(F(-co3[1], 2 * a))}, and y there is ${N(k)}. So c = ${N(k)}.${h !== 0 ? ` Trap: answering the y-intercept ${N(co3[2])}.` : ''} Desmos: graph it and click the vertex.`,
        check: (s) => plug(s, (c) => { const D = co3[1] ** 2 - 4 * co3[0] * (co3[2] - c); return eqz(D, 0); }),
      };
    },
  },
];

// ============================== nonlinear_functions ==============================
const EXP_CTX = [
  { what: 'The value, in dollars, of a used car', v: 't', unit: 'years after it was purchased', dec: true },
  { what: 'The number of bacteria in a sample', v: 't', unit: 'hours after the start of an experiment', dec: false },
  { what: 'The population of a town', v: 't', unit: 'years after 2010', dec: false },
  { what: 'The amount, in milligrams, of a medication in a patient\'s bloodstream', v: 'h', unit: 'hours after it was taken', dec: true },
  { what: 'The number of followers of a new social media account', v: 'w', unit: 'weeks after it was created', dec: false },
  { what: 'The mass, in grams, of a radioactive sample', v: 't', unit: 'days after it was measured', dec: true },
  { what: 'The balance, in dollars, of a savings account', v: 't', unit: 'years after it was opened', dec: false },
  { what: 'The number of fish in a lake', v: 't', unit: 'years after a stocking program began', dec: false },
];
const nlf: Template[] = [
  {
    id: 'nlf.eval', diff: 1,
    gen: (r) => {
      const a = r.nz(-5, 5), b = r.int(-9, 9), c = r.int(-12, 12), k = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]);
      const v = a * k * k + b * k + c;
      return {
        prompt: `The function f is defined by f(x) = ${poly([a, b, c])}. What is the value of f(${N(k)})?`,
        answer: N(v), value: v,
        distractors: [N(-a * k * k + b * k + c), N(a * 2 * k + b * k + c), N(a * k * k - b * k + c), N((a * k) ** 2 + b * k + c)],
        explanation: `Substitute x = ${N(k)}: ${N(a)}(${N(k)})² + ${N(b)}(${N(k)}) + ${N(c)} = ${N(a * k * k)} + ${N(b * k)} + ${N(c)} = ${N(v)}. Trap: (${N(k)})² is ${k * k}, positive — square before multiplying by ${N(a)}.`,
        check: (s) => plug(s, (x) => eqz(x, ev(poly([a, b, c]), { x: k }))),
      };
    },
  },
  {
    id: 'nlf.expEval', diff: 1,
    gen: (r) => {
      const ctx = r.pick(EXP_CTX);
      const b = ctx.dec ? r.pick([0.5, 0.9, 0.8]) : r.pick([2, 3, 1.5, 1.1]);
      const a = r.pick([100, 200, 250, 400, 500, 800, 1000, 1200, 1600, 2000, 3000]), n = r.int(2, 4);
      const v = a * b ** n;
      if (!Number.isInteger(Math.round(v * 100) / 100 * 100)) return null;
      const fx = ctx.v === 't' ? 'P' : ctx.v === 'h' ? 'M' : 'N';
      return {
        prompt: `${ctx.what} ${ctx.v} ${ctx.unit} is modeled by ${fx}(${ctx.v}) = ${big(a)}(${b})^${ctx.v}. According to the model, what is ${fx}(${n})?`,
        answer: dec(v, 2), value: Math.round(v * 100) / 100,
        distractors: [dec(a * b * n, 2), dec(a + b ** n, 2), dec((a * b) ** 1 * n, 2), dec(a * b ** (n + 1), 2), dec(a * b ** (n - 1), 2)],
        explanation: `${fx}(${n}) = ${big(a)}(${b})${sup(n)} = ${big(a)} × ${dec(b ** n, 4)} = ${dec(v, 2)}. Trap: multiplying ${b} by ${n} instead of raising it to the ${n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : n + 'th'} power.`,
        check: (s) => plug(s, (x) => approx(x, a * Math.exp(n * Math.log(b)), 1e-6)),
      };
    },
  },
  {
    id: 'nlf.expInterpret', diff: 2,
    gen: (r) => {
      const ctx = r.pick(EXP_CTX);
      const pct = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30]);
      const grow = !ctx.dec;
      const b = grow ? 1 + pct / 100 : 1 - pct / 100;
      const a = r.int(2, 60) * 50;
      const fx = 'f';
      const desc = (up: boolean, p: number) => `${cap(up ? 'increases' : 'decreases')} by ${p}% each ${unitWord(ctx.unit)}`;
      const gridAsk = r.chance(0.35);
      if (gridAsk) {
        return {
          prompt: `${ctx.what} ${ctx.v} ${ctx.unit} is modeled by ${fx}(${ctx.v}) = ${big(a)}(${dec(b, 2)})^${ctx.v}. According to the model, by what percent does the quantity ${grow ? 'increase' : 'decrease'} each ${unitWord(ctx.unit)}?`,
          answer: String(pct), value: pct, gridOnly: true, distractors: [],
          explanation: `The base is ${dec(b, 2)} = 1 ${grow ? '+' : MINUS} ${dec(pct / 100, 2)}, so the quantity ${grow ? 'increases' : 'decreases'} by ${pct}% per ${unitWord(ctx.unit)}. Trap: answering ${Math.round(b * 100)} (that's the percent ${grow ? 'of' : 'remaining'} the previous amount).`,
          check: (s) => plug(s, (x) => eqz(x, Math.abs(b - 1) * 100)),
        };
      }
      return {
        prompt: `${ctx.what} ${ctx.v} ${ctx.unit} is modeled by ${fx}(${ctx.v}) = ${big(a)}(${dec(b, 2)})^${ctx.v}. Which statement is the best interpretation of ${dec(b, 2)} in this context?`,
        answer: `The quantity ${desc(grow, pct).toLowerCase()}.`,
        distractors: [`The quantity ${desc(!grow, pct).toLowerCase()}.`, `The quantity ${desc(grow, Math.round(b * 100)).toLowerCase()}.`, `The quantity ${desc(grow, pct).toLowerCase().replace(/by \d+%/, `by ${dec(b, 2)}`).replace(/each /, 'each ')}.`, `The initial amount of the quantity is ${dec(b, 2)}.`],
        explanation: `In a(b)^${ctx.v}, b = 1 ${grow ? '+' : MINUS} r. Here ${dec(b, 2)} = 1 ${grow ? '+' : MINUS} ${dec(pct / 100, 2)}, so the quantity ${grow ? 'grows' : 'shrinks'} by ${pct}% each ${unitWord(ctx.unit)}. ${big(a)} is the initial amount. Trap: reading ${dec(b, 2)} as "${Math.round(b * 100)}%".`,
        check: (s) => { const m = s.match(/(increases|decreases) by (\d+)% each/); if (!m) return false; const sg = m[1] === 'increases' ? 1 : -1; return eqz(1 + sg * Number(m[2]) / 100, b); },
      };
    },
  },
  {
    id: 'nlf.vertexForm', diff: 2,
    gen: (r) => {
      const a = r.nz(-4, 4), h = r.int(-9, 9), k = r.int(-20, 20);
      const ask = r.pick(['ext', 'hx', 'yint'] as const);
      const val = ask === 'ext' ? k : ask === 'hx' ? h : a * h * h + k;
      const f = `f(x) = ${co(a)}(${shift('x', h)})²${plus(k)}`.replace('(x)²', 'x²');
      const q = ask === 'ext' ? `What is the ${a > 0 ? 'minimum' : 'maximum'} value of f(x)?` : ask === 'hx' ? `The graph of y = f(x) has its vertex at (p, q). What is the value of p?` : `What is the y-coordinate of the y-intercept of the graph of y = f(x)?`;
      return {
        prompt: `${f}\n${q}`,
        answer: N(val), value: val,
        distractors: [N(ask === 'ext' ? h : ask === 'hx' ? -h : k), N(ask === 'ext' ? -k : ask === 'hx' ? k : a * h + k), N(ask === 'ext' ? a * h * h + k : ask === 'hx' ? 2 * h : -a * h * h + k), N(val + 1)],
        explanation: `Vertex form a(x ${MINUS} h)² + k has vertex (h, k) = ${pair(h, k)}. ${ask === 'ext' ? `Since a = ${a} is ${a > 0 ? 'positive, the parabola opens up, so the minimum' : 'negative, the parabola opens down, so the maximum'} is k = ${N(k)}.` : ask === 'hx' ? `So p = ${N(h)}. Trap: the sign inside the parentheses is opposite of h.` : `For the y-intercept, plug in x = 0: ${N(a)}(${N(-h)})² + ${N(k)} = ${N(val)}.`}`,
        check: (s) => plug(s, (v) => { const fx = (x: number) => a * (x - h) ** 2 + k; if (ask === 'yint') return eqz(v, fx(0)); let best = 0, bx = 0; for (let x = -30; x <= 30; x += 0.5) { const y = a > 0 ? -fx(x) : fx(x); if (x === -30 || y > best) { best = y; bx = x; } } return eqz(v, ask === 'ext' ? fx(bx) : bx); }),
      };
    },
  },
  {
    id: 'nlf.buildExp', diff: 2, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick(EXP_CTX);
      const a = r.int(2, 40) * 25, per = r.pick([1, 2, 3, 4, 5, 6, 10]);
      const kind = ctx.dec ? r.pick(['half', 'pct'] as const) : r.pick(['double', 'triple', 'pct'] as const);
      const pct = r.pick([5, 10, 15, 20, 25, 40]);
      const base = kind === 'double' ? 2 : kind === 'triple' ? 3 : kind === 'half' ? 0.5 : ctx.dec ? 1 - pct / 100 : 1 + pct / 100;
      const v = ctx.v;
      const verb = kind === 'double' ? 'doubles' : kind === 'triple' ? 'triples' : kind === 'half' ? 'is cut in half' : ctx.dec ? `decreases by ${pct}%` : `increases by ${pct}%`;
      const ex = (b: number | string, e: string) => `f(${v}) = ${big(a)}(${b})^${e}`;
      const e1 = per === 1 ? v : `(${v}/${per})`;
      const ans = ex(dec(Number(base), 2), e1);
      const wrongB = kind === 'pct' ? dec(ctx.dec ? pct / 100 : pct / 100 + 0, 2) : String(per);
      return {
        prompt: `${ctx.what} is ${big(a)} at ${v} = 0 and ${verb} every ${per === 1 ? '' : per + ' '}${unitWord(ctx.unit)}${per === 1 ? '' : 's'}. Which function f models the quantity ${v} ${ctx.unit}?`,
        answer: ans,
        distractors: [ex(dec(Number(base), 2), per === 1 ? `(2${v})` : `(${per}${v})`), ex(wrongB, e1), `f(${v}) = ${big(a)} ${base > 1 ? '+' : MINUS} ${kind === 'pct' ? dec(a * pct / 100, 2) : big(a)}${per === 1 ? v : `(${v}/${per})`}`, ex(dec(kind === 'pct' ? (ctx.dec ? 1 + pct / 100 : 1 - pct / 100) : 1 / Number(base), 2), e1)],
        explanation: `Exponential model: start × (growth factor)^(number of ${per === 1 ? 'periods' : `${per}-${unitWord(ctx.unit)} periods`}). The factor is ${dec(Number(base), 2)} and the number of periods after ${v} ${unitWord(ctx.unit)}s is ${per === 1 ? v : `${v}/${per}`}. So ${ans}. Trap: writing ${per}${v} instead of ${v}/${per} in the exponent.`,
        check: (s) => { const e = rhs(s).replace(/,/g, ''); return [0, per, 2 * per, 0.5 * per].every((t) => approx(evSafe(e, { [v]: t }), a * Number(base) ** (t / per), 1e-6)); },
      };
    },
  },
  {
    id: 'nlf.zeros', diff: 2,
    gen: (r) => {
      const a = r.nz(-4, 4), p = r.int(-10, 10), q = r.int(-10, 10);
      if (p === q) return null;
      const ask = r.pick(['sum', 'vx', 'yint'] as const);
      const val = ask === 'sum' ? F(p + q) : ask === 'vx' ? F(p + q, 2) : F(a * p * q);
      const f = `f(x) = ${co(a)}(${shift('x', p)})(${shift('x', q)})`;
      return {
        prompt: `${f}\n${ask === 'sum' ? 'The graph of y = f(x) crosses the x-axis at two points. What is the sum of their x-coordinates?' : ask === 'vx' ? 'What is the x-coordinate of the vertex of the graph of y = f(x)?' : 'The graph of y = f(x) crosses the y-axis at (0, b). What is the value of b?'}`,
        answer: N(val), value: val,
        distractors: [N(val.neg()), N(ask === 'sum' ? F(p * q) : ask === 'vx' ? F(p + q) : F(p * q)), N(ask === 'yint' ? F(-a * p * q).add(a) : F(p - q, ask === 'vx' ? 2 : 1)), N(val.add(1))],
        explanation: `The zeros are x = ${N(p)} and x = ${N(q)} (set each factor to 0). ${ask === 'sum' ? `Sum: ${N(p + q)}.` : ask === 'vx' ? `The vertex is halfway between the zeros: (${N(p)} + ${N(q)})/2 = ${N(val)}.` : `At x = 0: ${N(a)}(${N(-p)})(${N(-q)}) = ${N(val)}.`} Trap: signs — the factor (x ${MINUS} ${N(p)}) gives the zero x = ${N(p)}.`,
        check: (s) => plug(s, (v) => { const fx = (x: number) => a * (x - p) * (x - q); const zs: number[] = []; for (let x = -20; x <= 20; x++) if (fx(x) === 0) zs.push(x); return eqz(v, ask === 'sum' ? zs[0] + zs[1] : ask === 'vx' ? (zs[0] + zs[1]) / 2 : fx(0)); }),
      };
    },
  },
  {
    id: 'nlf.composition', diff: 2,
    gen: (r) => {
      const a = r.int(-9, 9), b = r.nz(-5, 5), c = r.int(-8, 8), k = r.int(-4, 5);
      const fS = r.chance(0.5) ? `x² ${a >= 0 ? '+ ' + a : MINUS + ' ' + -a}`.replace(/ \+ 0$/, '') : `${co(2)}x² ${a >= 0 ? '+ ' + a : MINUS + ' ' + -a}`;
      const f = (x: number) => ev(fS, { x });
      const g = (x: number) => b * x + c;
      const order = r.chance(0.5) ? 'fg' : 'gf';
      const val = order === 'fg' ? f(g(k)) : g(f(k));
      return {
        prompt: `The functions f and g are defined by f(x) = ${fS} and g(x) = ${L(b, c)}. What is the value of ${order === 'fg' ? `f(g(${N(k)}))` : `g(f(${N(k)}))`}?`,
        answer: N(val), value: val,
        distractors: [N(order === 'fg' ? g(f(k)) : f(g(k))), N(f(k) * g(k)), N(f(k) + g(k)), N(val + b)],
        explanation: `Work inside out. ${order === 'fg' ? `g(${N(k)}) = ${N(g(k))}, then f(${N(g(k))}) = ${N(val)}.` : `f(${N(k)}) = ${N(f(k))}, then g(${N(f(k))}) = ${N(val)}.`} Trap: applying the functions in the wrong order.`,
        check: (s) => plug(s, (v) => eqz(v, order === 'fg' ? evSafe(fS, { x: b * k + c }) : b * evSafe(fS, { x: k }) + c)),
      };
    },
  },
  {
    id: 'nlf.growthType', diff: 2, pGrid: 0,
    gen: (r) => {
      const kind = r.pick(['lin+', 'lin-', 'exp+', 'exp-'] as const);
      const x0 = 0, xs = [0, 1, 2, 3, 4].map((i) => x0 + i);
      let ys: number[];
      if (kind === 'lin+') { const s = r.int(3, 20), b = r.int(5, 50); ys = xs.map((x) => b + s * x); }
      else if (kind === 'lin-') { const s = r.int(3, 20), b = r.int(100, 200); ys = xs.map((x) => b - s * x); }
      else if (kind === 'exp+') { const b = r.pick([2, 3]), a = r.int(2, 12); ys = xs.map((x) => a * b ** x); }
      else { const a = r.pick([256, 625, 1296, 4096, 810, 1024]); const b = a === 625 ? 0.2 : a === 1296 ? 1 / 6 : a === 810 ? 1 / 3 : 0.5; ys = xs.map((x) => a * b ** x); if (!ys.every(Number.isInteger)) return null; }
      const labels = { 'lin+': 'Increasing linear', 'lin-': 'Decreasing linear', 'exp+': 'Increasing exponential', 'exp-': 'Decreasing exponential' };
      return {
        prompt: `The table shows values of x and the corresponding values of y for a function. Which of the following best describes the relationship between x and y?`,
        table: { headers: ['x', 'y'], rows: xs.map((x, i) => [String(x), big(ys[i])]) },
        answer: labels[kind], order: 'keep',
        distractors: Object.values(labels).filter((z) => z !== labels[kind]),
        explanation: `Check differences and ratios between consecutive y-values. ${kind.startsWith('lin') ? `The difference is constant (${N(ys[1] - ys[0])}), so it is linear.` : `The ratio is constant (${dec(ys[1] / ys[0], 4)}), so it is exponential.`} It is ${kind.endsWith('+') ? 'increasing' : 'decreasing'}. Trap: calling any curve-like growth "linear" — test the ratio.`,
        check: (s) => { const d = ys.slice(1).map((y, i) => y - ys[i]), q = ys.slice(1).map((y, i) => y / ys[i]); const lin = d.every((v) => v === d[0]), exp = q.every((v) => approx(v, q[0])); const up = ys[1] > ys[0]; const truth = lin ? (up ? labels['lin+'] : labels['lin-']) : exp ? (up ? labels['exp+'] : labels['exp-']) : ''; return s === truth; },
      };
    },
  },
  {
    id: 'nlf.stdVertex', diff: 3,
    gen: (r) => {
      const a = r.nz(-3, 3), h = F(r.int(-8, 8), r.pick([1, 1, 2])), k = r.int(-20, 20);
      const B = h.mul(-2 * a), C = h.mul(h).mul(a).add(k);
      if (!B.isInt() || !C.isInt()) return null;
      const co3 = [a, B.n, C.n];
      const factorForm = r.chance(0.3) && a === 1;
      const ask = r.pick(['ext', 'vx'] as const);
      const val = ask === 'ext' ? F(k) : h;
      return {
        prompt: `The function f is defined by f(x) = ${poly(co3)}. ${ask === 'ext' ? `What is the ${a > 0 ? 'minimum' : 'maximum'} value of f(x)?` : `For what value of x does f(x) reach its ${a > 0 ? 'minimum' : 'maximum'}?`}`,
        answer: N(val), value: val,
        distractors: [N(ask === 'ext' ? F(C) : h.neg()), N(ask === 'ext' ? h : F(k)), N(ask === 'ext' ? F(-k) : B.div(a)), N(val.add(1))],
        explanation: `The vertex is at x = −b/(2a) = ${N(B.neg())}/${N(2 * a)} = ${N(h)}. ${ask === 'ext' ? `f(${N(h)}) = ${N(k)}, so the ${a > 0 ? 'minimum' : 'maximum'} value is ${N(k)}.` : ''} Trap: giving the y-intercept ${N(C)} or the wrong coordinate. Desmos: graph f and click the vertex — fastest route.`,
        check: (s) => plug(s, (v) => { const fx = (x: number) => pe(co3, x); let bx = -40, by = a > 0 ? Infinity : -Infinity; for (let x = -40; x <= 40; x += 0.5) { const y = fx(x); if (a > 0 ? y < by : y > by) { by = y; bx = x; } } return eqz(v, ask === 'ext' ? by : bx); }),
      };
      void factorForm;
    },
  },
  {
    id: 'nlf.paramPoints', diff: 3,
    gen: (r) => {
      const a = r.nz(-5, 5), c = r.int(-20, 20), p = r.int(1, 4); let q = r.int(1, 6); if (q === p) q = p + 2;
      const fp = a * p * p + c, fq = a * q * q + c;
      const t = r.int(-6, 7);
      const ask = r.chance(0.5) ? 'ft' : 'c';
      const val = ask === 'ft' ? a * t * t + c : c;
      return {
        prompt: `The function f is defined by f(x) = ax² + c, where a and c are constants. If f(${p}) = ${N(fp)} and f(${q}) = ${N(fq)}, what is the value of ${ask === 'ft' ? `f(${N(t)})` : 'c'}?`,
        answer: N(val), value: val,
        distractors: [N(ask === 'ft' ? a * t + c : a), N(ask === 'ft' ? a * t * t - c : fp), N(-val), N(val + a)],
        explanation: `Subtract the equations: a(${q * q} ${MINUS} ${p * p}) = ${N(fq)} ${MINUS} ${N(fp)} → ${q * q - p * p}a = ${N(fq - fp)} → a = ${N(a)}. Then c = ${N(fp)} ${MINUS} ${N(a)}(${p * p}) = ${N(c)}. ${ask === 'ft' ? `f(${N(t)}) = ${N(a)}(${t * t}) + ${N(c)} = ${N(val)}.` : ''} Desmos: regression with the two points (y₁ ~ ax₁² + c) also works.`,
        check: (s) => plug(s, (v) => { const aa = (fq - fp) / (q * q - p * p), cc = fp - aa * p * p; return eqz(v, ask === 'ft' ? aa * t * t + cc : cc); }),
      };
    },
  },
  {
    id: 'nlf.expRewrite', diff: 3, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick(EXP_CTX.filter((c) => !c.dec));
      const v = ctx.v;
      const a = r.int(2, 40) * 50;
      const variant = r.int(0, 1);
      if (variant === 0) {
        // f(t) = a(b²)^t → a(b)^(2t)  per half-period
        const b = r.pick([1.1, 1.2, 1.3, 1.5, 1.05]);
        const b2 = Math.round(b * b * 10000) / 10000;
        const e = (x: string, ex: string) => `f(${v}) = ${big(a)}(${x})^(${ex})`;
        return {
          prompt: `${ctx.what} ${v} ${ctx.unit} is modeled by f(${v}) = ${big(a)}(${dec(b2, 4)})^${v}. Which equivalent function shows the growth factor for every half ${unitWord(ctx.unit)}?`,
          answer: e(dec(b, 2), `2${v}`),
          distractors: [e(dec(b, 2), `${v}/2`), e(dec(b2 / 2, 4), `2${v}`), e(dec(b2 * b2, 4), `${v}/2`), e(dec(b2, 4), `2${v}`)],
          explanation: `${dec(b2, 4)} = (${dec(b, 2)})², so ${big(a)}(${dec(b2, 4)})^${v} = ${big(a)}(${dec(b, 2)})^(2${v}). There are 2${v} half-${unitWord(ctx.unit)}s in ${v} ${unitWord(ctx.unit)}s, so the factor per half ${unitWord(ctx.unit)} is ${dec(b, 2)} (a ${dec((b - 1) * 100, 1)}% increase). Trap: dividing the factor by 2.`,
          check: (s) => [0, 1, 2.5, 4].every((t) => approx(evSafe(rhs(s).replace(/,/g, ''), { [v]: t }), a * b2 ** t, 1e-6)),
        };
      }
      // monthly → yearly: g(m) = a(1+r)^m with m months; yearly factor (1+r)^12
      const rr = r.pick([1, 2, 3]) / 100;
      const e = (x: string, ex: string) => `P(y) = ${big(a)}(${x})^(${ex})`;
      return {
        prompt: `An account balance grows by ${dec(rr * 100)}% each month, starting at ${money(a)}. Which function gives the balance P(y), in dollars, after y years?`,
        answer: e(dec(1 + rr, 2), '12y'),
        distractors: [e(dec(1 + rr * 12, 2), 'y'), e(dec(1 + rr, 2), 'y/12'), e(dec(1 + rr, 2), 'y'), e(dec(1 + rr * 12, 2), '12y')],
        explanation: `Each month multiplies the balance by ${dec(1 + rr, 2)}. In y years there are 12y months, so P(y) = ${big(a)}(${dec(1 + rr, 2)})^(12y). Trap: using ${dec(rr * 1200)}% per year — compounding monthly gives more than simple multiplication by 12.`,
        check: (s) => [0, 1, 0.5, 2].every((t) => approx(evSafe(rhs(s).replace(/,/g, ''), { y: t }), a * (1 + rr) ** (12 * t), 1e-6)),
      };
    },
  },
  {
    id: 'nlf.transform', diff: 3,
    gen: (r) => {
      const a = r.nz(-3, 3), h = r.int(-7, 7), k = r.int(-12, 12), c = r.nz(-6, 6), d = r.nz(-9, 9);
      // f(x) = a(x − h)² + k ; g(x) = f(x + c) + d → vertex (h − c, k + d)
      const ask = r.chance(0.5) ? 'x' : 'y';
      const val = ask === 'x' ? h - c : k + d;
      return {
        prompt: `The function f is defined by f(x) = ${co(a)}(${shift('x', h)})²${plus(k)}. The function g is defined by g(x) = f(${L(1, c)})${plus(d)}. In the xy-plane, the graph of y = g(x) has its vertex at (p, q). What is the value of ${ask === 'x' ? 'p' : 'q'}?`.replace('(x)²', 'x²'),
        answer: N(val), value: val,
        distractors: [N(ask === 'x' ? h + c : k - d), N(ask === 'x' ? h : k), N(ask === 'x' ? h + d : k + c), N(-val)],
        explanation: `f has vertex ${pair(h, k)}. Replacing x with x ${c > 0 ? '+ ' + c : MINUS + ' ' + -c} shifts the graph ${c > 0 ? 'LEFT' : 'RIGHT'} ${Math.abs(c)}; adding ${N(d)} shifts it ${d > 0 ? 'up' : 'down'} ${Math.abs(d)}. New vertex: ${pair(h - c, k + d)}. Trap: x + c moves the graph left, not right.`,
        check: (s) => plug(s, (v) => { const g = (x: number) => a * (x + c - h) ** 2 + k + d; let bx = 0, by = a > 0 ? Infinity : -Infinity; for (let x = -30; x <= 30; x += 0.5) { const y = g(x); if (a > 0 ? y < by : y > by) { by = y; bx = x; } } return eqz(v, ask === 'x' ? bx : by); }),
      };
    },
  },
  {
    id: 'nlf.factorThm', diff: 3, pGrid: 0,
    gen: (r) => {
      const roots = r.sample([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], 3);
      const lead = r.pick([1, 1, 2]);
      const [p, q, s0] = roots;
      const co4 = [lead, -lead * (p + q + s0), lead * (p * q + p * s0 + q * s0), -lead * p * q * s0];
      if (r.chance(0.5)) {
        const ansRoot = r.pick(roots);
        const fac = (k: number) => shift('x', k);
        const bad = [-ansRoot, ...[-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].filter((k) => !roots.includes(k) && k !== -ansRoot)];
        return {
          prompt: `p(x) = ${poly(co4)}\nWhich of the following is a factor of p(x)?`,
          answer: fac(ansRoot),
          distractors: r.sample(bad.slice(1), 2).concat([-ansRoot]).map(fac),
          explanation: `x ${MINUS} k is a factor exactly when p(k) = 0. p(${N(ansRoot)}) = 0, so ${fac(ansRoot)} is a factor. Trap: (x + ${Math.abs(ansRoot)}) vs (x ${MINUS} ${Math.abs(ansRoot)}) — the zero is the number that makes the factor 0. Desmos: graph p and read its x-intercepts.`,
          check: (s) => { const m = s.replace(/−/g, '-').match(/^x ([+-]) (\d+)$/) ; if (!m) return s === 'x' && pe(co4, 0) === 0; const k = (m[1] === '-' ? 1 : -1) * Number(m[2]); return pe(co4, k) === 0; },
        };
      }
      // remainder statement
      const k = r.nz(-4, 4), Rv = pe(co4, k);
      if (Rv === 0) return null;
      const stmt = (kk: number, rv: number) => `When p(x) is divided by ${shift('x', kk)}, the remainder is ${N(rv)}.`;
      return {
        prompt: `For the polynomial p, p(${N(k)}) = ${N(Rv)}. Which statement must be true?`,
        answer: stmt(k, Rv),
        distractors: [stmt(-k, Rv), `${shift('x', k)} is a factor of p(x).`, `${shift('x', Rv)} is a factor of p(x).`, stmt(Rv, k)],
        explanation: `Remainder Theorem: the remainder when p(x) is divided by (x ${MINUS} k) is p(k). Since p(${N(k)}) = ${N(Rv)}, dividing by ${shift('x', k)} leaves remainder ${N(Rv)}. It's not a factor because p(${N(k)}) ≠ 0.`,
        check: (s) => { const m = s.replace(/−/g, '-').match(/^When p\(x\) is divided by x ([+-]) (\d+), the remainder is (-?\d+)\.$/); if (!m) return false; const kk = (m[1] === '-' ? 1 : -1) * Number(m[2]); return kk === k && Number(m[3]) === Rv; },
      };
    },
  },
  {
    id: 'nlf.expTable', diff: 3,
    gen: (r) => {
      const a = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 50]), b = r.pick([2, 3, 4, 0.5, 1.5]);
      const xs = r.chance(0.5) ? [0, 2] : [1, 3];
      const ys = xs.map((x) => a * b ** x);
      const t = r.pick([4, 5, xs[1] + 1, -1]);
      const val = a * b ** t;
      if (!Number.isInteger(val * 8) || val > 99999 || ys.some((y) => !Number.isInteger(y * 4))) return null;
      return {
        prompt: `For the exponential function f, f(x) = a·b^x, where a and b are positive constants. If f(${xs[0]}) = ${dec(ys[0], 3)} and f(${xs[1]}) = ${dec(ys[1], 3)}, what is the value of f(${N(t)})?`,
        answer: dec(val, 3), value: val,
        distractors: [dec(ys[1] + (ys[1] - ys[0]) / 2 * (t - xs[1]), 3), dec(a * b * t, 3), dec(val * b, 3), dec(val / b, 3)],
        explanation: `From x = ${xs[0]} to x = ${xs[1]} the output is multiplied by ${dec(ys[1] / ys[0], 4)} = b², so b = ${dec(b, 3)}. Then a = ${dec(a, 3)}, and f(${N(t)}) = ${a}(${dec(b, 3)})^${N(t)} = ${dec(val, 3)}. Trap: treating it as linear (adding the same amount each step).`,
        check: (s) => plug(s, (v) => { const bb = Math.sqrt(ys[1] / ys[0]), aa = ys[0] / bb ** xs[0]; return approx(v, aa * bb ** t, 1e-9); }),
      };
    },
  },
];
function unitWord(u: string) {
  const m = u.match(/^(year|hour|day|week|minute|month)s?/);
  return m ? m[1] : 'period';
}

export const ADVANCED: SkillDef[] = [
  { skill: 'equivalent_expressions', domain: 'advanced_math', abbr: 'eqx', count: 280, templates: eqx },
  { skill: 'nonlinear_equations', domain: 'advanced_math', abbr: 'nle', count: 300, templates: nle },
  { skill: 'nonlinear_functions', domain: 'advanced_math', abbr: 'nlf', count: 300, templates: nlf },
];
void rad; void simpRad; void name; void rel; void gcd; void dec;
