// Safe math-expression engine for the in-app calculator (no eval).
// Supports: + - * / ^, parentheses, implicit multiplication (2x, 3(4), (x+1)(x-1), 2π, 3sin(x)),
// unary minus, postfix ! and %, constants π/pi/e, variable x (graphing) and `ans`,
// functions: sin cos tan asin acos atan sqrt cbrt abs ln log exp round floor ceil.

export type AngleMode = 'deg' | 'rad';

type Tok =
  | { t: 'num'; v: number }
  | { t: 'id'; v: string }
  | { t: 'op'; v: string }
  | { t: 'lp' }
  | { t: 'rp' };

type Node =
  | { k: 'num'; v: number }
  | { k: 'var'; name: 'x' | 'ans' }
  | { k: 'un'; op: '-' | '!' | '%'; a: Node }
  | { k: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Node; b: Node }
  | { k: 'fn'; name: string; a: Node };

const FUNCS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'abs', 'ln', 'log', 'exp', 'round', 'floor', 'ceil']);
const CONSTS: Record<string, number> = { pi: Math.PI, π: Math.PI, e: Math.E };

export class CalcError extends Error {}

function normalize(src: string): string {
  return src
    .replace(/×|·/g, '*')
    .replace(/÷/g, '/')
    .replace(/−|–/g, '-')
    .replace(/√/g, 'sqrt')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\*\*/g, '^')
    .replace(/\s+/g, '')
    .replace(/^y=/i, '')
    .replace(/^f\(x\)=/i, '');
}

function tokenize(src: string): Tok[] {
  const s = normalize(src);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      // scientific notation like 1e5 / 2.5e-3 (only when followed by digits)
      if (s[j] === 'e' && /[0-9]/.test(s[j + 1] ?? '') ) {
        j++;
        while (j < s.length && /[0-9]/.test(s[j])) j++;
      } else if (s[j] === 'e' && /[+-]/.test(s[j + 1] ?? '') && /[0-9]/.test(s[j + 2] ?? '')) {
        j += 2;
        while (j < s.length && /[0-9]/.test(s[j])) j++;
      }
      const str = s.slice(i, j);
      if ((str.match(/\./g) ?? []).length > 1) throw new CalcError('Bad number');
      out.push({ t: 'num', v: Number(str) });
      i = j;
    } else if (/[a-zπ]/i.test(c)) {
      let j = i;
      while (j < s.length && /[a-zπ]/i.test(s[j])) j++;
      let word = s.slice(i, j).toLowerCase();
      // split runs like "xsin" / "pix" / "2xx" into known pieces
      while (word.length) {
        const fn = [...FUNCS].sort((a, b) => b.length - a.length).find((f) => word.startsWith(f));
        const piece = fn ?? (word.startsWith('pi') ? 'pi' : word.startsWith('ans') ? 'ans' : word[0]);
        if (!fn && !['pi', 'ans', 'x', 'e', 'π'].includes(piece)) throw new CalcError(`Unknown "${word}"`);
        out.push({ t: 'id', v: piece });
        word = word.slice(piece.length);
      }
      i = j;
    } else if ('+-*/^!%'.includes(c)) {
      out.push({ t: 'op', v: c });
      i++;
    } else if (c === '(' || c === '[') {
      out.push({ t: 'lp' });
      i++;
    } else if (c === ')' || c === ']') {
      out.push({ t: 'rp' });
      i++;
    } else if (c === ',') {
      throw new CalcError('Use a decimal point, not a comma');
    } else {
      throw new CalcError(`Unexpected "${c}"`);
    }
  }
  return out;
}

