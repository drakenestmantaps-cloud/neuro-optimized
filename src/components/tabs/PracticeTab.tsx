import React, { useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  Zap,
  ChevronDown,
  Copy,
  Check,
  Crown,
  Sparkles,
  Target,
  BookMarked,
  Play,
} from 'lucide-react';
import { useNeuroStore } from '../../store/useNeuroStore';
import { useT } from '../../data/i18n';
import { soundEngine } from '../../utils/soundEngine';

interface PracticeTabProps {
  onStartLesson: (
    lessonId: string,
    options?: { xpAward?: number; isDrill?: boolean }
  ) => void;
  onOpenPaywall: () => void;
  onShowToast: (msg: string) => void;
}

type TokenKind = 'keyword' | 'variable' | 'constraint' | 'string' | 'operator' | 'text';

interface SyntaxToken {
  kind: TokenKind;
  text: string;
}

interface PromptFormula {
  id: string;
  fileName: string;
  title: string;
  tag: string;
  summary: string;
  /** Semantic lines rendered in VS Code style */
  lines: SyntaxToken[][];
  /** Clean plain text copied to clipboard */
  template: string;
}

const TOKEN_CLASSES: Record<TokenKind, string> = {
  keyword: 'font-bold text-[#C4A5FF]',
  variable: 'rounded bg-[#F5A623]/18 px-1 py-[0.5px] font-semibold text-[#FFD66B]',
  constraint: 'font-semibold text-[#7DD3FC]',
  string: 'text-[#6EE7B7]',
  operator: 'font-bold text-[#F472B6]',
  text: 'text-[#DCE3FF]',
};

