import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { C, R } from './theme';
import { Segmented, tap } from './components';
import { analyze, AngleMode, evaluate, fmt, fmtExact, fmtFraction, makeFn, pointLabel, type KeyPoint } from '../logic/calc';

const FN_COLORS = [C.pink, C.blue, C.green];

// ---------------------------------------------------------------- Scientific

type Key = { label: string; ins?: string; alt?: string; altIns?: string; kind?: 'num' | 'op' | 'fn' | 'act' | 'eq' };

const KEYS: Key[][] = [
  [{ label: '2nd', kind: 'act' }, { label: 'sin', ins: 'sin(', alt: 'sin⁻¹', altIns: 'asin(', kind: 'fn' }, { label: 'cos', ins: 'cos(', alt: 'cos⁻¹', altIns: 'acos(', kind: 'fn' }, { label: 'tan', ins: 'tan(', alt: 'tan⁻¹', altIns: 'atan(', kind: 'fn' }, { label: 'AC', kind: 'act' }],
  [{ label: 'x²', ins: '^2', alt: 'x³', altIns: '^3', kind: 'fn' }, { label: '^', ins: '^', kind: 'fn' }, { label: '√', ins: '√(', alt: '∛', altIns: 'cbrt(', kind: 'fn' }, { label: 'π', ins: 'π', kind: 'fn' }, { label: '⌫', kind: 'act' }],
  [{ label: '(', ins: '(', kind: 'fn' }, { label: ')', ins: ')', kind: 'fn' }, { label: '%', ins: '%', kind: 'fn' }, { label: 'ans', ins: 'ans', kind: 'fn' }, { label: '÷', ins: '÷', kind: 'op' }],
  [{ label: '7', ins: '7', kind: 'num' }, { label: '8', ins: '8', kind: 'num' }, { label: '9', ins: '9', kind: 'num' }, { label: 'ln', ins: 'ln(', alt: 'log', altIns: 'log(', kind: 'fn' }, { label: '×', ins: '×', kind: 'op' }],
  [{ label: '4', ins: '4', kind: 'num' }, { label: '5', ins: '5', kind: 'num' }, { label: '6', ins: '6', kind: 'num' }, { label: 'n!', ins: '!', alt: '|x|', altIns: 'abs(', kind: 'fn' }, { label: '−', ins: '−', kind: 'op' }],
  [{ label: '1', ins: '1', kind: 'num' }, { label: '2', ins: '2', kind: 'num' }, { label: '3', ins: '3', kind: 'num' }, { label: '(−)', ins: '−', kind: 'fn' }, { label: '+', ins: '+', kind: 'op' }],
  [{ label: '0', ins: '0', kind: 'num' }, { label: '.', ins: '.', kind: 'num' }, { label: 'e', ins: 'e', kind: 'fn' }, { label: '1/x', ins: '^-1', kind: 'fn' }, { label: '=', kind: 'eq' }],
];

