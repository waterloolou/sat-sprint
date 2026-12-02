import {
  F, Frac, Rng, SkillDef, Template, approx, big, cap, co, dec, eqz, ev, evSafe, fmt, money, name, names,
  numOf, pair, pairOf, plug, plus, rel, relSafe, rhs, sameFn, terms, xv, MINUS,
} from '../lib';

const L = (a: number | Frac, b: number | Frac, v = 'x') => terms([[a, v], [b, '']]);
const T2 = (a: number | Frac, b: number | Frac) => terms([[a, 'x'], [b, 'y']]);
const sm = (s: string) => s; // marker for readability
const okFrac = (f: Frac, maxD = 12, maxN = 999) => f.d <= maxD && Math.abs(f.n) <= maxN;
const N = (v: number | Frac) => fmt(v);

// ============================== linear_eq_one_var ==============================
const le1: Template[] = [
  {
    id: 'le1.basic', diff: 1,
    gen: (r) => {
      const a = r.int(2, 9), x = r.int(-12, 15), b = r.nz(-25, 25), c = a * x + b;
      const eq = `${L(a, b)} = ${N(c)}`;
      const prompt = r.pick([
        `If ${eq}, what is the value of x?`,
        `What value of x satisfies the equation ${eq}?`,
        `${N(c)} = ${L(a, b)}\nWhat is the solution to the given equation?`,
      ]);
      return {
        prompt, answer: N(x), value: x,
        distractors: [N(F(c + b, a)), N(c - b), N(F(c, a).sub(b)), N(-x)],
        explanation: `${b > 0 ? 'Subtract ' + b + ' from' : 'Add ' + -b + ' to'} both sides: ${a}x = ${N(c - b)}. Divide by ${a}: x = ${N(x)}. Trap: moving ${N(Math.abs(b))} with the wrong sign gives ${N(F(c + b, a))}. Check fast: ${a}(${N(x)})${plus(b)} = ${N(c)}.`,
        check: (s) => plug(s, (v) => eqz(a * v + b, c)),
      };
    },
  },
  {
    id: 'le1.both', diff: 1,
    gen: (r) => {
      let a = r.int(2, 12), c = r.int(2, 12);
      if (a === c) c = a + r.int(1, 4);
      const x = r.int(-10, 10), b = r.nz(-30, 30), d = a * x + b - c * x;
      const eq = `${L(a, b)} = ${L(c, d)}`;
      return {
        prompt: r.pick([`${eq}\nWhat value of x is the solution to the given equation?`, `If ${eq}, what is the value of x?`]),
        answer: N(x), value: x,
        distractors: [N(F(d - b, a + c)), N(F(b - d, a - c)), N(F(d + b, a - c)), N(-x)],
        explanation: `Collect x-terms on one side: ${N(a - c)}x = ${N(d - b)}, so x = ${N(x)}. Trap: adding ${c}x instead of subtracting it gives ${N(F(d - b, a + c))}. Desmos: graph both sides and read the x-coordinate of the intersection.`,
        check: (s) => plug(s, (v) => eqz(a * v + b, c * v + d)),
      };
    },
  },
  {
    id: 'le1.paren', diff: 1,
    gen: (r) => {
      const a = r.int(2, 8), b = r.nz(-9, 9), x = r.int(-8, 12), e = r.nz(-15, 15), c = a * (x + b) + e;
      const eq = `${a}(${L(1, b)})${plus(e)} = ${N(c)}`;
      return {
        prompt: `${eq}\nWhat is the value of x?`,
        answer: N(x), value: x,
        distractors: [N(F(c - e - b, a)), N(F(c - e, a).add(b)), N(F(c + e, a).sub(b)), N(x + b)],
        explanation: `${e > 0 ? 'Subtract' : 'Add'} ${Math.abs(e)}: ${a}(${L(1, b)}) = ${N(c - e)}. Divide by ${a}: ${L(1, b)} = ${N(F(c - e, a))}. So x = ${N(x)}. Trap: forgetting to distribute ${a} to the ${N(b)} gives ${N(F(c - e - b, a))}.`,
        check: (s) => plug(s, (v) => eqz(a * (v + b) + e, c)),
      };
    },
  },
  {
    id: 'le1.fee', diff: 1,
    gen: (r) => {
      const ctx = r.pick([
        ['A kayak rental shop', 'hour', 'hours', 'rented a kayak'],
        ['A moving company', 'mile driven', 'miles', 'hired the movers'],
        ['A tutoring service', 'session', 'sessions', 'signed up'],
        ['A print shop', 'poster', 'posters', 'placed an order'],
        ['A dog-walking service', 'walk', 'walks', 'booked walks'],
        ['An electrician', 'hour of labor', 'hours', 'hired the electrician'],
        ['A climbing gym', 'visit', 'visits', 'joined'],
        ['A food truck caterer', 'guest', 'guests', 'booked an event'],
        ['A bike-share program', 'ride', 'rides', 'signed up'],
      ]);
      const f = r.int(2, 16) * 5, rate = r.int(4, 35), n = r.int(2, 24), T = f + rate * n;
      const who = name(r);
      return {
        prompt: `${ctx[0]} charges a one-time fee of ${money(f)} plus ${money(rate)} per ${ctx[1]}. ${who} ${ctx[3]} and was charged a total of ${money(T)}. For how many ${ctx[2]} was ${who} charged?`,
        answer: String(n), value: n,
        distractors: [dec(T / rate, 2), dec((T + f) / rate, 2), String(T - f), String(n + 1)],
        explanation: `Write ${f} + ${rate}n = ${T}. Subtract the fee: ${rate}n = ${T - f}, so n = ${n}. Trap: dividing the whole bill by ${rate} ignores the one-time fee.`,
        check: (s) => plug(s, (v) => eqz(f + rate * v, T)),
      };
    },
  },
  {
    id: 'le1.exprValue', diff: 2,
    gen: (r) => {
      const a = r.int(2, 7), x = r.int(-6, 9), b = r.nz(-12, 12), c = a * x + b;
      const k = r.pick([2, 3, 4, 5, -2]);
      const m = r.chance(0.5) ? 0 : r.nz(-9, 9);
      const target = `${L(k * a, k * b)}${m ? plus(m) : ''}`;
      // simplify displayed target: combine constants
      const shown = L(k * a, k * b + m);
      const val = k * c + m;
      return {
        prompt: r.pick([`If ${L(a, b)} = ${N(c)}, what is the value of ${shown}?`, `Given that ${L(a, b)} = ${N(c)}, what is the value of ${shown}?`]),
        answer: N(val), value: val,
        distractors: [N(x), N(c), N(k * c), N(k * x + m), N(val + k)],
        explanation: `Notice ${shown} = ${k}(${L(a, b)})${m ? plus(m) : ''}. So its value is ${k}(${N(c)})${m ? plus(m) : ''} = ${N(val)}. (Solving gives x = ${N(x)} first, which also works but is slower.) Trap: stopping at x = ${N(x)}.`,
        check: (s) => plug(s, (v) => { const xx = (c - b) / a; return eqz(v, k * a * xx + k * b + m); }),
      };
      void target;
    },
  },
  {
    id: 'le1.fractions', diff: 2,
    gen: (r) => {
      if (r.chance(0.5)) {
        // (x + p)/q = (x − t)/s
        const q = r.int(2, 6); let s = r.int(2, 7); if (s === q) s++;
        const p = r.nz(-9, 9), t = r.nz(-9, 9);
        const x = F(-q * t - s * p, s - q);
        if (!okFrac(x, 6)) return null;
        const eq = `(${L(1, p)})/${q} = (${L(1, -t)})/${s}`;
        return {
          prompt: `${eq}\nWhat value of x satisfies the equation?`,
          answer: N(x), value: x,
          distractors: [N(F(q * t - s * p, s - q)), N(F(-q * t - s * p, s + q)), N(F(-t - p, s - q)), N(x.neg())],
          explanation: `Cross-multiply: ${s}(${L(1, p)}) = ${q}(${L(1, -t)}), so ${L(s, s * p)} = ${L(q, -q * t)}. Then ${N(s - q)}x = ${N(-q * t - s * p)} and x = ${N(x)}. Trap: dropping the negative on ${MINUS}${Math.abs(t)}·${q}.`,
          check: (z) => plug(z, (v) => eqz((v + p) / q, (v - t) / s)),
        };
      }
      // x/a + x/b = c
      const a = r.int(2, 6); let b = r.int(2, 8); if (b === a) b++;
      const xm = r.int(1, 6) * (a * b) / ((a * b) % 1 === 0 ? 1 : 1);
      const x = F(xm), c = x.div(a).add(x.div(b));
      if (!okFrac(c, 12)) return null;
      return {
        prompt: `If x/${a} + x/${b} = ${N(c)}, what is the value of x?`,
        answer: N(x), value: x,
        distractors: [N(c.mul(a + b)), N(c.mul(a * b)), N(c.mul(F(a + b, 2))), N(c.mul(a * b).div(a + b + 1))],
        explanation: `Multiply every term by ${a * b} (or the LCD): ${b}x + ${a}x = ${N(c.mul(a * b))}, so ${a + b}x = ${N(c.mul(a * b))} and x = ${N(x)}. Trap: adding the fractions as x/${a + b}.`,
        check: (z) => plug(z, (v) => eqz(v / a + v / b, c.val())),
      };
    },
  },
  {
    id: 'le1.distribute', diff: 2,
    gen: (r) => {
      const a = r.int(2, 6), b = r.int(2, 5), c = r.nz(-8, 8), d = r.nz(-12, 12), e = r.int(2, 9), f = r.nz(-8, 8), g = r.nz(-15, 15);
      if (a * b === e) return null;
      const x = F(e * f + g + a * c + d, a * b - e);
      if (!okFrac(x, 1, 40)) return null;
      const eq = `${a}(${L(b, -c)})${plus(-d)} = ${e}(${L(1, f)})${plus(g)}`;
      return {
        prompt: `${eq}\nWhat is the solution to the given equation?`,
        answer: N(x), value: x,
        distractors: [N(F(e * f + g + a * c + d, a * b + e)), N(F(e * f + g + c + d, a * b - e)), N(F(f + g + a * c + d, a * b - e)), N(x.neg())],
        explanation: `Distribute: ${L(a * b, -a * c - d)} = ${L(e, e * f + g)}. Move terms: ${N(a * b - e)}x = ${N(e * f + g + a * c + d)}, so x = ${N(x)}. Trap: distributing ${e} only to x and not to ${N(f)}. Desmos: graph y = left side and y = right side and find the intersection.`,
        check: (s) => plug(s, (v) => eqz(a * (b * v - c) - d, e * (v + f) + g)),
      };
    },
  },
  {
    id: 'le1.plans', diff: 2,
    gen: (r) => {
      const ctx = r.pick([
        ['gym', 'membership', 'month', 'months', 'a sign-up fee'],
        ['phone carrier', 'plan', 'month', 'months', 'an activation fee'],
        ['car rental company', 'rental', 'mile', 'miles', 'a base charge'],
        ['streaming service', 'subscription', 'month', 'months', 'a setup fee'],
        ['music school', 'lesson package', 'lesson', 'lessons', 'a registration fee'],
        ['parking garage', 'pass', 'day', 'days', 'a startup fee'],
      ]);
      const r2 = r.int(3, 20), r1 = r2 + r.int(2, 15), n = r.int(3, 30), f1 = r.int(0, 10) * 5, f2 = f1 + (r1 - r2) * n;
      const [A, B] = ['A', 'B'];
      return {
        prompt: `A ${ctx[0]} offers two ${ctx[1]} options. Option ${A} has ${ctx[4]} of ${money(f1)} plus ${money(r1)} per ${ctx[2]}. Option ${B} has ${ctx[4]} of ${money(f2)} plus ${money(r2)} per ${ctx[2]}. For how many ${ctx[3]} will the two options cost the same total amount?`,
        answer: String(n), value: n,
        distractors: [dec((f2 - f1) / (r1 + r2), 2), String(f2 - f1), dec((f2 + f1) / (r1 - r2), 2), String(n * 2)],
        explanation: `Set the totals equal: ${f1} + ${r1}n = ${f2} + ${r2}n. Then ${r1 - r2}n = ${f2 - f1}, so n = ${n}. Trap: adding the rates (${r1 + r2}) instead of subtracting them. Desmos: graph y = ${f1} + ${r1}x and y = ${f2} + ${r2}x and click the intersection.`,
        check: (s) => plug(s, (v) => eqz(f1 + r1 * v, f2 + r2 * v)),
      };
    },
  },
  {
    id: 'le1.consec', diff: 2,
    gen: (r) => {
      const kind = r.pick(['integers', 'even integers', 'odd integers'] as const);
      const k = r.pick([3, 4, 5]);
      const step = kind === 'integers' ? 1 : 2;
      let first = r.int(-20, 60);
      if (kind === 'even integers' && first % 2 !== 0) first++;
      if (kind === 'odd integers' && Math.abs(first % 2) !== 1) first++;
      const vals = Array.from({ length: k }, (_, i) => first + i * step), S = vals.reduce((a, b) => a + b, 0);
      const askLeast = r.chance(0.5);
      const ans = askLeast ? first : vals[k - 1];
      return {
        prompt: `The sum of ${k} consecutive ${kind} is ${N(S)}. What is the ${askLeast ? 'least' : 'greatest'} of these ${kind}?`,
        answer: N(ans), value: ans,
        distractors: [N(askLeast ? vals[k - 1] : first), N(vals[Math.floor(k / 2)]), N(Math.round(S / k)), N(ans + step)],
        explanation: `Let the least be n: n + (n + ${step}) + … = ${k}n + ${step * (k * (k - 1)) / 2} = ${N(S)}, so n = ${N(first)}. The ${kind} are ${vals.map(N).join(', ')}, so the answer is ${N(ans)}. Shortcut: the average ${N(F(S, k))} is the middle value. Trap: giving the ${askLeast ? 'greatest' : 'least'} one.`,
        check: (s) => plug(s, (v) => { const seq = askLeast ? Array.from({ length: k }, (_, i) => v + i * step) : Array.from({ length: k }, (_, i) => v - i * step); return Number.isInteger(v) && eqz(seq.reduce((a, b) => a + b, 0), S) && (step === 1 || Math.abs(v % 2) === (kind === 'odd integers' ? 1 : 0)); }),
      };
    },
  },
  {
    id: 'le1.solutions', diff: 2, pGrid: 0,
    gen: (r) => {
      const a = r.int(2, 7), b = r.nz(-6, 6), c = r.nz(-10, 10);
      const kind = r.pick(['one', 'none', 'inf'] as const);
      const dco = kind === 'one' ? a + r.nz(-3, 3) : a;
      const e = kind === 'inf' ? a * b + c : kind === 'none' ? a * b + c + r.nz(-6, 6) : r.int(-20, 20);
      if (dco <= 0) return null;
      // display right side partly factored for variety
      const right = r.chance(0.5) ? L(dco, e) : `${L(dco - 1, e)} + x`;
      if (dco - 1 === 0) return null;
      const eq = `${a}(${L(1, b)})${plus(c)} = ${right}`;
      const labels = { one: 'Exactly one solution', none: 'No solution', inf: 'Infinitely many solutions' };
      const ans = labels[kind];
      const lhs = (x: number) => a * (x + b) + c, rr = (x: number) => dco * x + e;
      return {
        prompt: `${eq}\nHow many solutions does the given equation have?`,
        answer: ans, order: 'keep',
        distractors: [labels.one, labels.none, labels.inf, 'Exactly two solutions'].filter((x) => x !== ans),
        explanation: `Simplify the left side: ${L(a, a * b + c)}. The right side is ${L(dco, e)}. ${kind === 'one' ? `The x-coefficients differ (${a} vs ${dco}), so there is exactly one solution.` : kind === 'none' ? `Same x-coefficient (${a}) but different constants (${N(a * b + c)} vs ${N(e)}): the lines are parallel, so no solution.` : `Both sides are identical, so every x works: infinitely many solutions.`} Rule: same slope + same constant = infinite; same slope + different constant = none.`,
        check: (s) => {
          const slope = lhs(1) - lhs(0) - (rr(1) - rr(0)), k0 = lhs(0) - rr(0);
          const truth = slope !== 0 ? labels.one : k0 === 0 ? labels.inf : labels.none;
          return s === truth;
        },
      };
    },
  },
  {
    id: 'le1.noSolK', diff: 3,
    gen: (r) => {
      const variant = r.int(0, 2);
      if (variant === 0) {
        // k(x + p) = m x + q, no solution => k = m, m p != q
        const m = r.int(2, 9), p = r.nz(-7, 7); let q = r.nz(-20, 20); if (m * p === q) q += 1;
        return {
          prompt: `In the equation k(${L(1, p)}) = ${L(m, q)}, k is a constant. The equation has no solution. What is the value of k?`,
          answer: N(m), value: m,
          distractors: [N(-m), N(F(q, p)), N(m + 1), N(q - p)],
          explanation: `Distribute: kx ${p < 0 ? MINUS : '+'} ${Math.abs(p)}k = ${L(m, q)}. No solution means the x-coefficients match but the constants don't: k = ${m}, and then ${p}k = ${N(m * p)} ≠ ${N(q)}. ✔ Trap: setting the constants equal (that would be for infinitely many solutions).`,
          check: (s) => plug(s, (k) => eqz(k, m) && !eqz(k * p, q)),
        };
      }
      if (variant === 1) {
        // (k − a)x + b = c x + d, no solution => k = a + c
        const a0 = r.int(1, 9), c = r.int(2, 9), b = r.nz(-12, 12); let d = r.nz(-12, 12); if (d === b) d++;
        return {
          prompt: `(k ${MINUS} ${a0})x${plus(b)} = ${L(c, d)}\nIn the given equation, k is a constant. If the equation has no solution, what is the value of k?`,
          answer: N(a0 + c), value: a0 + c,
          distractors: [N(c - a0), N(c), N(a0 * c), N(a0 + c + 1)],
          explanation: `No solution happens when the x-coefficients are equal and the constants differ. So k ${MINUS} ${a0} = ${c}, giving k = ${a0 + c}. The constants ${N(b)} and ${N(d)} differ, so it truly has no solution. Trap: k = ${c} forgets the ${MINUS}${a0}.`,
          check: (s) => plug(s, (k) => eqz(k - a0, c) && b !== d),
        };
      }
      // a x + b(x − p) = K x + q  ; unknown K
      const a = r.int(2, 8), b = r.int(2, 6), p = r.nz(-6, 6); let q = r.nz(-25, 25); if (q === -b * p) q++;
      return {
        prompt: `${a}x + ${b}(${L(1, -p)}) = kx${plus(q)}\nIn the given equation, k is a constant. For what value of k does the equation have no solution?`,
        answer: N(a + b), value: a + b,
        distractors: [N(a), N(a * b), N(a + b * p), N(a - b)],
        explanation: `Left side simplifies to ${L(a + b, -b * p)}. For no solution, match the x-coefficient (k = ${a + b}) while constants differ (${N(-b * p)} ≠ ${N(q)}). Trap: forgetting to combine ${a}x and ${b}x.`,
        check: (s) => plug(s, (k) => eqz(k, a + b) && q !== -b * p),
      };
    },
  },
  {
    id: 'le1.infK', diff: 3,
    gen: (r) => {
      const a = r.pick([2, 3, 4, 5, 6]), b = r.int(1, 6) * r.sign(), K = a * b, c = r.nz(-9, 9), m = a * c;
      const ask = r.pick(['m', 'b', 'sum'] as const);
      const val = ask === 'm' ? m : ask === 'b' ? b : b + m;
      const askText = ask === 'm' ? 'm' : ask === 'b' ? 'b' : 'b + m';
      return {
        prompt: `${a}(bx${plus(c)}) = ${L(K, 0)} + m\nIn the given equation, b and m are constants. If the equation has infinitely many solutions, what is the value of ${askText}?`,
        answer: N(val), value: val,
        distractors: [N(ask === 'm' ? c : ask === 'b' ? K : K + m), N(ask === 'm' ? -m : ask === 'b' ? -b : b - m), N(ask === 'm' ? m + a : ask === 'b' ? b + a : K + c), N(val + 1)],
        explanation: `Distribute: ${a}bx${plus(a * c)} = ${L(K, 0)} + m. Infinitely many solutions means both sides are identical: ${a}b = ${N(K)} → b = ${N(b)}, and m = ${N(m)}. So ${askText} = ${N(val)}. Trap: forgetting to multiply ${N(c)} by ${a}.`,
        check: (s) => plug(s, (v) => { const bb = K / a, mm = a * c; const t = ask === 'm' ? mm : ask === 'b' ? bb : bb + mm; return eqz(v, t) && eqz(a * (bb * 2 + c), K * 2 + mm); }),
      };
    },
  },
  {
    id: 'le1.fracCoef', diff: 3,
    gen: (r) => {
      const p = F(r.int(1, 7), r.pick([2, 3, 4, 5, 6])), q = F(r.int(1, 7), r.pick([2, 3, 4, 5, 6, 8]));
      if (p.eq(q)) return null;
      const b = r.nz(-9, 9), d = r.nz(-9, 9);
      const x = F(d - b).div(p.sub(q));
      if (!okFrac(x, 20) || x.isInt() && Math.abs(x.n) > 60) return null;
      if (p.isInt() && q.isInt()) return null;
      return {
        prompt: `${L(p, b)} = ${L(q, d)}\nWhat value of x satisfies the given equation?`,
        answer: N(x), value: x,
        distractors: [N(F(d + b).div(p.sub(q))), N(F(d - b).div(p.add(q))), N(F(d - b).mul(p.sub(q))), N(x.neg())],
        explanation: `Move the x-terms to the left and the constants to the right: (${N(p)} ${MINUS} ${N(q)})x = ${N(d)} ${MINUS} (${N(b)}) = ${N(d - b)}, i.e. (${N(p.sub(q))})x = ${N(d - b)}. Divide: x = ${N(x)}. Speed tip: multiply everything by ${lcmLite(p.d, q.d)} first to clear fractions. Desmos: graph both sides and read the intersection.`,
        check: (s) => plug(s, (v) => eqz(p.val() * v + b, q.val() * v + d)),
      };
    },
  },
  {
    id: 'le1.wordTwice', diff: 3,
    gen: (r) => {
      if (r.chance(0.5)) {
        const m = r.pick([2, 3]), k = m + r.int(1, 3), B = r.int(3, 16);
        const nn = (B * (k - m)) / (m - 1);
        if (!Number.isInteger(nn) || nn < 1 || nn > 30) return null;
        const [A, Bn] = names(r, 2);
        return {
          prompt: `${A} is ${k} times as old as ${Bn}. In ${nn} years, ${A} will be ${m} times as old as ${Bn}. How old is ${Bn} now, in years?`,
          answer: String(B), value: B,
          distractors: [String(k * B), String(B + nn), dec((nn * m) / (k - m), 2), String(B * m)],
          explanation: `Let ${Bn}'s age be b. Then ${k}b + ${nn} = ${m}(b + ${nn}). So ${k}b + ${nn} = ${m}b + ${m * nn}, giving ${co(k - m)}b = ${(m - 1) * nn} and b = ${B}. Trap: adding ${nn} to only one person's age, or answering ${A}'s age (${k * B}).`,
          check: (s) => plug(s, (b) => eqz(k * b + nn, m * (b + nn))),
        };
      }
      const r2 = r.int(5, 20), r1 = r.int(1, 2 * r2 - 1), w = r.int(2, 20), P2 = r.int(2, 20) * 5, P1 = 2 * P2 + (2 * r2 - r1) * w;
      const [A, Bn] = names(r, 2);
      return {
        prompt: `${A} has ${money(P1)} saved and adds ${money(r1)} each week. ${Bn} has ${money(P2)} saved and adds ${money(r2)} each week. After how many weeks will ${A} have exactly twice as much money saved as ${Bn}?`,
        answer: String(w), value: w,
        distractors: [dec((P1 - P2) / (r2 - r1 || 1), 2), dec((P1 - 2 * P2) / (r2 * 2 + r1), 2), String(w + 2), dec((P1 - P2) / (2 * r2), 2)],
        explanation: `Set up ${P1} + ${r1}w = 2(${P2} + ${r2}w) = ${2 * P2} + ${2 * r2}w. Then ${P1 - 2 * P2} = ${2 * r2 - r1}w, so w = ${w}. Trap: doubling only ${Bn}'s starting amount and not the weekly deposits.`,
        check: (s) => plug(s, (v) => eqz(P1 + r1 * v, 2 * (P2 + r2 * v))),
      };
    },
  },
  {
    id: 'le1.decimal', diff: 2,
    gen: (r) => {
      const a = r.int(1, 19) * 0.05, c = r.int(1, 19) * 0.05;
      if (Math.abs(a - c) < 1e-9) return null;
      const x = r.int(-12, 40), b = r.int(-40, 40) * 0.5, d = round2(a * x + b - c * x);
      const eq = `${dec(a)}x${plusD(b)} = ${dec(c)}x${plusD(d)}`;
      if (eq.includes('0x')) return null;
      return {
        prompt: `${eq}\nWhat is the solution to the given equation?`,
        answer: N(x), value: x,
        distractors: [dec((d - b) / (a + c), 2), dec((b - d) / (a - c), 2), dec((d + b) / (a - c), 2), N(x + 10)],
        explanation: `Multiply every term by 100 to clear decimals: ${Math.round(a * 100)}x${plus(Math.round(b * 100))} = ${Math.round(c * 100)}x${plus(Math.round(d * 100))}. Then ${N(Math.round((a - c) * 100))}x = ${N(Math.round((d - b) * 100))}, so x = ${N(x)}. Trap: sign slip when moving ${dec(c)}x.`,
        check: (s) => plug(s, (v) => eqz(a * v + b, c * v + d)),
      };
    },
  },
];
function round2(v: number) { return Math.round(v * 100) / 100; }
function plusD(v: number) { return v === 0 ? '' : v < 0 ? ` ${MINUS} ${dec(-v)}` : ` + ${dec(v)}`; }

