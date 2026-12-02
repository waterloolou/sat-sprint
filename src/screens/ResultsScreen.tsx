import React, { useEffect, useRef } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import type { SessionResult } from './SessionScreen';
import { useStore } from '../store';
import { C, R } from '../ui/theme';
import { Btn, Card, H1, PopIn, Stat, Sub, fmtTime, tap } from '../ui/components';
import { QMAP } from '../data/bank';
import { SKILL_BY_ID } from '../engine';

export default function ResultsScreen({
  result,
  newBadges,
  onDone,
  onReviewMissed,
}: {
  result: SessionResult;
  newBadges: { emoji: string; label: string }[];
  onDone: () => void;
  onReviewMissed?: () => void;
}) {
  const { state } = useStore();
  const flame = useRef(new Animated.Value(0)).current;
  const pct = result.total ? Math.round((result.correct / result.total) * 100) : 0;

  useEffect(() => {
    tap('success');
    Animated.loop(
      Animated.sequence([
        Animated.timing(flame, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(flame, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    ).start();
  }, []);

  const headline =
    pct === 100 ? 'PERFECT RUN! 🏆' : pct >= 80 ? 'Crushed it! 💪' : pct >= 60 ? 'Solid work! 👍' : 'Every miss is a lesson 📚';

  const missedSkills = new Map<string, number>();
  for (const id of result.missed) {
    const q = QMAP.get(id);
    if (q) missedSkills.set(q.skill, (missedSkills.get(q.skill) ?? 0) + 1);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, alignItems: 'stretch' }}>
      <PopIn style={{ alignItems: 'center', marginTop: 20 }}>
        {result.mode === 'daily' ? (
          <>
            <Animated.Text style={{ fontSize: 84, transform: [{ scale: flame.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }] }}>
              🔥
            </Animated.Text>
            <Text style={{ color: C.orange, fontSize: 40, fontWeight: '900' }}>{state.streak} day streak</Text>
          </>
        ) : (
          <Text style={{ fontSize: 72 }}>🎯</Text>
        )}
        <H1 style={{ marginTop: 10, textAlign: 'center' }}>{headline}</H1>
      </PopIn>

      <Card style={{ marginTop: 24, flexDirection: 'row' }}>
        <Stat label="Correct" value={`${result.correct}/${result.total}`} color={C.green} />
        <Stat label="Accuracy" value={`${pct}%`} color={pct >= 80 ? C.green : pct >= 60 ? C.yellow : C.red} />
        <Stat label="XP" value={`+${result.xp}`} color={C.yellow} />
      </Card>
      <Card style={{ marginTop: 12, flexDirection: 'row' }}>
        <Stat label="Total time" value={fmtTime(result.ms)} color={C.blue} />
        <Stat label="Avg / question" value={fmtTime(result.total ? result.ms / result.total : 0)} color={C.blue} />
      </Card>

      {newBadges.length ? (
        <Card style={{ marginTop: 12, borderColor: C.yellow }}>
          <Text style={{ color: C.yellow, fontWeight: '900', marginBottom: 8 }}>🏅 NEW BADGE{newBadges.length > 1 ? 'S' : ''}</Text>
          {newBadges.map((b) => (
            <Text key={b.label} style={{ color: C.text, fontSize: 16, fontWeight: '800', marginTop: 4 }}>
              {b.emoji} {b.label}
            </Text>
          ))}
        </Card>
      ) : null}

      {missedSkills.size ? (
        <Card style={{ marginTop: 12 }}>
          <Text style={{ color: C.text, fontWeight: '900', marginBottom: 6 }}>Missed today</Text>
          {[...missedSkills.entries()].map(([skill, n]) => (
            <Sub key={skill}>
              • {SKILL_BY_ID[skill as keyof typeof SKILL_BY_ID]?.label ?? skill} ×{n}
            </Sub>
          ))}
          <Sub style={{ marginTop: 8, color: C.dim }}>These come back for review automatically (tomorrow, then spaced out).</Sub>
        </Card>
      ) : null}

      {result.missed.length && onReviewMissed ? (
        <Btn label="Review my misses" icon="🔁" color={C.cardHi} shade={C.border} onPress={onReviewMissed} style={{ marginTop: 20 }} />
      ) : null}
      <Btn label="Continue" onPress={onDone} color={C.green} shade={C.greenDark} textColor="#0E1024" style={{ marginTop: 14 }} />
    </ScrollView>
  );
}
