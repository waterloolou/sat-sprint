// Core helpers for the SAT Math template generators.
import type { DataTable, Difficulty, DomainId, SkillId } from '../../src/types';

// ---------------- PRNG ----------------
export interface Rng {
  (): number;
  int(a: number, b: number): number;
  pick<T>(a: readonly T[]): T;
  chance(p: number): boolean;
  shuffle<T>(a: T[]): T[];
  sample<T>(a: readonly T[], k: number): T[];
  nz(a: number, b: number): number;
  sign(): 1 | -1;
}
export function makeRng(seed: number): Rng {
  let s = seed >>> 0;
  const f = (() => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }) as Rng;
  f.int = (a, b) => a + Math.floor(f() * (b - a + 1));
  f.pick = (a) => a[Math.floor(f() * a.length)];
  f.chance = (p) => f() < p;
  f.shuffle = <T,>(a: T[]) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(f() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  f.sample = <T,>(a: readonly T[], k: number) => f.shuffle([...a]).slice(0, k);
  f.nz = (a, b) => {
    for (;;) {
      const v = f.int(a, b);
      if (v !== 0) return v;
    }
  };
  f.sign = () => (f() < 0.5 ? -1 : 1);
  return f;
}
export function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ---------------- Exact fractions ----------------
export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
export function lcm(a: number, b: number) {
  return Math.abs(a * b) / gcd(a, b);
}
export class Frac {
  n: number;
  d: number;
  constructor(n: number, d = 1) {
    if (d === 0) throw new Error('zero denominator');
    if (!Number.isInteger(n) || !Number.isInteger(d)) {
      const a = toFrac(n), b = toFrac(d);
      n = a.n * b.d;
      d = a.d * b.n;
    }
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    this.n = n / g;
    this.d = d / g;
    if (this.n === 0) this.n = 0; // kill -0
  }
  add(o: Frac | number) { const b = F(o); return new Frac(this.n * b.d + b.n * this.d, this.d * b.d); }
  sub(o: Frac | number) { const b = F(o); return new Frac(this.n * b.d - b.n * this.d, this.d * b.d); }
  mul(o: Frac | number) { const b = F(o); return new Frac(this.n * b.n, this.d * b.d); }
  div(o: Frac | number) { const b = F(o); return new Frac(this.n * b.d, this.d * b.n); }
  neg() { return new Frac(-this.n, this.d); }
  abs() { return new Frac(Math.abs(this.n), this.d); }
  eq(o: Frac | number) { const b = F(o); return this.n === b.n && this.d === b.d; }
  lt(o: Frac | number) { return this.val() < F(o).val(); }
  isInt() { return this.d === 1; }
  val() { return this.n / this.d; }
  toString() { return fmt(this); }
}
export function F(n: Frac | number, d = 1): Frac {
  if (n instanceof Frac) return d === 1 ? n : n.div(d);
  return new Frac(n, d);
}
export function toFrac(x: number): Frac {
  if (Number.isInteger(x)) return new Frac(x, 1);
  for (let k = 1; k <= 1_000_000; k *= 10) {
    const y = Math.round(x * k);
    if (Math.abs(y - x * k) < 1e-7) return new Frac(y, k);
  }
  // try small denominators
  for (let d = 2; d <= 1000; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-10) return new Frac(n, d);
  }
  throw new Error('cannot convert to fraction: ' + x);
}

