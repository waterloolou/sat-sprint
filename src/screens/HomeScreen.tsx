import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { SkillId } from '../types';
import { useStore } from '../store';
import { levelFromXp, type Insights } from '../engine';
import { C, R, sectionColor, statusColor } from '../ui/theme';
import { Bar, Btn, Card, H2, Pill, Ring, Sub } from '../ui/components';

const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function HomeScreen({
  insights,
  onStartDaily,
  onDrill,
  onReview,
  onOpenSkill,
}: {
  insights: Insights;
  onStartDaily: () => void;
  onDrill: (skill: SkillId) => void;
  onReview: () => void;
  onOpenSkill: (skill: SkillId) => void;
}) {
  const { state } = useStore();
  const lvl = levelFromXp(state.xp);
  const total = state.today?.qids.length || state.dailyGoal;
  const done = state.today?.done ?? 0;
  const finished = done >= total && total > 0;
  const proj = insights.projection;
  const week = insights.history.slice(-7);
  const openMisses = insights.missed.filter((m) => !m.corrected).length;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
      {/* status row */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 26 }}>🔥</Text>
          <Text style={{ color: C.orange, fontSize: 22, fontWeight: '900', marginLeft: 4 }}>{state.streak}</Text>
          <Text style={{ fontSize: 20, marginLeft: 14 }}>🧊</Text>
          <Text style={{ color: C.blue, fontSize: 18, fontWeight: '900', marginLeft: 4 }}>{state.freezes}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: C.border }}>
          <Text style={{ color: C.yellow, fontWeight: '900' }}>⭐ Lv {lvl.level}</Text>
          <Text style={{ color: C.sub, fontWeight: '700', marginLeft: 8 }}>{state.xp} XP</Text>
        </View>
      </View>

      {/* daily ring */}
      <Card style={{ marginTop: 16, alignItems: 'center', paddingVertical: 22 }}>
        <Text style={{ color: C.sub, fontWeight: '800', letterSpacing: 1, fontSize: 12 }}>TODAY'S SPRINT</Text>
        <View style={{ marginTop: 14 }}>
          <Ring value={done / total} size={170} stroke={16} color={finished ? C.green : C.primary}>
            <Text style={{ color: C.text, fontSize: 40, fontWeight: '900' }}>{finished ? '✓' : done}</Text>
            <Text style={{ color: C.sub, fontWeight: '700' }}>{finished ? 'done!' : `of ${total}`}</Text>
          </Ring>
        </View>
        <Sub style={{ marginTop: 14, textAlign: 'center' }}>
          {finished
            ? `Streak secured 🔥 Come back tomorrow, or keep training below.`
            : done > 0
              ? `${total - done} to go — keep the streak alive!`
              : `${total} questions picked for your weak spots.`}
        </Sub>
        <Btn
          label={finished ? 'Bonus drill' : done > 0 ? 'Continue' : 'Start daily 15'}
          icon={finished ? '💪' : '▶'}
          onPress={finished ? () => onDrill(insights.weakest[0]?.skill ?? 'boundaries') : onStartDaily}
          color={finished ? C.cardHi : C.green}
          shade={finished ? C.border : C.greenDark}
          textColor={finished ? C.text : '#0E1024'}
          style={{ marginTop: 16, alignSelf: 'stretch' }}
        />
      </Card>

      {/* week strip */}
      <Card style={{ marginTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
        {week.map((d) => {
          const dow = new Date(d.day + 'T12:00:00').getDay();
          return (
            <View key={d.day} style={{ alignItems: 'center', flex: 1 }}>
              <Text style={{ color: C.dim, fontWeight: '800', fontSize: 12 }}>{DOW[dow]}</Text>
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  marginTop: 6,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: d.completed ? C.orange : d.questions > 0 ? C.orange + '33' : C.bg2,
                  borderWidth: 1,
                  borderColor: d.completed ? C.orange : C.border,
                }}
              >
                <Text style={{ fontSize: 13 }}>{d.completed ? '🔥' : ''}</Text>
              </View>
            </View>
          );
        })}
      </Card>

      {/* projection */}
      <Card style={{ marginTop: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <View>
            <Text style={{ color: C.sub, fontWeight: '800', fontSize: 12, letterSpacing: 1 }}>PROJECTED SAT (ESTIMATE)</Text>
            <Text style={{ color: C.text, fontSize: 34, fontWeight: '900' }}>{proj.total}</Text>
          </View>
          <Text style={{ color: C.yellow, fontWeight: '900', fontSize: 16, marginBottom: 6 }}>🎯 Goal 1550</Text>
        </View>
        <Bar value={(proj.total - 400) / (1550 - 400)} color={C.yellow} height={12} />
        <View style={{ flexDirection: 'row', marginTop: 10 }}>
          <Pill label={`R&W ${proj.rw.score}`} color={C.rw} />
          <Pill label={`Math ${proj.math.score}`} color={C.math} />
          <Pill label={`range ${proj.low}–${proj.high}`} color={C.dim} />
        </View>
      </Card>

      {insights.focusMessage[0] ? (
        <Card style={{ marginTop: 12, borderColor: C.primary + '88', backgroundColor: C.primary + '14' }}>
          <Text style={{ color: C.primary, fontWeight: '900', marginBottom: 4 }}>🧭 COACH SAYS</Text>
          <Text style={{ color: C.text, fontSize: 15, lineHeight: 22 }}>{insights.focusMessage[0]}</Text>
        </Card>
      ) : null}

      {openMisses > 0 ? (
        <Btn label={`Fix ${Math.min(openMisses, 10)} missed questions`} icon="🔁" onPress={onReview} color={C.cardHi} shade={C.border} style={{ marginTop: 14 }} />
      ) : null}

      <H2 style={{ marginTop: 22, marginBottom: 10 }}>Weak spots 🎯</H2>
      {insights.weakest.slice(0, 4).map((s) => (
        <Card key={s.skill} style={{ marginBottom: 10 }} onPress={() => onOpenSkill(s.skill)}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 8, height: 38, borderRadius: 4, backgroundColor: sectionColor(s.section), marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.text, fontWeight: '800', fontSize: 15 }}>{s.label}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                <View style={{ flex: 1 }}>
                  <Bar value={s.mastery} color={statusColor(s.status)} height={8} />
                </View>
                <Text style={{ color: C.sub, fontWeight: '800', fontSize: 12, marginLeft: 8, width: 38, textAlign: 'right' }}>{Math.round(s.mastery * 100)}%</Text>
              </View>
            </View>
            <Btn small label="Drill" onPress={() => onDrill(s.skill)} style={{ marginLeft: 12 }} />
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}
