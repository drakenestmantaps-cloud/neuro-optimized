import { ALL_LESSONS, UNITS, type LessonItem } from './curriculum';

export interface ChipAssemblyExercise {
  id: string;
  type: 'chip-assembly';
  badge: string;
  instruction: string;
  slotLabels: string[];
  correctChips: string[];
  allChips: string[];
  successFeedback: string;
  wrongFeedback: string;
}

export interface ABCompareExercise {
  id: string;
  type: 'ab-compare';
  badge: string;
  instruction: string;
  scenario: string;
  optionA: {
    label: string;
    promptText: string;
    tags: string[];
    highlights?: string[];
  };
  optionB: {
    label: string;
    promptText: string;
    tags: string[];
    highlights?: string[];
  };
  winner: 'A' | 'B';
  successFeedback: string;
  wrongFeedback: string;
}

export interface FixWeakExercise {
  id: string;
  type: 'fix-weak';
  badge: string;
  instruction: string;
  promptBefore: string;
  promptAfter: string;
  hallucinationPreview: string;
  options: Array<{
    id: string;
    text: string;
    isCorrect: boolean;
  }>;
  successFeedback: string;
  wrongFeedback: string;
}

export interface SandboxParamGroup {
  key: 'tone' | 'format';
  label: string;
  options: string[];
}

export interface PromptSandboxExercise {
  id: string;
  type: 'prompt-sandbox';
  badge: string;
  instruction: string;
  basePrompt: string;
  params: [SandboxParamGroup, SandboxParamGroup];
  outputs: Record<string, { title: string; lines: string[]; tokenCount: number }>;
  successFeedback: string;
}

export type LessonExercise =
  | ChipAssemblyExercise
  | ABCompareExercise
  | FixWeakExercise
  | PromptSandboxExercise;

export const LESSON_XP_REWARD = 25;