// ============================== linear_eq_two_var ==============================
const ITEMS2 = [
  ['a bakery', 'muffins', 'loaves of bread'], ['a school store', 'pencils', 'notebooks'], ['a theater', 'student tickets', 'adult tickets'],
  ['a garden center', 'small pots', 'large pots'], ['a fundraiser', 'bracelets', 'T-shirts'], ['a farm stand', 'pints of berries', 'baskets of peaches'],
  ['a hardware store', 'boxes of nails', 'boxes of screws'], ['a museum gift shop', 'postcards', 'posters'], ['a café', 'cups of tea', 'smoothies'],
];
const le2: Template[] = [
  {
    id: 'le2.subst', diff: 1,
    gen: (r) => {
      const a = r.nz(-9, 9), b = r.nz(-9, 9), x = r.int(-8, 8), y = r.int(-10, 10), c = a * x + b * y;
      const ask = r.chance(0.5) ? 'y' : 'x';
      return {
        prompt: ask === 'y' ? `${T2(a, b)} = ${N(c)}\nIn the given equation, if x = ${N(x)}, what is the value of y?` : `${T2(a, b)} = ${N(c)}\nIn the given equation, if y = ${N(y)}, what is the value of x?`,
        answer: N(ask === 'y' ? y : x), value: ask === 'y' ? y : x,
        distractors: ask === 'y' ? [N(F(c + a * x, b)), N(F(c, b)), N(c - a * x), N(-y)] : [N(F(c + b * y, a)), N(F(c, a)), N(c - b * y), N(-x)],
        explanation: ask === 'y' ? `Substitute x = ${N(x)}: ${N(a * x)} + ${b}y = ${N(c)}, so ${b}y = ${N(c - a * x)} and y = ${N(y)}.` : `Substitute y = ${N(y)}: ${a}x + ${N(b * y)} = ${N(c)}, so ${a}x = ${N(c - b * y)} and x = ${N(x)}.`,
        check: (s) => plug(s, (v) => ask === 'y' ? eqz(a * x + b * v, c) : eqz(a * v + b * y, c)),
      };
    },
  },
  {
    id: 'le2.pointOn', diff: 1, pGrid: 0,
    gen: (r) => {
      const a = r.nz(-7, 7), b = r.nz(-7, 7), x = r.int(-6, 6), y = r.int(-6, 6), c = a * x + b * y;
      return {
        prompt: r.pick([`Which ordered pair (x, y) is a solution to the equation ${T2(a, b)} = ${N(c)}?`, `The graph of ${T2(a, b)} = ${N(c)} is a line in the xy-plane. Which point lies on the line?`]),
        answer: pair(x, y),
        distractors: [pair(y, x), pair(-x, y), pair(x, -y), pair(x + 1, y), pair(x, y + 1)],
        explanation: `Plug in: ${a}(${N(x)}) + ${b}(${N(y)}) = ${N(c)}. ✔ Trap: swapping coordinates — ${pair(y, x)} gives ${N(a * y + b * x)}. Tip: test choices quickly, or graph in Desmos and click the line.`,
        check: (s) => { const p = pairOf(s); return !!p && eqz(a * p[0] + b * p[1], c); },
      };
    },
  },
  {
    id: 'le2.modelEq', diff: 1, pGrid: 0,
    gen: (r) => {
      const [place, A, B] = r.pick(ITEMS2);
      const p = r.int(2, 12), q = r.int(3, 20);
      if (p === q) return null;
      const x0 = r.int(5, 40), y0 = r.int(5, 40), T = p * x0 + q * y0;
      const pr = (v: number) => (r.chance(0) ? money(v) : String(v));
      return {
        prompt: `At ${place}, ${A} sell for $${p} each and ${B} sell for $${q} each. On one day, the total revenue from x ${A} and y ${B} was $${big(T)}. Which equation represents this situation?`,
        answer: `${p}x + ${q}y = ${T}`,
        distractors: [`${q}x + ${p}y = ${T}`, `${p + q}(x + y) = ${T}`, `x + y = ${T}`, `${p}x ${MINUS} ${q}y = ${T}`],
        explanation: `Revenue = (price × quantity) added up: ${p}x for the ${A} plus ${q}y for the ${B}, totaling ${T}. Trap: attaching the prices to the wrong variables (${q}x + ${p}y).`,
        check: (s) => { const [l, rr] = s.split('='); const x1 = x0 + q, y1 = y0 - p; return [[x0, y0], [x1, y1]].every(([xx, yy]) => eqz(evSafe(l, { x: xx, y: yy }), evSafe(rr, { x: xx, y: yy }))); },
      };
      void pr;
    },
  },
  {
    id: 'le2.interpret', diff: 2, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        { s: 'A caterer is planning a menu with x trays of pasta and y trays of salad', p: 'the cost, in dollars, of one tray of pasta', q: 'the cost, in dollars, of one tray of salad', t: 'the total amount, in dollars, the caterer spends', px: 'trays of pasta', qy: 'trays of salad', unitP: 'dollars per tray of pasta' },
        { s: 'A runner trains by running x miles on flat trails and y miles on hill trails each week', p: 'the number of minutes it takes to run one mile on flat trails', q: 'the number of minutes it takes to run one mile on hill trails', t: 'the total number of minutes the runner trains each week', px: 'flat miles', qy: 'hill miles', unitP: 'minutes per flat mile' },
        { s: 'A printer uses x sheets of glossy paper and y sheets of plain paper for a job', p: 'the cost, in cents, of one sheet of glossy paper', q: 'the cost, in cents, of one sheet of plain paper', t: 'the total cost, in cents, of the paper for the job', px: 'glossy sheets', qy: 'plain sheets', unitP: 'cents per glossy sheet' },
        { s: 'A shipping crate holds x large boxes and y small boxes', p: 'the weight, in pounds, of one large box', q: 'the weight, in pounds, of one small box', t: 'the total weight, in pounds, of the boxes in the crate', px: 'large boxes', qy: 'small boxes', unitP: 'pounds per large box' },
        { s: 'A student earns points by answering x short questions and y long questions on a quiz', p: 'the number of points earned for each short question', q: 'the number of points earned for each long question', t: 'the total number of points the student earned', px: 'short questions', qy: 'long questions', unitP: 'points per short question' },
      ]);
      const p = r.int(2, 15), q = r.int(3, 25); if (p === q) return null;
      const T = (r.int(20, 120)) * lcmLite(p, q);
      const ask = r.pick(['p', 'q', 't'] as const);
      const truth = ask === 'p' ? ctx.p : ask === 'q' ? ctx.q : ctx.t;
      const val = ask === 'p' ? p : ask === 'q' ? q : T;
      const pool = [ctx.p, ctx.q, ctx.t, `the total number of ${ctx.px} and ${ctx.qy} combined`, `the number of ${ctx.px}`, `the number of ${ctx.qy}`];
      return {
        prompt: `${ctx.s}. The equation ${p}x + ${q}y = ${big(T)} represents this situation. What is the best interpretation of ${big(val)} in this context?`,
        answer: cap(truth),
        distractors: pool.filter((z) => z !== truth).map(cap),
        explanation: `In ${p}x + ${q}y = ${big(T)}, each coefficient multiplies a count, so it is a per-item amount; the constant on the right is the total. ${big(val)} is ${truth}. Trap: confusing a per-item value with a count.`,
        check: (s) => s === cap(truth),
      };
    },
  },
  {
    id: 'le2.intercepts', diff: 2,
    gen: (r) => {
      const a = r.nz(-9, 9), b = r.nz(-9, 9), c = r.nz(-12, 12) * lcmLite(Math.abs(a), Math.abs(b));
      const ask = r.chance(0.5) ? 'x' : 'y';
      const v = ask === 'x' ? F(c, a) : F(c, b);
      if (!okFrac(v, 1, 200)) return null;
      return {
        prompt: `In the xy-plane, the graph of ${T2(a, b)} = ${N(c)} intersects the ${ask}-axis at (${ask === 'x' ? 'k, 0' : '0, k'}). What is the value of k?`,
        answer: N(v), value: v,
        distractors: [N(ask === 'x' ? F(c, b) : F(c, a)), N(v.neg()), N(ask === 'x' ? F(a, c === 0 ? 1 : c) : F(b, c === 0 ? 1 : c)), N(c)],
        explanation: `On the ${ask}-axis the other coordinate is 0. Set ${ask === 'x' ? 'y' : 'x'} = 0: ${ask === 'x' ? a : b}k = ${N(c)}, so k = ${N(v)}. Trap: setting the wrong variable to 0 gives ${N(ask === 'x' ? F(c, b) : F(c, a))}.`,
        check: (s) => plug(s, (k) => ask === 'x' ? eqz(a * k, c) : eqz(b * k, c)),
      };
    },
  },
  {
    id: 'le2.slope', diff: 2,
    gen: (r) => {
      const a = r.nz(-9, 9), b = r.nz(-9, 9), c = r.int(-20, 20);
      if (Math.abs(a) === Math.abs(b)) return null;
      const m = F(-a, b);
      return {
        prompt: r.pick([`What is the slope of the graph of ${T2(a, b)} = ${N(c)} in the xy-plane?`, `The equation of line ℓ is ${T2(a, b)} = ${N(c)}. What is the slope of line ℓ?`]),
        answer: N(m), value: m,
        distractors: [N(m.neg()), N(F(-b, a)), N(F(b, a)), N(F(c, b))],
        explanation: `Solve for y: ${b}y = ${L(-a, c)}, so y = (${N(m)})x + ${N(F(c, b))}. The slope is ${N(m)} (shortcut: slope = ${MINUS}A/B for Ax + By = C). Trap: forgetting the negative sign gives ${N(m.neg())}.`,
        check: (s) => plug(s, (k) => { const y0 = c / b, y1 = (c - a) / b; return eqz(k, y1 - y0); }),
      };
    },
  },
  {
    id: 'le2.solveY', diff: 2, pGrid: 0,
    gen: (r) => {
      const a = r.nz(-9, 9), b = r.nz(-9, 9), c = r.nz(-24, 24);
      if (Math.abs(b) === 1 || Math.abs(a) === Math.abs(b)) return null;
      const m = F(-a, b), k = F(c, b);
      const f = (mm: Frac, kk: Frac) => `y = ${terms([[mm, 'x'], [kk, '']])}`;
      return {
        prompt: `${T2(a, b)} = ${N(c)}\nThe given equation relates the variables x and y. Which equation correctly expresses y in terms of x?`,
        answer: f(m, k),
        distractors: [f(m.neg(), k), f(m, k.neg()), f(F(-b, a), F(c, a)), f(F(-a), F(c))],
        explanation: `Move the x-term: ${b}y = ${L(-a, c)}. Divide every term by ${b}: ${f(m, k)}. Trap: dividing only the constant by ${b}, or keeping the sign of ${a}x.`,
        check: (s) => sameFn(rhs(s), (v) => (c - a * v.x) / b),
      };
    },
  },
  {
    id: 'le2.change', diff: 3, pGrid: 0,
    gen: (r) => {
      const a = r.nz(-8, 8), b = r.nz(-8, 8), c = r.int(-30, 30), k = r.int(2, 9);
      const dy = F(-a * k, b);
      if (!dy.isInt() || dy.n === 0) return null;
      const desc = (d: Frac) => (d.n > 0 ? `The value of y increases by ${N(d)}.` : `The value of y decreases by ${N(d.abs())}.`);
      return {
        prompt: `The relationship between x and y is given by ${T2(a, b)} = ${N(c)}. If the value of x increases by ${k}, which statement about y must be true?`,
        answer: desc(dy),
        distractors: [desc(dy.neg()), desc(F(-b * k, a).isInt() && !F(-b * k, a).eq(dy) ? F(-b * k, a) : dy.add(k)), desc(F(k * a)), desc(F(k)), desc(dy.mul(2))],
        explanation: `Slope = ${MINUS}${N(a)}/${N(b)} = ${N(F(-a, b))}, so each 1-unit increase in x changes y by ${N(F(-a, b))}. Over ${k} units: ${k} × ${N(F(-a, b))} = ${N(dy)}. So y changes by ${N(dy)}. Trap: using the sign of the coefficient instead of the slope.`,
        check: (s) => { const m = s.match(/y (increases|decreases) by (.+)\.$/); if (!m) return false; const v = numOf(m[2]) * (m[1] === 'decreases' ? -1 : 1); const y0 = (c - a * 1) / b, y1 = (c - a * (1 + k)) / b; return eqz(v, y1 - y0); },
      };
    },
  },
  {
    id: 'le2.findConst', diff: 3,
    gen: (r) => {
      const a = r.nz(-9, 9), p = r.int(-8, 8), q = r.nz(-6, 6), k = r.nz(-9, 9), c = a * p + k * q;
      if (r.chance(0.5)) {
        return {
          prompt: `In the xy-plane, the graph of ${a}x + ky = ${N(c)}, where k is a constant, passes through the point ${pair(p, q)}. What is the value of k?`,
          answer: N(k), value: k,
          distractors: [N(F(c + a * p, q)), N(F(c, q)), N(-k), N(F(c - a * q, p || 1))],
          explanation: `Substitute x = ${N(p)}, y = ${N(q)}: ${N(a * p)} + ${N(q)}k = ${N(c)}. So ${N(q)}k = ${N(c - a * p)} and k = ${N(k)}. Trap: substituting the coordinates in the wrong order.`,
          check: (s) => plug(s, (kk) => eqz(a * p + kk * q, c)),
        };
      }
      // point (t, 2t) lies on ax + by = c, find t
      const m = r.pick([2, 3, -1, -2]), b = r.nz(-6, 6), t = r.nz(-8, 8), cc = a * t + b * m * t;
      if (a + b * m === 0) return null;
      return {
        prompt: `The point (t, ${co(m)}t) lies on the line ${T2(a, b)} = ${N(cc)} in the xy-plane, where t is a constant. What is the value of t?`,
        answer: N(t), value: t,
        distractors: [N(F(cc, a - b * m)), N(F(cc, a)), N(m * t), N(-t)],
        explanation: `Substitute x = t and y = ${co(m)}t: ${a}t + ${N(b * m)}t = ${N(cc)}, so ${N(a + b * m)}t = ${N(cc)} and t = ${N(t)}. Trap: answering the y-coordinate ${N(m * t)}.`,
        check: (s) => plug(s, (tt) => eqz(a * tt + b * m * tt, cc)),
      };
    },
  },
  {
    id: 'le2.contextSolve', diff: 2,
    gen: (r) => {
      const [place, A, B] = r.pick(ITEMS2);
      const p = r.int(2, 15), q = r.int(3, 25); if (p === q) return null;
      const x = r.int(4, 40), y = r.int(4, 40), T = p * x + q * y;
      return {
        prompt: `At ${place}, the equation ${p}a + ${q}b = ${big(T)} represents the total revenue, in dollars, from selling a ${A} and b ${B}. If ${y} ${B} were sold, how many ${A} were sold?`,
        answer: String(x), value: x,
        distractors: [dec((T - p * y) / q, 2), dec(T / p, 2), String(T - q * y), dec((T + q * y) / p, 2)],
        explanation: `Substitute b = ${y}: ${p}a + ${q * y} = ${T}. So ${p}a = ${T - q * y} and a = ${x}. Trap: substituting ${y} for a instead of b.`,
        check: (s) => plug(s, (v) => eqz(p * v + q * y, T)),
      };
    },
  },
];
function lcmLite(a: number, b: number) { let x = a, y = b; while (y) [x, y] = [y, x % y]; return (a * b) / x; }