// ---------------- Formatting ----------------
export const MINUS = '−';
/** Display a number or fraction: integers, a/b fractions, or clean decimals. */
export function fmt(v: Frac | number): string {
  if (v instanceof Frac) {
    const s = v.n < 0 ? MINUS : '';
    return v.d === 1 ? s + Math.abs(v.n) : `${s}${Math.abs(v.n)}/${v.d}`;
  }
  if (!Number.isFinite(v)) throw new Error('non-finite number ' + v);
  if (Number.isInteger(v)) return (v < 0 ? MINUS : '') + Math.abs(v);
  return dec(v, 6);
}
/** Round to at most p decimals, strip trailing zeros. */
export function dec(v: number, p = 2): string {
  const r = Math.round(v * 10 ** p) / 10 ** p;
  let s = Math.abs(r).toFixed(p);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return (r < 0 && s !== '0' ? MINUS : '') + s;
}
export function round(v: number, p = 2) {
  return Math.round(v * 10 ** p) / 10 ** p;
}
/** Thousands separators (for counts / money in prose). */
export function big(v: number): string {
  v = Math.round(v * 1e6) / 1e6;
  const neg = v < 0;
  const [i, f] = Math.abs(v).toString().split('.');
  const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (neg ? MINUS : '') + g + (f ? '.' + f : '');
}
export function money(v: number, cents = false): string {
  const r = Math.round(v * 100) / 100;
  if (!cents && Number.isInteger(r)) return '$' + big(r);
  const [i, f] = r.toFixed(2).split('.');
  return '$' + big(Number(i)) + '.' + f;
}
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
export function sup(n: number): string {
  return String(n).split('').map((c) => SUP[c] ?? c).join('');
}
function coefStr(c: Frac, hasVar: boolean, first: boolean): string {
  const neg = c.n < 0;
  const a = c.abs();
  let body: string;
  if (!hasVar) body = fmt(a);
  else if (a.eq(1)) body = '';
  else if (a.isInt()) body = fmt(a);
  else body = `(${fmt(a)})`;
  if (first) return (neg ? MINUS : '') + body;
  return (neg ? ` ${MINUS} ` : ' + ') + body;
}
/** Format a sum of terms: [[coef, 'x'], [coef, 'y'], [const, '']]. Zero terms dropped. */
export function terms(list: [Frac | number, string][]): string {
  let out = '';
  for (const [c0, v] of list) {
    const c = F(c0);
    if (c.n === 0) continue;
    out += coefStr(c, v !== '', out === '') + v;
  }
  return out === '' ? '0' : out;
}
/** Polynomial from coefficients high→low in variable v. */
export function poly(coeffs: (Frac | number)[], v = 'x'): string {
  const deg = coeffs.length - 1;
  return terms(coeffs.map((c, i) => [c, deg - i === 0 ? '' : deg - i === 1 ? v : v + sup(deg - i)] as [Frac | number, string]));
}
/** "x − 3" or "x + 3" */
export function shift(v: string, h: Frac | number): string {
  const c = F(h);
  if (c.n === 0) return v;
  return c.n < 0 ? `${v} + ${fmt(c.abs())}` : `${v} ${MINUS} ${fmt(c)}`;
}
/** sign-aware "+ 5" / "− 5" for appending a constant */
export function plus(c0: Frac | number): string {
  const c = F(c0);
  if (c.n === 0) return '';
  return c.n < 0 ? ` ${MINUS} ${fmt(c.abs())}` : ` + ${fmt(c)}`;
}
/** coefficient in front of a variable, e.g. 1→"", -1→"−", 3→"3" */
export function co(c0: Frac | number): string {
  const c = F(c0);
  if (c.eq(1)) return '';
  if (c.eq(-1)) return MINUS;
  return c.isInt() ? fmt(c) : `(${fmt(c)})`;
}
export function pair(x: Frac | number, y: Frac | number) {
  return `(${fmt(x)}, ${fmt(y)})`;
}
/** simplify k√n → [outside, inside] */
export function simpRad(n: number): [number, number] {
  let out = 1, inn = n;
  for (let f = 2; f * f <= inn; f++) {
    while (inn % (f * f) === 0) { out *= f; inn /= f * f; }
  }
  return [out, inn];
}
/** display c·√n simplified, e.g. rad(1, 8) = "2√2" */
export function rad(c: number, n: number): string {
  const [o, i] = simpRad(n);
  const k = c * o;
  if (i === 1) return fmt(k);
  return (k === 1 ? '' : k === -1 ? MINUS : fmt(k)) + '√' + i;
}
export function piStr(c: Frac | number): string {
  const k = F(c);
  if (k.n === 0) return '0';
  if (k.isInt()) return (k.eq(1) ? '' : k.eq(-1) ? MINUS : fmt(k)) + 'π';
  const num = Math.abs(k.n) === 1 ? 'π' : `${Math.abs(k.n)}π`;
  return (k.n < 0 ? MINUS : '') + `${num}/${k.d}`;
}

