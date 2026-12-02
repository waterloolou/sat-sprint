import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type { Hack, SkillId } from '../types';
import { DOMAINS, SKILLS, SKILL_BY_ID, type Insights, type SkillInsight } from '../engine';
import { QMAP, hacksForSkill, lessonFor, questionsForSkill } from '../data/bank';
import { useStore } from '../store';
import { C, R, sectionColor, statusColor } from '../ui/theme';
import { Bar, Btn, Card, H1, H2, Pill, Segmented, Sub, fmtTime } from '../ui/components';
import { Choice, QuestionBody } from '../ui/QuestionView';
import { HackCard } from './HacksScreen';

type Tab = 'weak' | 'missed' | 'learn';

function SkillRow({ s, onPress }: { s: SkillInsight; onPress: () => void }) {
  const paceTxt = s.avgSeconds == null ? '—' : `${Math.round(s.avgSeconds)}s / ${s.targetSeconds}s`;
  return (
    <Pressable onPress={onPress} style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, color: C.text, fontWeight: '700', fontSize: 14 }}>{s.label}</Text>
        <Text style={{ color: statusColor(s.status), fontWeight: '900', fontSize: 11, textTransform: 'uppercase' }}>{s.status}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
        <View style={{ flex: 1 }}>
          <Bar value={s.mastery} color={statusColor(s.status)} height={7} />
        </View>
        <Text style={{ color: C.sub, fontSize: 11, fontWeight: '700', width: 92, textAlign: 'right' }}>
          {s.accuracy == null ? 'no data' : `${Math.round(s.accuracy * 100)}%`} · {s.pace === 'ok' ? '⏱' : s.pace === 'slow' ? '🐢' : '💨'}
        </Text>
      </View>
      <Text style={{ color: C.dim, fontSize: 11, marginTop: 3 }}>
        {s.attempts} answered · pace {paceTxt}
        {s.pace === 'slow' ? ' · too slow' : s.pace === 'rushed' ? ' · rushing' : ''}
      </Text>
    </Pressable>
  );
}