class Parser {
  private i = 0;
  constructor(private toks: Tok[]) {}
  private peek() {
    return this.toks[this.i];
  }
  private next() {
    return this.toks[this.i++];
  }
  parse(): Node {
    if (!this.toks.length) throw new CalcError('Empty');
    const n = this.expr();
    if (this.i < this.toks.length) throw new CalcError('Unexpected input');
    return n;
  }
  // expr := term (('+'|'-') term)*
  private expr(): Node {
    let a = this.term();
    for (;;) {
      const p = this.peek();
      if (p?.t === 'op' && (p.v === '+' || p.v === '-')) {
        this.next();
        a = { k: 'bin', op: p.v, a, b: this.term() };
      } else return a;
    }
  }
  // term := unary (('*'|'/'|implicit) unary)*
  private term(): Node {
    let a = this.unary();
    for (;;) {
      const p = this.peek();
      if (p?.t === 'op' && (p.v === '*' || p.v === '/')) {
        this.next();
        a = { k: 'bin', op: p.v as '*' | '/', a, b: this.unary() };
      } else if (p && (p.t === 'num' || p.t === 'id' || p.t === 'lp')) {
        a = { k: 'bin', op: '*', a, b: this.unary() }; // implicit multiplication
      } else return a;
    }
  }
  // unary := '-' unary | '+' unary | power
  private unary(): Node {
    const p = this.peek();
    if (p?.t === 'op' && (p.v === '-' || p.v === '+')) {
      this.next();
      const a = this.unary();
      return p.v === '-' ? { k: 'un', op: '-', a } : a;
    }
    return this.power();
  }
  // power := postfix ('^' unary)?   (right-assoc, so -2^2 = -4 and 2^-1 works)
  private power(): Node {
    const base = this.postfix();
    const p = this.peek();
    if (p?.t === 'op' && p.v === '^') {
      this.next();
      return { k: 'bin', op: '^', a: base, b: this.unary() };
    }
    return base;
  }
  private postfix(): Node {
    let a = this.atom();
    for (;;) {
      const p = this.peek();
      if (p?.t === 'op' && (p.v === '!' || p.v === '%')) {
        this.next();
        a = { k: 'un', op: p.v as '!' | '%', a };
      } else return a;
    }
  }
  private atom(): Node {
    const t = this.next();
    if (!t) throw new CalcError('Incomplete');
    if (t.t === 'num') return { k: 'num', v: t.v };
    if (t.t === 'lp') {
      const n = this.expr();
      if (this.peek()?.t === 'rp') this.next(); // tolerate a missing final ")"
      else if (this.i < this.toks.length) throw new CalcError('Missing )');
      return n;
    }
    if (t.t === 'id') {
      if (t.v === 'x' || t.v === 'ans') return { k: 'var', name: t.v };
      if (t.v in CONSTS) return { k: 'num', v: CONSTS[t.v] };
      if (FUNCS.has(t.v)) {
        // function argument: parenthesised expr, or a bare power-level term (sin30, √2)
        const p = this.peek();
        if (!p) throw new CalcError('Incomplete');
        const arg = p.t === 'lp' ? this.atom() : this.power();
        // allow sin(x)^2 style: handled by caller's power()
        return { k: 'fn', name: t.v, a: arg };
      }
    }
    throw new CalcError('Syntax error');
  }
}