const PROMPT_FORMULAS: PromptFormula[] = [
  {
    id: 'rctf',
    fileName: 'rctf-framework.prompt',
    title: 'R.C.T.F Framework',
    tag: 'Role · Context · Task · Format',
    summary: 'The universal 4-part blueprint for crisp, senior-level AI responses.',
    lines: [
      [
        { kind: 'keyword', text: 'Role:' },
        { kind: 'text', text: ' Act as a ' },
        { kind: 'variable', text: '[Senior Role]' },
        { kind: 'text', text: '.' },
      ],
      [
        { kind: 'keyword', text: 'Context:' },
        { kind: 'text', text: ' ' },
        { kind: 'variable', text: '[1-2 sentences on audience & goal]' },
        { kind: 'text', text: '.' },
      ],
      [
        { kind: 'keyword', text: 'Task:' },
        { kind: 'text', text: ' ' },
        { kind: 'variable', text: '[Specific verb + deliverable]' },
        { kind: 'text', text: '.' },
      ],
      [
        { kind: 'keyword', text: 'Format:' },
        { kind: 'text', text: ' Return ' },
        { kind: 'constraint', text: '3 concise bullets' },
        { kind: 'text', text: ' ' },
        { kind: 'constraint', text: 'under 120 words' },
        { kind: 'text', text: '.' },
      ],
    ],
    template:
      'Role: Act as a [Senior Role].\nContext: [1-2 sentences on audience & goal].\nTask: [Specific verb + deliverable].\nFormat: Return 3 concise bullets under 120 words.',
  },
  {
    id: 'cot',
    fileName: 'chain-of-thought.prompt',
    title: 'Chain-of-Thought',
    tag: 'Reasoning Trace',
    summary: 'Forces step-by-step logic before the final answer to cut reasoning errors.',
    lines: [
      [
        { kind: 'keyword', text: 'Solve' },
        { kind: 'text', text: ' ' },
        { kind: 'variable', text: '[problem statement]' },
        { kind: 'text', text: ' ' },
        { kind: 'constraint', text: 'step by step' },
        { kind: 'text', text: '.' },
      ],
      [
        { kind: 'keyword', text: '1. First,' },
        { kind: 'text', text: ' list your ' },
        { kind: 'constraint', text: 'key assumptions' },
        { kind: 'text', text: '.' },
      ],
      [
        { kind: 'keyword', text: '2. Second,' },
        { kind: 'text', text: ' evaluate ' },
        { kind: 'constraint', text: '2 trade-offs' },
        { kind: 'text', text: ' briefly.' },
      ],
      [
        { kind: 'keyword', text: '3. Finally,' },
        { kind: 'text', text: ' state one recommendation ' },
        { kind: 'constraint', text: 'in bold' },
        { kind: 'text', text: '.' },
      ],
    ],
    template:
      'Solve [problem statement] step by step.\n1. First, list your key assumptions.\n2. Second, evaluate 2 trade-offs briefly.\n3. Finally, state one recommendation in bold.',
  },
  {
    id: 'few-shot',
    fileName: 'few-shot.prompt',
    title: 'Few-Shot Template',
    tag: 'Pattern Mirroring',
    summary: 'Shows 2 mini examples so the model mirrors your exact voice and schema.',
    lines: [
      [
        { kind: 'keyword', text: 'Convert' },
        { kind: 'text', text: ' raw notes into ' },
        { kind: 'constraint', text: 'clean changelog items' },
        { kind: 'text', text: ':' },
      ],
      [
        { kind: 'keyword', text: 'Ex 1:' },
        { kind: 'text', text: ' ' },
        { kind: 'string', text: '"fixed dial lag"' },
        { kind: 'operator', text: ' => ' },
        { kind: 'string', text: '"Perf: 60fps rotary dial sync"' },
      ],
      [
        { kind: 'keyword', text: 'Ex 2:' },
        { kind: 'text', text: ' ' },
        { kind: 'string', text: '"new pro card"' },
        { kind: 'operator', text: ' => ' },
        { kind: 'string', text: '"UI: Neuro Pro perk matrix"' },
      ],
      [
        { kind: 'keyword', text: 'Now convert:' },
        { kind: 'text', text: ' ' },
        { kind: 'variable', text: '[Paste your note]' },
      ],
    ],
    template:
      'Convert raw notes into clean changelog items:\nEx 1: "fixed dial lag" => "Perf: 60fps rotary dial sync"\nEx 2: "new pro card" => "UI: Neuro Pro perk matrix"\nNow convert: [Paste your note]',
  },
  {
    id: 'constraints',
    fileName: 'guardrails.prompt',
    title: 'Output Constraints',
    tag: 'Anti-Hallucination',
    summary: 'Adds strict grounding and fallback guardrails so AI never invents facts.',
    lines: [
      [
        { kind: 'keyword', text: 'Answer' },
        { kind: 'text', text: ' using ' },
        { kind: 'constraint', text: 'ONLY' },
        { kind: 'text', text: ' the ' },
        { kind: 'variable', text: '[provided source text]' },
        { kind: 'text', text: '.' },
      ],
      [
        { kind: 'keyword', text: 'Do not' },
        { kind: 'text', text: ' invent numbers, quotes, or dates.' },
      ],
      [
        { kind: 'keyword', text: 'If' },
        { kind: 'text', text: ' missing, output ' },
        { kind: 'string', text: '"[Not stated in source]"' },
        { kind: 'text', text: '.' },
      ],
      [
        { kind: 'keyword', text: 'Limit:' },
        { kind: 'text', text: ' Keep reply ' },
        { kind: 'constraint', text: 'under 80 words' },
        { kind: 'text', text: '.' },
      ],
    ],
    template:
      'Answer using ONLY the [provided source text].\nDo not invent numbers, quotes, or dates.\nIf missing, output "[Not stated in source]".\nLimit: Keep reply under 80 words.',
  },
];