// ============================== linear_functions ==============================
const lfn: Template[] = [
  {
    id: 'lfn.eval', diff: 1,
    gen: (r) => {
      const m = r.nz(-9, 9), b = r.int(-15, 15), k = r.int(-8, 10);
      const fn = r.pick(['f', 'g', 'h', 'p']);
      return {
        prompt: `The function ${fn} is defined by ${fn}(x) = ${L(m, b)}. What is the value of ${fn}(${N(k)})?`,
        answer: N(m * k + b), value: m * k + b,
        distractors: [N(m * k - b), N(m + k + b), N(-m * k + b), N(F(k - b, m))],
        explanation: `Replace x with ${N(k)}: ${N(m)}(${N(k)})${plus(b)} = ${N(m * k)}${plus(b)} = ${N(m * k + b)}. Trap: solving ${fn}(x) = ${N(k)} instead of evaluating.`,
        check: (s) => plug(s, (v) => eqz(v, ev(L(m, b), { x: k }))),
      };
    },
  },
  {
    id: 'lfn.slope2pts', diff: 1,
    gen: (r) => {
      const x1 = r.int(-9, 9), y1 = r.int(-9, 9); let x2 = r.int(-9, 9); if (x2 === x1) x2 = x1 + r.int(1, 5);
      const y2 = r.int(-12, 12);
      if (y2 === y1) return null;
      const m = F(y2 - y1, x2 - x1);
      return {
        prompt: r.pick([`A line in the xy-plane passes through the points ${pair(x1, y1)} and ${pair(x2, y2)}. What is the slope of the line?`, `The graph of the linear function f contains the points ${pair(x1, y1)} and ${pair(x2, y2)}. What is the slope of the graph of f?`]),
        answer: N(m), value: m,
        distractors: [N(F(x2 - x1, y2 - y1)), N(m.neg()), N(F(y2 + y1, x2 + x1 || 1)), N(F(y2 - y1, x1 + x2 || 1))],
        explanation: `Slope = (change in y)/(change in x) = (${N(y2)} ${MINUS} ${N(y1).replace(MINUS, '(' + MINUS)}${y1 < 0 ? ')' : ''})/(${N(x2)} ${MINUS} ${N(x1).replace(MINUS, '(' + MINUS)}${x1 < 0 ? ')' : ''}) = ${N(y2 - y1)}/${N(x2 - x1)} = ${N(m)}. Trap: run over rise gives ${N(F(x2 - x1, y2 - y1))}.`,
        check: (s) => plug(s, (v) => eqz(y1 + v * (x2 - x1), y2)),
      };
    },
  },
  {
    id: 'lfn.solveInput', diff: 1,
    gen: (r) => {
      const m = r.nz(-8, 8), b = r.int(-15, 15), k = r.int(-10, 10), v = m * k + b;
      return {
        prompt: `For the function f(x) = ${L(m, b)}, what is the value of x for which f(x) = ${N(v)}?`,
        answer: N(k), value: k,
        distractors: [N(m * v + b), N(F(v + b, m)), N(F(v, m)), N(-k)],
        explanation: `Set ${L(m, b)} = ${N(v)}. Then ${m}x = ${N(v - b)}, so x = ${N(k)}. Trap: computing f(${N(v)}) = ${N(m * v + b)} instead.`,
        check: (s) => plug(s, (x) => eqz(m * x + b, v)),
      };
    },
  },
  {
    id: 'lfn.eqFromPts', diff: 2,
    gen: (r) => {
      const m = F(r.nz(-6, 6), r.pick([1, 1, 2, 3])), b = r.int(-10, 10);
      const x1 = r.int(-4, 4) * m.d, x2 = x1 + r.int(1, 3) * m.d;
      const y1 = m.mul(x1).add(b), y2 = m.mul(x2).add(b);
      const eq = (mm: Frac, bb: Frac | number) => `y = ${terms([[mm, 'x'], [bb, '']])}`;
      const asGrid = r.chance(0.35);
      if (asGrid) {
        return {
          prompt: `A line in the xy-plane passes through the points ${pair(x1, y1)} and ${pair(x2, y2)}. The line crosses the y-axis at (0, b). What is the value of b?`,
          answer: N(b), value: b, distractors: [N(-b), N(b + 1), N(m.mul(-1).add(b))],
          explanation: `Slope = (${N(y2)} ${MINUS} ${N(y1)})/(${N(x2)} ${MINUS} ${N(x1)}) = ${N(m)}. Then b = y ${MINUS} mx = ${N(y1)} ${MINUS} (${N(m)})(${N(x1)}) = ${N(b)}.`,
          check: (s) => plug(s, (bb) => eqz(bb + m.val() * x1, y1.val()) && eqz(bb + m.val() * x2, y2.val())),
          gridOnly: true,
        };
      }
      return {
        prompt: `Which equation represents the line that passes through the points ${pair(x1, y1)} and ${pair(x2, y2)}?`,
        answer: eq(m, b), mcOnly: true,
        distractors: [eq(m.neg(), b), eq(F(1).div(m), b), eq(m, y1.sub(m.mul(x1)).neg()), eq(m, F(y1).sub(x1))],
        explanation: `Slope = ${N(y2.sub(y1))}/${N(x2 - x1)} = ${N(m)}. Use (${N(x1)}, ${N(y1)}): b = ${N(y1)} ${MINUS} (${N(m)})(${N(x1)}) = ${N(b)}. So ${eq(m, b)}. Check the second point: (${N(m)})(${N(x2)})${plus(b)} = ${N(y2)} ✔. Fast route: plug both points into each choice.`,
        check: (s) => [[x1, y1], [x2, y2]].every(([xx, yy]) => approx(evSafe(rhs(s), { x: Number(xx instanceof Frac ? xx.val() : xx) }), (yy instanceof Frac ? yy.val() : Number(yy)))),
      };
    },
  },
  {
    id: 'lfn.table', diff: 2,
    gen: (r) => {
      const m = r.nz(-7, 7), b = r.int(-12, 12), x0 = r.int(-3, 2), step = r.pick([1, 2, 3]);
      const xs = [0, 1, 2, 3].map((i) => x0 + i * step);
      const table = { headers: ['x', 'f(x)'], rows: xs.map((x) => [N(x), N(m * x + b)]) };
      if (r.chance(0.5)) {
        const t = r.int(6, 20);
        return {
          prompt: `The table shows four values of x and their corresponding values of f(x) for the linear function f. What is the value of f(${t})?`,
          table, answer: N(m * t + b), value: m * t + b,
          distractors: [N(m * step * t + b), N(m * t), N(m * t - b), N(m * (t - 1) + b)],
          explanation: `Each time x increases by ${step}, f(x) changes by ${N(m * step)}, so the slope is ${N(m)}. From a row, the intercept is ${N(b)}: f(x) = ${L(m, b)}. Then f(${t}) = ${N(m * t + b)}. ${step > 1 ? `Trap: using ${N(m * step)} as the slope when the x-values go up by ${step}.` : 'Trap: reading the slope from a single row instead of the change between rows.'}`,
          check: (s) => plug(s, (v) => { const [ra, rb] = table.rows; const sl = (numOf(rb[1]) - numOf(ra[1])) / (numOf(rb[0]) - numOf(ra[0])); return eqz(v, numOf(ra[1]) + sl * (t - numOf(ra[0]))); }),
        };
      }
      const f = (mm: number, bb: number) => `f(x) = ${L(mm, bb)}`;
      return {
        prompt: `The table shows four values of x and their corresponding values of f(x). Which equation defines the linear function f?`,
        table, answer: f(m, b), mcOnly: true,
        distractors: [f(m * step, b), f(-m, b), f(m, m * x0 + b === b ? b + m : m * x0 + b), f(b === 0 ? m + 1 : b, m)],
        explanation: `Slope = change in f(x) ÷ change in x = ${N(m * step)}/${step} = ${N(m)}. Using a row, b = ${N(b)}. So ${f(m, b)}. ${step > 1 ? `Trap: forgetting that x jumps by ${step}, not 1. ` : ''}Tip: test a row of the table in each choice.`,
        check: (s) => table.rows.every(([xx, yy]) => approx(evSafe(rhs(s), { x: numOf(xx) }), numOf(yy))),
      };
    },
  },
  {
    id: 'lfn.interpret', diff: 2, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        { fn: 'C', v: 'n', s: 'A company charges for custom T-shirts. The total cost, in dollars, of an order of n shirts', slope: 'the cost, in dollars, per shirt', icept: 'a fixed fee, in dollars, charged for every order', a: [15, 60], m: [6, 18] },
        { fn: 'W', v: 't', s: 'A tank is being filled with water. The amount of water, in gallons, in the tank t minutes after filling began', slope: 'the number of gallons added to the tank each minute', icept: 'the number of gallons in the tank when filling began', a: [20, 200], m: [3, 25] },
        { fn: 'H', v: 'd', s: 'A sunflower is measured each day. Its height, in centimeters, d days after the first measurement', slope: 'the number of centimeters the sunflower grows each day', icept: 'the height, in centimeters, of the sunflower at the first measurement', a: [10, 60], m: [2, 6] },
        { fn: 'B', v: 'w', s: 'A student saves money weekly. The amount, in dollars, in the student\'s account w weeks after opening it', slope: 'the amount, in dollars, deposited each week', icept: 'the amount, in dollars, in the account when it was opened', a: [25, 300], m: [5, 40] },
        { fn: 'P', v: 'h', s: 'An electrician bills for a repair. The total charge, in dollars, for h hours of work', slope: 'the charge, in dollars, per hour of work', icept: 'the charge, in dollars, before any hours of work are added', a: [40, 120], m: [45, 95] },
        { fn: 'D', v: 'g', s: 'A road-trip app tracks a car. The distance, in miles, from the car\'s starting city after g hours of driving on a highway', slope: 'the car\'s speed, in miles per hour', icept: 'the distance, in miles, from the starting city when the app started tracking', a: [10, 90], m: [50, 70] },
      ]);
      const a = r.int(ctx.a[0], ctx.a[1]), m = r.int(ctx.m[0], ctx.m[1]);
      const ask = r.chance(0.5) ? 'slope' : 'icept';
      const truth = ask === 'slope' ? ctx.slope : ctx.icept;
      const val = ask === 'slope' ? m : a;
      const wrong = [ask === 'slope' ? ctx.icept : ctx.slope, `the value of ${ctx.fn}(${ctx.v}) when ${ctx.v} = ${val}`, `the value of ${ctx.v} when ${ctx.fn}(${ctx.v}) = ${big(val)}`, `the total after ${val} ${ctx.v === 't' ? 'minutes' : 'units'}`];
      return {
        prompt: `${ctx.s} is modeled by ${ctx.fn}(${ctx.v}) = ${big(a)} + ${big(m)}${ctx.v}. What is the best interpretation of ${big(val)} in this context?`,
        answer: cap(truth), distractors: wrong.map(cap),
        explanation: `In ${ctx.fn}(${ctx.v}) = ${a} + ${m}${ctx.v}, the coefficient of ${ctx.v} (${m}) is the rate of change and the constant (${a}) is the starting value when ${ctx.v} = 0. So ${val} is ${truth}. Trap: swapping the roles of the rate and the starting value.`,
        check: (s) => s === cap(truth),
      };
    },
  },
  {
    id: 'lfn.buildModel', diff: 2, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        ['A tank holds', 'gallons of water and drains at a constant rate of', 'gallons per minute', 'minutes', 'W', -1],
        ['A phone battery is at', 'percent charge and loses', 'percent per hour of video streaming', 'hours', 'B', -1],
        ['A seedling is', 'millimeters tall and grows', 'millimeters per day', 'days', 'H', 1],
        ['A savings account has', 'dollars and the owner deposits', 'dollars per week', 'weeks', 'A', 1],
        ['A candle is', 'millimeters tall and burns down', 'millimeters per hour', 'hours', 'L', -1],
        ['A parking lot has', 'cars and cars leave at a rate of', 'cars per minute', 'minutes', 'C', -1],
      ] as const);
      const S = r.int(4, 60) * 5, k = r.int(2, 12), sg = ctx[5];
      if (sg < 0 && S / k < 3) return null;
      const t = 't';
      const fx = (start: number, rate: number) => `${ctx[4]}(${t}) = ${terms([[start, ''], [rate, t]])}`;
      return {
        prompt: `${ctx[0]} ${S} ${ctx[1]} ${k} ${ctx[2]}. Which function gives the amount ${ctx[4]}(${t}) after ${t} ${ctx[3]}?`,
        answer: fx(S, sg * k),
        distractors: [fx(S, -sg * k), `${ctx[4]}(${t}) = ${terms([[k, ''], [sg * S, t]])}`, `${ctx[4]}(${t}) = ${S}(${sg > 0 ? '' : MINUS}${k})${t}`.replace('()', ''), fx(S * k, sg)],
        explanation: `Start value = ${S} (when ${t} = 0) and it ${sg > 0 ? 'increases' : 'decreases'} by ${k} each unit of time, so ${fx(S, sg * k)}. Trap: using the wrong sign for the rate or swapping the start value and the rate.`,
        check: (s) => { const e = rhs(s); return approx(evSafe(e, { t: 0 }), S) && approx(evSafe(e, { t: 3 }), S + sg * k * 3); },
      };
    },
  },
  {
    id: 'lfn.parPerp', diff: 3,
    gen: (r) => {
      const m0 = F(r.nz(-5, 5), r.pick([1, 2, 3, 4]));
      const perp = r.chance(0.6);
      const m = perp ? F(-1).div(m0) : m0;
      const px = r.int(-6, 6) * m.d, py = r.int(-10, 10);
      const b = F(py).sub(m.mul(px));
      if (!b.isInt() && b.d > 4) return null;
      const given = r.chance(0.5) ? `y = ${terms([[m0, 'x'], [r.int(-9, 9), '']])}` : (() => { const A = -m0.n, B = m0.d, C = r.int(-12, 12); return `${T2(A, B)} = ${N(C)}`; })();
      return {
        prompt: `Line k is ${perp ? 'perpendicular' : 'parallel'} to the line ${given} and passes through the point ${pair(px, py)}. If line k crosses the y-axis at (0, b), what is the value of b?`,
        answer: N(b), value: b,
        distractors: [N(F(py).sub(m0.mul(px)).eq(b) ? b.add(1) : F(py).sub(m0.mul(px))), N(F(py).add(m.mul(px))), N(b.neg()), N(F(py).sub(m.neg().mul(px)))],
        explanation: `The given line has slope ${N(m0)}, so line k has slope ${N(m)}${perp ? ' (negative reciprocal)' : ' (same slope)'}. Then b = y ${MINUS} mx = ${N(py)} ${MINUS} (${N(m)})(${N(px)}) = ${N(b)}. Trap: ${perp ? 'using the same slope instead of the negative reciprocal' : 'using the negative reciprocal'}.`,
        check: (s) => plug(s, (bb) => {
          // slope of given from two points
          const e = given.startsWith('y =') ? rhs(given) : null;
          let g: number;
          if (e) g = evSafe(e, { x: 1 }) - evSafe(e, { x: 0 });
          else { const [l, rr] = given.split('='); const A = evSafe(l, { x: 1, y: 0 }), B = evSafe(l, { x: 0, y: 1 }); void rr; g = -A / B; }
          const mk = perp ? -1 / g : g;
          return eqz(bb + mk * px, py);
        }),
      };
    },
  },
  {
    id: 'lfn.twoValues', diff: 3,
    gen: (r) => {
      const a = F(r.nz(-8, 8), r.pick([1, 1, 2])), b = F(r.int(-15, 15));
      const p = r.int(-5, 5) * a.d; let q = r.int(-5, 8) * a.d; if (q === p) q = p + 2 * a.d;
      const fp = a.mul(p).add(b), fq = a.mul(q).add(b);
      const ask = r.pick(['ab', 'ft', 'a'] as const);
      const t = r.int(-6, 12);
      const val = ask === 'ab' ? a.add(b) : ask === 'ft' ? a.mul(t).add(b) : a;
      return {
        prompt: `For the linear function f, f(${N(p)}) = ${N(fp)} and f(${N(q)}) = ${N(fq)}. ${ask === 'ab' ? 'The function can be written as f(x) = ax + b, where a and b are constants. What is the value of a + b?' : ask === 'ft' ? `What is the value of f(${N(t)})?` : 'What is the slope of the graph of y = f(x)?'}`,
        answer: N(val), value: val,
        distractors: [N(ask === 'ab' ? a.sub(b) : ask === 'ft' ? a.mul(t).sub(b) : a.neg()), N(ask === 'ab' ? b : ask === 'ft' ? a.mul(t) : F(1).div(a)), N(val.add(a.d === 1 ? 2 : 1)), N(ask === 'ab' ? a.mul(b) : ask === 'ft' ? b.add(t) : fq.sub(fp))],
        explanation: `Slope a = (${N(fq)} ${MINUS} ${N(fp)})/(${N(q)} ${MINUS} ${N(p)}) = ${N(a)}. Then b = f(${N(p)}) ${MINUS} a·${N(p)} = ${N(b)}. ${ask === 'ab' ? `a + b = ${N(val)}.` : ask === 'ft' ? `f(${N(t)}) = ${N(a)}(${N(t)})${plus(b)} = ${N(val)}.` : `The slope is ${N(a)}.`} Desmos: make a table with the two points and type y₁ ~ ax₁ + b to get a and b instantly.`,
        check: (s) => plug(s, (v) => { const sl = (fq.val() - fp.val()) / (q - p); const bb = fp.val() - sl * p; return eqz(v, ask === 'ab' ? sl + bb : ask === 'ft' ? sl * t + bb : sl); }),
      };
    },
  },
  {
    id: 'lfn.shift', diff: 3, pGrid: 0,
    gen: (r) => {
      const a = r.nz(-6, 6), h = r.nz(-6, 6), d = r.int(-12, 12);
      // f(x + h) = a x + d  →  f(x) = a(x − h) + d
      const f = (aa: number, bb: number) => `f(x) = ${L(aa, bb)}`;
      const B = d - a * h;
      return {
        prompt: `For the linear function f, f(${L(1, h)}) = ${L(a, d)} for all values of x. Which of the following defines f?`,
        answer: f(a, B),
        distractors: [f(a, d + a * h), f(a, d), f(a, d - h), f(a, d + h)],
        explanation: `Let u = ${L(1, h)}, so x = ${L(1, -h).replace('x', 'u')}. Then f(u) = ${a}(${L(1, -h).replace('x', 'u')})${plus(d)} = ${L(a, B).replace(/x/g, 'u')}. So ${f(a, B)}. Check: f(${L(1, h)}) = ${a}(${L(1, h)})${plus(B)} = ${L(a, d)} ✔. Trap: shifting in the wrong direction gives ${f(a, d + a * h)}.`,
        check: (s) => [0, 1, 2.5, -3].every((x) => approx(evSafe(rhs(s), { x: x + h }), a * x + d)),
      };
    },
  },
  {
    id: 'lfn.unitsRate', diff: 3, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        { s: 'The air temperature decreases by RATE°F for every 1,000 feet of elevation gained. At sea level (0 feet), the temperature is START°F.', f: 'T', v: 'h', vu: 'feet above sea level', per: 1000, sg: -1, rr: [2, 6], st: [50, 85] },
        { s: 'A hiking trail climbs RATE meters in elevation for every 100 meters walked along the trail. The trailhead is at an elevation of START meters.', f: 'E', v: 'd', vu: 'meters walked along the trail', per: 100, sg: 1, rr: [4, 15], st: [300, 1500] },
        { s: 'A water tower loses RATE gallons for every 60 minutes during a dry spell. It starts with START gallons.', f: 'G', v: 'm', vu: 'minutes after the dry spell begins', per: 60, sg: -1, rr: [30, 180], st: [5000, 20000] },
        { s: 'A cyclist\'s odometer increases by RATE kilometers for every 60 minutes of riding. At the start of the ride it reads START kilometers.', f: 'K', v: 'm', vu: 'minutes of riding', per: 60, sg: 1, rr: [12, 30], st: [100, 900] },
      ]);
      const rate = ctx.per === 60 ? r.int(ctx.rr[0] / 6, ctx.rr[1] / 6) * 6 : r.int(ctx.rr[0], ctx.rr[1]);
      const start = r.int(ctx.st[0], ctx.st[1]);
      const k = F(rate, ctx.per);
      const fx = (kk: Frac | number) => `${ctx.f}(${ctx.v}) = ${big(start)} ${ctx.sg < 0 ? MINUS : '+'} ${typeof kk === 'number' ? big(kk) : F(kk).isInt() ? N(kk) : dec(F(kk).val(), 5)}${ctx.v}`;
      return {
        prompt: `${ctx.s.replace('RATE', String(rate)).replace('START', big(start))} Which function models ${ctx.f}(${ctx.v}) where ${ctx.v} is the number of ${ctx.vu}?`,
        answer: fx(k),
        distractors: [fx(rate), fx(k.mul(10)), fx(ctx.per * rate), `${ctx.f}(${ctx.v}) = ${dec(k.val(), 5)} ${ctx.sg < 0 ? MINUS : '+'} ${big(start)}${ctx.v}`],
        explanation: `The rate is ${rate} per ${big(ctx.per)} units = ${rate}/${ctx.per} = ${dec(k.val(), 5)} per unit of ${ctx.v}. Starting value ${big(start)}. So ${fx(k)}. Trap: using ${rate} as the per-unit rate ignores the "per ${big(ctx.per)}".`,
        check: (s) => { const e = rhs(s).replace(/,/g, ''); return approx(evSafe(e, { [ctx.v]: 0 }), start) && approx(evSafe(e, { [ctx.v]: ctx.per }), start + ctx.sg * rate); },
      };
    },
  },
];

