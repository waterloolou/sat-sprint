import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import type { Hack } from '../types';
import { HACKS } from '../data/bank';
import { SKILL_BY_ID } from '../engine';
import { C, R, sectionColor } from '../ui/theme';
import { Btn, H1, Pill, Segmented, Sub, tap } from '../ui/components';

const TIER_COLOR = { gold: C.yellow, silver: '#C9D1E8', bronze: '#E0995E' } as const;
const TIER_EMOJI = { gold: '🥇', silver: '🥈', bronze: '🥉' } as const;

export function HackCard({ h, onPress }: { h: Hack; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => ({
        backgroundColor: C.card,
        borderRadius: R.lg,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: C.border,
        borderLeftWidth: 5,
        borderLeftColor: TIER_COLOR[h.tier],
        transform: [{ scale: pressed ? 0.985 : 1 }],
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ fontSize: 16, marginRight: 6 }}>{TIER_EMOJI[h.tier]}</Text>
        <Text style={{ flex: 1, color: C.text, fontWeight: '900', fontSize: 16 }}>{h.title}</Text>
        {h.timeSaved ? <Text style={{ color: C.green, fontWeight: '800', fontSize: 12 }}>saves {h.timeSaved}</Text> : null}
      </View>
      <Sub style={{ marginTop: 6 }} numberOfLines={2}>
        👀 {h.spotIt}
      </Sub>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
        <Pill label={h.section === 'rw' ? 'Reading & Writing' : 'Math'} color={sectionColor(h.section)} />
        {h.skills.slice(0, 2).map((s) => (
          <Pill key={s} label={SKILL_BY_ID[s]?.label ?? s} color={C.sub} />
        ))}
      </View>
    </Pressable>
  );
}

export function HackDetail({ h, onClose, onDrill }: { h: Hack; onClose: () => void; onDrill?: (skill: Hack['skills'][number]) => void }) {
  const [reveal, setReveal] = useState(false);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
        <Pressable onPress={onClose} hitSlop={12}>
          <Text style={{ color: C.sub, fontSize: 24, fontWeight: '900' }}>←</Text>
        </Pressable>
        <Text style={{ color: TIER_COLOR[h.tier], fontWeight: '900', marginLeft: 14 }}>
          {TIER_EMOJI[h.tier]} {h.tier.toUpperCase()} HACK
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: 40 }}>
        <H1>{h.title}</H1>
        {h.timeSaved ? <Text style={{ color: C.green, fontWeight: '800', marginTop: 4 }}>⏱ Saves {h.timeSaved}</Text> : null}

        <View style={{ backgroundColor: C.blue + '18', borderRadius: R.md, padding: 14, marginTop: 16, borderWidth: 1, borderColor: C.blue + '55' }}>
          <Text style={{ color: C.blue, fontWeight: '900', marginBottom: 4 }}>👀 SPOT IT</Text>
          <Text style={{ color: C.text, fontSize: 15, lineHeight: 22 }}>{h.spotIt}</Text>
        </View>

        <View style={{ backgroundColor: C.green + '18', borderRadius: R.md, padding: 14, marginTop: 12, borderWidth: 1, borderColor: C.green + '55' }}>
          <Text style={{ color: C.green, fontWeight: '900', marginBottom: 6 }}>⚡ DO IT</Text>
          {h.doIt.split('\n').filter(Boolean).map((step, i) => (
            <View key={i} style={{ flexDirection: 'row', marginBottom: 6 }}>
              <Text style={{ color: C.green, fontWeight: '900', width: 22 }}>{i + 1}.</Text>
              <Text style={{ flex: 1, color: C.text, fontSize: 15, lineHeight: 22 }}>{step.replace(/^\s*\d+[.)]\s*/, '')}</Text>
            </View>
          ))}
        </View>

        <View style={{ backgroundColor: C.card, borderRadius: R.md, padding: 14, marginTop: 12, borderWidth: 1, borderColor: C.border }}>
          <Text style={{ color: C.yellow, fontWeight: '900', marginBottom: 6 }}>🎯 TRY IT</Text>
          <Text style={{ color: C.text, fontSize: 15, lineHeight: 22 }}>{h.example.prompt}</Text>
          {h.example.choices?.map((c, i) => (
            <Text key={i} style={{ color: C.sub, fontSize: 15, marginTop: 6 }}>
              {'ABCD'[i]}) {c}
            </Text>
          ))}
          {reveal ? (
            <Text style={{ color: C.text, fontSize: 15, lineHeight: 22, marginTop: 12, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 }}>
              {h.example.solution}
            </Text>
          ) : (
            <Btn small label="Reveal solution" onPress={() => setReveal(true)} color={C.cardHi} shade={C.border} style={{ marginTop: 12 }} />
          )}
        </View>

        {onDrill ? (
          <Btn label={`Drill ${SKILL_BY_ID[h.skills[0]]?.label ?? 'this'}`} icon="🔥" onPress={() => onDrill(h.skills[0])} style={{ marginTop: 18 }} />
        ) : null}
      </ScrollView>
    </View>
  );
}

export default function HacksScreen({ onOpen }: { onOpen: (h: Hack) => void }) {
  const [section, setSection] = useState<'all' | 'rw' | 'math'>('all');
  const [tier, setTier] = useState<'all' | 'gold'>('all');
  const [query, setQuery] = useState('');
  const list = useMemo(() => {
    const ql = query.trim().toLowerCase();
    const order = { gold: 0, silver: 1, bronze: 2 };
    return HACKS.filter((h) => (section === 'all' || h.section === section) && (tier === 'all' || h.tier === 'gold'))
      .filter(
        (h) =>
          !ql ||
          h.title.toLowerCase().includes(ql) ||
          h.spotIt.toLowerCase().includes(ql) ||
          h.skills.some((s) => (SKILL_BY_ID[s]?.label ?? s).toLowerCase().includes(ql)),
      )
      .sort((a, b) => order[a.tier] - order[b.tier]);
  }, [section, tier, query]);

  return (
    <FlatList
      data={list}
      keyExtractor={(h) => h.id}
      contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
      ListHeaderComponent={
        <View style={{ marginBottom: 12 }}>
          <H1>Hacks ⚡</H1>
          <Sub style={{ marginTop: 4 }}>{HACKS.length} shortcuts for question types you can spot in seconds.</Sub>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search hacks (e.g. semicolon, Desmos, triangle)"
            placeholderTextColor={C.dim}
            style={{ backgroundColor: C.bg2, color: C.text, borderRadius: R.md, padding: 12, marginTop: 14, borderWidth: 1, borderColor: C.border }}
          />
          <View style={{ marginTop: 10 }}>
            <Segmented
              value={section}
              onChange={setSection}
              options={[
                { id: 'all', label: 'All' },
                { id: 'rw', label: 'Reading & Writing' },
                { id: 'math', label: 'Math' },
              ]}
            />
          </View>
          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            <Pill label="All tiers" color={C.primary} solid={tier === 'all'} onPress={() => setTier('all')} />
            <Pill label="🥇 Gold only" color={C.yellow} solid={tier === 'gold'} onPress={() => setTier('gold')} />
          </View>
        </View>
      }
      renderItem={({ item }) => <HackCard h={item} onPress={() => onOpen(item)} />}
      ListEmptyComponent={<Sub>No hacks match that search.</Sub>}
    />
  );
}
