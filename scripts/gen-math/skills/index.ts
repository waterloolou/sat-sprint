import type { SkillDef } from '../lib';
import { ALGEBRA } from './algebra';
import { ADVANCED } from './advanced';
import { PSDA1 } from './psda1';
import { PSDA2 } from './psda2';
import { GEOMETRY } from './geometry';
export const ALL_SKILLS: SkillDef[] = [...ALGEBRA, ...ADVANCED, ...PSDA1, ...PSDA2, ...GEOMETRY];