function fact(n: number): number {
  if (n < 0 || !Number.isInteger(n)) throw new CalcError('! needs a whole number');
  if (n > 170) return Infinity;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export interface Env {
  x?: number;
  ans?: number;
  mode: AngleMode;
}

function evalNode(n: Node, env: Env): number {
  switch (n.k) {
    case 'num':
      return n.v;
    case 'var':
      if (n.name === 'x') {
        if (env.x === undefined) throw new CalcError('x only works in Graph mode');
        return env.x;
      }
      return env.ans ?? 0;
    case 'un': {
      const a = evalNode(n.a, env);
      return n.op === '-' ? -a : n.op === '%' ? a / 100 : fact(a);
    }
    case 'bin': {
      const a = evalNode(n.a, env);
      const b = evalNode(n.b, env);
      switch (n.op) {
        case '+':
          return a + b;
        case '-':
          return a - b;
        case '*':
          return a * b;
        case '/':
          return a / b;
        case '^':
          // real cube roots etc. of negatives: (-8)^(1/3) = -2
          if (a < 0 && !Number.isInteger(b)) {
            const inv = 1 / b;
            if (Number.isInteger(Math.round(inv)) && Math.abs(inv - Math.round(inv)) < 1e-9 && Math.round(inv) % 2 !== 0) {
              return -Math.pow(-a, b);
            }
          }
          return Math.pow(a, b);
      }
    }
    case 'fn': {
      const a = evalNode(n.a, env);
      const toRad = env.mode === 'deg' ? Math.PI / 180 : 1;
      const fromRad = env.mode === 'deg' ? 180 / Math.PI : 1;
      const snap = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v); // sin(180°) = 0, not 1.2e-16
      switch (n.name) {
        case 'sin':
          return snap(Math.sin(a * toRad));
        case 'cos':
          return snap(Math.cos(a * toRad));
        case 'tan': {
          const c = Math.cos(a * toRad);
          if (Math.abs(c) < 1e-12) return NaN;
          return snap(Math.tan(a * toRad));
        }
        case 'asin':
          return Math.asin(a) * fromRad;
        case 'acos':
          return Math.acos(a) * fromRad;
        case 'atan':
          return Math.atan(a) * fromRad;
        case 'sqrt':
          return Math.sqrt(a);
        case 'cbrt':
          return Math.cbrt(a);
        case 'abs':
          return Math.abs(a);
        case 'ln':
          return Math.log(a);
        case 'log':
          return Math.log10(a);
        case 'exp':
          return Math.exp(a);
        case 'round':
          return Math.round(a);
        case 'floor':
          return Math.floor(a);
        case 'ceil':
          return Math.ceil(a);
      }
    }
  }
  throw new CalcError('Syntax error');
}

export function compile(src: string): Node {
  return new Parser(tokenize(src)).parse();
}

export function usesX(n: Node): boolean {
  switch (n.k) {
    case 'var':
      return n.name === 'x';
    case 'num':
      return false;
    case 'un':
    case 'fn':
      return usesX(n.a);
    case 'bin':
      return usesX(n.a) || usesX(n.b);
  }
}

export function evaluate(src: string, env: Env): number {
  return evalNode(compile(src), env);
}

/** Build y = f(x) for graphing. Returns null if the expression is invalid. */
export function makeFn(src: string, mode: AngleMode): ((x: number) => number) | null {
  if (!src.trim()) return null;
  try {
    const n = compile(src);
    return (x: number) => {
      try {
        return evalNode(n, { x, mode });
      } catch {
        return NaN;
      }
    };
  } catch {
    return null;
  }
}

// ---------- formatting ----------

/** Best fraction p/q with q ≤ maxDen within tolerance, via continued fractions. */
export function toFraction(v: number, maxDen = 1000): { n: number; d: number } | null {
  if (!Number.isFinite(v) || Number.isInteger(v)) return null;
  const sign = v < 0 ? -1 : 1;
  let x = Math.abs(v);
  let [h1, h0, k1, k0] = [1, 0, 0, 1];
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(x);
    [h1, h0] = [a * h1 + h0, h1];
    [k1, k0] = [a * k1 + k0, k1];
    if (k1 > maxDen) return null;
    if (Math.abs(Math.abs(v) - h1 / k1) < 1e-9 * Math.max(1, Math.abs(v))) return { n: sign * h1, d: k1 };
    const frac = x - a;
    if (frac < 1e-12) break;
    x = 1 / frac;
  }
  return null;
}

export function fmt(v: number): string {
  if (Number.isNaN(v)) return 'Undefined';
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞';
  if (Math.abs(v) < 1e-12) return '0';
  const abs = Math.abs(v);
  if (abs >= 1e12 || abs < 1e-6) return v.toExponential(6).replace(/\.?0+e/, 'e');
  return String(parseFloat(v.toPrecision(10))).replace('-', '−');
}