// ============================== systems_linear ==============================
const TIX = [
  { place: 'A school play', a: 'student tickets', b: 'adult tickets', unit: 'tickets', pa: [3, 8], pb: [9, 16] },
  { place: 'A bake sale', a: 'cookies', b: 'pies', unit: 'items', pa: [1, 3], pb: [8, 15] },
  { place: 'A plant nursery', a: 'small succulents', b: 'large ferns', unit: 'plants', pa: [4, 9], pb: [12, 25] },
  { place: 'A bookstore event', a: 'paperbacks', b: 'hardcovers', unit: 'books', pa: [6, 12], pb: [15, 30] },
  { place: 'A carnival booth', a: 'single rides', b: 'ride bundles', unit: 'passes', pa: [2, 5], pb: [10, 20] },
  { place: 'A concert venue', a: 'lawn seats', b: 'reserved seats', unit: 'seats', pa: [20, 35], pb: [45, 80] },
];
const sysSolveExpl = (e1: string, e2: string) => `Desmos: type both equations and click the intersection point.`;
const sys: Template[] = [
  {
    id: 'sys.subst', diff: 1,
    gen: (r) => {
      const m = r.nz(-5, 5), b = r.int(-10, 10), x = r.int(-6, 8), y = m * x + b;
      const a = r.nz(-6, 6), c = r.nz(-6, 6), d = a * x + c * y;
      const ask = r.chance(0.6) ? 'x' : 'y';
      return {
        prompt: `y = ${L(m, b)}\n${T2(a, c)} = ${N(d)}\nThe solution to the given system of equations is (x, y). What is the value of ${ask}?`,
        answer: N(ask === 'x' ? x : y), value: ask === 'x' ? x : y,
        distractors: [N(ask === 'x' ? y : x), N(ask === 'x' ? F(d - c * b, a - c * m) .neg() : F(-y)), N(ask === 'x' ? F(d - c * b, a + c * m) : m * x - b), N(ask === 'x' ? x + 1 : y + m)],
        explanation: `Substitute y = ${L(m, b)} into the second equation: ${a}x + ${c}(${L(m, b)}) = ${N(d)} → ${L(a + c * m, c * b)} = ${N(d)} → x = ${N(x)}. Then y = ${N(y)}. Trap: reporting the other coordinate. ${sysSolveExpl('', '')}`,
        check: (s) => plug(s, (v) => { const X = ask === 'x' ? v : (v - b) / m; const Y = ask === 'y' ? v : m * v + b; return eqz(Y, m * X + b) && eqz(a * X + c * Y, d); }),
      };
    },
  },
  {
    id: 'sys.sumdiff', diff: 1,
    gen: (r) => {
      const x = r.int(-10, 30), y = r.int(-10, 30), S = x + y, D = x - y;
      const ask = r.chance(0.5) ? 'x' : 'y';
      return {
        prompt: `x + y = ${N(S)}\nx ${MINUS} y = ${N(D)}\nWhat is the value of ${ask} in the solution (x, y) to the given system?`,
        answer: N(ask === 'x' ? x : y), value: ask === 'x' ? x : y,
        distractors: [N(ask === 'x' ? y : x), N(S + D), N(F(S, 2)), N(S - D)],
        explanation: `Add the equations: 2x = ${N(S + D)}, so x = ${N(x)}. Then y = ${N(S)} ${MINUS} ${N(x).replace(MINUS, '(' + MINUS)}${x < 0 ? ')' : ''} = ${N(y)}. Trap: forgetting to divide ${N(S + D)} by 2.`,
        check: (s) => plug(s, (v) => ask === 'x' ? eqz(v + (S - v), S) && eqz(v - (S - v), D) : eqz((S - v) - v, D)),
      };
    },
  },
  {
    id: 'sys.whichPair', diff: 1, pGrid: 0,
    gen: (r) => {
      const x = r.int(-6, 6), y = r.int(-6, 6);
      const a = r.nz(-5, 5), b = r.nz(-5, 5), c = r.nz(-5, 5), d = r.nz(-5, 5);
      if (a * d === b * c) return null;
      const e = a * x + b * y, f = c * x + d * y;
      // a point on line 1 only
      const p1 = [x + b, y - a], p2 = [x + d, y - c];
      return {
        prompt: `${T2(a, b)} = ${N(e)}\n${T2(c, d)} = ${N(f)}\nWhich ordered pair (x, y) is the solution to the given system of equations?`,
        answer: pair(x, y),
        distractors: [pair(p1[0], p1[1]), pair(p2[0], p2[1]), pair(y, x), pair(-x, -y)],
        explanation: `The solution must satisfy BOTH equations: ${a}(${N(x)}) + ${b}(${N(y)}) = ${N(e)} and ${c}(${N(x)}) + ${d}(${N(y)}) = ${N(f)}. Trap: ${pair(p1[0], p1[1])} works in the first equation only. Fast route: plug choices in, or graph both lines in Desmos.`,
        check: (s) => { const p = pairOf(s); return !!p && eqz(a * p[0] + b * p[1], e) && eqz(c * p[0] + d * p[1], f); },
      };
    },
  },
  {
    id: 'sys.tickets', diff: 2,
    gen: (r) => {
      const c = r.pick(TIX);
      const useCents = r.chance(0.3);
      const pa = useCents ? r.int(c.pa[0] * 4, c.pa[1] * 4) / 4 : r.int(c.pa[0], c.pa[1]);
      const pb = useCents ? r.int(c.pb[0] * 4, c.pb[1] * 4) / 4 : r.int(c.pb[0], c.pb[1]);
      const x = r.int(10, 150), y = r.int(10, 150), n = x + y, T = round2(pa * x + pb * y);
      const ask = r.chance(0.5) ? 'a' : 'b';
      const ans = ask === 'a' ? x : y;
      return {
        prompt: `${c.place} sold ${c.a} for ${money(pa, !Number.isInteger(pa))} each and ${c.b} for ${money(pb, !Number.isInteger(pb))} each. A total of ${big(n)} ${c.unit} were sold for ${money(T, !Number.isInteger(T))}. How many ${ask === 'a' ? c.a : c.b} were sold?`,
        answer: String(ans), value: ans,
        distractors: [String(ask === 'a' ? y : x), dec(T / (pa + pb), 1), String(Math.round(n / 2)), String(ans + 10)],
        explanation: `Let a = ${c.a}, b = ${c.b}: a + b = ${n} and ${dec(pa)}a + ${dec(pb)}b = ${dec(T)}. Substitute a = ${n} ${MINUS} b: ${dec(pa)}(${n} ${MINUS} b) + ${dec(pb)}b = ${dec(T)} → ${dec(pb - pa)}b = ${dec(T - pa * n)} → b = ${y}, so a = ${x}. Trap: answering the other quantity. Desmos: graph x + y = ${n} and ${dec(pa)}x + ${dec(pb)}y = ${dec(T)}.`,
        check: (s) => plug(s, (v) => { const other = n - v; return ask === 'a' ? eqz(pa * v + pb * other, T) : eqz(pa * other + pb * v, T); }),
      };
    },
  },
  {
    id: 'sys.elimScale', diff: 2,
    gen: (r) => {
      const x = r.int(-8, 8), y = r.int(-8, 8);
      const a = r.nz(-7, 7), b = r.nz(-7, 7), c = r.nz(-7, 7), d = r.nz(-7, 7);
      if (a * d === b * c || Math.abs(a) === 1 && Math.abs(b) === 1) return null;
      const e = a * x + b * y, f = c * x + d * y;
      const ask = r.chance(0.5) ? 'x' : 'y';
      const v = ask === 'x' ? x : y;
      return {
        prompt: `${T2(a, b)} = ${N(e)}\n${T2(c, d)} = ${N(f)}\nIf (x, y) is the solution to the system of equations above, what is the value of ${ask}?`,
        answer: N(v), value: v,
        distractors: [N(ask === 'x' ? y : x), N(-v), N(F(e + f, (ask === 'x' ? a + c : b + d) || 1)), N(v + 2)],
        explanation: `Eliminate ${ask === 'x' ? 'y' : 'x'}: multiply the equations so the ${ask === 'x' ? 'y' : 'x'}-coefficients cancel, then solve. You get x = ${N(x)}, y = ${N(y)}. Check in the first equation: ${a}(${N(x)}) + ${b}(${N(y)}) = ${N(e)} ✔. Fastest: graph both lines in Desmos and click the intersection.`,
        check: (s) => plug(s, (val) => { const det = a * d - b * c; const X = (e * d - b * f) / det, Y = (a * f - e * c) / det; return eqz(val, ask === 'x' ? X : Y); }),
      };
    },
  },
  {
    id: 'sys.addShortcut', diff: 2,
    gen: (r) => {
      const p = r.int(2, 9); let q = r.int(2, 9); if (q === p) q++;
      const x = r.int(-6, 12), y = r.int(-6, 12);
      const sum = r.chance(0.5);
      const e = p * x + q * y, f = q * x + p * y;
      const v = sum ? x + y : x - y;
      return {
        prompt: `${T2(p, q)} = ${N(e)}\n${T2(q, p)} = ${N(f)}\nIf (x, y) satisfies the system of equations above, what is the value of ${sum ? 'x + y' : `x ${MINUS} y`}?`,
        answer: N(v), value: v,
        distractors: [N(sum ? x - y : x + y), N(sum ? e + f : e - f), N(x), N(sum ? F(e + f, 2) : F(e - f, 2))],
        explanation: sum ? `Add the equations: ${p + q}x + ${p + q}y = ${N(e + f)}. Divide by ${p + q}: x + y = ${N(v)}. No need to find x and y separately!` : `Subtract the second from the first: ${N(p - q)}x ${MINUS} ${N(p - q)}y = ${N(e - f)}, i.e. ${p - q === 1 ? '' : N(p - q)}(x ${MINUS} y) = ${N(e - f)}, so x ${MINUS} y = ${N(v)}.` + ` Trap: stopping before dividing.`,
        check: (s) => plug(s, (val) => { const det = p * p - q * q; const X = (e * p - q * f) / det, Y = (p * f - e * q) / det; return eqz(val, sum ? X + Y : X - Y); }),
      };
    },
  },
  {
    id: 'sys.modelChoice', diff: 2, pGrid: 0,
    gen: (r) => {
      const c = r.pick(TIX);
      const pa = r.int(c.pa[0], c.pa[1]), pb = r.int(c.pb[0], c.pb[1]);
      const x = r.int(10, 90), y = r.int(10, 90), n = x + y, T = pa * x + pb * y;
      const sysS = (a: string, b: string) => `${a} and ${b}`;
      return {
        prompt: `${c.place} sold x ${c.a} at $${pa} each and y ${c.b} at $${pb} each, for a total of ${n} ${c.unit} and $${big(T)}. Which system of equations represents this situation?`,
        answer: sysS(`x + y = ${n}`, `${pa}x + ${pb}y = ${T}`),
        distractors: [sysS(`x + y = ${n}`, `${pb}x + ${pa}y = ${T}`), sysS(`x + y = ${T}`, `${pa}x + ${pb}y = ${n}`), sysS(`${pa}x + ${pb}y = ${n}`, `x + y = ${T}`), sysS(`x + y = ${n}`, `${pa + pb}(x + y) = ${T}`)],
        explanation: `One equation counts items (x + y = ${n}); the other counts money (price × quantity: ${pa}x + ${pb}y = ${T}). Trap: pairing each price with the wrong variable.`,
        check: (s) => s.split(' and ').every((eq) => { const [l, rr] = eq.split('='); return [[x, y], [x + pb - pa === 0 ? x : x, y]].every(([xx, yy]) => eqz(evSafe(l, { x: xx, y: yy }), evSafe(rr, { x: xx, y: yy }))); }),
      };
    },
  },
  {
    id: 'sys.intersect', diff: 2,
    gen: (r) => {
      const m1 = r.nz(-6, 6); let m2 = r.nz(-6, 6); if (m2 === m1) m2 = m1 + 1 || 2;
      const x = r.int(-6, 6), y = r.int(-12, 12), b1 = y - m1 * x, b2 = y - m2 * x;
      const ask = r.chance(0.5) ? 'a' : 'b';
      return {
        prompt: `In the xy-plane, the graphs of y = ${L(m1, b1)} and y = ${L(m2, b2)} intersect at the point (a, b). What is the value of ${ask}?`,
        answer: N(ask === 'a' ? x : y), value: ask === 'a' ? x : y,
        distractors: [N(ask === 'a' ? y : x), N(ask === 'a' ? F(b2 - b1, m1 + m2 || 1) : F(b1 + b2)), N(ask === 'a' ? -x : -y), N(ask === 'a' ? F(b1 - b2, m1 - m2).add(1) : y + 1)],
        explanation: `Set equal: ${L(m1, b1)} = ${L(m2, b2)} → ${N(m1 - m2)}x = ${N(b2 - b1)} → x = ${N(x)}. Then y = ${N(y)}. So (a, b) = ${pair(x, y)}. Desmos: graph both and click the intersection.`,
        check: (s) => plug(s, (v) => { const X = ask === 'a' ? v : (v - b1) / m1; return ask === 'a' ? eqz(m1 * v + b1, m2 * v + b2) : eqz(m1 * X + b1, m2 * X + b2) && eqz(v, m1 * X + b1); }),
      };
    },
  },
  {
    id: 'sys.mixture', diff: 3,
    gen: (r) => {
      const subst = r.pick(['saline', 'acid', 'sugar', 'alcohol', 'fertilizer']);
      const p = r.pick([5, 10, 12, 15, 20, 25]), q = r.pick([30, 35, 40, 45, 50, 60, 70]);
      const x = r.int(2, 30), y = r.int(2, 30), V = x + y;
      const amt = (p * x + q * y) / 100; const c = (100 * amt) / V;
      if (!Number.isInteger(c * 10)) return null;
      const unit = r.pick(['liters', 'milliliters', 'gallons']);
      const scale = unit === 'milliliters' ? 50 : 1;
      return {
        prompt: `A chemist mixes a ${p}% ${subst} solution with a ${q}% ${subst} solution to make ${big(V * scale)} ${unit} of a ${dec(c, 1)}% ${subst} solution. How many ${unit} of the ${p}% solution are used?`,
        answer: String(x * scale), value: x * scale,
        distractors: [String(y * scale), String(Math.round(V * scale / 2)), dec(V * scale * p / 100, 2), String((x + 1) * scale)],
        explanation: `Let a = ${unit} of ${p}% and b = ${unit} of ${q}%. a + b = ${V * scale} and ${p / 100}a + ${q / 100}b = ${dec(c / 100, 4)}(${V * scale}). Substituting b = ${V * scale} ${MINUS} a gives a = ${x * scale}. Trap: answering the amount of the ${q}% solution (${y * scale}).`,
        check: (s) => plug(s, (a) => eqz(p * a + q * (V * scale - a), c * V * scale)),
      };
    },
  },
  {
    id: 'sys.noSol', diff: 3,
    gen: (r) => {
      const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.int(-15, 15), mult = F(r.pick([2, 3, -2, 4, 1, 1]), r.pick([1, 1, 2]));
      const k = mult.mul(a), d = mult.mul(b);
      if (!d.isInt()) return null;
      let e = r.int(-20, 20);
      if (mult.mul(c).eq(e)) e += 1;
      if (r.chance(0.5)) {
        return {
          prompt: `${T2(a, b)} = ${N(c)}\nkx${plus(d)}y = ${N(e)}\nIn the given system of equations, k is a constant. If the system has no solution, what is the value of k?`.replace('kx + ', 'kx + ').replace(/kx \+ (−?)/, 'kx + $1'),
          answer: N(k), value: k,
          distractors: [N(k.neg()), N(F(e, c || 1)), N(F(-b, a)), N(a)],
          explanation: `No solution means parallel lines: same slope, different intercepts. The y-coefficients are in ratio ${N(d)}/${N(b)} = ${N(mult)}, so the x-coefficients must be in the same ratio: k = ${N(mult)}·${N(a)} = ${N(k)}. Constants: ${N(mult)}·${N(c)} = ${N(mult.mul(c))} ≠ ${N(e)}, so the lines are distinct. Trap: choosing k so that the lines are perpendicular.`,
          check: (s) => plug(s, (kk) => eqz(a * d.val() - b * kk, 0) && !eqz(c * kk, e * a)),
        };
      }
      // slope-intercept form: y = m x + b1 ; A x + B y = C, with A unknown
      const m = F(r.nz(-5, 5), r.pick([1, 2, 3])), B = r.nz(-6, 6) * m.d;
      const A = m.neg().mul(B);
      if (!A.isInt()) return null;
      const b1 = r.int(-9, 9); let C = r.int(-20, 20); if (F(C).eq(F(B).mul(b1))) C++;
      return {
        prompt: `y = ${terms([[m, 'x'], [b1, '']])}\nax${plus(B)}y = ${N(C)}\nIn the given system, a is a constant. For which value of a does the system have no solution?`,
        answer: N(A), value: A,
        distractors: [N(A.neg()), N(m), N(F(B).div(m).neg()), N(F(C).div(b1 || 1))],
        explanation: `The second line's slope is ${MINUS}a/${N(B)}. No solution requires equal slopes: ${MINUS}a/${N(B)} = ${N(m)}, so a = ${N(A)}. The intercepts differ (${N(b1)} vs ${N(F(C, B))}), so the lines are parallel and distinct. Trap: a = ${N(A.neg())} from dropping the negative sign.`,
        check: (s) => plug(s, (aa) => eqz(-aa / B, m.val()) && !eqz(C / B, b1)),
      };
    },
  },
  {
    id: 'sys.infSol', diff: 3,
    gen: (r) => {
      const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.nz(-12, 12);
      const k = F(r.pick([2, 3, 4, 5, 1, 3]), r.pick([1, 2, 1, 3]));
      if (k.eq(1)) return null;
      const A = k.mul(a), B = k.mul(b), C = k.mul(c);
      const ask = r.pick(['sum', 'a', 'b', 'prod'] as const);
      if (!C.isInt()) return null;
      const val = ask === 'sum' ? A.add(B) : ask === 'a' ? A : ask === 'b' ? B : A.mul(B);
      if (!okFrac(val, 4, 999)) return null;
      return {
        prompt: `${T2(a, b)} = ${N(c)}\nax + by = ${N(C)}\nIn the given system of equations, a and b are constants. If the system has infinitely many solutions, what is the value of ${ask === 'sum' ? 'a + b' : ask === 'prod' ? 'ab' : ask}?`,
        answer: N(val), value: val,
        distractors: [N(ask === 'sum' ? F(a + b) : ask === 'a' ? F(a) : ask === 'b' ? F(b) : F(a * b)), N(val.neg()), N(ask === 'sum' ? F(C).sub(a + b) : val.add(k)), N(val.mul(2))],
        explanation: `Infinitely many solutions means the equations describe the same line, so the second is a multiple of the first. ${N(C)} ÷ ${N(c)} = ${N(k)}, so a = ${N(k)}·${N(a)} = ${N(A)} and b = ${N(k)}·${N(b)} = ${N(B)}. ${ask === 'sum' ? `a + b = ${N(val)}` : ask === 'prod' ? `ab = ${N(val)}` : `${ask} = ${N(val)}`}. Trap: forgetting to scale both coefficients by ${N(k)}.`,
        check: (s) => plug(s, (v) => { const kk = C.val() / c; const aa = a * kk, bb = b * kk; return eqz(v, ask === 'sum' ? aa + bb : ask === 'a' ? aa : ask === 'b' ? bb : aa * bb); }),
      };
    },
  },
  {
    id: 'sys.howMany', diff: 3, pGrid: 0,
    gen: (r) => {
      const kind = r.pick(['one', 'none', 'inf'] as const);
      const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.int(-12, 12);
      const k = r.pick([2, 3, -2, -1, 4]);
      let A = k * a, B = k * b, C = k * c;
      if (kind === 'none') C += r.nz(-5, 5);
      if (kind === 'one') { A += r.nz(-3, 3); if (A * b === B * a) return null; }
      const labels = { one: 'Exactly one', none: 'Zero', inf: 'Infinitely many' };
      // sometimes show second in slope-intercept
      let second = `${T2(A, B)} = ${N(C)}`;
      if (r.chance(0.4) && B !== 0) {
        const m = F(-A, B), bb = F(C, B);
        if (m.d <= 3 && bb.d <= 3) second = `y = ${terms([[m, 'x'], [bb, '']])}`;
      }
      return {
        prompt: `${T2(a, b)} = ${N(c)}\n${second}\nHow many solutions does the given system of equations have?`,
        answer: labels[kind], order: 'keep',
        distractors: ['Zero', 'Exactly one', 'Exactly two', 'Infinitely many'].filter((z) => z !== labels[kind]),
        explanation: `Compare the lines. ${kind === 'one' ? `The slopes differ (${N(F(-a, b))} vs ${N(F(-A, B))}), so the lines cross once: exactly one solution.` : kind === 'none' ? `The second equation has the same slope as the first (${N(F(-a, b))}) but a different intercept, so the lines are parallel: no solution.` : `The second equation is ${k} times the first, so they are the same line: infinitely many solutions.`} Desmos: graph both — one point, parallel lines, or one overlapping line.`,
        check: (s) => {
          // independent: sample second equation as function
          const e2 = second.startsWith('y =') ? (x: number) => evSafe(rhs(second), { x }) : (x: number) => (C - A * x) / B;
          const e1 = (x: number) => (c - a * x) / b;
          const d0 = e1(0) - e2(0), d1 = e1(5) - e2(5);
          const truth = !approx(d0, d1) ? 'Exactly one' : approx(d0, 0) ? 'Infinitely many' : 'Zero';
          return s === truth;
        },
      };
    },
  },
  {
    id: 'sys.ratioExpr', diff: 3,
    gen: (r) => {
      const x = r.nz(-9, 9), y = r.nz(-9, 9);
      const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.nz(-6, 6), d = r.nz(-6, 6);
      if (a * d === b * c) return null;
      const e = a * x + b * y, f = c * x + d * y;
      const ask = r.pick(['x/y', 'xy', '2x − y', 'y − x'] as const);
      const val = ask === 'x/y' ? F(x, y) : ask === 'xy' ? F(x * y) : ask === '2x − y' ? F(2 * x - y) : F(y - x);
      const shown = ask.replace('−', MINUS);
      return {
        prompt: `${T2(a, b)} = ${N(e)}\n${T2(c, d)} = ${N(f)}\nThe solution to the given system is (x, y). What is the value of ${shown}?`,
        answer: N(val), value: val,
        distractors: [N(ask === 'x/y' ? F(y, x) : ask === 'xy' ? F(x + y) : ask === '2x − y' ? F(2 * x + y) : F(x - y)), N(F(x)), N(F(y)), N(val.add(1))],
        explanation: `Solve the system (elimination or Desmos): x = ${N(x)}, y = ${N(y)}. Then ${shown} = ${N(val)}. Trap: stopping after finding just x or y.`,
        check: (s) => plug(s, (v) => { const det = a * d - b * c; const X = (e * d - b * f) / det, Y = (a * f - e * c) / det; const t = ask === 'x/y' ? X / Y : ask === 'xy' ? X * Y : ask === '2x − y' ? 2 * X - Y : Y - X; return eqz(v, t); }),
      };
    },
  },
  {
    id: 'sys.paramSolution', diff: 3,
    gen: (r) => {
      const x = r.nz(-5, 6), y = r.int(-8, 8), m = r.nz(-5, 5), e = m * x - y; // m x − y = e
      const A = r.nz(-6, 6), b = r.nz(-6, 6), c = A * x + b * y;
      return {
        prompt: `ax${plus(b)}y = ${N(c)}\n${m === 1 ? '' : m === -1 ? MINUS : m}x ${MINUS} y = ${N(e)}\nIn the given system, a is a constant. The system has a solution whose x-value is ${N(x)}. What is the value of a?`,
        answer: N(A), value: A,
        distractors: [N(F(c + b * y, x)), N(F(c, x)), N(-A), N(y)],
        explanation: `From the second equation with x = ${N(x)}: y = ${N(m * x)} ${MINUS} ${N(e).replace(MINUS, '(' + MINUS)}${e < 0 ? ')' : ''} = ${N(y)}. Substitute into the first: ${N(x)}a + ${b}(${N(y)}) = ${N(c)} → a = ${N(A)}. Trap: plugging x into the first equation without finding y first.`,
        check: (s) => plug(s, (aa) => { const Y = m * x - e; return eqz(aa * x + b * Y, c); }),
      };
    },
  },
  {
    id: 'sys.wind', diff: 3,
    gen: (r) => {
      const ctx = r.pick([
        { who: 'A small plane', med: 'with a tailwind', against: 'against the same headwind', unit: 'miles', what: 'wind', still: 'in still air', ru: 'miles per hour' },
        { who: 'A motorboat', med: 'downstream', against: 'upstream', unit: 'miles', what: 'current', still: 'in still water', ru: 'miles per hour' },
        { who: 'A kayaker', med: 'downstream', against: 'upstream', unit: 'kilometers', what: 'current', still: 'in still water', ru: 'kilometers per hour' },
      ]);
      const big2 = ctx.who === 'A small plane';
      const p = big2 ? r.int(12, 30) * 10 : r.int(4, 30), w = big2 ? r.int(2, 8) * 5 : r.int(1, Math.floor(p / 3));
      if (w >= p) return null;
      const t1 = r.int(2, 6);
      const D = (p + w) * t1, t2 = F(D, p - w);
      if (!(t2.d === 1 || t2.d === 2 || t2.d === 4)) return null;
      const askW = r.chance(0.5);
      return {
        prompt: `${ctx.who} travels ${big(D)} ${ctx.unit} ${ctx.med} in ${t1} hours. The return trip of ${big(D)} ${ctx.unit} ${ctx.against} takes ${dec(t2.val(), 2)} hours. Assuming constant speeds, what is the speed of the ${askW ? ctx.what : `${ctx.who.split(' ').slice(1).join(' ')} ${ctx.still}`}, in ${ctx.ru}?`,
        answer: String(askW ? w : p), value: askW ? w : p,
        distractors: [String(askW ? p : w), String(p + w), String(p - w), dec((D / t1 - D / t2.val()), 2)],
        explanation: `Speeds: ${big(D)}/${t1} = ${p + w} with the ${ctx.what} and ${big(D)}/${dec(t2.val())} = ${p - w} against it. So s + c = ${p + w} and s ${MINUS} c = ${p - w}. Adding: 2s = ${2 * p} → s = ${p}, c = ${w}. Trap: forgetting to halve the difference (${2 * w}).`,
        check: (s) => plug(s, (v) => { const up = D / t1, dn = D / t2.val(); return eqz(v, askW ? (up - dn) / 2 : (up + dn) / 2); }),
      };
    },
  },
];