// ---------------- Parsing (for independent checks) ----------------
export function clean(s: string) {
  return s.replace(/−/g, '-').replace(/–/g, '-').trim();
}
/** Parse a plain numeric answer ("3/4", ".75", "−2", "$1,250", "15%", "12 feet"). NaN if not plain numeric. */
export function numOf(s0: string): number {
  let s = clean(s0).replace(/[$,%]/g, '').replace(/\s+[a-zA-Z][a-zA-Z .²³]*$/, '').replace(/\s/g, '');
  const m = s.match(/^(-?)(\d+\.?\d*|\.\d+)(?:\/(\d+\.?\d*))?$/);
  if (!m) return NaN;
  const v = Number(m[2]) / (m[3] ? Number(m[3]) : 1);
  return m[1] ? -v : v;
}
/** tolerance implied by a typed decimal (truncation / rounding of grid answers) */
function tolOf(s: string): number {
  const m = clean(s).match(/\.(\d+)/);
  if (!m || s.includes('/')) return 1e-9;
  return Math.max(1e-9, 10 ** -m[1].length);
}
/** true if s is a plain numeric string equal to v (decimal truncations allowed only when s has ≥3 decimals or value is exactly representable) */
export function near(s: string, v: number | Frac): boolean {
  const x = numOf(s);
  const t = v instanceof Frac ? v.val() : v;
  if (Number.isNaN(x)) return false;
  const tol = tolOf(s);
  // only allow loose tolerance when the decimal is "long" (≥3 digits) – short decimals must be exact
  const decs = (clean(s).match(/\.(\d+)/)?.[1].length) ?? 0;
  if (decs >= 3) return Math.abs(x - t) <= tol + 1e-12;
  return Math.abs(x - t) <= 1e-9 * Math.max(1, Math.abs(t));
}