export function fmtFraction(v: number): string | null {
  const f = toFraction(v);
  if (!f) return null;
  return `${f.n < 0 ? '−' : ''}${Math.abs(f.n)}/${f.d}`;
}

/** Recognise multiples of √n and π for nicer exact-looking output, e.g. 5√3 or 2π/3. */
export function fmtExact(v: number): string | null {
  if (!Number.isFinite(v) || Number.isInteger(v)) return null;
  for (const r of [2, 3, 5, 6, 7, 10]) {
    const f = toFraction(v / Math.sqrt(r), 50) ?? (Number.isInteger(Math.round(v / Math.sqrt(r) * 1e9) / 1e9) ? { n: Math.round(v / Math.sqrt(r)), d: 1 } : null);
    if (f && Math.abs((f.n / f.d) * Math.sqrt(r) - v) < 1e-9) {
      const coef = f.d === 1 ? (Math.abs(f.n) === 1 ? (f.n < 0 ? '−' : '') : `${f.n}`.replace('-', '−')) : null;
      return coef !== null ? `${coef}√${r}` : `${f.n}√${r}/${f.d}`.replace('-', '−');
    }
  }
  const p = toFraction(v / Math.PI, 50) ?? (Number.isInteger(Math.round((v / Math.PI) * 1e9) / 1e9) ? { n: Math.round(v / Math.PI), d: 1 } : null);
  if (p && Math.abs((p.n / p.d) * Math.PI - v) < 1e-9) {
    const num = Math.abs(p.n) === 1 ? (p.n < 0 ? '−π' : 'π') : `${p.n}π`.replace('-', '−');
    return p.d === 1 ? num : `${num}/${p.d}`;
  }
  return null;
}

// ---------- graph analysis ----------

export interface KeyPoint {
  kind: 'zero' | 'intersection' | 'min' | 'max' | 'y-int';
  x: number;
  y: number;
  label: string;
}

function bisect(g: (x: number) => number, a: number, b: number): number | null {
  let ga = g(a);
  let gb = g(b);
  if (!Number.isFinite(ga) || !Number.isFinite(gb)) return null;
  if (ga === 0) return a;
  if (gb === 0) return b;
  if (ga * gb > 0) return null;
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    const gm = g(m);
    if (!Number.isFinite(gm)) return null;
    if (gm === 0 || b - a < 1e-12) return m;
    if (ga * gm < 0) {
      b = m;
      gb = gm;
    } else {
      a = m;
      ga = gm;
    }
  }
  return (a + b) / 2;
}

function cleanNum(v: number) {
  const r = Math.round(v);
  if (Math.abs(v - r) < 1e-7) return r;
  const r4 = Math.round(v * 1e4) / 1e4;
  return Math.abs(v - r4) < 1e-9 ? r4 : v;
}

export function pointLabel(x: number, y: number) {
  const f = (v: number) => {
    const c = cleanNum(v);
    return fmtFraction(c) && Math.abs(c) < 1000 ? `${fmt(parseFloat(c.toFixed(4)))}` : fmt(parseFloat(c.toFixed(4)));
  };
  return `(${f(x)}, ${f(y)})`;
}