// ============================== linear_inequalities ==============================
const lin: Template[] = [
  {
    id: 'lin.solve', diff: 1, pGrid: 0,
    gen: (r) => {
      const a = r.nz(-8, 8), x0 = r.int(-10, 10), b = r.int(-15, 15), c = a * x0 + b;
      const op = r.pick(['<', '>', '≤', '≥']);
      const flip = (o: string) => ({ '<': '>', '>': '<', '≤': '≥', '≥': '≤' } as Record<string, string>)[o];
      const solOp = a < 0 ? flip(op) : op;
      const ineq = `${L(a, b)} ${op} ${N(c)}`;
      return {
        prompt: `Which of the following describes all solutions to the inequality ${ineq}?`,
        answer: `x ${solOp} ${N(x0)}`,
        distractors: [`x ${flip(solOp)} ${N(x0)}`, `x ${solOp} ${N(-x0)}`, `x ${flip(solOp)} ${N(-x0)}`, `x ${solOp} ${N(F(c + b, a))}`],
        explanation: `${b >= 0 ? 'Subtract ' + b : 'Add ' + -b}: ${a}x ${op} ${N(c - b)}. Divide by ${a}${a < 0 ? ' and FLIP the sign because you divided by a negative' : ''}: x ${solOp} ${N(x0)}. Trap: ${a < 0 ? 'not flipping the inequality' : 'flipping when you divide by a positive'}.`,
        check: (s) => [x0 - 3, x0 - 0.5, x0, x0 + 0.5, x0 + 3].every((t) => relSafe(s, { x: t }) === rel(ineq, { x: t })),
      };
    },
  },
  {
    id: 'lin.maxCount', diff: 1,
    gen: (r) => {
      const ctx = r.pick([
        ['A delivery van weighs', 'pounds empty and can carry a total of at most', 'pounds including the van. Each package weighs', 'pounds', 'packages'],
        ['An event space charges a rental fee of', 'dollars. A club has a budget of at most', 'dollars, and each guest costs', 'dollars', 'guests'],
        ['A phone plan costs', 'dollars per month plus fees. Maya can spend at most', 'dollars per month, and each extra gigabyte of data costs', 'dollars', 'extra gigabytes'],
        ['An elevator holds an operator weighing', 'pounds and has a capacity of at most', 'pounds. Each crate weighs', 'pounds', 'crates'],
        ['A school pays a bus fee of', 'dollars for a field trip and has at most', 'dollars to spend. Admission costs', 'dollars per student', 'students'],
      ]);
      const F0 = r.int(5, 60) * 10, rate = r.int(3, 45), B = F0 + rate * r.int(5, 60) + r.int(1, rate - 1);
      const n = Math.floor((B - F0) / rate);
      return {
        prompt: `${ctx[0]} ${big(F0)} ${ctx[1]} ${big(B)} ${ctx[2]} ${rate} ${ctx[3]}. What is the maximum number of ${ctx[4]} possible?`,
        answer: String(n), value: n,
        distractors: [String(n + 1), String(Math.floor(B / rate)), String(Math.ceil((B + F0) / rate)), String(n - 1)],
        explanation: `${big(F0)} + ${rate}n ≤ ${big(B)} → ${rate}n ≤ ${big(B - F0)} → n ≤ ${dec((B - F0) / rate, 2)}. The count must be a whole number, so the maximum is ${n}. Trap: rounding up to ${n + 1} breaks the limit.`,
        check: (s) => plug(s, (v) => Number.isInteger(v) && F0 + rate * v <= B && F0 + rate * (v + 1) > B),
      };
    },
  },
  {
    id: 'lin.whichValue', diff: 1, rangeAnswer: true, pGrid: 0,
    gen: (r) => {
      const a = r.nz(-6, 6), b = r.int(-12, 12), c = r.int(-20, 20);
      const op = r.pick(['<', '>', '≤', '≥']);
      const ineq = `${L(a, b)} ${op} ${N(c)}`;
      const cand = Array.from({ length: 21 }, (_, i) => i - 10);
      const good = cand.filter((t) => rel(ineq, { x: t })), bad = cand.filter((t) => !rel(ineq, { x: t }));
      if (good.length === 0 || bad.length < 3) return null;
      const ans = r.pick(good);
      return {
        prompt: `Which of the following values of x satisfies the inequality ${ineq}?`,
        answer: N(ans), order: 'sort',
        distractors: r.sample(bad, 6).map(N),
        explanation: `Solve: ${a}x ${op} ${N(c - b)} → x ${a < 0 ? ({ '<': '>', '>': '<', '≤': '≥', '≥': '≤' } as Record<string, string>)[op] : op} ${N(F(c - b, a))}. Only ${N(ans)} is in that range. Check: ${a}(${N(ans)})${plus(b)} = ${N(a * ans + b)}, which is ${op} ${N(c)} ✔.`,
        check: (s) => plug(s, (v) => rel(ineq, { x: v })),
      };
    },
  },
  {
    id: 'lin.modelIneq', diff: 2, pGrid: 0,
    gen: (r) => {
      const ctx = r.pick([
        { s: (F0: number, k: number, T: number) => `A club has already raised $${F0} and sells raffle tickets for $${k} each. The club needs to raise at least $${T} in total.`, op: '≥', v: 'tickets sold' },
        { s: (F0: number, k: number, T: number) => `A truck with a ${F0}-pound driver and gear can carry at most ${T} pounds. Each box loaded onto the truck weighs ${k} pounds.`, op: '≤', v: 'boxes loaded' },
        { s: (F0: number, k: number, T: number) => `A runner has completed ${F0} miles this month and runs ${k} miles per day. She wants to run more than ${T} miles this month.`, op: '>', v: 'days she runs' },
        { s: (F0: number, k: number, T: number) => `A student has ${F0} minutes of screen time used and each episode is ${k} minutes. Her limit is fewer than ${T} total minutes.`, op: '<', v: 'episodes watched' },
      ]);
      const F0 = r.int(2, 30) * 5, k = r.int(2, 15), T = F0 + k * r.int(5, 40);
      const truthOp = ctx.op;
      const mk = (lhs: string, op: string, rr: number) => `${lhs} ${op} ${rr}`;
      const ans = mk(`${F0} + ${k}n`, truthOp, T);
      const others = ['≥', '≤', '>', '<'].filter((o) => o !== truthOp);
      return {
        prompt: `${ctx.s(F0, k, T)} Which inequality represents this situation, where n is the number of ${ctx.v}?`,
        answer: ans,
        distractors: [mk(`${F0} + ${k}n`, others[0], T), mk(`${k} + ${F0}n`, truthOp, T), mk(`${F0} + ${k}n`, others[1], T), mk(`${k}n`, truthOp, T + F0)],
        explanation: `Total = starting amount + rate × n = ${F0} + ${k}n. "${truthOp === '≥' ? 'at least' : truthOp === '≤' ? 'at most' : truthOp === '>' ? 'more than' : 'fewer than'}" means ${truthOp}. So ${ans}. Trap: "at least" is ≥ and "at most" is ≤ — don't swap them.`,
        check: (s) => Array.from({ length: 60 }, (_, i) => i).every((n) => {
          const tot = F0 + k * n;
          const truth = truthOp === '≥' ? tot >= T : truthOp === '≤' ? tot <= T : truthOp === '>' ? tot > T : tot < T;
          return relSafe(s, { n }) === truth;
        }),
      };
    },
  },
  {
    id: 'lin.compound', diff: 2,
    gen: (r) => {
      const b = r.pick([2, 3, 4, 5, -2, -3]), c = r.int(-10, 10);
      const lo = r.int(-25, 5), hi = lo + r.int(10, 40);
      const op1 = r.pick(['<', '≤']), op2 = r.pick(['<', '≤']);
      const ineq = `${N(lo)} ${op1} ${L(b, c)} ${op2} ${N(hi)}`;
      const ints = Array.from({ length: 200 }, (_, i) => i - 100).filter((x) => rel(ineq, { x }));
      if (ints.length < 2) return null;
      const ask = r.pick(['count', 'max', 'min'] as const);
      const val = ask === 'count' ? ints.length : ask === 'max' ? Math.max(...ints) : Math.min(...ints);
      return {
        prompt: `${ineq}\n${ask === 'count' ? 'How many integer values of x satisfy the given compound inequality?' : `What is the ${ask === 'max' ? 'greatest' : 'least'} integer value of x that satisfies the given inequality?`}`,
        answer: N(val), value: val,
        distractors: [N(val + 1), N(val - 1), N(ask === 'count' ? hi - lo : -val), N(ask === 'count' ? ints.length + 2 : val + 2)],
        explanation: `${c >= 0 ? 'Subtract ' + c + ' from' : 'Add ' + -c + ' to'} all three parts, then divide all three by ${b}${b < 0 ? ' (flip both signs!)' : ''}: x is between ${b > 0 ? N(F(lo - c, b)) : N(F(hi - c, b))} and ${b > 0 ? N(F(hi - c, b)) : N(F(lo - c, b))}. The integers in range run from ${N(Math.min(...ints))} to ${N(Math.max(...ints))}${ask === 'count' ? `, which is ${ints.length} integers` : ''}. Trap: including an endpoint that uses a strict < sign.`,
        check: (s) => plug(s, (v) => { const xs: number[] = []; for (let x = -200; x <= 200; x++) { const y = b * x + c; const ok = (op1 === '<' ? lo < y : lo <= y) && (op2 === '<' ? y < hi : y <= hi); if (ok) xs.push(x); } return eqz(v, ask === 'count' ? xs.length : ask === 'max' ? xs[xs.length - 1] : xs[0]); }),
      };
    },
  },
  {
    id: 'lin.pointSystem', diff: 2, pGrid: 0,
    gen: (r) => {
      const m1 = r.nz(-4, 4), b1 = r.int(-6, 6), m2 = r.nz(-4, 4), b2 = r.int(-6, 6);
      if (m1 === m2) return null;
      const o1 = r.pick(['>', '≥']), o2 = r.pick(['<', '≤']);
      const sysS = `y ${o1} ${L(m1, b1)}\ny ${o2} ${L(m2, b2)}`;
      const inside = (x: number, y: number) => rel(`y ${o1} ${L(m1, b1)}`, { x, y }) && rel(`y ${o2} ${L(m2, b2)}`, { x, y });
      const pts: [number, number][] = [];
      for (let x = -6; x <= 6; x++) for (let y = -12; y <= 12; y++) pts.push([x, y]);
      const good = pts.filter(([x, y]) => inside(x, y)), bad = pts.filter(([x, y]) => !inside(x, y));
      if (good.length === 0) return null;
      const g = r.pick(good);
      return {
        prompt: `${sysS}\nWhich point (x, y) is a solution to the given system of inequalities?`,
        answer: pair(g[0], g[1]),
        distractors: r.sample(bad.filter(([x]) => Math.abs(x - g[0]) <= 3), 6).map(([x, y]) => pair(x, y)),
        explanation: `Test the point in both inequalities. For ${pair(g[0], g[1])}: ${N(g[1])} ${o1} ${N(m1 * g[0] + b1)} ✔ and ${N(g[1])} ${o2} ${N(m2 * g[0] + b2)} ✔. Each wrong choice fails at least one inequality. Desmos: type both inequalities and see which point is in the overlap.`,
        check: (s) => { const p = pairOf(s); return !!p && inside(p[0], p[1]); },
      };
    },
  },
  {
    id: 'lin.twoVar', diff: 2,
    gen: (r) => {
      const ctx = r.pick([
        ['A caterer can spend at most', 'dollars on x pounds of chicken at', 'dollars per pound and y pounds of rice at', 'dollars per pound', 'pounds of chicken', 'pounds of rice'],
        ['A gardener has at most', 'square feet for x tomato plants needing', 'square feet each and y pepper plants needing', 'square feet each', 'tomato plants', 'pepper plants'],
        ['A teacher has at most', 'minutes for x short presentations lasting', 'minutes each and y long presentations lasting', 'minutes each', 'short presentations', 'long presentations'],
      ]);
      const a = r.int(2, 12), b = r.int(3, 15), x = r.int(2, 15), Tt = a * x + b * r.int(3, 20) + r.int(0, b - 1);
      const y = Math.floor((Tt - a * x) / b);
      return {
        prompt: `${ctx[0]} ${Tt} ${ctx[1]} ${a} ${ctx[2]} ${b} ${ctx[3]}, so ${a}x + ${b}y ≤ ${Tt}. If there are ${x} ${ctx[4]}, what is the greatest possible whole number of ${ctx[5]}?`,
        answer: String(y), value: y,
        distractors: [String(y + 1), String(Math.floor(Tt / b)), String(Tt - a * x), dec((Tt - a * x) / b, 2)],
        explanation: `Substitute x = ${x}: ${a * x} + ${b}y ≤ ${Tt} → ${b}y ≤ ${Tt - a * x} → y ≤ ${dec((Tt - a * x) / b, 2)}. Greatest whole number: ${y}. Trap: rounding up.`,
        check: (s) => plug(s, (v) => Number.isInteger(v) && a * x + b * v <= Tt && a * x + b * (v + 1) > Tt),
      };
    },
  },
  {
    id: 'lin.systemContext', diff: 3,
    gen: (r) => {
      const N0 = r.int(20, 60), a = r.int(10, 30), b = r.int(a + 5, 80), s = r.int(3, N0 - 5);
      const W = a * s + b * r.int(3, N0 - s) + r.int(0, b - 1);
      const byCount = N0 - s, byWeight = Math.floor((W - a * s) / b);
      if (byWeight < 0) return null;
      const ans = Math.min(byCount, byWeight);
      if (byCount === byWeight) return null;
      return {
        prompt: `A freight elevator can carry at most ${N0} boxes and at most ${big(W)} pounds per trip. Small boxes weigh ${a} pounds each and large boxes weigh ${b} pounds each. If ${s} small boxes are loaded, what is the maximum number of large boxes that can be added on the same trip?`,
        answer: String(ans), value: ans,
        distractors: [String(Math.max(byCount, byWeight)), String(Math.floor(W / b)), String(ans + 1), String(N0 - ans > 0 ? N0 - ans : ans + 2)],
        explanation: `Two limits: count s + L ≤ ${N0} → L ≤ ${byCount}; weight ${a}(${s}) + ${b}L ≤ ${big(W)} → L ≤ ${dec((W - a * s) / b, 2)} → L ≤ ${byWeight}. Both must hold, so the max is the smaller: ${ans}. Trap: checking only one constraint.`,
        check: (z) => plug(z, (L) => Number.isInteger(L) && s + L <= N0 && a * s + b * L <= W && !(s + L + 1 <= N0 && a * s + b * (L + 1) <= W)),
      };
    },
  },
  {
    id: 'lin.fracIneq', diff: 3,
    gen: (r) => {
      const p = r.int(2, 6); let q = r.int(2, 8); if (q === p) q++;
      const [lo, hi] = p < q ? [p, q] : [q, p];
      const c1 = r.int(-6, 6), c2 = r.int(-6, 6);
      // x/lo + c1 ≥ x/hi + c2 → x(1/lo − 1/hi) ≥ c2 − c1 → x ≥ (c2 − c1)·lo·hi/(hi − lo)
      const bound = F((c2 - c1) * lo * hi, hi - lo);
      if (!okFrac(bound, 4, 300)) return null;
      const op = r.pick(['≥', '>']);
      const ineq = `x/${lo}${plus(c1)} ${op} x/${hi}${plus(c2)}`;
      if (op === '≥') {
        return {
          prompt: `${ineq}\nWhat is the least value of x that satisfies the given inequality?`,
          answer: N(bound), value: bound,
          distractors: [N(bound.neg()), N(F((c2 - c1) * (hi - lo))), N(F((c2 - c1) * lo * hi, hi + lo)), N(F(c2 - c1))],
          explanation: `Multiply by ${lo * hi}: ${hi}x${plus(c1 * lo * hi)} ≥ ${lo}x${plus(c2 * lo * hi)}. So ${hi - lo}x ≥ ${N((c2 - c1) * lo * hi)} and x ≥ ${N(bound)}. Least value: ${N(bound)}. Trap: forgetting to multiply the constants by ${lo * hi}.`,
          check: (s) => plug(s, (v) => rel(ineq.replace('>', '≥'), { x: v }) && !rel(ineq.replace('>', '≥'), { x: v - 1e-4 })),
        };
      }
      const op2 = '>';
      return {
        prompt: `Which of the following describes all solutions to x/${lo}${plus(c1)} ${op2} x/${hi}${plus(c2)}?`,
        answer: `x > ${N(bound)}`, mcOnly: true,
        distractors: [`x < ${N(bound)}`, `x > ${N(bound.neg())}`, `x < ${N(bound.neg())}`, `x > ${N(F(c2 - c1))}`],
        explanation: `Multiply both sides by ${lo * hi} (positive, no flip): ${hi}x${plus(c1 * lo * hi)} > ${lo}x${plus(c2 * lo * hi)}. Then ${hi - lo}x > ${N((c2 - c1) * lo * hi)}, so x > ${N(bound)}. Trap: x/${lo} is LARGER than x/${hi} only for positive x — just do the algebra.`,
        check: (s) => [-50, -7.3, 0, 3.1, 12.7, 60, bound.val() + 0.01, bound.val() - 0.01].every((t) => relSafe(s, { x: t }) === rel(ineq, { x: t })),
      };
    },
  },
  {
    id: 'lin.absValue', diff: 3,
    gen: (r) => {
      const a = r.int(-10, 15), b = r.int(2, 12);
      if (r.chance(0.5)) {
        const strict = r.chance(0.5);
        const ineq = `|x ${a >= 0 ? MINUS + ' ' + a : '+ ' + -a}| ${strict ? '<' : '≤'} ${b}`;
        const count = strict ? 2 * b - 1 : 2 * b + 1;
        return {
          prompt: `How many integer values of x satisfy ${ineq}?`,
          answer: String(count), value: count,
          distractors: [String(strict ? 2 * b + 1 : 2 * b - 1), String(2 * b), String(b), String(count + 2)],
          explanation: `${ineq} means x is within ${b} of ${N(a)}: ${N(a - b)} ${strict ? '<' : '≤'} x ${strict ? '<' : '≤'} ${N(a + b)}. Integers: ${strict ? `${N(a - b + 1)} through ${N(a + b - 1)}` : `${N(a - b)} through ${N(a + b)}`}, which is ${count}. Trap: forgetting to count both endpoints (or including them with a strict sign).`,
          check: (s) => plug(s, (v) => { let n = 0; for (let x = -100; x <= 100; x++) if (strict ? Math.abs(x - a) < b : Math.abs(x - a) <= b) n++; return v === n; }),
        };
      }
      const lo = a - b, hi = a + b;
      const ab = (c: number, d: number) => `|x ${c >= 0 ? MINUS + ' ' + c : '+ ' + -c}| ≤ ${d}`;
      return {
        prompt: `Which inequality is equivalent to ${N(lo)} ≤ x ≤ ${N(hi)}?`,
        answer: ab(a, b), mcOnly: true,
        distractors: [ab(-a, b), ab(a, 2 * b), ab(b, a > 0 ? a : -a + 1), `|x| ≤ ${hi}`],
        explanation: `The center is the midpoint (${N(lo)} + ${N(hi)})/2 = ${N(a)} and the distance to each end is ${b}. So |x ${MINUS} ${N(a)}| ≤ ${b}, written ${ab(a, b)}. Trap: using the width ${2 * b} instead of the half-width ${b}.`,
        check: (s) => [lo - 1, lo, lo + 0.5, a, hi, hi + 1, -lo - 3].every((t) => relSafe(s, { x: t }) === (t >= lo - 1e-9 && t <= hi + 1e-9)),
      };
    },
  },
  {
    id: 'lin.paramPoint', diff: 3, rangeAnswer: true, pGrid: 0,
    gen: (r) => {
      const m = r.nz(-5, 5), px = r.int(-6, 6), py = r.int(-10, 10);
      const op = r.pick(['<', '>', '≤', '≥']);
      // point (px, py) satisfies y op m x + c  → condition on c
      const crit = py - m * px;
      const ineq = `y ${op} ${terms([[m, 'x']])} + c`;
      const holds = (c: number) => rel(`${py} ${op} ${m * px} + ${c}`.replace(/--/g, '+'), {});
      const cands = Array.from({ length: 41 }, (_, i) => crit - 20 + i);
      const good = cands.filter(holds), bad = cands.filter((c) => !holds(c));
      if (!good.length || bad.length < 3) return null;
      const ans = r.pick(good.filter((c) => Math.abs(c - crit) <= 6));
      if (ans === undefined) return null;
      return {
        prompt: `In the xy-plane, the point ${pair(px, py)} lies in the solution region of the inequality ${ineq}, where c is a constant. Which of the following could be the value of c?`,
        answer: N(ans), order: 'sort',
        distractors: r.sample(bad.filter((c) => Math.abs(c - crit) <= 8), 5).map(N),
        explanation: `Substitute the point: ${N(py)} ${op} ${N(m * px)} + c, so c ${({ '<': '>', '>': '<', '≤': '≥', '≥': '≤' } as Record<string, string>)[op]} ${N(crit)}. Only ${N(ans)} works among the choices. Trap: solving for c with the inequality pointing the wrong way.`,
        check: (s) => plug(s, (c) => { const y = py, rhsV = m * px + c; return op === '<' ? y < rhsV : op === '>' ? y > rhsV : op === '≤' ? y <= rhsV : y >= rhsV; }),
      };
    },
  },
];

export const ALGEBRA: SkillDef[] = [
  { skill: 'linear_eq_one_var', domain: 'algebra', abbr: 'le1', count: 300, templates: le1 },
  { skill: 'linear_eq_two_var', domain: 'algebra', abbr: 'le2', count: 240, templates: le2 },
  { skill: 'linear_functions', domain: 'algebra', abbr: 'lfn', count: 260, templates: lfn },
  { skill: 'systems_linear', domain: 'algebra', abbr: 'sys', count: 400, templates: sys },
  { skill: 'linear_inequalities', domain: 'algebra', abbr: 'lin', count: 240, templates: lin },
];
void sm; void xv;
