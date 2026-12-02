// Shared data contracts for SAT Sprint. Every agent / module builds against these.

export type Section = 'rw' | 'math';

export type DomainId =
  // Reading & Writing
  | 'information_ideas'
  | 'craft_structure'
  | 'expression_ideas'
  | 'standard_english'
  // Math
  | 'algebra'
  | 'advanced_math'
  | 'psda'
  | 'geometry_trig';

export type SkillId =
  // Information and Ideas
  | 'central_ideas'
  | 'evidence_textual'
  | 'evidence_quantitative'
  | 'inferences'
  // Craft and Structure
  | 'words_in_context'
  | 'text_structure_purpose'
  | 'cross_text'
  // Expression of Ideas
  | 'rhetorical_synthesis'
  | 'transitions'
  // Standard English Conventions
  | 'boundaries'
  | 'form_structure_sense'
  // Algebra
  | 'linear_eq_one_var'
  | 'linear_eq_two_var'
  | 'linear_functions'
  | 'systems_linear'
  | 'linear_inequalities'
  // Advanced Math
  | 'equivalent_expressions'
  | 'nonlinear_equations'
  | 'nonlinear_functions'
  // Problem Solving and Data Analysis
  | 'ratios_rates_units'
  | 'percentages'
  | 'one_var_data'
  | 'two_var_data'
  | 'probability'
  | 'sample_stats_moe'
  | 'evaluating_claims'
  // Geometry and Trigonometry
  | 'area_volume'
  | 'lines_angles_triangles'
  | 'right_triangles_trig'
  | 'circles';

export type Difficulty = 1 | 2 | 3; // easy / medium / hard

export interface DataTable {
  headers: string[];
  rows: string[][];
  caption?: string;
}

export interface Question {
  id: string;               // globally unique, e.g. "m-rrt-000123" or "rw-bnd-0042"
  section: Section;
  domain: DomainId;
  skill: SkillId;
  difficulty: Difficulty;
  passage?: string;         // R&W passage (or Text 1 + Text 2 joined with "\n\nText 2\n"); optional math context
  table?: DataTable;        // optional table for quantitative / data questions
  prompt: string;           // the question stem
  choices?: string[];       // exactly 4 for multiple choice; omit for student-produced response (grid-in)
  answerIndex?: number;     // 0-3, required when choices present
  acceptedAnswers?: string[]; // required for grid-in: every accepted form, e.g. ["3/4", ".75", "0.75"]
  explanation: string;      // why the right answer is right, and why the main trap is wrong
  hackIds?: string[];       // ids from hacks.json that apply to this question
  source: 'template' | 'authored';
}

export interface Hack {
  id: string;               // e.g. "h-desmos-systems"
  title: string;            // short, punchy
  section: Section;
  skills: SkillId[];
  spotIt: string;           // how to recognise the question type in <5 seconds
  doIt: string;             // the move, step by step (can contain newlines)
  example: {
    prompt: string;
    choices?: string[];
    solution: string;       // walkthrough applying the hack
  };
  timeSaved?: string;       // e.g. "~60s"
  tier: 'gold' | 'silver' | 'bronze'; // gold = huge payoff + very common
}

export interface Lesson {
  skill: SkillId;
  title: string;
  whatItTests: string;
  howToSolve: string[];     // ordered steps
  rules?: { rule: string; example: string }[]; // grammar rules, formulas, etc.
  commonTraps: string[];
  workedExample: {
    passage?: string;
    prompt: string;
    choices?: string[];
    answer: string;
    walkthrough: string;
  };
}

// ---- User data (stored on device) ----

export interface Attempt {
  qid: string;
  skill: SkillId;
  correct: boolean;
  ms: number;               // time spent on the question
  at: number;               // epoch ms
  chosen?: string;          // chosen index (as string) or typed answer
}

export interface SkillStat {
  attempts: number;
  correct: number;
  totalMs: number;
  mastery: number;          // 0..1 estimate maintained by the engine
  lastSeen?: number;
  emaMs?: number;           // (engine) recency-weighted avg time per question, seeded from practice-test data
  pace?: 'ok' | 'slow' | 'rushed'; // (engine) pace flag vs. the skill's target time
}

export interface ReviewItem {
  qid: string;
  dueDay: string;           // YYYY-MM-DD
  interval: number;         // days
  lapses: number;
}

export interface UserState {
  version: number;
  createdAt: number;
  xp: number;
  streak: number;
  bestStreak: number;
  lastCompletedDay?: string;  // YYYY-MM-DD of last day the daily set was finished
  freezes: number;            // streak freezes available
  dailyGoal: number;          // default 15
  today?: { day: string; qids: string[]; done: number };
  attempts: Attempt[];
  skills: Partial<Record<SkillId, SkillStat>>;
  review: ReviewItem[];
  seenQids: string[];
  badges: string[];
  completedDays?: string[];   // (engine) YYYY-MM-DD of every completed daily set, for the calendar/heatmap
}