/** Zeros of g in [x0, x1], found by sign changes plus tangent-zero detection. */
function roots(g: (x: number) => number, x0: number, x1: number, n = 800): number[] {
  const out: number[] = [];
  const step = (x1 - x0) / n;
  let px = x0;
  let pv = g(px);
  for (let i = 1; i <= n; i++) {
    const x = x0 + i * step;
    const v = g(x);
    if (Number.isFinite(pv) && Number.isFinite(v)) {
      if (pv === 0) out.push(px);
      else if (pv * v < 0) {
        // reject asymptote jumps (tan, 1/x): require the function to be small near the root
        const r = bisect(g, px, x);
        if (r !== null && Math.abs(g(r)) < 1e-6 * Math.max(1, Math.abs(pv), Math.abs(v))) out.push(r);
      }
    }
    px = x;
    pv = v;
  }
  // tangent zeros (double roots like (x-2)^2): local |g| minima that are ~0
  for (let i = 1; i < n; i++) {
    const a = g(x0 + (i - 1) * step);
    const b = g(x0 + i * step);
    const c = g(x0 + (i + 1) * step);
    if ([a, b, c].every(Number.isFinite) && Math.abs(b) <= Math.abs(a) && Math.abs(b) <= Math.abs(c) && a * c > 0 && Math.sign(a) === Math.sign(b || a)) {
      // refine by golden-section on |g|
      let lo = x0 + (i - 1) * step;
      let hi = x0 + (i + 1) * step;
      for (let k = 0; k < 60; k++) {
        const m1 = lo + (hi - lo) / 3;
        const m2 = hi - (hi - lo) / 3;
        if (Math.abs(g(m1)) < Math.abs(g(m2))) hi = m2;
        else lo = m1;
      }
      const m = (lo + hi) / 2;
      if (Math.abs(g(m)) < 1e-7) out.push(m);
    }
  }
  out.sort((a, b) => a - b);
  return out.filter((r, i) => i === 0 || Math.abs(r - out[i - 1]) > Math.abs(step) * 0.5);
}

function extrema(f: (x: number) => number, x0: number, x1: number, n = 800): { x: number; y: number; kind: 'min' | 'max' }[] {
  const out: { x: number; y: number; kind: 'min' | 'max' }[] = [];
  const step = (x1 - x0) / n;
  for (let i = 1; i < n; i++) {
    const a = f(x0 + (i - 1) * step);
    const b = f(x0 + i * step);
    const c = f(x0 + (i + 1) * step);
    if (![a, b, c].every(Number.isFinite)) continue;
    const isMax = b > a && b >= c;
    const isMin = b < a && b <= c;
    if (!isMax && !isMin) continue;
    let lo = x0 + (i - 1) * step;
    let hi = x0 + (i + 1) * step;
    for (let k = 0; k < 60; k++) {
      const m1 = lo + (hi - lo) / 3;
      const m2 = hi - (hi - lo) / 3;
      const better = isMax ? f(m1) > f(m2) : f(m1) < f(m2);
      if (better) hi = m2;
      else lo = m1;
    }
    const x = (lo + hi) / 2;
    const y = f(x);
    // skip asymptote spikes
    if (Number.isFinite(y) && Math.abs(y) < 1e6) out.push({ x, y, kind: isMax ? 'max' : 'min' });
  }
  return out;
}

export function analyze(fns: ((x: number) => number)[], names: string[], x0: number, x1: number): KeyPoint[] {
  const pts: KeyPoint[] = [];
  fns.forEach((f, i) => {
    const y0 = f(0);
    if (Number.isFinite(y0) && x0 <= 0 && x1 >= 0) pts.push({ kind: 'y-int', x: 0, y: cleanNum(y0), label: `${names[i]} y-intercept` });
    for (const r of roots(f, x0, x1)) pts.push({ kind: 'zero', x: cleanNum(r), y: 0, label: `${names[i]} zero` });
    for (const e of extrema(f, x0, x1)) pts.push({ kind: e.kind, x: cleanNum(e.x), y: cleanNum(e.y), label: `${names[i]} ${e.kind === 'max' ? 'maximum' : 'minimum'}` });
  });
  for (let i = 0; i < fns.length; i++) {
    for (let j = i + 1; j < fns.length; j++) {
      const g = (x: number) => fns[i](x) - fns[j](x);
      for (const r of roots(g, x0, x1)) {
        pts.push({ kind: 'intersection', x: cleanNum(r), y: cleanNum(fns[i](r)), label: `${names[i]} ∩ ${names[j]}` });
      }
    }
  }
  return pts.slice(0, 40);
}