type Tok = { t: 'num' | 'var' | 'op' | 'lp' | 'rp' | 'pi' | 'sqrt' | 'fn' | 'sup' | 'deg' | 'bar'; v: string };
const SUPREV: Record<string, string> = Object.fromEntries(Object.entries(SUP).map(([a, b]) => [b, a]));
function tokenize(s0: string): Tok[] {
  const s = clean(s0);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ') { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      out.push({ t: 'num', v: s.slice(i, j) });
      i = j;
      continue;
    }
    if (SUPREV[c]) {
      let j = i, v = '';
      while (j < s.length && SUPREV[s[j]]) v += SUPREV[s[j++]];
      out.push({ t: 'sup', v });
      i = j;
      continue;
    }
    if (s.startsWith('sin', i) || s.startsWith('cos', i) || s.startsWith('tan', i)) {
      out.push({ t: 'fn', v: s.slice(i, i + 3) });
      i += 3;
      continue;
    }
    if (/[a-zA-Z]/.test(c)) { out.push({ t: 'var', v: c }); i++; continue; }
    if (c === 'π') { out.push({ t: 'pi', v: c }); i++; continue; }
    if (c === '√') { out.push({ t: 'sqrt', v: c }); i++; continue; }
    if (c === '°') { out.push({ t: 'deg', v: c }); i++; continue; }
    if (c === '|') { out.push({ t: 'bar', v: c }); i++; continue; }
    if ('+-*/^·×'.includes(c)) { out.push({ t: 'op', v: c === '·' || c === '×' ? '*' : c }); i++; continue; }
    if (c === '(' || c === '[') { out.push({ t: 'lp', v: '(' }); i++; continue; }
    if (c === ')' || c === ']') { out.push({ t: 'rp', v: ')' }); i++; continue; }
    throw new Error(`bad char '${c}' in expression "${s0}"`);
  }
  return out;
}
/** Evaluate an expression string written in this generator's plain-text math style. */
export function ev(s: string, vars: Record<string, number> = {}): number {
  const toks = tokenize(s);
  let p = 0;
  const peek = () => toks[p];
  const startsAtom = (t?: Tok) => !!t && (t.t === 'num' || t.t === 'var' || t.t === 'pi' || t.t === 'lp' || t.t === 'sqrt' || t.t === 'fn');
  function expr(): number {
    let v = term();
    while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
      const op = toks[p++].v;
      const r = term();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  function term(): number {
    let v = unary();
    for (;;) {
      const t = peek();
      if (t && t.t === 'op' && (t.v === '*' || t.v === '/')) {
        p++;
        const r = unary();
        v = t.v === '*' ? v * r : v / r;
      } else if (startsAtom(t)) {
        v = v * power();
      } else break;
    }
    return v;
  }
  function unary(): number {
    const t = peek();
    if (t && t.t === 'op' && (t.v === '-' || t.v === '+')) { p++; const v = unary(); return t.v === '-' ? -v : v; }
    return power();
  }
  function power(): number {
    let b = atom();
    for (;;) {
      const t = peek();
      if (t && t.t === 'sup') { p++; b = b ** Number(t.v); }
      else if (t && t.t === 'op' && t.v === '^') { p++; b = b ** unary(); }
      else if (t && t.t === 'deg') { p++; b = (b * Math.PI) / 180; }
      else break;
    }
    return b;
  }
  function atom(): number {
    const t = toks[p++];
    if (!t) throw new Error('unexpected end in ' + s);
    if (t.t === 'num') return Number(t.v);
    if (t.t === 'pi') return Math.PI;
    if (t.t === 'var') {
      if (!(t.v in vars)) throw new Error(`unknown var ${t.v} in "${s}"`);
      return vars[t.v];
    }
    if (t.t === 'lp') { const v = expr(); if (toks[p++]?.t !== 'rp') throw new Error('missing ) in ' + s); return v; }
    if (t.t === 'sqrt') { return Math.sqrt(power()); }
    if (t.t === 'bar') { const v = expr(); if (toks[p++]?.t !== 'bar') throw new Error('missing | in ' + s); return Math.abs(v); }
    if (t.t === 'fn') { const a = power(); return t.v === 'sin' ? Math.sin(a) : t.v === 'cos' ? Math.cos(a) : Math.tan(a); }
    throw new Error(`unexpected token ${t.v} in "${s}"`);
  }
  const v = expr();
  if (p !== toks.length) throw new Error(`trailing tokens in "${s}"`);
  return v;
}
export function evSafe(s: string, vars: Record<string, number> = {}): number {
  try { return ev(s, vars); } catch { return NaN; }
}
export function approx(a: number, b: number, tol = 1e-7) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}
/** Does the expression string equal f at several sample points? */
export function sameFn(s: string, f: (v: Record<string, number>) => number, varNames: string[] = ['x']): boolean {
  const pts = [-2.3, -1.1, 0.7, 1.9, 3.4, 5.15];
  for (let i = 0; i < pts.length; i++) {
    const vars: Record<string, number> = {};
    varNames.forEach((n, j) => (vars[n] = pts[(i + j * 2) % pts.length] + j * 0.37));
    const a = evSafe(s, vars), b = f(vars);
    if (!Number.isFinite(b)) continue;
    if (!Number.isFinite(a) || !approx(a, b, 1e-6)) return false;
  }
  return true;
}
/** right-hand side of "y = ..." or "f(x) = ..." */
export function rhs(s: string): string {
  const i = s.lastIndexOf('=');
  return i < 0 ? s : s.slice(i + 1);
}
/** Parse "(a, b)" → [a, b] */
export function pairOf(s: string): [number, number] | null {
  const m = clean(s).match(/^\((.+),(.+)\)$/);
  if (!m) return null;
  const a = evSafe(m[1]), b = evSafe(m[2]);
  return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : null;
}
/** Value of a radical/π expression choice, e.g. "4√3", "12π" */
export function valOf(s: string): number {
  const n = numOf(s);
  if (!Number.isNaN(n)) return n;
  return evSafe(s.replace(/,/g, ''));
}