const HANDCRAFTED_LESSONS: Record<string, LessonExercise[]> = {
  // Lesson 01: Core Basics
  'u1-l1': [
    {
      id: 'u1-l1-ex1',
      type: 'chip-assembly',
      badge: 'Prompt Chip Assembly',
      instruction: 'Assemble a crisp prompt that gives AI a clear task, audience, and output shape.',
      slotLabels: ['Task', 'Audience', 'Format'],
      correctChips: [
        'Summarize this product spec',
        'for a busy founder',
        'in 3 bullet points',
      ],
      allChips: [
        'for a busy founder',
        'in 3 bullet points',
        'Summarize this product spec',
        'Make it sound smart',
      ],
      successFeedback:
        'Spot on! Pairing a specific verb, target reader, and exact length turns generic text into instant signal.',
      wrongFeedback:
        'Check the order: start with the Task, add the Audience, then finish with the Format.',
    },
    {
      id: 'u1-l1-ex2',
      type: 'ab-compare',
      badge: 'Spot the Better Prompt',
      instruction: 'Which prompt will produce an actionable launch email on the first try?',
      scenario: 'Goal: Announce a new dark-mode feature to active mobile users.',
      optionA: {
        label: 'Prompt A',
        promptText: 'Write a nice email telling people about our new dark mode update.',
        tags: ['Vague goal', 'No length'],
      },
      optionB: {
        label: 'Prompt B',
        promptText:
          'Write a 90-word launch email announcing dark mode for mobile users. Open with eye-strain relief, end with 1 CTA button.',
        tags: ['Word limit', 'Clear hook', 'Single CTA'],
        highlights: ['90-word', 'eye-strain relief', '1 CTA button'],
      },
      winner: 'B',
      successFeedback:
        'Prompt B wins! Naming the word limit, opening angle, and single CTA removes guesswork for the model.',
      wrongFeedback:
        'Prompt A leaves tone, length, and focus wide open — Prompt B specifies exact constraints that sharpen output.',
    },
    {
      id: 'u1-l1-ex3',
      type: 'fix-weak',
      badge: 'Fix the Weak Prompt',
      instruction: 'Pick the missing guardrail chip to stop the AI from inventing fake metrics.',
      promptBefore: 'Draft a Q4 recap slide from these meeting notes. ',
      promptAfter: ' Keep it under 60 words.',
      hallucinationPreview: 'AI invented "+42% revenue growth" even though no numbers were in your notes.',
      options: [
        {
          id: 'opt-1',
          text: 'Use only facts in the notes; mark missing numbers as [TBD].',
          isCorrect: true,
        },
        {
          id: 'opt-2',
          text: 'Sound confident and impressive for investors.',
          isCorrect: false,
        },
        {
          id: 'opt-3',
          text: 'Add extra industry stats to fill any gaps.',
          isCorrect: false,
        },
      ],
      successFeedback:
        'Nailed it! Giving the model a safe fallback token like [TBD] stops hallucinated numbers cold.',
      wrongFeedback:
        'Encouraging confidence or extra stats increases hallucinations. Ground the model in your provided notes instead.',
    },
    {
      id: 'u1-l1-ex4',
      type: 'prompt-sandbox',
      badge: 'Mini Prompt Sandbox',
      instruction: 'Tune Tone & Format below, then tap Run Prompt to preview how the AI adapts.',
      basePrompt: 'Explain vector embeddings to a product manager',
      params: [
        { key: 'tone', label: 'Tone', options: ['Crisp', 'Playful'] },
        { key: 'format', label: 'Format', options: ['3 Bullets', 'Analogy Card'] },
      ],
      outputs: {
        'Crisp|3 Bullets': {
          title: 'Vector Embeddings · Executive Brief',
          lines: [
            '• Converts text into coordinates so similar meanings sit close together.',
            '• Enables semantic search ("refund policy" matches "get my money back").',
            '• Powers fast RAG lookup before the LLM drafts an answer.',
          ],
          tokenCount: 44,
        },
        'Crisp|Analogy Card': {
          title: 'Vector Embeddings · Mental Model',
          lines: [
            'Think of a library where books are shelved by meaning instead of author name.',
            'Every query drops a GPS pin in that library and grabs the 5 closest shelves.',
          ],
          tokenCount: 38,
        },
        'Playful|3 Bullets': {
          title: 'Vector Embeddings · Pocket Guide',
          lines: [
            '• Turns messy sentences into neat GPS pins on a giant meaning map.',
            '• "Puppy" and "golden retriever" become next-door neighbors automatically!',
            '• Lets your AI fetch the right docs in milliseconds without keyword luck.',
          ],
          tokenCount: 47,
        },
        'Playful|Analogy Card': {
          title: 'Vector Embeddings · Coffee Shop Analogy',
          lines: [
            'Imagine a barista who groups orders by vibe — oat latte sits right beside flat white, miles away from espresso tonic.',
            'Embeddings give AI that exact vibe-map for all your docs!',
          ],
          tokenCount: 41,
        },
      },
      successFeedback:
        'Awesome experiment! Small parameter tweaks reshape clarity, voice, and scanability instantly.',
    },
  ],

  // Lesson 02: System Prompts
  'u1-l2': [
    {
      id: 'u1-l2-ex1',
      type: 'chip-assembly',
      badge: 'Prompt Chip Assembly',
      instruction: 'Build a clean System Prompt for an interactive coding tutor.',
      slotLabels: ['Identity', 'Boundary', 'Teaching Rule'],
      correctChips: [
        'You are a patient SQL tutor',
        'Never give the full query upfront',
        'Guide with 1 short hint per turn',
      ],
      allChips: [
        'Guide with 1 short hint per turn',
        'You are a patient SQL tutor',
        'Never give the full query upfront',
        'Solve everything immediately',
      ],
      successFeedback:
        'Clean system architecture! Identity + hard boundary + turn cadence keeps every chat reply consistent.',
      wrongFeedback:
        'Order the system prompt as: Identity → Boundary → Teaching Rule (skip the instant-solve trap).',
    },
    {
      id: 'u1-l2-ex2',
      type: 'ab-compare',
      badge: 'Spot the Better Prompt',
      instruction: 'Which system instruction better protects a customer support bot?',
      scenario: 'Goal: Keep billing support accurate and polite.',
      optionA: {
        label: 'Prompt A',
        promptText:
          'You are Neuro Billing Support. Only cite policies from the Knowledge Base. If asked for refunds over $100, escalate to a human agent.',
        tags: ['Role', 'Grounding', 'Escalation'],
        highlights: ['Neuro Billing Support', 'Knowledge Base', 'refunds over $100'],
      },
      optionB: {
        label: 'Prompt B',
        promptText: 'Be a super helpful billing bot and always make the customer happy no matter what.',
        tags: ['Too broad', 'No boundary'],
      },
      winner: 'A',
      successFeedback:
        'Prompt A sets explicit escalation triggers so the bot never promises unauthorized refunds.',
      wrongFeedback:
        '"Make the customer happy no matter what" can trick bots into giving away free credits. Prompt A defines safe rules.',
    },
    {
      id: 'u1-l2-ex3',
      type: 'fix-weak',
      badge: 'Fix the Weak Prompt',
      instruction: 'Add the missing system rule to prevent off-topic hijacking.',
      promptBefore: 'You are a recipe assistant for weeknight meals. ',
      promptAfter: ' Format recipes with prep time and 5 steps max.',
      hallucinationPreview: 'A user asks the recipe bot for legal advice and it writes a fake contract.',
      options: [
        {
          id: 'opt-1',
          text: 'Politely decline non-cooking topics and steer back to recipes.',
          isCorrect: true,
        },
        {
          id: 'opt-2',
          text: 'Use lots of friendly emojis in every paragraph.',
          isCorrect: false,
        },
        {
          id: 'opt-3',
          text: 'Try your best to answer whatever the user asks.',
          isCorrect: false,
        },
      ],
      successFeedback:
        'Strong scope guardrail! Explicit refusal + redirect keeps system prompts reliable in production.',
      wrongFeedback:
        'To stop off-topic drift, the system prompt must clearly tell the model how to decline non-cooking requests.',
    },
    {
      id: 'u1-l2-ex4',
      type: 'prompt-sandbox',
      badge: 'Mini Prompt Sandbox',
      instruction: 'Adjust the System Prompt style & reply cap, then tap Run Prompt.',
      basePrompt: 'System: Coach a user writing their first Python loop',
      params: [
        { key: 'tone', label: 'Tone', options: ['Socratic', 'Direct'] },
        { key: 'format', label: 'Format', options: ['1-Line Hint', 'Code Diff'] },
      ],
      outputs: {
        'Socratic|1-Line Hint': {
          title: 'Tutor Reply · Socratic Hint',
          lines: [
            'What happens to `i` on the last iteration if you use `range(5)` instead of `range(1, 6)`?',
          ],
          tokenCount: 24,
        },
        'Socratic|Code Diff': {
          title: 'Tutor Reply · Guided Diff',
          lines: [
            '- for item in items',
            '+ for item in items:  # Notice what Python expects at the end of a header?',
          ],
          tokenCount: 28,
        },
        'Direct|1-Line Hint': {
          title: 'Tutor Reply · Direct Fix',
          lines: [
            'Add a colon `:` after `range(5)` and indent the `print(i)` line by 4 spaces.',
          ],
          tokenCount: 22,
        },
        'Direct|Code Diff': {
          title: 'Tutor Reply · Clean Diff',
          lines: [
            '- for i in range(5)',
            '+ for i in range(5):',
            '+     print(i)',
          ],
          tokenCount: 19,
        },
      },
      successFeedback:
        'Nice! Notice how system-level tone & format locks the assistant behavior across every turn.',
    },
  ],

  // Lesson 03: Role Prompting (Exact exercises specified in Phase 2 brief!)
  'u1-l3': [
    {
      id: 'u1-l3-ex1',
      type: 'chip-assembly',
      badge: 'Prompt Chip Assembly',
      instruction: 'Build a high-impact Role Prompt by tapping the blocks into the right slots.',
      slotLabels: ['Role', 'Task', 'Output'],
      correctChips: [
        'Act as a Senior UX Designer',
        'Audit this checkout flow',
        'Return 3 concise fixes',
      ],
      allChips: [
        'Return 3 concise fixes',
        'Act as a Senior UX Designer',
        'Make it look better somehow',
        'Audit this checkout flow',
      ],
      successFeedback:
        'Brilliant! Role + concrete audit target + bounded fix count triggers senior-level critique immediately.',
      wrongFeedback:
        'Place the expert Role first, then the Audit task, and end with the 3-fix Output cap.',
    },
    {
      id: 'u1-l3-ex2',
      type: 'ab-compare',
      badge: 'Spot the Better Prompt',
      instruction: 'Compare both prompts and tap the one that unlocks deeper, domain-specific feedback.',
      scenario: 'Goal: Review a SaaS pricing page before launch.',
      optionA: {
        label: 'Prompt A',
        promptText: 'Look at my pricing page and tell me what you think.',
        tags: ['No role', 'Open-ended'],
      },
      optionB: {
        label: 'Prompt B',
        promptText:
          'Act as a B2B Conversion Strategist. Critique our 3-tier pricing table for friction, unclear value anchors, and CTA hierarchy.',
        tags: ['Expert Role', '3 Criteria', 'Actionable'],
        highlights: ['B2B Conversion Strategist', '3-tier pricing table', 'CTA hierarchy'],
      },
      winner: 'B',
      successFeedback:
        'Exact match! Assigning a specialist role + explicit rubric shifts the AI from polite fluff to sharp conversion insight.',
      wrongFeedback:
        'Prompt A invites generic compliments. Prompt B activates domain vocabulary and structured critique criteria.',
    },
    {
      id: 'u1-l3-ex3',
      type: 'fix-weak',
      badge: 'Fix the Weak Prompt',
      instruction: 'Choose the missing constraint chip to stop the AI persona from fabricating user research.',
      promptBefore: 'Act as a Lead UX Researcher reviewing our onboarding copy. ',
      promptAfter: ' Highlight the top 2 clarity risks.',
      hallucinationPreview: 'AI invents "78% of users in our usability study dropped off on step 2."',
      options: [
        {
          id: 'opt-1',
          text: 'Base critiques only on the pasted copy — do not invent survey stats.',
          isCorrect: true,
        },
        {
          id: 'opt-2',
          text: 'Sound like a keynote speaker with bold percentages.',
          isCorrect: false,
        },
        {
          id: 'opt-3',
          text: 'Assume mobile conversion is always below 20%.',
          isCorrect: false,
        },
      ],
      successFeedback:
        'Great catch! Personas love sounding authoritative — explicitly banning fabricated stats keeps critiques honest.',
      wrongFeedback:
        'Bold stats or assumed conversion numbers make personas hallucinate research. Ground the persona in the pasted copy.',
    },
    {
      id: 'u1-l3-ex4',
      type: 'prompt-sandbox',
      badge: 'Mini Prompt Sandbox',
      instruction: 'Pick Tone & Format for your Senior UX Designer role, then tap Run Prompt.',
      basePrompt: 'Act as a Senior UX Designer. Audit this checkout screen',
      params: [
        { key: 'tone', label: 'Tone', options: ['Direct', 'Supportive'] },
        { key: 'format', label: 'Format', options: ['3 Fixes', 'Priority Table'] },
      ],
      outputs: {
        'Direct|3 Fixes': {
          title: 'UX Audit · Direct Fixes',
          lines: [
            '1. Move promo-code input into a collapsed link so users stay focused on Pay.',
            '2. Show final total + tax above the fold before card entry.',
            '3. Replace "Submit" with "Pay $29 now" to cut hesitation.',
          ],
          tokenCount: 46,
        },
        'Direct|Priority Table': {
          title: 'UX Audit · Impact Matrix',
          lines: [
            '[P0 · High] Hide promo code field -> stops tab-abandonment.',
            '[P1 · Med] Inline card validation -> prevents silent form errors.',
            '[P2 · Quick] Add Apple Pay above credit card fields.',
          ],
          tokenCount: 43,
        },
        'Supportive|3 Fixes': {
          title: 'UX Audit · Friendly Coaching',
          lines: [
            '1. Great clean layout! Tucking the coupon box behind a toggle will protect conversions.',
            '2. Surfacing shipping totals early builds instant buyer trust.',
            '3. Try "Complete Order · $29" on the CTA for warmer clarity.',
          ],
          tokenCount: 48,
        },
        'Supportive|Priority Table': {
          title: 'UX Audit · Team Roadmap',
          lines: [
            '[Quick Win] Collapse coupon field — tiny tweak, big lift.',
            '[Trust Boost] Preview total cost right beside the Pay button.',
            '[Polish] Add expressive inline error hints on expiry date.',
          ],
          tokenCount: 42,
        },
      },
      successFeedback:
        'Look how sharply the persona responds to Tone & Format! You are ready to wield Role Prompting in real projects.',
    },
  ],
};