export default function HubScreen({
  insights,
  onOpenSkill,
  onOpenMissed,
  onReview,
}: {
  insights: Insights;
  onOpenSkill: (s: SkillId) => void;
  onOpenMissed: (qid: string) => void;
  onReview: () => void;
}) {
  const [tab, setTab] = useState<Tab>('weak');
  const byId = new Map(insights.skills.map((s) => [s.skill, s]));
  const open = insights.missed.filter((m) => !m.corrected);
  const fixed = insights.missed.filter((m) => m.corrected);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
      <H1>Learning Hub 📚</H1>
      <Sub style={{ marginTop: 4, marginBottom: 14 }}>See what you're missing, why, and how to fix it.</Sub>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { id: 'weak', label: 'My skills' },
          { id: 'missed', label: `Missed (${open.length})` },
          { id: 'learn', label: 'Lessons' },
        ]}
      />

      {tab === 'weak' ? (
        <View style={{ marginTop: 14 }}>
          {insights.time.slowest.length ? (
            <Card style={{ marginBottom: 12, borderColor: C.orange + '88' }}>
              <Text style={{ color: C.orange, fontWeight: '900', marginBottom: 6 }}>🐢 TIME SINKS</Text>
              {insights.time.slowest.slice(0, 3).map((t) => (
                <Sub key={t.skill}>
                  • {t.label}: {Math.round(t.avgSeconds)}s avg (target {t.targetSeconds}s)
                </Sub>
              ))}
            </Card>
          ) : null}
          {DOMAINS.map((d) => {
            const dom = insights.domains.find((x) => x.domain === d.id);
            const rows = SKILLS.filter((s) => s.domain === d.id).map((s) => byId.get(s.id)).filter(Boolean) as SkillInsight[];
            return (
              <Card key={d.id} style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: sectionColor(d.section), marginRight: 8 }} />
                  <Text style={{ flex: 1, color: C.text, fontWeight: '900', fontSize: 16 }}>{d.label}</Text>
                  {dom ? <Text style={{ color: C.sub, fontWeight: '800' }}>{Math.round(dom.mastery * 100)}%</Text> : null}
                </View>
                {rows.map((s) => (
                  <SkillRow key={s.skill} s={s} onPress={() => onOpenSkill(s.skill)} />
                ))}
              </Card>
            );
          })}
        </View>
      ) : null}

      {tab === 'missed' ? (
        <View style={{ marginTop: 14 }}>
          {open.length ? <Btn label={`Retry ${Math.min(open.length, 10)} misses`} icon="🔁" onPress={onReview} style={{ marginBottom: 14 }} /> : null}
          {insights.missed.length === 0 ? (
            <Card>
              <Sub>No misses yet. Questions you get wrong show up here with full explanations.</Sub>
            </Card>
          ) : null}
          {[...open, ...fixed].slice(0, 150).map((m) => {
            const q = QMAP.get(m.qid);
            if (!q) return null;
            const snippet = (q.passage ?? q.prompt).replace(/\s+/g, ' ');
            return (
              <Card key={m.qid} style={{ marginBottom: 8 }} onPress={() => onOpenMissed(m.qid)}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 16, marginRight: 8 }}>{m.corrected ? '✅' : '❌'}</Text>
                  <Text style={{ flex: 1, color: sectionColor(q.section), fontWeight: '800', fontSize: 12 }}>{SKILL_BY_ID[q.skill].label}</Text>
                  {m.inReview && !m.corrected ? <Pill label="in review" color={C.yellow} /> : null}
                </View>
                <Sub numberOfLines={2} style={{ marginTop: 4 }}>
                  {snippet}
                </Sub>
              </Card>
            );
          })}
        </View>
      ) : null}

      {tab === 'learn' ? (
        <View style={{ marginTop: 14 }}>
          {(['rw', 'math'] as const).map((sec) => (
            <View key={sec}>
              <H2 style={{ marginTop: 6, marginBottom: 8, color: sectionColor(sec) }}>{sec === 'rw' ? 'Reading & Writing' : 'Math'}</H2>
              {SKILLS.filter((s) => s.section === sec).map((s) => {
                const ins = byId.get(s.id);
                return (
                  <Card key={s.id} style={{ marginBottom: 8, paddingVertical: 12 }} onPress={() => onOpenSkill(s.id)}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ flex: 1, color: C.text, fontWeight: '800' }}>{s.label}</Text>
                      {ins ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: statusColor(ins.status) }} /> : null}
                      <Text style={{ color: C.dim, marginLeft: 10 }}>›</Text>
                    </View>
                  </Card>
                );
              })}
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

export function SkillDetail({
  skill,
  insights,
  onBack,
  onDrill,
  onOpenHack,
}: {
  skill: SkillId;
  insights: Insights;
  onBack: () => void;
  onDrill: (s: SkillId) => void;
  onOpenHack: (h: Hack) => void;
}) {
  const meta = SKILL_BY_ID[skill];
  const ins = insights.skills.find((s) => s.skill === skill);
  const lesson = lessonFor(skill);
  const hacks = hacksForSkill(skill);
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, paddingBottom: 6 }}>
        <Pressable onPress={onBack} hitSlop={12}>
          <Text style={{ color: C.sub, fontSize: 24, fontWeight: '900' }}>←</Text>
        </Pressable>
        <Text style={{ color: sectionColor(meta.section), fontWeight: '900', marginLeft: 14 }}>{meta.domainLabel.toUpperCase()}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 40 }}>
        <H1>{meta.label}</H1>

        {ins ? (
          <Card style={{ marginTop: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: statusColor(ins.status), fontWeight: '900', textTransform: 'uppercase' }}>{ins.status}</Text>
              <Text style={{ color: C.sub, fontWeight: '800' }}>mastery {Math.round(ins.mastery * 100)}%</Text>
            </View>
            <Bar value={ins.mastery} color={statusColor(ins.status)} />
            <Sub style={{ marginTop: 8 }}>
              {ins.attempts} answered · accuracy {ins.accuracy == null ? '—' : `${Math.round(ins.accuracy * 100)}%`} · avg{' '}
              {ins.avgSeconds == null ? '—' : fmtTime(ins.avgSeconds * 1000)} (target {fmtTime(ins.targetSeconds * 1000)}) ·{' '}
              {questionsForSkill(skill).length} questions in bank
            </Sub>
          </Card>
        ) : null}

        <Btn label="Drill 10 now" icon="🔥" onPress={() => onDrill(skill)} style={{ marginTop: 14 }} />

        {lesson ? (
          <>
            <H2 style={{ marginTop: 22 }}>What it tests</H2>
            <Text style={{ color: C.text, fontSize: 15, lineHeight: 22, marginTop: 6 }}>{lesson.whatItTests}</Text>

            <H2 style={{ marginTop: 20 }}>How to solve it</H2>
            {lesson.howToSolve.map((step, i) => (
              <View key={i} style={{ flexDirection: 'row', marginTop: 8 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                  <Text style={{ color: '#fff', fontWeight: '900', fontSize: 12 }}>{i + 1}</Text>
                </View>
                <Text style={{ flex: 1, color: C.text, fontSize: 15, lineHeight: 22 }}>{step}</Text>
              </View>
            ))}

            {lesson.rules?.length ? (
              <>
                <H2 style={{ marginTop: 20 }}>Rules & formulas</H2>
                {lesson.rules.map((r, i) => (
                  <Card key={i} style={{ marginTop: 8, padding: 12 }}>
                    <Text style={{ color: C.yellow, fontWeight: '800', fontSize: 14, lineHeight: 20 }}>{r.rule}</Text>
                    <Text style={{ color: C.sub, fontSize: 14, lineHeight: 20, marginTop: 4 }}>{r.example}</Text>
                  </Card>
                ))}
              </>
            ) : null}

            <H2 style={{ marginTop: 20 }}>Traps to avoid ⚠️</H2>
            {lesson.commonTraps.map((t, i) => (
              <Text key={i} style={{ color: C.text, fontSize: 15, lineHeight: 22, marginTop: 6 }}>
                • {t}
              </Text>
            ))}

            <H2 style={{ marginTop: 20 }}>Worked example</H2>
            <Card style={{ marginTop: 8 }}>
              {lesson.workedExample.passage ? (
                <Text style={{ color: C.text, fontSize: 15, lineHeight: 22, marginBottom: 10 }}>{lesson.workedExample.passage}</Text>
              ) : null}
              <Text style={{ color: C.text, fontSize: 15, fontWeight: '700', lineHeight: 22 }}>{lesson.workedExample.prompt}</Text>
              {lesson.workedExample.choices?.map((c, i) => (
                <Text key={i} style={{ color: C.sub, marginTop: 6, fontSize: 14 }}>
                  {'ABCD'[i]}) {c}
                </Text>
              ))}
              {showAnswer ? (
                <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 }}>
                  <Text style={{ color: C.green, fontWeight: '900' }}>Answer: {lesson.workedExample.answer}</Text>
                  <Text style={{ color: C.text, fontSize: 15, lineHeight: 22, marginTop: 6 }}>{lesson.workedExample.walkthrough}</Text>
                </View>
              ) : (
                <Btn small label="Show walkthrough" onPress={() => setShowAnswer(true)} color={C.cardHi} shade={C.border} style={{ marginTop: 12 }} />
              )}
            </Card>
          </>
        ) : (
          <Sub style={{ marginTop: 16 }}>Lesson coming soon.</Sub>
        )}

        {hacks.length ? (
          <>
            <H2 style={{ marginTop: 22, marginBottom: 10 }}>Hacks ⚡</H2>
            {hacks.map((h) => (
              <HackCard key={h.id} h={h} onPress={() => onOpenHack(h)} />
            ))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

export function MissedQuestionView({
  qid,
  onBack,
  onOpenSkill,
  onRetry,
}: {
  qid: string;
  onBack: () => void;
  onOpenSkill: (s: SkillId) => void;
  onRetry: (qid: string) => void;
}) {
  const { state } = useStore();
  const q = QMAP.get(qid);
  if (!q) return null;
  const tries = state.attempts.filter((a) => a.qid === qid);
  const lastWrong = [...tries].reverse().find((a) => !a.correct);
  const chosenIdx = lastWrong?.chosen != null && q.choices ? Number(lastWrong.chosen) : undefined;

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, paddingBottom: 6 }}>
        <Pressable onPress={onBack} hitSlop={12}>
          <Text style={{ color: C.sub, fontSize: 24, fontWeight: '900' }}>←</Text>
        </Pressable>
        <Text style={{ color: sectionColor(q.section), fontWeight: '900', marginLeft: 14 }}>{SKILL_BY_ID[q.skill].label.toUpperCase()}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 40 }}>
        <QuestionBody q={q} />
        {q.choices ? (
          q.choices.map((c, i) => (
            <Choice key={i} index={i} text={c} state={i === q.answerIndex ? 'correct' : i === chosenIdx ? 'wrong' : 'muted'} />
          ))
        ) : (
          <Card style={{ marginTop: 12 }}>
            <Text style={{ color: C.red, fontWeight: '800' }}>You answered: {lastWrong?.chosen ?? '—'}</Text>
            <Text style={{ color: C.green, fontWeight: '800', marginTop: 4 }}>Correct: {q.acceptedAnswers?.join('  or  ')}</Text>
          </Card>
        )}
        <Card style={{ marginTop: 16, borderColor: C.primary + '88' }}>
          <Text style={{ color: C.primary, fontWeight: '900', marginBottom: 6 }}>💡 WHY</Text>
          <Text style={{ color: C.text, fontSize: 15, lineHeight: 22 }}>{q.explanation}</Text>
        </Card>
        <Sub style={{ marginTop: 10 }}>
          Attempts: {tries.length} · {tries.filter((t) => t.correct).length} correct · last time {lastWrong ? fmtTime(lastWrong.ms) : '—'}
        </Sub>
        <Btn label="Retry this question" icon="🔁" onPress={() => onRetry(qid)} style={{ marginTop: 16 }} />
        <Btn label="Learn this skill" icon="📚" onPress={() => onOpenSkill(q.skill)} color={C.cardHi} shade={C.border} style={{ marginTop: 10 }} />
      </ScrollView>
    </View>
  );
}