/** numeric value of a typed answer; long decimals (≥3 places) snap to the nearest simple fraction */
export function xv(s: string): number {
  return numOf(s);
}
/** plug a typed numeric answer into a predicate */
export function plug(s: string, f: (x: number) => boolean): boolean {
  const x = xv(s);
  return Number.isFinite(x) && f(x);
}
export const eqz = (a: number, b: number) => approx(a, b, 1e-7);
/** Truth of a relation chain like "3x + 2 ≤ 11", "−2 < x ≤ 5", or several joined by " and ". */
export function rel(str: string, vars: Record<string, number>): boolean {
  return str.split(/\s+and\s+/).every((part) => {
    const pieces = clean(part).split(/(≤|≥|<|>|=)/);
    if (pieces.length < 3) throw new Error('no relation in ' + part);
    for (let i = 1; i < pieces.length; i += 2) {
      const a = ev(pieces[i - 1], vars), b = ev(pieces[i + 1], vars), op = pieces[i];
      const e = 1e-9;
      const ok = op === '<' ? a < b - e : op === '>' ? a > b + e : op === '≤' ? a <= b + e : op === '≥' ? a >= b - e : Math.abs(a - b) <= e * Math.max(1, Math.abs(a));
      if (!ok) return false;
    }
    return true;
  });
}
export function relSafe(str: string, vars: Record<string, number>): boolean | null {
  try { return rel(str, vars); } catch { return null; }
}

// ---------------- Grid-in forms ----------------
/** All acceptable SAT grid entries for an exact value (or null if it doesn't fit the grid). */
export function gridForms(v0: Frac | number): string[] | null {
  const v = F(v0 instanceof Frac ? v0 : toFrac(v0));
  const neg = v.n < 0;
  const a = v.abs();
  const forms = new Set<string>();
  const W = 5;
  if (a.isInt()) {
    const s = String(a.n);
    if (s.length <= W) forms.add(s);
  } else {
    const fs = `${a.n}/${a.d}`;
    if (fs.length <= W) forms.add(fs);
    const x = a.val();
    let dd = a.d;
    while (dd % 2 === 0) dd /= 2;
    while (dd % 5 === 0) dd /= 5;
    const terminating = dd === 1;
    let exact = '';
    if (terminating) {
      exact = String(Number(x.toFixed(10)));
      if (exact.length > W + (exact.startsWith('0.') ? 1 : 0)) return null; // would need rounding: keep as MC
      if (exact.length <= W) forms.add(exact);
      if (exact.startsWith('0.') && exact.length - 1 <= W) forms.add(exact.slice(1));
    }
    if (!terminating) {
      // fill the grid: truncated and rounded
      const intLen = Math.floor(x) === 0 ? 0 : String(Math.floor(x)).length;
      const addFill = (lead: boolean) => {
        const il = lead ? 1 : intLen;
        const decs = W - il - 1;
        if (decs < 1) return;
        const tr = Math.floor(x * 10 ** decs + 1e-9) / 10 ** decs;
        const ro = Math.round(x * 10 ** decs) / 10 ** decs;
        for (const y of [tr, ro]) {
          let s = y.toFixed(decs);
          if (!lead && s.startsWith('0.')) s = s.slice(1);
          if (s.length <= W) forms.add(s);
        }
      };
      if (intLen === 0) { addFill(false); addFill(true); } else addFill(false);
      // need at least 3 decimal places of precision for non-terminating values
      for (const f of [...forms]) {
        if (!f.includes('/') && (f.split('.')[1]?.length ?? 0) < 3 && !terminating) forms.delete(f);
      }
    }
  }
  if (forms.size === 0) return null;
  const list = [...forms];
  return neg ? list.flatMap((f) => ['-' + f, MINUS + f]) : list;
}

