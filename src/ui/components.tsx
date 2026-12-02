import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, ViewStyle, TextStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, R } from './theme';

export function tap(kind: 'light' | 'success' | 'error' = 'light') {
  try {
    if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (kind === 'error') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    /* haptics unavailable (web) */
  }
}

/** Chunky "3D" game button that sinks when pressed. */
export function Btn({
  label,
  onPress,
  color = C.primary,
  shade = C.primaryDark,
  textColor = '#fff',
  disabled,
  style,
  small,
  icon,
}: {
  label: string;
  onPress?: () => void;
  color?: string;
  shade?: string;
  textColor?: string;
  disabled?: boolean;
  style?: ViewStyle;
  small?: boolean;
  icon?: string;
}) {
  const bg = disabled ? C.border : color;
  const sh = disabled ? '#232750' : shade;
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: R.md,
          borderBottomWidth: pressed ? 1 : 5,
          borderBottomColor: sh,
          marginTop: pressed ? 4 : 0,
          paddingVertical: small ? 9 : 15,
          paddingHorizontal: small ? 14 : 20,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
        },
        style,
      ]}
    >
      {icon ? <Text style={{ fontSize: small ? 14 : 18, marginRight: 8 }}>{icon}</Text> : null}
      <Text
        style={{
          color: disabled ? C.dim : textColor,
          fontWeight: '800',
          fontSize: small ? 14 : 17,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void }) {
  const body = <View style={[s.card, style]}>{children}</View>;
  if (!onPress) return body;
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] })}>
      {body}
    </Pressable>
  );
}

export function H1({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[{ color: C.text, fontSize: 28, fontWeight: '900' }, style]}>{children}</Text>;
}
export function H2({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[{ color: C.text, fontSize: 19, fontWeight: '800' }, style]}>{children}</Text>;
}
export function Sub({ children, style, numberOfLines }: { children: React.ReactNode; style?: TextStyle; numberOfLines?: number }) {
  return <Text numberOfLines={numberOfLines} style={[{ color: C.sub, fontSize: 14, lineHeight: 20 }, style]}>{children}</Text>;
}

export function Pill({ label, color = C.primary, solid, onPress }: { label: string; color?: string; solid?: boolean; onPress?: () => void }) {
  const inner = (
    <View
      style={{
        paddingHorizontal: 11,
        paddingVertical: 5,
        borderRadius: 99,
        backgroundColor: solid ? color : color + '22',
        borderWidth: 1,
        borderColor: color + (solid ? 'FF' : '66'),
        marginRight: 6,
        marginBottom: 6,
      }}
    >
      <Text style={{ color: solid ? '#0E1024' : color, fontWeight: '800', fontSize: 12 }}>{label}</Text>
    </View>
  );
  return onPress ? <Pressable onPress={() => { tap(); onPress(); }}>{inner}</Pressable> : inner;
}

export function Bar({ value, color = C.green, height = 12, track = C.border }: { value: number; color?: string; height?: number; track?: string }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: Math.max(0, Math.min(1, value)), duration: 450, useNativeDriver: false }).start();
  }, [value]);
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <Animated.View
        style={{
          height,
          borderRadius: height,
          backgroundColor: color,
          width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        }}
      />
    </View>
  );
}

export function Ring({
  value,
  size = 150,
  stroke = 14,
  color = C.green,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.border} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - v)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

/** Pops in (scale + fade) whenever `trigger` changes. */
export function PopIn({ children, trigger, style }: { children: React.ReactNode; trigger?: any; style?: ViewStyle }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    a.setValue(0);
    Animated.spring(a, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, [trigger]);
  return (
    <Animated.View style={[style, { opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }]}>
      {children}
    </Animated.View>
  );
}

export function Stat({ label, value, color = C.text, emoji }: { label: string; value: string | number; color?: string; emoji?: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingVertical: 10 }}>
      <Text style={{ color, fontSize: 22, fontWeight: '900' }}>
        {emoji ? `${emoji} ` : ''}
        {value}
      </Text>
      <Text style={{ color: C.dim, fontSize: 11, fontWeight: '700', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.6 }}>{label}</Text>
    </View>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: C.bg2, borderRadius: R.md, padding: 4, borderWidth: 1, borderColor: C.border }}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => { tap(); onChange(o.id); }}
            style={{ flex: 1, paddingVertical: 9, borderRadius: R.sm, backgroundColor: on ? C.primary : 'transparent', alignItems: 'center' }}
          >
            <Text style={{ color: on ? '#fff' : C.sub, fontWeight: '800', fontSize: 13 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function fmtTime(ms: number) {
  const t = Math.round(ms / 1000);
  const m = Math.floor(t / 60);
  const sec = t % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

const s = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: R.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
});
