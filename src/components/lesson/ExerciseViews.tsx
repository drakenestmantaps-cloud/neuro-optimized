import React from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  Sparkles,
  Check,
  AlertTriangle,
  Play,
  RotateCcw,
  Wand2,
  Cpu,
} from 'lucide-react';
import type {
  ABCompareExercise,
  ChipAssemblyExercise,
  FixWeakExercise,
  PromptSandboxExercise,
} from '../../data/lessonExercises';
import { soundEngine } from '../../utils/soundEngine';

/* ============================================================================
 * 1. PROMPT CHIP ASSEMBLY
 * ========================================================================== */
interface ChipAssemblyProps {
  exercise: ChipAssemblyExercise;
  placedChips: Array<string | null>;
  disabled: boolean;
  onPlaceChip: (chip: string) => void;
  onRemoveSlot: (slotIdx: number) => void;
  onClearAll: () => void;
}

export const ChipAssemblyView: React.FC<ChipAssemblyProps> = ({
  exercise,
  placedChips,
  disabled,
  onPlaceChip,
  onRemoveSlot,
  onClearAll,
}) => {
  const placedSet = new Set(placedChips.filter(Boolean) as string[]);
  const hasAnyPlaced = placedSet.size > 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Frosted Prompt Slot Builder */}
      <div className="neuro-frosted rounded-[24px] border border-white/95 p-4 shadow-[0_14px_30px_-10px_rgba(30,42,120,0.13)]">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[11px] font-extrabold tracking-[0.06em] text-[#6B739C] uppercase">
            Your Prompt Blueprint
          </span>
          {hasAnyPlaced && !disabled && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTick(0.35);
                onClearAll();
              }}
              className="flex cursor-pointer items-center gap-1 rounded-full bg-[#ECE6F8] px-2.5 py-1 text-[11px] font-bold text-[#1E2A78] active:scale-95"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          {exercise.slotLabels.map((slotLabel, idx) => {
            const filledChip = placedChips[idx];
            return (
              <button
                key={slotLabel}
                type="button"
                disabled={disabled || !filledChip}
                onClick={() => {
                  if (!filledChip || disabled) return;
                  soundEngine.playTick(0.35);
                  onRemoveSlot(idx);
                }}
                className={`flex min-h-[54px] w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-all ${
                  filledChip
                    ? 'cursor-pointer border-2 border-[#1E2A78] bg-[#1E2A78] text-white shadow-[0_4px_0_#131B4F] active:translate-y-[2px]'
                    : 'border-2 border-dashed border-[#C2B8EE] bg-[#FAF8F3]/85 text-[#8A91B4]'
                }`}
              >
                <span
                  className={`flex h-6 shrink-0 items-center justify-center rounded-lg px-2 text-[10.5px] font-extrabold tracking-wide uppercase ${
                    filledChip
                      ? 'bg-white/15 text-[#FFD36B]'
                      : 'bg-[#ECE6F8] text-[#626A94]'
                  }`}
                >
                  {idx + 1} · {slotLabel}
                </span>
                <span className="min-w-0 flex-1 text-[13.5px] leading-snug font-bold">
                  {filledChip ?? 'Tap a block below...'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tactile Block Bank */}
      <div>
        <div className="mb-2 px-1 text-[11.5px] font-bold text-[#6A7199]">
          Tap blocks in order to assemble:
        </div>
        <div className="flex flex-wrap gap-2.5">
          {exercise.allChips.map((chip) => {
            const used = placedSet.has(chip);
            return (
              <m.button
                key={chip}
                type="button"
                disabled={disabled || used}
                whileTap={!disabled && !used ? { scale: 0.95, y: 2 } : undefined}
                onClick={() => {
                  if (disabled || used) return;
                  soundEngine.unlock();
                  soundEngine.playTick(0.6);
                  onPlaceChip(chip);
                }}
                className={`rounded-2xl px-3.5 py-2.5 text-left text-[13.5px] font-bold transition-all ${
                  used
                    ? 'cursor-default border border-dashed border-[#D3CCF0] bg-[#EFEBF9]/60 text-transparent select-none'
                    : 'btn-tactile-white cursor-pointer text-[#1E2A78]'
                }`}
              >
                {chip}
              </m.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. SPOT THE BETTER PROMPT (A/B)
 * ========================================================================== */
interface ABCompareProps {
  exercise: ABCompareExercise;
  selected: 'A' | 'B' | null;
  disabled: boolean;
  revealed: boolean;
  onSelect: (choice: 'A' | 'B') => void;
}

/**
 * Splits a prompt sentence into plain text and animated warm amber-gold highlight pills
 * matching the reference spotlight reveal when the user answers correctly.
 */
function renderHighlightedPrompt(text: string, highlights?: string[]) {
  if (!highlights || highlights.length === 0) {
    return <span>{text}</span>;
  }

  const escaped = highlights
    .filter(Boolean)
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return <span>{text}</span>;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  const lowerSet = new Set(highlights.map((h) => h.toLowerCase()));

  return parts.map((part, idx) => {
    if (lowerSet.has(part.toLowerCase())) {
      return (
        <m.span
          key={idx}
          initial={{ scale: 0.9, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 22, delay: idx * 0.04 }}
          className="mx-0.5 inline-block rounded-full bg-[#FAD691] px-2.5 py-[1px] font-bold text-[#1A1F3C] shadow-[inset_0_-1px_0_rgba(201,126,10,0.2)]"
        >
          {part}
        </m.span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const ABCompareView: React.FC<ABCompareProps> = ({
  exercise,
  selected,
  disabled,
  revealed,
  onSelect,
}) => {
  const cards: Array<{
    key: 'A' | 'B';
    data: ABCompareExercise['optionA'];
  }> = [
    { key: 'A', data: exercise.optionA },
    { key: 'B', data: exercise.optionB },
  ];

  const userGotItRight = revealed && selected === exercise.winner;

  return (
    <div className="flex flex-col gap-3.5">
      <div className="rounded-2xl border border-[#D8D0F4] bg-[#F3EFFC]/85 px-3.5 py-2.5 text-[12.5px] font-semibold text-[#3C4470]">
        {exercise.scenario}
      </div>

      {cards.map(({ key, data }) => {
        const isSelected = selected === key;
        const isWinner = exercise.winner === key;
        const showSpotlightSuccess = userGotItRight && isWinner;
        const showRed = revealed && isSelected && !isWinner;

        return (
          <m.button
            key={key}
            type="button"
            disabled={disabled}
            layout
            whileTap={!disabled ? { scale: 0.985 } : undefined}
            onClick={() => {
              if (disabled) return;
              soundEngine.unlock();
              soundEngine.playTick(0.5);
              onSelect(key);
            }}
            className={`relative w-full cursor-pointer rounded-[22px] p-4 text-left transition-all ${
              showSpotlightSuccess
                ? 'border-2 border-[#7E88C7] bg-white shadow-[0_12px_28px_-8px_rgba(30,42,120,0.18)]'
                : showRed
                  ? 'neuro-frosted border-2 border-[#E11D48] bg-[#FFF1F2]/95 shadow-[0_6px_0_rgba(225,29,72,0.18)]'
                  : isSelected
                    ? 'neuro-frosted border-2 border-[#1E2A78] shadow-[0_6px_0_rgba(30,42,120,0.18),0_12px_24px_-8px_rgba(30,42,120,0.2)]'
                    : 'neuro-frosted border border-[#D5CEF2] shadow-[0_4px_14px_-4px_rgba(30,42,120,0.09)]'
            }`}
          >
            {/* Header Row: transforms into exact [ (B) ✓ SELECTED ] indigo pill on correct answer! */}
            {showSpotlightSuccess ? (
              <m.div
                initial={{ scale: 0.92, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#4955A6] to-[#3B4691] py-1 pr-3.5 pl-1.5 text-white shadow-[0_4px_12px_-2px_rgba(30,42,120,0.34)]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DCE0F8] text-[12.5px] font-extrabold text-[#1E2A78]">
                  {key}
                </span>
                <Check className="h-3.5 w-3.5 stroke-[3.2] text-white" />
                <span className="text-[11.5px] font-extrabold tracking-[0.06em] uppercase">
                  SELECTED
                </span>
              </m.div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide uppercase ${
                    isSelected
                      ? 'bg-[#1E2A78] text-white'
                      : 'bg-[#ECE6F8] text-[#1E2A78]'
                  }`}
                >
                  {data.label}
                </span>

                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                    isSelected
                      ? 'border-[#1E2A78] bg-[#1E2A78] text-white'
                      : 'border-[#C2B8EE] bg-white/70 text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3.2]" />
                </div>
              </div>
            )}

            {/* Prompt Text: illuminates inline warm amber-gold phrase pills upon correct answer */}
            <p
              className={`mt-3 text-[14.5px] font-medium text-[#1A1F3C] ${
                showSpotlightSuccess ? 'leading-[1.72]' : 'leading-[1.48] font-semibold'
              }`}
            >
              {showSpotlightSuccess ? (
                renderHighlightedPrompt(data.promptText, data.highlights)
              ) : (
                <>“{data.promptText}”</>
              )}
            </p>

            {/* Bottom tags hidden once spotlight inline highlights take over */}
            {!showSpotlightSuccess && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {data.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-[#F4F1FC] px-2 py-0.5 text-[11px] font-bold text-[#5C648E]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </m.button>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 3. FIX THE WEAK PROMPT
 * ========================================================================== */
interface FixWeakProps {
  exercise: FixWeakExercise;
  selectedOptionId: string | null;
  disabled: boolean;
  revealed: boolean;
  onSelect: (optionId: string) => void;
}

export const FixWeakView: React.FC<FixWeakProps> = ({
  exercise,
  selectedOptionId,
  disabled,
  revealed,
  onSelect,
}) => {
  const activeOpt = exercise.options.find((o) => o.id === selectedOptionId);

  return (
    <div className="flex flex-col gap-3.5">
      {/* Hallucination alert */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#FBCFE8] bg-[#FFF1F5]/90 px-3.5 py-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
        <p className="text-[12.5px] leading-snug font-semibold text-[#881337]">
          <span className="font-extrabold">Hallucination risk: </span>
          {exercise.hallucinationPreview}
        </p>
      </div>

      {/* Live prompt card with inline missing guardrail slot */}
      <div className="neuro-frosted rounded-[22px] border border-white/95 p-4 shadow-[0_12px_26px_-10px_rgba(30,42,120,0.13)]">
        <div className="mb-2 text-[10.5px] font-extrabold tracking-[0.06em] text-[#6B739C] uppercase">
          Prompt Under Repair
        </div>
        <p className="text-[14px] leading-[1.6] font-semibold text-[#1A1F3C]">
          <span>{exercise.promptBefore}</span>
          <span
            className={`mx-1 inline-block rounded-xl px-2.5 py-0.5 text-[13px] font-extrabold transition-all ${
              activeOpt
                ? 'bg-[#1E2A78] text-[#FFD36B] shadow-sm'
                : 'border border-dashed border-[#F5A623] bg-[#FEF4DF] text-[#B36B00]'
            }`}
          >
            {activeOpt ? activeOpt.text : '+ Missing Guardrail'}
          </span>
          <span>{exercise.promptAfter}</span>
        </p>
      </div>

      {/* 3 Guardrail Chips */}
      <div className="flex flex-col gap-2.5">
        {exercise.options.map((opt) => {
          const isSelected = selectedOptionId === opt.id;
          const showCorrect = revealed && opt.isCorrect;
          const showWrong = revealed && isSelected && !opt.isCorrect;

          return (
            <m.button
              key={opt.id}
              type="button"
              disabled={disabled}
              whileTap={!disabled ? { scale: 0.985 } : undefined}
              onClick={() => {
                if (disabled) return;
                soundEngine.unlock();
                soundEngine.playTick(0.55);
                onSelect(opt.id);
              }}
              className={`neuro-frosted flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-all ${
                showCorrect
                  ? 'border-2 border-[#16A34A] bg-[#F0FDF4]'
                  : showWrong
                    ? 'border-2 border-[#E11D48] bg-[#FFF1F2]'
                    : isSelected
                      ? 'border-2 border-[#1E2A78] shadow-[0_5px_0_rgba(30,42,120,0.16)]'
                      : 'border border-[#D5CEF2] shadow-[0_3px_12px_-4px_rgba(30,42,120,0.08)]'
              }`}
            >
              <div
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  showCorrect
                    ? 'border-[#16A34A] bg-[#16A34A] text-white'
                    : isSelected
                      ? 'border-[#1E2A78] bg-[#1E2A78] text-white'
                      : 'border-[#C2B8EE] text-transparent'
                }`}
              >
                <Check className="h-3 w-3 stroke-[3.2]" />
              </div>
              <span className="text-[13.5px] leading-snug font-bold text-[#1E2440]">
                {opt.text}
              </span>
            </m.button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. MINI PROMPT SANDBOX
 * ========================================================================== */
interface PromptSandboxProps {
  exercise: PromptSandboxExercise;
  selectedParams: Record<'tone' | 'format', string>;
  isRunning: boolean;
  outputKey: string | null;
  onSelectParam: (key: 'tone' | 'format', value: string) => void;
  onRunPrompt: () => void;
}

export const PromptSandboxView: React.FC<PromptSandboxProps> = ({
  exercise,
  selectedParams,
  isRunning,
  outputKey,
  onSelectParam,
  onRunPrompt,
}) => {
  const activeOutput = outputKey ? exercise.outputs[outputKey] : null;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Parameter Pills */}
      <div className="neuro-frosted rounded-[22px] border border-white/95 p-3.5 shadow-[0_12px_26px_-10px_rgba(30,42,120,0.12)]">
        <div className="flex flex-col gap-3">
          {exercise.params.map((group) => (
            <div key={group.key} className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-extrabold tracking-wide text-[#5E6690] uppercase">
                {group.label}
              </span>
              <div className="flex flex-wrap justify-end gap-1.5">
                {group.options.map((opt) => {
                  const active = selectedParams[group.key] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playTick(0.55);
                        onSelectParam(group.key, opt);
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-extrabold transition-all active:scale-95 ${
                        active
                          ? 'bg-[#1E2A78] text-white shadow-[0_3px_0_#131B4F]'
                          : 'bg-[#EFEBF9] text-[#454E7C]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Live Assembled Prompt Preview */}
        <div className="mt-3 rounded-2xl bg-[#FAF8F3] p-3 border border-[#E4DDF6]">
          <div className="mb-1 flex items-center gap-1.5 text-[10.5px] font-extrabold text-[#6E759E] uppercase">
            <Wand2 className="h-3 w-3 text-[#F5A623]" />
            <span>Live Prompt</span>
          </div>
          <p className="text-[13px] leading-relaxed font-semibold text-[#1A1F3C]">
            {exercise.basePrompt}. Use a{' '}
            <span className="rounded-md bg-[#E7E1FA] px-1.5 py-0.5 font-extrabold text-[#1E2A78]">
              {selectedParams.tone}
            </span>{' '}
            tone and output as{' '}
            <span className="rounded-md bg-[#FEF0D4] px-1.5 py-0.5 font-extrabold text-[#B36B00]">
              {selectedParams.format}
            </span>
            .
          </p>
        </div>

        {/* Tactile Run Prompt CTA */}
        <button
          type="button"
          disabled={isRunning}
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playUnitSnap();
            onRunPrompt();
          }}
          className="mt-3 flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFBD45] to-[#F5A623] text-[14px] font-extrabold text-[#1A1F3C] shadow-[0_4px_0_#C97E0A] transition-transform active:translate-y-[2px] disabled:opacity-70"
        >
          {isRunning ? (
            <>
              <Sparkles className="h-4 w-4 animate-spin" />
              <span>Simulating AI Output...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-[#1A1F3C]" />
              <span>{activeOutput ? 'Re-Run Prompt' : 'Run Prompt'}</span>
            </>
          )}
        </button>
      </div>

      {/* Simulated AI Output Card */}
      <AnimatePresence mode="wait">
        {activeOutput && !isRunning ? (
          <m.div
            key={outputKey}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="rounded-[22px] border border-[#2B3A99]/30 bg-[#18215E] p-4 text-white shadow-[0_14px_28px_-8px_rgba(19,27,79,0.42)]"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-[#FFD36B] uppercase">
                <Cpu className="h-3.5 w-3.5" />
                {activeOutput.title}
              </span>
              <span className="font-sans-num rounded-full bg-white/10 px-2 py-0.5 text-[10.5px] font-bold text-[#C2B8EE]">
                {activeOutput.tokenCount} tokens · 0.4s
              </span>
            </div>

            <div className="flex flex-col gap-1.5 text-[13px] leading-relaxed font-medium text-[#EEF0FF]">
              {activeOutput.lines.map((line, i) => (
                <p key={i} className="m-0">
                  {line}
                </p>
              ))}
            </div>
          </m.div>
        ) : (
          <m.div
            key="empty-output"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center rounded-[20px] border border-dashed border-[#C2B8EE] bg-white/55 px-4 py-5 text-center text-[12.5px] font-semibold text-[#6F779E]"
          >
            {isRunning
              ? 'Running prompt with your selected tone & format...'
              : 'Tap “Run Prompt” above to inspect the simulated AI output'}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
};
