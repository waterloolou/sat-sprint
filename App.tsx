import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { Hack, SkillId } from './src/types';
import { StoreProvider, useStore } from './src/store';
import { BANK } from './src/data/bank';
import { BADGE_BY_ID, completeDay, dayString, getInsights, startDay } from './src/engine';
import { pickReviewSet, pickSkillDrill } from './src/logic/drill';
import { C } from './src/ui/theme';
import { tap } from './src/ui/components';
import HomeScreen from './src/screens/HomeScreen';
import HubScreen, { MissedQuestionView, SkillDetail } from './src/screens/HubScreen';
import HacksScreen, { HackDetail } from './src/screens/HacksScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SessionScreen, { type SessionMode, type SessionResult } from './src/screens/SessionScreen';
import ResultsScreen from './src/screens/ResultsScreen';

type TabId = 'home' | 'hub' | 'hacks' | 'profile';
type Route =
  | { name: 'session'; qids: string[]; mode: SessionMode; title: string }
  | { name: 'results'; result: SessionResult; newBadges: { emoji: string; label: string }[] }
  | { name: 'hack'; hack: Hack }
  | { name: 'skill'; skill: SkillId }
  | { name: 'missed'; qid: string };

const TABS: { id: TabId; icon: string; label: string }[] = [
  { id: 'home', icon: '🏠', label: 'Home' },
  { id: 'hub', icon: '📚', label: 'Learn' },
  { id: 'hacks', icon: '⚡', label: 'Hacks' },
  { id: 'profile', icon: '🏅', label: 'Profile' },
];

function Main() {
  const { state, ready, replace } = useStore();
  const [tab, setTab] = useState<TabId>('home');
  const [stack, setStack] = useState<Route[]>([]);
  const insights = useMemo(() => getInsights(state, BANK), [state]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={C.primary} size="large" />
      </View>
    );
  }

  const push = (r: Route) => setStack((s) => [...s, r]);
  const pop = () => setStack((s) => s.slice(0, -1));
  const top = stack[stack.length - 1];

  const startDaily = () => {
    const day = dayString();
    const next = startDay(state, BANK, day);
    if (next !== state) replace(next);
    push({ name: 'session', qids: next.today!.qids, mode: 'daily', title: 'Daily 15' });
  };
  const drill = (skill: SkillId) => {
    const qids = pickSkillDrill(state, skill, 10);
    push({ name: 'session', qids, mode: 'drill', title: 'Drill' });
  };
  const review = (qids?: string[]) => {
    push({ name: 'session', qids: qids ?? pickReviewSet(state, 10), mode: 'review', title: 'Review' });
  };

  const finishSession = (result: SessionResult) => {
    // read the freshest state via functional replace
    let newBadges: { emoji: string; label: string }[] = [];
    if (result.mode === 'daily') {
      const day = dayString();
      // state in closure may lag; completeDay is idempotent per day
      const s = latestState.current;
      if (s.today && s.today.day === day && s.today.done >= s.today.qids.length) {
        const after = completeDay(s, day);
        const before = new Set(s.badges);
        newBadges = after.badges.filter((b) => !before.has(b)).map((id) => BADGE_BY_ID[id]).filter(Boolean);
        replace(after);
      }
    }
    setStack((st) => [...st.slice(0, -1), { name: 'results', result, newBadges }]);
  };

  latestState.current = state;

  let content: React.ReactNode;
  if (top?.name === 'session') {
    content = (
      <SessionScreen
        key={top.qids.join(',')}
        qids={top.qids}
        mode={top.mode}
        title={top.title}
        onExit={pop}
        onFinish={finishSession}
        onOpenHack={(h) => push({ name: 'hack', hack: h })}
      />
    );
  } else if (top?.name === 'results') {
    content = (
      <ResultsScreen
        result={top.result}
        newBadges={top.newBadges}
        onDone={() => {
          setStack([]);
          setTab('home');
        }}
        onReviewMissed={() => setStack([{ name: 'session', qids: top.result.missed, mode: 'review', title: 'Review' }])}
      />
    );
  } else if (top?.name === 'hack') {
    content = <HackDetail h={top.hack} onClose={pop} onDrill={drill} />;
  } else if (top?.name === 'skill') {
    content = <SkillDetail skill={top.skill} insights={insights} onBack={pop} onDrill={drill} onOpenHack={(h) => push({ name: 'hack', hack: h })} />;
  } else if (top?.name === 'missed') {
    content = (
      <MissedQuestionView
        qid={top.qid}
        onBack={pop}
        onOpenSkill={(s) => push({ name: 'skill', skill: s })}
        onRetry={(qid) => review([qid])}
      />
    );
  } else {
    content = (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {tab === 'home' && (
            <HomeScreen
              insights={insights}
              onStartDaily={startDaily}
              onDrill={drill}
              onReview={() => review()}
              onOpenSkill={(s) => push({ name: 'skill', skill: s })}
            />
          )}
          {tab === 'hub' && (
            <HubScreen
              insights={insights}
              onOpenSkill={(s) => push({ name: 'skill', skill: s })}
              onOpenMissed={(qid) => push({ name: 'missed', qid })}
              onReview={() => review()}
            />
          )}
          {tab === 'hacks' && <HacksScreen onOpen={(h) => push({ name: 'hack', hack: h })} />}
          {tab === 'profile' && <ProfileScreen insights={insights} />}
        </View>
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.bg2, paddingTop: 8, paddingBottom: 6 }}>
          {TABS.map((t) => {
            const on = tab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => {
                  tap();
                  setTab(t.id);
                }}
                style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}
              >
                <View style={{ paddingHorizontal: 16, paddingVertical: 4, borderRadius: 12, backgroundColor: on ? C.primary + '33' : 'transparent' }}>
                  <Text style={{ fontSize: 22, opacity: on ? 1 : 0.55 }}>{t.icon}</Text>
                </View>
                <Text style={{ color: on ? C.text : C.dim, fontSize: 11, fontWeight: '800', marginTop: 2 }}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  return <View style={{ flex: 1, backgroundColor: C.bg }}>{content}</View>;
}

const latestState: { current: any } = { current: null };

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom']}>
          <StatusBar style="light" />
          <Main />
        </SafeAreaView>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
