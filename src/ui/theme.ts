import { Platform } from 'react-native';

export const C = {
  bg: '#0E1024',
  bg2: '#161935',
  card: '#1D2145',
  cardHi: '#262B57',
  border: '#2F3566',
  text: '#F4F5FF',
  sub: '#A3A8D6',
  dim: '#6C719F',
  primary: '#7C5CFF',
  primaryDark: '#5A3DE0',
  green: '#2EE59D',
  greenDark: '#16B97A',
  red: '#FF5C7A',
  redDark: '#D93A59',
  orange: '#FF9F43',
  yellow: '#FFD23F',
  blue: '#4CC9F0',
  pink: '#F15BB5',
  rw: '#4CC9F0',
  math: '#F15BB5',
};

export const sectionColor = (s: 'rw' | 'math') => (s === 'rw' ? C.rw : C.math);

export const R = { sm: 10, md: 16, lg: 22, xl: 28 };

export const F = {
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
};

export const statusColor = (status?: string) =>
  status === 'mastered' ? C.green : status === 'solid' ? C.blue : status === 'improving' ? C.yellow : C.red;