export const PracticeTab: React.FC<PracticeTabProps> = ({
  onStartLesson,
  onOpenPaywall,
  onShowToast,
}) => {
  const t = useT();
  const { isPro, currentLessonId, language } = useNeuroStore();
  const [expandedId, setExpandedId] = useState<string | null>('rctf');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (formula: PromptFormula) => {
    soundEngine.unlock();
    soundEngine.playCorrect();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(formula.template);
      } else {
        const ta = document.createElement('textarea');
        ta.value = formula.template;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
    } catch {
      // Fallback toast still confirms mock copy cleanly on restricted mobile contexts
    }
    setCopiedId(formula.id);
    onShowToast(t.copiedToast);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === formula.id ? null : prev));
    }, 1800);
  };

  return (
    <m.div
      key="practice-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.24 }}
      className="no-scrollbar flex-1 overflow-y-auto px-5 pt-2 pb-28"
    >
      {/* Page Header */}
      <div className="mb-4">
        <h1 className="font-display text-[34px] leading-none font-extrabold text-[#1E2A78]">
          {t.practiceTitle}
        </h1>
        <p className="mt-1 text-[13px] font-semibold text-[#5B638C]">
          {t.practiceSubtitle}
        </p>
      </div>

      {/* 1. Daily Prompt Drill (+50 XP) Hero Card */}
      <div
        className="relative overflow-hidden rounded-[26px] text-white shadow-[0_16px_32px_-10px_rgba(30,42,120,0.38)]"
        style={{
          padding: '18px',
          background:
            'linear-gradient(145deg, #253699 0%, #1E2A78 58%, #141D57 100%)',
        }}
      >
        <div
          className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(245,166,35,0.35) 0%, transparent 70%)',
          }}
        />

        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F5A623] px-2.5 py-0.5 text-[10.5px] font-extrabold tracking-wide text-[#1A1F3C]">
              <Zap className="h-3 w-3 fill-[#1A1F3C]" />
              {t.dailyDrillBadge}
            </span>
            <h2 className="mt-2 text-[19px] leading-tight font-extrabold">
              {t.dailyDrillTitle}
            </h2>
            <p className="mt-1 text-[12.5px] leading-snug font-medium text-[#D5DCFA]">
              {t.dailyDrillDesc}
            </p>
          </div>
          <img
            src="/assets/mascot/mascot-cheer.webp"
            alt="Neuro coach"
            className="h-[74px] w-[74px] shrink-0 object-contain drop-shadow-lg"
            draggable={false}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playUnitSnap();
            onStartLesson('u1-l3', { xpAward: 50, isDrill: true });
          }}
          className="relative z-10 mt-3.5 flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFCA57] to-[#F5A623] text-[14.5px] font-extrabold text-[#1A1F3C] shadow-[0_4px_0_#C97E0A] transition-transform active:translate-y-[2px]"
        >
          <Play className="h-4 w-4 fill-[#1A1F3C]" />
          <span>{t.startDrillBtn}</span>
        </button>
      </div>

      {/* 2. Expandable Prompt Formula Vault (VS Code Semantic Syntax Highlighting) */}
      <div className="mt-5">
        <div className="mb-2.5 flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 text-[#1E2A78]" />
            <h3 className="text-[15px] font-extrabold text-[#1A1F3C]">
              {t.formulaVaultTitle}
            </h3>
          </div>
          <span className="text-[11px] font-bold text-[#757DA6]">
            {PROMPT_FORMULAS.length} templates
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {PROMPT_FORMULAS.map((formula) => {
            const isOpen = expandedId === formula.id;
            const isCopied = copiedId === formula.id;

            return (
              <div
                key={formula.id}
                className="neuro-frosted overflow-hidden rounded-[22px] border border-white/95 shadow-[0_8px_22px_-10px_rgba(30,42,120,0.12)]"
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playTick(0.45);
                    setExpandedId((prev) => (prev === formula.id ? null : formula.id));
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[14.5px] font-extrabold text-[#1E2A78]">
                        {formula.title}
                      </span>
                    </div>
                    <span className="mt-0.5 inline-block rounded-md bg-[#EFEBF9] px-2 py-0.5 text-[10.5px] font-bold text-[#5A628A]">
                      {formula.tag}
                    </span>
                  </div>
                  <m.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3EFFC] text-[#1E2A78]"
                  >
                    <ChevronDown className="h-4 w-4 stroke-[2.5]" />
                  </m.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <m.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[#ECE6F8] px-4 pt-3 pb-4">
                        <p className="text-[12.5px] leading-snug font-semibold text-[#545C85]">
                          {formula.summary}
                        </p>

                        {/* VS Code-style Semantic Prompt Code Card */}
                        <div className="mt-3 overflow-hidden rounded-[18px] border border-[#2B3782] bg-[#12173A] shadow-[0_12px_24px_-10px_rgba(18,23,58,0.55)]">
                          {/* Mini IDE Window Header */}
                          <div className="flex items-center justify-between border-b border-white/10 bg-[#181F4D] px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-full bg-[#FB7185]" />
                              <span className="h-2.5 w-2.5 rounded-full bg-[#FBBF24]" />
                              <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" />
                              <span className="ml-1.5 font-mono text-[10.5px] font-semibold text-[#9BA7E0]">
                                {formula.fileName}
                              </span>
                            </div>
                            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9.5px] font-bold tracking-wider text-[#C4A5FF] uppercase">
                              PROMPT
                            </span>
                          </div>

                          {/* Color-Coded Syntax Lines with Line Numbers */}
                          <div className="flex flex-col gap-1.5 px-3 py-3 font-mono text-[12px] leading-[1.6]">
                            {formula.lines.map((tokens, lineIdx) => (
                              <div key={lineIdx} className="flex items-start gap-2.5">
                                <span className="font-sans-num w-4 shrink-0 pt-[1px] text-right text-[10.5px] font-semibold text-[#57639E] select-none">
                                  {lineIdx + 1}
                                </span>
                                <div className="min-w-0 flex-1 break-words">
                                  {tokens.map((tok, tIdx) => (
                                    <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                                      {tok.text}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Compact Semantic Color Legend */}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 bg-[#0E1330] px-3 py-2 text-[10px] font-semibold text-[#98A3D6]">
                            <span className="inline-flex items-center gap-1">
                              <span className="h-2 w-2 rounded-full bg-[#C4A5FF]" />
                              {language === 'id' ? 'Struktur' : 'Directive'}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span className="h-2 w-2 rounded-full bg-[#FFD66B]" />
                              {language === 'id' ? 'Variabel' : 'Variable'}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span className="h-2 w-2 rounded-full bg-[#7DD3FC]" />
                              {language === 'id' ? 'Aturan' : 'Constraint'}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span className="h-2 w-2 rounded-full bg-[#6EE7B7]" />
                              {language === 'id' ? 'Contoh' : 'Example'}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopy(formula)}
                          className={`mt-3 flex h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full text-[13px] font-extrabold transition-all active:scale-[0.98] ${
                            isCopied
                              ? 'bg-[#16A34A] text-white shadow-[0_3px_0_#15803D]'
                              : 'btn-tactile-indigo text-white'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-4 w-4 stroke-[3]" />
                              <span>{t.copiedToast}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>{t.copyPromptBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Review Weak Spots Card (Pro Badge) */}
      <div className="mt-5">
        <div className="neuro-frosted relative overflow-hidden rounded-[24px] border-2 border-[#F5A623]/55 p-4 shadow-[0_12px_26px_-10px_rgba(245,166,35,0.22)]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4DE] text-[#D9870C]">
              <Target className="h-6 w-6" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-[15.5px] font-extrabold text-[#1A1F3C]">
                  {t.weakSpotsTitle}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#1E2A78] to-[#3246B0] px-2 py-0.5 text-[9.5px] font-extrabold tracking-wider text-[#FFD36B]">
                  <Crown className="h-2.5 w-2.5 fill-[#FFD36B]" />
                  PRO
                </span>
              </div>
              <p className="mt-1 text-[12.5px] leading-snug font-semibold text-[#565E87]">
                {t.weakSpotsDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playUnitSnap();
              if (isPro) {
                onStartLesson(currentLessonId);
              } else {
                onOpenPaywall();
              }
            }}
            className="mt-3.5 flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#EFEBF9] text-[13.5px] font-extrabold text-[#1E2A78] transition-all active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4 text-[#F5A623]" />
            <span>{isPro ? t.weakSpotsCtaPro : t.weakSpotsCtaFree}</span>
          </button>
        </div>
      </div>
    </m.div>
  );
};