function Scientific({ mode }: { mode: AngleMode }) {
  const [expr, setExpr] = useState('');
  const [second, setSecond] = useState(false);
  const [ans, setAns] = useState<number | undefined>(undefined);
  const [history, setHistory] = useState<{ expr: string; value: number }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const preview = useMemo(() => {
    if (!expr.trim()) return null;
    try {
      const v = evaluate(expr, { mode, ans });
      return Number.isFinite(v) || Number.isNaN(v) ? v : v;
    } catch {
      return null;
    }
  }, [expr, mode, ans]);

  const press = (k: Key) => {
    setError(null);
    if (k.label === '2nd') return setSecond((s) => !s);
    if (k.label === 'AC') return setExpr('');
    if (k.label === '⌫') {
      // delete whole function tokens like "sin(" at once
      const m = expr.match(/(asin\(|acos\(|atan\(|sin\(|cos\(|tan\(|cbrt\(|abs\(|log\(|ln\(|√\(|ans)$/);
      return setExpr(m ? expr.slice(0, -m[0].length) : expr.slice(0, -1));
    }
    if (k.kind === 'eq') {
      if (!expr.trim()) return;
      try {
        const v = evaluate(expr, { mode, ans });
        setHistory((h) => [{ expr, value: v }, ...h].slice(0, 12));
        setAns(v);
        setExpr('');
      } catch (e: any) {
        setError(e?.message ?? 'Syntax error');
      }
      return;
    }
    const ins = second && k.altIns ? k.altIns : k.ins ?? '';
    // after "=", an operator continues from ans
    const start = !expr && ans !== undefined && k.kind === 'op' ? 'ans' : '';
    setExpr(expr + start + ins);
    if (second) setSecond(false);
  };

  const shown = history[0];
  const big = preview ?? (expr ? null : shown?.value);
  const frac = big != null ? fmtFraction(big) : null;
  const exact = big != null ? fmtExact(big) : null;

  return (
    <View style={{ flex: 1 }}>
      <View style={{ backgroundColor: C.bg, borderRadius: R.md, padding: 12, borderWidth: 1, borderColor: C.border, minHeight: 96 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }}>
          <Text style={{ color: expr ? C.text : C.dim, fontSize: 22, fontWeight: '600' }}>{expr || (shown ? shown.expr : '0')}</Text>
        </ScrollView>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 6, flexWrap: 'wrap' }}>
          {error ? (
            <Text style={{ color: C.red, fontWeight: '800' }}>{error}</Text>
          ) : big != null ? (
            <>
              {exact ? <Text style={{ color: C.yellow, fontWeight: '800', fontSize: 14, marginRight: 10 }}>{exact}</Text> : null}
              {frac ? <Text style={{ color: C.green, fontWeight: '800', fontSize: 14, marginRight: 10 }}>{frac}</Text> : null}
              <Text style={{ color: C.text, fontSize: 28, fontWeight: '900', fontVariant: ['tabular-nums'] }}>= {fmt(big)}</Text>
            </>
          ) : (
            <Text style={{ color: C.dim, fontSize: 14 }}>{expr ? '…' : ' '}</Text>
          )}
        </View>
      </View>

      {history.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8, flexGrow: 0 }}>
          {history.slice(1).map((h, i) => (
            <Pressable key={i} onPress={() => { tap(); setExpr(expr + fmt(h.value).replace('−', '-')); }} style={{ backgroundColor: C.card, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5, marginRight: 6, borderWidth: 1, borderColor: C.border }}>
              <Text style={{ color: C.sub, fontSize: 12, fontWeight: '700' }}>{h.expr} = {fmt(h.value)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <View style={{ marginTop: 8 }}>
        {KEYS.map((row, ri) => (
          <View key={ri} style={{ flexDirection: 'row', marginBottom: 6 }}>
            {row.map((k) => {
              const label = second && k.alt ? k.alt : k.label;
              const bg =
                k.kind === 'eq' ? C.green : k.kind === 'op' ? C.primary : k.kind === 'num' ? C.cardHi : k.label === '2nd' && second ? C.yellow : k.kind === 'act' ? '#3A2F5E' : C.card;
              const fg = k.kind === 'eq' || (k.label === '2nd' && second) ? '#0E1024' : second && k.alt ? C.yellow : C.text;
              return (
                <Pressable
                  key={k.label}
                  onPress={() => { tap(); press(k); }}
                  style={({ pressed }) => ({
                    flex: 1,
                    marginHorizontal: 3,
                    height: 42,
                    borderRadius: 11,
                    backgroundColor: bg,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: pressed ? 0.7 : 1,
                    borderBottomWidth: pressed ? 0 : 3,
                    borderBottomColor: '#00000055',
                  })}
                >
                  <Text style={{ color: fg, fontSize: k.kind === 'num' ? 19 : 16, fontWeight: '800' }}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------- Graph

function niceStep(range: number) {
  const raw = range / 8;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

type Win = { x0: number; x1: number; y0: number; y1: number; w: number; h: number };
function windowOf(view: { cx: number; cy: number; half: number }, w: number, h: number): Win {
  const halfY = (view.half * h) / w;
  return { x0: view.cx - view.half, x1: view.cx + view.half, y0: view.cy - halfY, y1: view.cy + halfY, w, h };
}
const pxOf = (win: Win, x: number) => ((x - win.x0) / (win.x1 - win.x0)) * win.w;
const pyOf = (win: Win, y: number) => win.h - ((y - win.y0) / (win.y1 - win.y0)) * win.h;

const DEFAULT_VIEW = { cx: 0, cy: 0, half: 10 };
const QUICK = ['x', '^', '√(', 'π', '(', ')', 'sin(', 'abs('];

function Graph({ mode }: { mode: AngleMode }) {
  const [fns, setFns] = useState(['', '', '']);
  const [focus, setFocus] = useState(0);
  const [view, setView] = useState(DEFAULT_VIEW);
  const [w, setW] = useState(320);
  const [sel, setSel] = useState<KeyPoint | null>(null);
  const H = 250;
  const win = windowOf(view, w, H);
  const { x0, x1, y0, y1 } = win;
  const toPx = (x: number) => pxOf(win, x);
  const toPy = (y: number) => pyOf(win, y);

  const compiled = useMemo(() => fns.map((s) => makeFn(s, mode)), [fns, mode]);
  const active = useMemo(
    () => compiled.map((f, i) => ({ f, i })).filter((o) => o.f) as { f: (x: number) => number; i: number }[],
    [compiled],
  );

  const paths = useMemo(() => {
    const ww = windowOf(view, w, H);
    return active.map(({ f, i }) => {
      const N = Math.max(200, Math.round(w * 1.5));
      let d = '';
      let pen = false;
      let prevY: number | null = null;
      for (let k = 0; k <= N; k++) {
        const x = ww.x0 + ((ww.x1 - ww.x0) * k) / N;
        const y = f(x);
        const py = pyOf(ww, y);
        if (!Number.isFinite(y) || Math.abs(py) > 1e5 || (prevY !== null && Math.abs(py - prevY) > H * 1.5)) {
          pen = false;
          prevY = Number.isFinite(py) ? py : null;
          continue;
        }
        d += `${pen ? 'L' : 'M'}${pxOf(ww, x).toFixed(1)},${Math.max(-2000, Math.min(2000, py)).toFixed(1)} `;
        pen = true;
        prevY = py;
      }
      return { d, i };
    });
  }, [active, view, w]);

  const points = useMemo(() => {
    if (!active.length) return [];
    const ww = windowOf(view, w, H);
    return analyze(active.map((a) => a.f), active.map((a) => `y${a.i + 1}`), ww.x0, ww.x1).filter(
      (p) => p.y >= ww.y0 - 1e-9 && p.y <= ww.y1 + 1e-9,
    );
  }, [active, view, w]);

  // drag to pan — refs are only read inside gesture callbacks
  const viewRef = useRef(view);
  const wRef = useRef(w);
  const start = useRef(view);
  useEffect(() => {
    viewRef.current = view;
    wRef.current = w;
  }, [view, w]);
  // PanResponder callbacks only read the refs during gestures, never during render.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          start.current = viewRef.current;
        },
        onPanResponderMove: (_, g) => {
          const s0 = start.current;
          const unitsPerPx = (2 * s0.half) / wRef.current;
          setView({ ...s0, cx: s0.cx - g.dx * unitsPerPx, cy: s0.cy + g.dy * unitsPerPx });
        },
        onPanResponderTerminationRequest: () => false,
      }),
  );

  const zoom = (f: number) => setView((v) => ({ ...v, half: Math.min(1e6, Math.max(1e-3, v.half * f)) }));

  const step = niceStep(x1 - x0);
  const grid: React.ReactNode[] = [];
  const finiteWin = [x0, x1, y0, y1, step].every(Number.isFinite) && step > 0;
  for (let gx = Math.ceil(x0 / step) * step, n = 0; finiteWin && gx <= x1 && n < 60; gx += step, n++) {
    const px = toPx(gx);
    const axis = Math.abs(gx) < step / 2;
    grid.push(<Line key={`gx${gx}`} x1={px} y1={0} x2={px} y2={H} stroke={axis ? C.sub : C.border} strokeWidth={axis ? 1.5 : 0.6} />);
    if (!axis) grid.push(<SvgText key={`tx${gx}`} x={px + 2} y={Math.min(H - 4, Math.max(11, toPy(0) + 12))} fill={C.dim} fontSize={9}>{fmt(parseFloat(gx.toPrecision(6)))}</SvgText>);
  }
  for (let gy = Math.ceil(y0 / step) * step, n = 0; finiteWin && gy <= y1 && n < 60; gy += step, n++) {
    const py = toPy(gy);
    const axis = Math.abs(gy) < step / 2;
    grid.push(<Line key={`gy${gy}`} x1={0} y1={py} x2={w} y2={py} stroke={axis ? C.sub : C.border} strokeWidth={axis ? 1.5 : 0.6} />);
    if (!axis) grid.push(<SvgText key={`ty${gy}`} x={Math.min(w - 26, Math.max(2, toPx(0) + 3))} y={py - 2} fill={C.dim} fontSize={9}>{fmt(parseFloat(gy.toPrecision(6)))}</SvgText>);
  }

  const insert = (s: string) => {
    tap();
    setFns((arr) => arr.map((v, i) => (i === focus ? v + s : v)));
  };

  const kindIcon = { zero: '◦', intersection: '✕', min: '▽', max: '△', 'y-int': '│' } as const;

  return (
    <View style={{ flex: 1 }}>
      {fns.map((v, i) => {
        const bad = v.trim() && !compiled[i];
        return (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: FN_COLORS[i], marginRight: 8 }} />
            <Text style={{ color: C.sub, fontWeight: '800', width: 34 }}>y{i + 1}=</Text>
            <TextInput
              value={v}
              onFocus={() => setFocus(i)}
              onChangeText={(t) => setFns((arr) => arr.map((x, j) => (j === i ? t : x)))}
              placeholder={i === 0 ? 'e.g. 2x + 1' : i === 1 ? 'e.g. -x + 7' : 'optional'}
              placeholderTextColor={C.dim}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              style={{
                flex: 1,
                color: C.text,
                backgroundColor: C.bg,
                borderRadius: 10,
                paddingHorizontal: 10,
                paddingVertical: 7,
                fontSize: 16,
                borderWidth: 1.5,
                borderColor: bad ? C.red : focus === i ? FN_COLORS[i] : C.border,
              }}
            />
            {v ? (
              <Pressable onPress={() => setFns((arr) => arr.map((x, j) => (j === i ? '' : x)))} hitSlop={8} style={{ paddingLeft: 8 }}>
                <Text style={{ color: C.dim, fontWeight: '900' }}>✕</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="always" style={{ flexGrow: 0, marginBottom: 8 }}>
        {QUICK.map((q) => (
          <Pressable key={q} onPress={() => insert(q)} style={{ backgroundColor: C.cardHi, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 6, marginRight: 6 }}>
            <Text style={{ color: C.text, fontWeight: '800' }}>{q}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View onLayout={(e) => { const lw = Math.round(e.nativeEvent.layout.width); if (lw > 50) setW(lw); }} style={{ borderRadius: R.md, overflow: 'hidden', backgroundColor: C.bg, borderWidth: 1, borderColor: C.border }} {...pan.panHandlers}>
        <Svg width={w} height={H}>
          {grid}
          {paths.map((p) => (
            <Path key={p.i} d={p.d} stroke={FN_COLORS[p.i]} strokeWidth={2.5} fill="none" />
          ))}
          {points.map((p, k) => (
            <Circle key={k} cx={toPx(p.x)} cy={toPy(p.y)} r={sel === p ? 6 : 4} fill={sel === p ? C.yellow : C.text} stroke={C.bg} strokeWidth={1.5} />
          ))}
        </Svg>
        <View style={{ position: 'absolute', right: 6, top: 6 }}>
          {[
            ['+', () => zoom(0.5)],
            ['−', () => zoom(2)],
            ['⌂', () => setView(DEFAULT_VIEW)],
          ].map(([l, fn]) => (
            <Pressable key={l as string} onPress={() => { tap(); (fn as () => void)(); }} style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: C.card + 'EE', alignItems: 'center', justifyContent: 'center', marginBottom: 5, borderWidth: 1, borderColor: C.border }}>
              <Text style={{ color: C.text, fontWeight: '900', fontSize: 16 }}>{l as string}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={{ color: C.dim, fontSize: 11, fontWeight: '700', marginTop: 8, marginBottom: 4 }}>
        {points.length ? 'KEY POINTS (tap to highlight) · drag graph to pan' : active.length ? 'No key points in view. Drag or zoom out.' : 'Type an equation in y1. Use y2 to find intersections (systems!).'}
      </Text>
      {points.map((p, k) => (
        <Pressable key={k} onPress={() => { tap(); setSel(sel === p ? null : p); }} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.border }}>
          <Text style={{ color: C.yellow, width: 20, fontWeight: '900' }}>{kindIcon[p.kind]}</Text>
          <Text style={{ flex: 1, color: C.sub, fontSize: 13, fontWeight: '700' }}>{p.label}</Text>
          <Text style={{ color: sel === p ? C.yellow : C.text, fontSize: 14, fontWeight: '900', fontVariant: ['tabular-nums'] }}>{pointLabel(p.x, p.y)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------- Panel

export default function Calculator({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<'sci' | 'graph'>('sci');
  const [mode, setMode] = useState<AngleMode>('deg');
  // stays mounted (display:none) so expressions & graphs survive between questions
  return (
    <View
      pointerEvents={visible ? 'auto' : 'none'}
      style={{
        display: visible ? 'flex' : 'none',
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        top: '22%',
        backgroundColor: C.bg2,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderTopWidth: 1,
        borderColor: C.border,
        shadowColor: '#000',
        shadowOpacity: 0.5,
        shadowRadius: 20,
        elevation: 20,
      }}
    >
      <View style={{ alignItems: 'center', paddingTop: 8 }}>
        <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: C.border }} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingTop: 8, paddingBottom: 10 }}>
        <View style={{ flex: 1 }}>
          <Segmented value={tab} onChange={setTab} options={[{ id: 'sci', label: '🧮 Scientific' }, { id: 'graph', label: '📈 Graph' }]} />
        </View>
        <Pressable
          onPress={() => { tap(); setMode((m) => (m === 'deg' ? 'rad' : 'deg')); }}
          style={{ marginLeft: 8, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, backgroundColor: C.card, borderWidth: 1, borderColor: C.border }}
        >
          <Text style={{ color: C.yellow, fontWeight: '900', fontSize: 12 }}>{mode.toUpperCase()}</Text>
        </Pressable>
        <Pressable onPress={() => { tap(); onClose(); }} hitSlop={10} style={{ marginLeft: 10 }}>
          <Text style={{ color: C.sub, fontSize: 22, fontWeight: '900' }}>✕</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 30 }} keyboardShouldPersistTaps="handled" scrollEnabled={tab === 'graph' ? true : true}>
        <View style={{ display: tab === 'sci' ? 'flex' : 'none' }}>
          <Scientific mode={mode} />
        </View>
        <View style={{ display: tab === 'graph' ? 'flex' : 'none' }}>
          <Graph mode={mode} />
        </View>
      </ScrollView>
    </View>
  );
}
