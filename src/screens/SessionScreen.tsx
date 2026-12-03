import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, Animated } from 'react-native';
import type { Hack, Question } from '../types';
import { QMAP, hacksForSkill } from '../data/bank';
import { recordAttempt, SKILL_BY_ID } from '../engine';
import { useStore } from '../store';
import { C, R, sectionColor } from '../ui/theme';
import { Bar, Btn, PopIn, Pill, fmtTime, tap } from '../ui/components';
import { Choice, ChoiceState, GridInput, QuestionBody, checkGrid } from '../ui/QuestionView';
import Calculator from '../ui/Calculator';

export interface SessionResult {
  mode: SessionMode;
  total: number;
  correct: number;
  ms: number;
  xp: number;
  missed: string[];
}
export type SessionMode = 'daily' | 'drill' | 'review';

export default function SessionScreen({
  qids,
  mode,
  title,
  onExit,
  onFinish,
  onOpenHack,
}: {
  qids: string[];
  mode: SessionMode;
  title: string;
  onExit: () => void;
  onFinish: (r: SessionResult) => void;
  onOpenHack: (h: Hack) => void;
}) {
  const { state, replace } = useStore();
  const questions = useMemo(() => qids.map((id) => QMAP.get(id)).filter(Boolean) as Question[], [qids]);
  // daily sessions resume where you left off
  const startIdx = mode === 'daily' ? Math.min(state.today?.done ?? 0, Math.max(0, questions.length - 1)) : 0;
  const [idx, setIdx] = useState(startIdx);
  const [selected, setSelected] = useState<number | null>(null);
  const [grid, setGrid] = useState('');
  const [checked, setChecked] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [struck, setStruck] = useState<Record<number, boolean>>({});
  const [elapsed, setElapsed] = useState(0);
  const [xpGain, setXpGain] = useState(0);
  const [showExplain, setShowExplain] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcMounted, setCalcMounted] = useState(false);
  const started = useRef(Date.now());
  const totals = useRef({ correct: 0, ms: 0, xp: 0, missed: [] as string[], answered: 0 });
  const shake = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const q = questions[idx];
  const meta = q ? SKILL_BY_ID[q.skill] : undefined;
  const target = (meta?.targetSec ?? (q?.section === 'rw' ? 71 : 95)) * 1000;

  useEffect(() => {
    started.current = Date.now();
    setElapsed(0);
    const t = setInterval(() => {
      if (!checkedRef.current) setElapsed(Date.now() - started.current);
    }, 250);
    return () => clearInterval(t);
  }, [idx]);
  const checkedRef = useRef(false);
  checkedRef.current = checked;

  if (!q) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ color: C.text, fontSize: 18, fontWeight: '800', textAlign: 'center' }}>No questions to show here yet.</Text>
        <Btn label="Back" onPress={onExit} style={{ marginTop: 20, alignSelf: 'stretch' }} />
      </View>
    );
  }

  const isGrid = !q.choices;
  const canCheck = isGrid ? grid.trim().length > 0 : selected !== null;

  const check = () => {
    const ms = Date.now() - started.current;
    const correct = isGrid ? checkGrid(q, grid) : selected === q.answerIndex;
    const chosen = isGrid ? grid.trim() : String(selected);
    const nextState = recordAttempt(state, q, correct, ms, chosen);
    const gained = Math.max(0, nextState.xp - state.xp);
    replace(nextState);
    setXpGain(gained);
    totals.current.xp += gained;
    totals.current.answered += 1;
    totals.current.ms += ms;
    if (correct) totals.current.correct += 1;
    else totals.current.missed.push(q.id);
    setElapsed(ms);
    setChecked(true);
    setWasCorrect(correct);
    setShowExplain(!correct);
    tap(correct ? 'success' : 'error');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    if (!correct) {
      Animated.sequence([
        Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
    }
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      onFinish({
        mode,
        total: totals.current.answered,
        correct: totals.current.correct,
        ms: totals.current.ms,
        xp: totals.current.xp,
        missed: totals.current.missed,
      });
      return;
    }
    setIdx(idx + 1);
    setSelected(null);
    setGrid('');
    setChecked(false);
    setStruck({});
    setXpGain(0);
    setShowExplain(false);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const choiceState = (i: number): ChoiceState => {
    if (!checked) return selected === i ? 'selected' : 'idle';
    if (i === q.answerIndex) return 'correct';
    if (i === selected) return 'wrong';
    return 'muted';
  };

  const over = elapsed > target;
  const hacks = hacksForSkill(q.skill).slice(0, 2);
  const progress = (idx + (checked ? 1 : 0)) / questions.length;

  return (
    <View style={{ flex: 1 }}>
      {/* top bar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 }}>
        <Pressable onPress={onExit} hitSlop={12}>
          <Text style={{ color: C.sub, fontSize: 24, fontWeight: '900' }}>✕</Text>
        </Pressable>
        <View style={{ flex: 1, marginHorizontal: 14 }}>
          <Bar value={progress} color={C.green} height={14} />
        </View>
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 99,
            backgroundColor: (over ? C.orange : C.bg2) + (over ? '33' : ''),
            borderWidth: 1,
            borderColor: over ? C.orange : C.border,
          }}
        >
          <Text style={{ color: over ? C.orange : C.sub, fontWeight: '800', fontVariant: ['tabular-nums'] }}>⏱ {fmtTime(elapsed)}</Text>
        </View>
        {q.section === 'math' ? (
          <Pressable
            onPress={() => {
              tap();
              setCalcMounted(true);
              setCalcOpen((o) => !o);
            }}
            hitSlop={8}
            style={{
              marginLeft: 8,
              paddingHorizontal: 9,
              paddingVertical: 4,
              borderRadius: 99,
              backgroundColor: calcOpen ? C.primary : C.bg2,
              borderWidth: 1,
              borderColor: calcOpen ? C.primary : C.border,
            }}
          >
            <Text style={{ fontSize: 15 }}>🧮</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
          <Pill label={title} color={C.primary} />
          <Pill label={`${idx + 1} / ${questions.length}`} color={C.sub} />
          <Pill label={meta?.label ?? q.skill} color={sectionColor(q.section)} />
          <Pill label={['', 'Easy', 'Medium', 'Hard'][q.difficulty]} color={[C.green, C.green, C.yellow, C.red][q.difficulty]} />
        </View>

        <Animated.View style={{ transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] }}>
          <QuestionBody q={q} />
          {isGrid ? (
            <GridInput value={grid} onChange={setGrid} locked={checked} correct={wasCorrect} />
          ) : (
            q.choices!.map((c, i) => (
              <Choice
                key={i}
                index={i}
                text={c}
                state={choiceState(i)}
                struck={!checked && !!struck[i]}
                onStrike={checked ? undefined : () => setStruck((s) => ({ ...s, [i]: !s[i] }))}
                onPress={() => !checked && setSelected(i)}
              />
            ))
          )}
        </Animated.View>

        {checked ? (
          <PopIn trigger={idx} style={{ marginTop: 16 }}>
            <View
              style={{
                borderRadius: R.lg,
                padding: 16,
                backgroundColor: (wasCorrect ? C.green : C.red) + '1F',
                borderWidth: 2,
                borderColor: wasCorrect ? C.green : C.red,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: wasCorrect ? C.green : C.red, fontSize: 20, fontWeight: '900' }}>
                  {wasCorrect ? (elapsed < target * 0.6 ? '⚡ Lightning fast!' : '✅ Nailed it!') : '❌ Not quite'}
                </Text>
                {xpGain > 0 ? <Text style={{ color: C.yellow, fontWeight: '900', fontSize: 16 }}>+{xpGain} XP</Text> : null}
              </View>
              <Text style={{ color: C.sub, marginTop: 4, fontSize: 13 }}>
                {fmtTime(elapsed)} · target {fmtTime(target)}
                {isGrid && !wasCorrect ? `  ·  answer: ${q.acceptedAnswers?.[0]}` : ''}
              </Text>
              <Pressable onPress={() => setShowExplain((v) => !v)} style={{ marginTop: 10 }}>
                <Text style={{ color: C.text, fontWeight: '800' }}>{showExplain ? '▾ Why' : '▸ Show why'}</Text>
              </Pressable>
              {showExplain ? <Text style={{ color: C.text, fontSize: 15, lineHeight: 22, marginTop: 6 }}>{q.explanation}</Text> : null}
            </View>

            {hacks.length ? (
              <View style={{ marginTop: 12 }}>
                <Text style={{ color: C.dim, fontWeight: '800', fontSize: 12, marginBottom: 6 }}>🧠 HACKS FOR THIS TYPE</Text>
                {hacks.map((h) => (
                  <Pressable
                    key={h.id}
                    onPress={() => onOpenHack(h)}
                    style={{ backgroundColor: C.card, borderRadius: R.md, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: C.border }}
                  >
                    <Text style={{ color: C.yellow, fontWeight: '900' }}>{h.title}</Text>
                    <Text style={{ color: C.sub, fontSize: 13, marginTop: 2 }} numberOfLines={2}>
                      {h.spotIt}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </PopIn>
        ) : null}
      </ScrollView>

      <View style={{ padding: 16, paddingBottom: 20, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.bg }}>
        {checked ? (
          <Btn
            label={idx + 1 >= questions.length ? 'Finish' : 'Continue'}
            onPress={next}
            color={wasCorrect ? C.green : C.red}
            shade={wasCorrect ? C.greenDark : C.redDark}
            textColor="#0E1024"
          />
        ) : (
          <Btn label="Check" onPress={check} disabled={!canCheck} />
        )}
      </View>
      {calcMounted ? <Calculator visible={calcOpen && q.section === 'math'} onClose={() => setCalcOpen(false)} /> : null}
    </View>
  );
}