/** grid entries that are rounded/truncated decimals of a non-terminating value */
export function isApproxForm(form: string, v: Frac): boolean {
  if (form.includes('/')) return false;
  let d = v.d;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d !== 1;
}

// ---------------- Template plumbing ----------------
export interface Gen {
  prompt: string;
  passage?: string;
  table?: DataTable;
  answer: string; // correct choice text (MC)
  distractors: string[]; // wrong choices, most realistic first
  value?: Frac | number; // exact numeric answer → grid-in eligible
  explanation: string;
  check: (s: string) => boolean; // independent: is s a correct answer?
  mcOnly?: boolean;
  gridOnly?: boolean;
  order?: 'sort' | 'shuffle' | 'keep';
  gridPrompt?: string;
}
export interface Template {
  id: string;
  diff: Difficulty;
  gen: (r: Rng) => Gen | null;
  pGrid?: number;
  /** answer is any value in a range ("which could be…"): skip the unique-answer perturbation test */
  rangeAnswer?: boolean;
}
export interface SkillDef {
  skill: SkillId;
  domain: DomainId;
  abbr: string;
  count: number;
  templates: Template[];
}

export interface Built {
  prompt: string;
  passage?: string;
  table?: DataTable;
  choices?: string[];
  answerIndex?: number;
  acceptedAnswers?: string[];
  explanation: string;
  check: (s: string) => boolean;
  value?: Frac;
}
export const DEFAULT_PGRID = 0.35;