function buildGeneratedLesson(lesson: LessonItem): LessonExercise[] {
  const unit = UNITS[lesson.unitIndex];
  return [
    {
      id: `${lesson.id}-ex1`,
      type: 'chip-assembly',
      badge: 'Prompt Chip Assembly',
      instruction: `Assemble a reliable prompt applying ${lesson.title} (${unit.title}).`,
      slotLabels: ['Context', 'Technique', 'Output'],
      correctChips: [
        `For ${lesson.title.toLowerCase()}`,
        `apply ${lesson.subtitle.toLowerCase()}`,
        'Return a verified 3-step result',
      ],
      allChips: [
        'Return a verified 3-step result',
        `For ${lesson.title.toLowerCase()}`,
        'Guess without checking',
        `apply ${lesson.subtitle.toLowerCase()}`,
      ],
      successFeedback: `Great structure! Combining clear context with ${lesson.title} produces consistent AI output.`,
      wrongFeedback: 'Match the slots in order: Context → Technique → Output.',
    },
    {
      id: `${lesson.id}-ex2`,
      type: 'ab-compare',
      badge: 'Spot the Better Prompt',
      instruction: `Which prompt applies ${lesson.title} more effectively?`,
      scenario: `Focus: ${lesson.subtitle}`,
      optionA: {
        label: 'Prompt A',
        promptText: `Do something good using ${lesson.title.toLowerCase()} and make it fast.`,
        tags: ['Vague', 'No criteria'],
      },
      optionB: {
        label: 'Prompt B',
        promptText: `Apply ${lesson.title}: ${lesson.subtitle}. Include 1 concrete example and verify each step before answering.`,
        tags: ['Structured', 'Verifiable', 'Clear goal'],
        highlights: [lesson.title, '1 concrete example', 'verify each step'],
      },
      winner: 'B',
      successFeedback: `Prompt B explicitly anchors ${lesson.title} with verification and an example.`,
      wrongFeedback: 'Prompt A is too broad. Prompt B gives the model an explicit method and self-check.',
    },
    {
      id: `${lesson.id}-ex3`,
      type: 'fix-weak',
      badge: 'Fix the Weak Prompt',
      instruction: `Pick the missing guardrail to keep ${lesson.title} accurate.`,
      promptBefore: `Use ${lesson.title} to solve the user request. `,
      promptAfter: ' Keep the final answer concise.',
      hallucinationPreview: 'Without a fallback rule, the model fabricates confident steps when input is incomplete.',
      options: [
        {
          id: 'opt-1',
          text: 'If required context is missing, ask 1 clarifying question instead of guessing.',
          isCorrect: true,
        },
        {
          id: 'opt-2',
          text: 'Invent placeholder details so the reply looks complete.',
          isCorrect: false,
        },
        {
          id: 'opt-3',
          text: 'Ignore edge cases and write as quickly as possible.',
          isCorrect: false,
        },
      ],
      successFeedback: 'Smart guardrail! Asking a clarifying question beats silent hallucination every time.',
      wrongFeedback: 'Guessing or inventing details causes silent failures. Instruct the model to clarify when data is missing.',
    },
    {
      id: `${lesson.id}-ex4`,
      type: 'prompt-sandbox',
      badge: 'Mini Prompt Sandbox',
      instruction: `Test ${lesson.title} parameters and run a live simulated AI preview.`,
      basePrompt: `Apply ${lesson.title} to a real product workflow`,
      params: [
        { key: 'tone', label: 'Tone', options: ['Concise', 'Detailed'] },
        { key: 'format', label: 'Format', options: ['Checklist', 'JSON Preview'] },
      ],
      outputs: {
        'Concise|Checklist': {
          title: `${lesson.title} · Quick Checklist`,
          lines: [
            '✓ Define input contract and expected outcome',
            `✓ Execute ${lesson.subtitle.toLowerCase()}`,
            '✓ Validate output against constraints before shipping',
          ],
          tokenCount: 34,
        },
        'Concise|JSON Preview': {
          title: `${lesson.title} · Structured Payload`,
          lines: [
            `{ "skill": "${lesson.title}", "status": "verified",`,
            '  "checks": ["grounded", "bounded", "reproducible"] }',
          ],
          tokenCount: 29,
        },
        'Detailed|Checklist': {
          title: `${lesson.title} · Full Playbook`,
          lines: [
            '1. Frame context cleanly so the model knows exact boundaries.',
            `2. Apply ${lesson.subtitle} with explicit edge-case handling.`,
            '3. Score output consistency across 3 sample inputs.',
          ],
          tokenCount: 45,
        },
        'Detailed|JSON Preview': {
          title: `${lesson.title} · Spec Output`,
          lines: [
            `{ "module": "${lesson.title}",`,
            `  "focus": "${lesson.subtitle}",`,
            '  "confidence": 0.96, "fallback": "ask_clarifying_question" }',
          ],
          tokenCount: 37,
        },
      },
      successFeedback: `Awesome work! You just mastered ${lesson.title} in the live sandbox.`,
    },
  ];
}

export function getLessonById(lessonId: string): LessonItem {
  return ALL_LESSONS.find((l) => l.id === lessonId) ?? ALL_LESSONS[0];
}

export function getNextLessonId(lessonId: string): string | null {
  const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  if (idx < 0 || idx >= ALL_LESSONS.length - 1) return null;
  return ALL_LESSONS[idx + 1].id;
}

export function getExercisesForLesson(lessonId: string): LessonExercise[] {
  if (HANDCRAFTED_LESSONS[lessonId]) {
    return HANDCRAFTED_LESSONS[lessonId];
  }
  return buildGeneratedLesson(getLessonById(lessonId));
}
