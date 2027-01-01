export type LessonKind = 'badge' | 'star' | 'active' | 'standard' | 'chest';

export interface LessonItem {
  id: string;
  globalIndex: number; // 0 .. 17
  unitIndex: number; // 0 .. 2
  lessonNumber: number; // 1 .. 6
  code: string; // "01", "02", ...
  title: string;
  subtitle: string;
  kind: LessonKind;
  /** Horizontal path offset ratio (-1 left to +1 right) for organic S-curve */
  xOffset: number;
}

export interface UnitDefinition {
  id: string;
  unitIndex: number;
  numberLabel: string; // "01", "02", "03"
  title: string; // "PROMPTING"
  fullHeader: string; // "UNIT 01 · PROMPTING"
  shortWingLabel: string; // "01 PROMPTING"
  subtitle: string;
  lessons: LessonItem[];
}

// Clean alternating S-curve with generous horizontal separation so START pill never overlaps adjacent labels
const S_CURVE_OFFSETS = [-0.42, 0.48, -0.42, 0.48, -0.42, 0.16];

const RAW_UNITS: Array<{
  id: string;
  numberLabel: string;
  title: string;
  subtitle: string;
  lessons: Array<{ title: string; subtitle: string; kind: LessonKind }>;
}> = [
  {
    id: 'unit-01',
    numberLabel: '01',
    title: 'PROMPTING',
    subtitle: 'Fundamentals & Core Syntax',
    lessons: [
      { title: 'Core Basics', subtitle: 'Anatomy of a clear AI prompt', kind: 'badge' },
      { title: 'System Prompts', subtitle: 'Setting behavior & boundaries', kind: 'star' },
      { title: 'Role Prompting', subtitle: 'Assigning expert personas', kind: 'active' },
      { title: 'Few-Shot Examples', subtitle: 'Teaching patterns by showing', kind: 'standard' },
      { title: 'Temperature & Settings', subtitle: 'Controlling creativity & precision', kind: 'standard' },
      { title: 'Unit Challenge', subtitle: 'Prompt engineering boss chest', kind: 'chest' },
    ],
  },
  {
    id: 'unit-02',
    numberLabel: '02',
    title: 'WORKFLOWS',
    subtitle: 'Chaining & Structured Output',
    lessons: [
      { title: 'Chain of Thought', subtitle: 'Step-by-step reasoning traces', kind: 'badge' },
      { title: 'JSON Schemas', subtitle: 'Reliable typed model outputs', kind: 'star' },
      { title: 'Prompt Pipelines', subtitle: 'Decomposing complex tasks', kind: 'standard' },
      { title: 'Context Grounding', subtitle: 'Feeding documents without drift', kind: 'standard' },
      { title: 'Eval Rubrics', subtitle: 'Scoring and iterating prompts', kind: 'standard' },
      { title: 'Unit Challenge', subtitle: 'Workflow architect boss chest', kind: 'chest' },
    ],
  },
  {
    id: 'unit-03',
    numberLabel: '03',
    title: 'AI AGENTS',
    subtitle: 'Tools, Memory & Autonomy',
    lessons: [
      { title: 'Tool Calling', subtitle: 'Connecting models to real APIs', kind: 'badge' },
      { title: 'ReAct Loops', subtitle: 'Think, act, observe cycles', kind: 'star' },
      { title: 'Memory Systems', subtitle: 'Short-term & vector recall', kind: 'standard' },
      { title: 'Multi-Agent Handoff', subtitle: 'Coordinating specialist agents', kind: 'standard' },
      { title: 'Guardrails & Safety', subtitle: 'Sandboxing & human approval', kind: 'standard' },
      { title: 'Unit Challenge', subtitle: 'Autonomous agent mastery chest', kind: 'chest' },
    ],
  },
];

export const LESSONS_PER_UNIT = 6;

export const UNITS: UnitDefinition[] = RAW_UNITS.map((u, unitIndex) => ({
  id: u.id,
  unitIndex,
  numberLabel: u.numberLabel,
  title: u.title,
  fullHeader: `UNIT ${u.numberLabel} · ${u.title}`,
  shortWingLabel: `${u.numberLabel} ${u.title}`,
  subtitle: u.subtitle,
  lessons: u.lessons.map((l, idx) => ({
    id: `u${unitIndex + 1}-l${idx + 1}`,
    globalIndex: unitIndex * LESSONS_PER_UNIT + idx,
    unitIndex,
    lessonNumber: idx + 1,
    code: String(idx + 1).padStart(2, '0'),
    title: l.title,
    subtitle: l.subtitle,
    kind: l.kind,
    xOffset: S_CURVE_OFFSETS[idx],
  })),
}));

export const ALL_LESSONS: LessonItem[] = UNITS.flatMap((u) => u.lessons);

export const INITIAL_ACTIVE_LESSON_INDEX = 0; // Start cleanly at Lesson 01: Core Basics
