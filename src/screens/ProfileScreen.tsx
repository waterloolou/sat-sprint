import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BADGES, levelFromXp, resetState, type Insights } from '../engine';
import { useStore } from '../store';
import { C, R } from '../ui/theme';
import { Bar, Btn, Card, H1, H2, Pill, Stat, Sub, fmtTime } from '../ui/components';

function heatColor(d: { questions: number; accuracy: number | null; completed: boolean }) {
  if (!d.questions) return C.bg2;
  const a = d.accuracy ?? 0;
  if (!d.completed) return C.primary + '55';
  return a >= 0.85 ? C.green : a >= 0.7 ? C.greenDark : a >= 0.5 ? C.yellow : C.orange;
}

export default function ProfileScreen({ insights }: { insights: Insights }) {
  const { state, update, replace } = useStore();
  const lvl = levelFromXp(state.xp);
  const [confirmReset, setConfirmReset] = useState(false);
  const earned = new Set(state.badges);
  const t = insights.time;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <H1>Profile 🏅</H1>

      <Card style={{ marginTop: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 26, fontWeight: '900' }}>{lvl.level}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={{ color: C.text, fontSize: 18, fontWeight: '900' }}>{lvl.title}</Text>
            <Sub>
              {lvl.intoLevel} / {lvl.forLevel} XP to level {lvl.level + 1}
            </Sub>
            <View style={{ marginTop: 8 }}>
              <Bar value={lvl.intoLevel / lvl.forLevel} color={C.yellow} />
            </View>
          </View>
        </View>
        <View style={{ flexDirection: 'row', marginTop: 12 }}>
          <Stat label="Streak" value={state.streak} emoji="🔥" color={C.orange} />
          <Stat label="Best" value={state.bestStreak} color={C.orange} />
          <Stat label="Answered" value={insights.totalAnswered} color={C.blue} />
          <Stat label="XP" value={state.xp} color={C.yellow} />
        </View>
      </Card>

      <H2 style={{ marginTop: 20, marginBottom: 10 }}>Last 60 days</H2>
      <Card>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {insights.history.map((d) => (
            <View key={d.day} style={{ width: 18, height: 18, borderRadius: 4, margin: 2, backgroundColor: heatColor(d) }} />
          ))}
        </View>
        <Sub style={{ marginTop: 8, fontSize: 12 }}>Green = finished with high accuracy · yellow/orange = finished, lower accuracy · purple = started</Sub>
      </Card>

      <H2 style={{ marginTop: 20, marginBottom: 10 }}>Pace ⏱</H2>
      <Card>
        {(['rw', 'math'] as const).map((sec) => {
          const avg = t.avgSecondsBySection[sec];
          const target = t.targetSecondsBySection[sec];
          return (
            <View key={sec} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: sec === 'rw' ? C.rw : C.math, fontWeight: '800' }}>{sec === 'rw' ? 'Reading & Writing' : 'Math'}</Text>
                <Text style={{ color: C.sub, fontWeight: '700' }}>
                  {avg == null ? '—' : fmtTime(avg * 1000)} avg · target {fmtTime(target * 1000)}
                </Text>
              </View>
              <View style={{ marginTop: 6 }}>
                <Bar value={avg == null ? 0 : Math.min(1, avg / (target * 1.5))} color={avg != null && avg > target ? C.orange : C.green} height={8} />
              </View>
            </View>
          );
        })}
        {t.slowest.slice(0, 3).map((x) => (
          <Sub key={x.skill}>
            🐢 {x.label}: {Math.round(x.avgSeconds)}s vs {x.targetSeconds}s
          </Sub>
        ))}
      </Card>

      <H2 style={{ marginTop: 20, marginBottom: 10 }}>
        Badges {earned.size}/{BADGES.length}
      </H2>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {BADGES.map((b) => {
          const on = earned.has(b.id);
          return (
            <View key={b.id} style={{ width: '33.33%', padding: 4 }}>
              <View
                style={{
                  backgroundColor: on ? C.cardHi : C.bg2,
                  borderRadius: R.md,
                  padding: 10,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: on ? C.yellow : C.border,
                  opacity: on ? 1 : 0.5,
                  minHeight: 112,
                }}
              >
                <Text style={{ fontSize: 30 }}>{on ? b.emoji : '🔒'}</Text>
                <Text style={{ color: C.text, fontWeight: '800', fontSize: 12, textAlign: 'center', marginTop: 4 }}>{b.label}</Text>
                <Text style={{ color: C.dim, fontSize: 10, textAlign: 'center', marginTop: 2 }}>{b.description}</Text>
              </View>
            </View>
          );
        })}
      </View>

      <H2 style={{ marginTop: 20, marginBottom: 10 }}>Settings</H2>
      <Card>
        <Text style={{ color: C.text, fontWeight: '800', marginBottom: 8 }}>Daily goal</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {[10, 15, 20, 25, 30].map((n) => (
            <Pill key={n} label={`${n} / day`} color={C.primary} solid={state.dailyGoal === n} onPress={() => update((s) => ({ ...s, dailyGoal: n }))} />
          ))}
        </View>
        <Sub style={{ fontSize: 12 }}>Changes apply starting with tomorrow's set.</Sub>

        <View style={{ height: 1, backgroundColor: C.border, marginVertical: 14 }} />
        {confirmReset ? (
          <>
            <Sub style={{ marginBottom: 8, color: C.red }}>This wipes your streak, XP and history and re-seeds from your PSAT. Sure?</Sub>
            <View style={{ flexDirection: 'row' }}>
              <Btn small label="Cancel" onPress={() => setConfirmReset(false)} color={C.cardHi} shade={C.border} style={{ flex: 1, marginRight: 8 }} />
              <Btn
                small
                label="Reset"
                color={C.red}
                shade={C.redDark}
                style={{ flex: 1 }}
                onPress={async () => {
                  replace(await resetState());
                  setConfirmReset(false);
                }}
              />
            </View>
          </>
        ) : (
          <Btn small label="Reset progress" onPress={() => setConfirmReset(true)} color={C.cardHi} shade={C.border} textColor={C.red} />
        )}
      </Card>
      <Sub style={{ marginTop: 14, fontSize: 11, color: C.dim, textAlign: 'center' }}>
        Score projections are rough estimates from your in-app mastery, not official College Board scores. All questions are original practice items. SAT® is a trademark of the College Board, which is not affiliated with and does not endorse this app.
      </Sub>
    </ScrollView>
  );
}
