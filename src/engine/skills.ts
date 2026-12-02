// Skill metadata for the 30 digital-SAT skills.
// `perTest` is the approximate number of operational questions per full test
// (R&W ≈ 54 incl. pretest, Math ≈ 44), based on College Board domain weights
// spread across skills. `targetSec` is a per-skill pace target that averages out
// close to the real-test pace (R&W ≈ 71 s/q, Math ≈ 95 s/q).

import type { DomainId, Section, SkillId } from '../types';

export interface SkillMeta {
  id: SkillId;
  label: string;
  section: Section;
  domain: DomainId;
  domainLabel: string;
  perTest: number;
  targetSec: number;
}

export interface DomainMeta {
  id: DomainId;
  label: string;
  section: Section;
}

export const SECTION_LABELS: Record<Section, string> = {
  rw: 'Reading & Writing',
  math: 'Math',
};

/** Real SAT pace targets (seconds per question). */
export const SECTION_PACE: Record<Section, number> = { rw: 71, math: 95 };

export const DOMAINS: DomainMeta[] = [
  { id: 'information_ideas', label: 'Information & Ideas', section: 'rw' },
  { id: 'craft_structure', label: 'Craft & Structure', section: 'rw' },
  { id: 'expression_ideas', label: 'Expression of Ideas', section: 'rw' },
  { id: 'standard_english', label: 'Standard English Conventions', section: 'rw' },
  { id: 'algebra', label: 'Algebra', section: 'math' },
  { id: 'advanced_math', label: 'Advanced Math', section: 'math' },
  { id: 'psda', label: 'Problem-Solving & Data Analysis', section: 'math' },
  { id: 'geometry_trig', label: 'Geometry & Trigonometry', section: 'math' },
];

export const DOMAIN_BY_ID: Record<DomainId, DomainMeta> = Object.fromEntries(
  DOMAINS.map((d) => [d.id, d]),
) as Record<DomainId, DomainMeta>;

type Row = [SkillId, string, DomainId, number, number];

const ROWS: Row[] = [
  // id, label, domain, perTest, targetSec
  ['central_ideas', 'Central Ideas & Details', 'information_ideas', 3.5, 75],
  ['evidence_textual', 'Command of Evidence: Textual', 'information_ideas', 3, 80],
  ['evidence_quantitative', 'Command of Evidence: Quantitative', 'information_ideas', 3, 85],
  ['inferences', 'Inferences', 'information_ideas', 3.5, 85],
  ['words_in_context', 'Words in Context', 'craft_structure', 8, 55],
  ['text_structure_purpose', 'Text Structure & Purpose', 'craft_structure', 4, 75],
  ['cross_text', 'Cross-Text Connections', 'craft_structure', 2, 90],
  ['rhetorical_synthesis', 'Rhetorical Synthesis', 'expression_ideas', 6, 60],
  ['transitions', 'Transitions', 'expression_ideas', 5, 55],
  ['boundaries', 'Boundaries (Punctuation)', 'standard_english', 7, 50],
  ['form_structure_sense', 'Form, Structure & Sense', 'standard_english', 6, 50],

  ['linear_eq_one_var', 'Linear Equations (1 variable)', 'algebra', 3, 70],
  ['linear_eq_two_var', 'Linear Equations (2 variables)', 'algebra', 2.5, 85],
  ['linear_functions', 'Linear Functions', 'algebra', 3.5, 85],
  ['systems_linear', 'Systems of Linear Equations', 'algebra', 3, 90],
  ['linear_inequalities', 'Linear Inequalities', 'algebra', 2, 85],
  ['equivalent_expressions', 'Equivalent Expressions', 'advanced_math', 4, 90],
  ['nonlinear_equations', 'Nonlinear Equations & Systems', 'advanced_math', 5, 100],
  ['nonlinear_functions', 'Nonlinear Functions', 'advanced_math', 5.5, 100],
  ['ratios_rates_units', 'Ratios, Rates & Units', 'psda', 1.5, 90],
  ['percentages', 'Percentages', 'psda', 1.5, 80],
  ['one_var_data', 'One-Variable Data', 'psda', 1.2, 90],
  ['two_var_data', 'Two-Variable Data & Models', 'psda', 1.2, 95],
  ['probability', 'Probability', 'psda', 0.8, 90],
  ['sample_stats_moe', 'Sample Statistics & Margin of Error', 'psda', 0.6, 85],
  ['evaluating_claims', 'Evaluating Statistical Claims', 'psda', 0.4, 80],
  ['area_volume', 'Area & Volume', 'geometry_trig', 2, 110],
  ['lines_angles_triangles', 'Lines, Angles & Triangles', 'geometry_trig', 2, 95],
  ['right_triangles_trig', 'Right Triangles & Trig', 'geometry_trig', 2, 105],
  ['circles', 'Circles', 'geometry_trig', 1.2, 110],
];

export const SKILLS: SkillMeta[] = ROWS.map(([id, label, domain, perTest, targetSec]) => ({
  id,
  label,
  section: DOMAIN_BY_ID[domain].section,
  domain,
  domainLabel: DOMAIN_BY_ID[domain].label,
  perTest,
  targetSec,
}));

export const SKILL_IDS: SkillId[] = SKILLS.map((s) => s.id);

export const SKILL_BY_ID: Record<SkillId, SkillMeta> = Object.fromEntries(
  SKILLS.map((s) => [s.id, s]),
) as Record<SkillId, SkillMeta>;

export function skillsInSection(section: Section): SkillMeta[] {
  return SKILLS.filter((s) => s.section === section);
}

export function skillsInDomain(domain: DomainId): SkillMeta[] {
  return SKILLS.filter((s) => s.domain === domain);
}