export function build(t: Template, k: number): Built | null {
  const r = makeRng(hashStr(t.id) ^ Math.imul(k + 1, 2654435761));
  const g = t.gen(r);
  if (!g) return null;
  g.prompt = tidy(g.prompt);
  g.explanation = tidy(g.explanation);
  if (g.gridPrompt) g.gridPrompt = tidy(g.gridPrompt);
  g.answer = tidy(g.answer);
  g.distractors = g.distractors.map(tidy);
  const chk = g.check;
  g.check = (s: string) => { try { return !!chk(s); } catch { return false; } };
  if (!g.check(g.answer)) throw new Error(`[${t.id}#${k}] check rejects own answer "${g.answer}" :: ${g.prompt}`);
  const grids = g.value !== undefined && !g.mcOnly ? gridForms(g.value) : null;
  const wantGrid = g.gridOnly || (grids !== null && r() < (t.pGrid ?? DEFAULT_PGRID));
  if (wantGrid) {
    if (!grids) return null;
    const exactV = F(g.value instanceof Frac ? g.value : toFrac(g.value!));
    for (const a of grids) if (!isApproxForm(a, exactV) && !g.check(a)) throw new Error(`[${t.id}#${k}] grid form "${a}" rejected :: ${g.prompt}`);
    return { prompt: g.gridPrompt ?? g.prompt, passage: g.passage, table: g.table, acceptedAnswers: grids, explanation: g.explanation, check: g.check, value: exactV };
  }
  const seen = new Set<string>([norm(g.answer)]);
  const ds: string[] = [];
  const consider = (d: string) => {
    if (ds.length >= 3) return;
    if (!d || /NaN|undefined|Infinity|\[object/.test(d)) return;
    const n = norm(d);
    if (seen.has(n)) return;
    if (g.check(d)) return; // accidentally correct
    seen.add(n);
    ds.push(d);
  };
  g.distractors.forEach(consider);
  if (ds.length < 3 && g.value !== undefined && !Number.isNaN(numOf(g.answer))) {
    const v = F(g.value instanceof Frac ? g.value : toFrac(g.value));
    const isMoney = g.answer.trim().startsWith('$');
    const suffix = g.answer.match(/[%]$/) ? '%' : '';
    for (const c of [v.add(1), v.sub(1), v.mul(2), v.add(2), v.div(2), v.add(10), v.sub(2), v.mul(3)]) {
      const s = isMoney ? money(c.val(), !c.isInt()) : (c.isInt() || g.answer.includes('/') ? fmt(c) : dec(c.val(), 4)) + suffix;
      consider(s);
    }
  }
  if (ds.length < 3) return null;
  const commas = (c: string) => (/^−?\d{4,}(\.\d+)?$/.test(c) ? big(numOf(c)) : c);
  g.answer = commas(g.answer);
  let choices = [g.answer, ...ds.map(commas)];
  if (choices.every((c) => c.startsWith('$')) && choices.some((c) => c.includes('.'))) {
    choices = choices.map((c) => money(numOf(c), true));
    g.answer = choices[0];
  }
  const order = g.order ?? (choices.every((c) => !Number.isNaN(numOf(c))) ? 'sort' : 'shuffle');
  if (order === 'sort') choices.sort((a, b) => numOf(a) - numOf(b));
  else if (order === 'shuffle') r.shuffle(choices);
  return { prompt: g.prompt, passage: g.passage, table: g.table, choices, answerIndex: choices.indexOf(g.answer), explanation: g.explanation, check: g.check };
}
/** Typographic clean-up of generated text: proper minus signs and sign collisions like "+ −3". */
export function tidy(s: string): string {
  return s
    .replace(/(^|[\s(\[=,:\/·×*])-(?=[\d.(a-zA-Zπ√])/g, '$1−')
    .replace(/\+ −/g, '− ')
    .replace(/− −(\d[\d./]*)/g, '− (−$1)')
    .replace(/([·×]) ?−(\d[\d./]*)/g, '$1 (−$2)')
    .replace(/(^|[\s(=−])1([a-zA-Z])(?![a-zA-Z])/g, '$1$2')
    .replace(/([a-z])¹(?![⁰¹²³⁴⁵⁶⁷⁸⁹])/g, '$1')
    .replace(/(^|[^\d.,\/])1 (feet|inches|centimeters|meters|hours|miles|minutes|days|years|liters|gallons|weeks|kilometers|pounds|grams)\b/g, (_m, pre: string, u: string) => `${pre}1 ${SINGULAR[u]}`)
    .replace(/  +/g, ' ');
}
const SINGULAR: Record<string, string> = { feet: 'foot', inches: 'inch', centimeters: 'centimeter', meters: 'meter', hours: 'hour', miles: 'mile', minutes: 'minute', days: 'day', years: 'year', liters: 'liter', gallons: 'gallon', weeks: 'week', kilometers: 'kilometer', pounds: 'pound', grams: 'gram' };
function norm(s: string) {
  return clean(s).replace(/\s+/g, ' ').toLowerCase();
}

// ---------------- Choice helpers ----------------
/** numeric MC: correct value + distractor values, formatted with f */
export function nums(v: Frac | number, ds: (Frac | number)[], f: (x: Frac | number) => string = fmt) {
  return { answer: f(v), distractors: ds.map((d) => { try { return f(d); } catch { return ''; } }), value: v };
}
export function isNumCheck(v: Frac | number) {
  return (s: string) => near(s, v instanceof Frac ? v.val() : v);
}

// ---------------- Contexts ----------------
export const NAMES = ['Amara', 'Diego', 'Priya', 'Mateo', 'Hana', 'Kwame', 'Sofia', 'Liam', 'Aiyana', 'Ravi', 'Elena', 'Tariq', 'Mei', 'Jonah', 'Zainab', 'Lucas', 'Noor', 'Kenji', 'Isabel', 'Omar', 'Chloe', 'Darius', 'Yuki', 'Femi', 'Ingrid', 'Malik', 'Rosa', 'Theo', 'Anika', 'Santiago', 'Leila', 'Owen', 'Thandi', 'Marco', 'Esther', 'Arjun', 'Nadia', 'Felix', 'Imani', 'Sven'];
export function name(r: Rng) {
  return r.pick(NAMES);
}
export function names(r: Rng, k: number) {
  return r.sample(NAMES, k);
}
export function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
