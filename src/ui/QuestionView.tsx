import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { Question } from '../types';
import { C, R, sectionColor } from './theme';
import { tap } from './components';

const LETTERS = ['A', 'B', 'C', 'D'];

/** Renders a passage, highlighting the "______" blank. */
export function Passage({ text }: { text: string }) {
  const parts = text.split('______');
  return (
    <Text style={{ color: C.text, fontSize: 16, lineHeight: 25 }}>
      {parts.map((p, i) => (
        <Text key={i}>
          {p}
          {i < parts.length - 1 ? <Text style={{ color: C.yellow, fontWeight: '900' }}>{'  ______  '}</Text> : null}
        </Text>
      ))}
    </Text>
  );
}

export function DataTableView({ q }: { q: Question }) {
  if (!q.table) return null;
  const t = q.table;
  return (
    <View style={{ marginTop: 12, borderRadius: R.sm, overflow: 'hidden', borderWidth: 1, borderColor: C.border }}>
      {t.caption ? (
        <Text style={{ color: C.sub, fontSize: 12, fontWeight: '700', padding: 8, backgroundColor: C.bg2 }}>{t.caption}</Text>
      ) : null}
      <View style={{ flexDirection: 'row', backgroundColor: C.cardHi }}>
        {t.headers.map((h, i) => (
          <Text key={i} style={{ flex: 1, color: C.text, fontWeight: '800', fontSize: 12, padding: 8 }}>
            {h}
          </Text>
        ))}
      </View>
      {t.rows.map((row, ri) => (
        <View key={ri} style={{ flexDirection: 'row', backgroundColor: ri % 2 ? C.bg2 : C.card }}>
          {row.map((cell, ci) => (
            <Text key={ci} style={{ flex: 1, color: C.text, fontSize: 13, padding: 8 }}>
              {cell}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

export function QuestionBody({ q }: { q: Question }) {
  return (
    <View>
      {q.passage ? (
        <View style={{ backgroundColor: C.bg2, borderRadius: R.md, padding: 14, borderLeftWidth: 4, borderLeftColor: sectionColor(q.section) }}>
          <Passage text={q.passage} />
        </View>
      ) : null}
      <DataTableView q={q} />
      <Text style={{ color: C.text, fontSize: 17, fontWeight: q.prompt.length > 140 ? '500' : '700', lineHeight: 25, marginTop: q.passage || q.table ? 14 : 0 }}>{q.prompt}</Text>
    </View>
  );
}

export type ChoiceState = 'idle' | 'selected' | 'correct' | 'wrong' | 'muted';

export function Choice({
  index,
  text,
  state,
  onPress,
  struck,
  onStrike,
}: {
  index: number;
  text: string;
  state: ChoiceState;
  onPress?: () => void;
  struck?: boolean;
  onStrike?: () => void;
}) {
  const border =
    state === 'correct' ? C.green : state === 'wrong' ? C.red : state === 'selected' ? C.primary : C.border;
  const bg =
    state === 'correct' ? C.green + '22' : state === 'wrong' ? C.red + '22' : state === 'selected' ? C.primary + '22' : C.card;
  return (
    <Pressable
      onPress={() => { tap(); onPress?.(); }}
      onLongPress={onStrike}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: bg,
        borderWidth: 2,
        borderColor: border,
        borderBottomWidth: pressed ? 2 : 4,
        borderRadius: R.md,
        padding: 12,
        marginTop: 10,
        opacity: state === 'muted' || struck ? 0.45 : 1,
      })}
    >
      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: 9,
          borderWidth: 2,
          borderColor: border,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
          backgroundColor: state === 'selected' || state === 'correct' || state === 'wrong' ? border : 'transparent',
        }}
      >
        <Text style={{ color: state === 'idle' || state === 'muted' ? C.sub : '#0E1024', fontWeight: '900' }}>{LETTERS[index]}</Text>
      </View>
      <Text style={{ flex: 1, color: C.text, fontSize: 15, lineHeight: 21, textDecorationLine: struck ? 'line-through' : 'none' }}>{text}</Text>
      {onStrike ? (
        <Pressable onPress={onStrike} hitSlop={10} style={{ paddingLeft: 10 }}>
          <Text style={{ color: C.dim, fontSize: 13, fontWeight: '800' }}>{struck ? '↺' : '✕'}</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}

export function GridInput({ value, onChange, locked, correct }: { value: string; onChange: (v: string) => void; locked: boolean; correct?: boolean }) {
  const border = locked ? (correct ? C.green : C.red) : C.primary;
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={{ color: C.dim, fontSize: 12, fontWeight: '800', marginBottom: 6 }}>YOUR ANSWER (fractions like 3/4 or decimals)</Text>
      <TextInput
        value={value}
        onChangeText={(t) => onChange(t.replace(/[^0-9./\-]/g, '').slice(0, 7))}
        editable={!locked}
        keyboardType="numbers-and-punctuation"
        placeholder="Type answer"
        placeholderTextColor={C.dim}
        style={{
          backgroundColor: C.bg2,
          borderWidth: 2,
          borderColor: border,
          borderRadius: R.md,
          padding: 14,
          color: C.text,
          fontSize: 22,
          fontWeight: '800',
        }}
      />
    </View>
  );
}

/** Grid-in checker: exact string match or numeric equality (handles fractions). */
export function checkGrid(q: Question, input: string): boolean {
  const accepted = q.acceptedAnswers ?? [];
  const clean = input.trim();
  if (!clean) return false;
  if (accepted.some((a) => a.trim() === clean)) return true;
  const num = (s: string) => {
    if (/^-?\d*\.?\d+\/-?\d*\.?\d+$/.test(s)) {
      const [a, b] = s.split('/').map(Number);
      return b === 0 ? NaN : a / b;
    }
    return /^-?\d*\.?\d+$/.test(s) ? Number(s) : NaN;
  };
  const v = num(clean);
  if (Number.isNaN(v)) return false;
  return accepted.some((a) => {
    const t = num(a.trim());
    return !Number.isNaN(t) && Math.abs(t - v) < 1e-4 * Math.max(1, Math.abs(t));
  });
}
