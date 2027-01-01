import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { X, Heart, CheckCircle2, HelpCircle, Sparkles, Infinity as InfinityIcon } from 'lucide-react';
import {
  getExercisesForLesson,
  getLessonById,
  getNextLessonId,
  LESSON_XP_REWARD,
  type LessonExercise,
} from '../data/lessonExercises';
import {
  ABCompareView,
  ChipAssemblyView,
  FixWeakView,
  PromptSandboxView,
} from '../components/lesson/ExerciseViews';
import { LessonCompleteModal } from '../components/lesson/LessonCompleteModal';
import { useT } from '../data/i18n';
import { useNeuroStore } from '../store/useNeuroStore';
import { soundEngine } from '../utils/soundEngine';

interface LessonScreenProps {
  lessonId: string;
  xpAward?: number;
  isDrill?: boolean;
  onExit: (focusLessonId?: string) => void;
}

interface FeedbackState {
  status: 'correct' | 'wrong';
  headline: string;
  message: string;
}

export const LessonScreen: React.FC<LessonScreenProps> = ({
  lessonId,
  xpAward = LESSON_XP_REWARD,
  isDrill = false,
  onExit,
}) => {
  const lesson = useMemo(() => getLessonById(lessonId), [lessonId]);
  const exercises = useMemo(() => getExercisesForLesson(lessonId), [lessonId]);
  const nextLessonId = useMemo(() => getNextLessonId(lessonId), [lessonId]);

  const t = useT();
  const { hearts, isPro, streak, decrementHeart, refillHearts, completeLesson } = useNeuroStore();

  const [stepIdx, setStepIdx] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [heartShakeKey, setHeartShakeKey] = useState(0);

  // Accuracy tracking
  const [wrongStepIds, setWrongStepIds] = useState<Set<string>>(() => new Set());
  const [completionInfo, setCompletionInfo] = useState<{
    earnedXp: number;
    newStreak: number;
    accuracyPct: number;
    unlockedId: string | null;
  } | null>(null);

  const currentExercise: LessonExercise = exercises[stepIdx] ?? exercises[0];

  // Per-exercise interaction state
  const [placedChips, setPlacedChips] = useState<Array<string | null>>([null, null, null]);
  const [selectedAB, setSelectedAB] = useState<'A' | 'B' | null>(null);
  const [selectedFixId, setSelectedFixId] = useState<string | null>(null);
  const [sandboxParams, setSandboxParams] = useState<Record<'tone' | 'format', string>>({
    tone: '',
    format: '',
  });
  const [sandboxRunning, setSandboxRunning] = useState(false);
  const [sandboxOutputKey, setSandboxOutputKey] = useState<string | null>(null);
  const sandboxTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (sandboxTimerRef.current !== null) {
        window.clearTimeout(sandboxTimerRef.current);
      }
    };
  }, []);

  // Resolve current sandbox parameter values cleanly (defaults to first option in each group)
  const resolvedSandboxParams: Record<'tone' | 'format', string> =
    currentExercise.type === 'prompt-sandbox'
      ? {
          tone: sandboxParams.tone || currentExercise.params[0].options[0],
          format: sandboxParams.format || currentExercise.params[1].options[0],
        }
      : { tone: '', format: '' };

  const resetStepInputs = (nextEx?: LessonExercise) => {
    if (sandboxTimerRef.current !== null) {
      window.clearTimeout(sandboxTimerRef.current);
      sandboxTimerRef.current = null;
    }
    setFeedback(null);
    setPlacedChips(
      nextEx?.type === 'chip-assembly'
        ? nextEx.slotLabels.map(() => null)
        : [null, null, null]
    );
    setSelectedAB(null);
    setSelectedFixId(null);
    setSandboxRunning(false);
    setSandboxOutputKey(null);
    if (nextEx?.type === 'prompt-sandbox') {
      setSandboxParams({
        tone: nextEx.params[0].options[0],
        format: nextEx.params[1].options[0],
      });
    }
  };

  // Determine whether Check Answer CTA is ready
  const canCheck = useMemo(() => {
    if (feedback) return false;
    switch (currentExercise.type) {
      case 'chip-assembly':
        return (
          placedChips.length === currentExercise.correctChips.length &&
          placedChips.every((c) => c !== null)
        );
      case 'ab-compare':
        return selectedAB !== null;
      case 'fix-weak':
        return selectedFixId !== null;
      case 'prompt-sandbox':
        return sandboxOutputKey !== null && !sandboxRunning;
    }
  }, [currentExercise, feedback, placedChips, selectedAB, selectedFixId, sandboxOutputKey, sandboxRunning]);

  const handleCheckAnswer = () => {
    soundEngine.unlock();
    if (!canCheck) return;

    let isCorrect = false;
    let successMsg = currentExercise.successFeedback;
    let wrongMsg = 'Take a quick look at the prompt structure and try again.';

    if (currentExercise.type === 'chip-assembly') {
      isCorrect = currentExercise.correctChips.every((chip, idx) => placedChips[idx] === chip);
      wrongMsg = currentExercise.wrongFeedback;
    } else if (currentExercise.type === 'ab-compare') {
      isCorrect = selectedAB === currentExercise.winner;
      wrongMsg = currentExercise.wrongFeedback;
    } else if (currentExercise.type === 'fix-weak') {
      const picked = currentExercise.options.find((o) => o.id === selectedFixId);
      isCorrect = Boolean(picked?.isCorrect);
      wrongMsg = currentExercise.wrongFeedback;
    } else if (currentExercise.type === 'prompt-sandbox') {
      isCorrect = sandboxOutputKey !== null;
    }

    if (isCorrect) {
      soundEngine.playCorrect();
      setFeedback({
        status: 'correct',
        headline: stepIdx === exercises.length - 1 ? t.brilliantFinish : t.spotOn,
        message: successMsg,
      });
    } else {
      soundEngine.playWrong();
      decrementHeart();
      setHeartShakeKey((k) => k + 1);
      setWrongStepIds((prev) => {
        const next = new Set(prev);
        next.add(currentExercise.id);
        return next;
      });
      setFeedback({
        status: 'wrong',
        headline: t.notQuiteYet,
        message: wrongMsg,
      });
    }
  };

  const handleAdvanceOrRetry = () => {
    soundEngine.unlock();
    soundEngine.playTick(0.5);

    if (!feedback) return;

    // On wrong answer, let user fix it right away while keeping their learning momentum
    if (feedback.status === 'wrong') {
      setFeedback(null);
      if (currentExercise.type === 'chip-assembly') {
        setPlacedChips(currentExercise.slotLabels.map(() => null));
      }
      return;
    }

    // Correct answer: move to next exercise or trigger Lesson Complete!
    const nextIdx = stepIdx + 1;
    if (nextIdx < exercises.length) {
      setStepIdx(nextIdx);
      resetStepInputs(exercises[nextIdx]);
    } else {
      const firstTryCorrect = Math.max(1, exercises.length - wrongStepIds.size);
      const accuracyPct = Math.round((firstTryCorrect / exercises.length) * 100);
      const result = completeLesson(lesson.id, nextLessonId, xpAward, { isDrill });
      const updatedStreak = result.streakIncremented ? streak + 1 : streak;

      soundEngine.playLessonComplete();
      setCompletionInfo({
        earnedXp: xpAward,
        newStreak: updatedStreak,
        accuracyPct,
        unlockedId: result.newlyUnlockedId,
      });
    }
  };

  const handlePlaceChip = (chip: string) => {
    setPlacedChips((prev) => {
      const next = [...prev];
      const emptyIdx = next.findIndex((c) => c === null);
      if (emptyIdx === -1) return prev;
      next[emptyIdx] = chip;
      return next;
    });
  };

  const handleRemoveSlot = (slotIdx: number) => {
    setPlacedChips((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
  };

  const handleRunSandbox = () => {
    if (currentExercise.type !== 'prompt-sandbox') return;
    if (sandboxTimerRef.current !== null) {
      window.clearTimeout(sandboxTimerRef.current);
    }
    setSandboxRunning(true);
    const key = `${resolvedSandboxParams.tone}|${resolvedSandboxParams.format}`;
    sandboxTimerRef.current = window.setTimeout(() => {
      sandboxTimerRef.current = null;
      setSandboxRunning(false);
      setSandboxOutputKey(key);
      soundEngine.playTick(0.65);
    }, 460);
  };

  const progressRatio =
    ((stepIdx + (feedback?.status === 'correct' ? 1 : 0)) / exercises.length) * 100;

  const unlockedLessonObj = completionInfo?.unlockedId
    ? getLessonById(completionInfo.unlockedId)
    : null;

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="neuro-canvas relative flex h-full w-full flex-col overflow-hidden"
    >
      {/* Focused Duolingo-Style Top Shell: Close ×, Smooth Gold Progress Bar, Live Hearts */}
      <header
        className="relative z-30 flex items-center gap-3 px-4 pb-3"
        style={{
          paddingTop: 'calc(var(--safe-top) + 12px)',
        }}
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playTick(0.35);
            onExit();
          }}
          aria-label="Exit lesson"
          className="neuro-frosted flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/95 text-[#515A87] shadow-[0_4px_12px_rgba(30,42,120,0.08)] active:scale-90"
        >
          <X className="h-[18px] w-[18px] stroke-[2.6]" />
        </button>

        {/* Smooth Warm Amber-Gold Progress Bar */}
        <div className="relative h-[13px] flex-1 overflow-hidden rounded-full bg-[#E3DCF5] shadow-inner">
          <m.div
            animate={{ width: `${Math.max(8, progressRatio)}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="relative h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #F5A623 0%, #FFCA57 100%)',
              boxShadow: 'inset 0 -2px 0 rgba(201, 126, 10, 0.38)',
            }}
          >
            <div className="mx-2 mt-[2.5px] h-[3px] rounded-full bg-white/45" />
          </m.div>
        </div>

        {/* Live Hearts Counter (∞ when Neuro Pro) */}
        <m.div
          key={heartShakeKey}
          animate={heartShakeKey > 0 && !isPro ? { x: [0, -5, 5, -3, 3, 0] } : undefined}
          transition={{ duration: 0.35 }}
          className={`neuro-frosted flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 shadow-[0_4px_12px_rgba(30,42,120,0.08)] ${
            isPro ? 'border-[#F5A623]/80 bg-[#FFF9EC]/95' : 'border-white/95'
          }`}
        >
          <Heart className="h-[16px] w-[16px] fill-[#EB4763] text-[#D83451]" />
          {isPro ? (
            <InfinityIcon className="h-[15px] w-[15px] stroke-[2.6] text-[#1E2A78]" />
          ) : (
            <span className="font-sans-num text-[13.5px] font-extrabold text-[#1E2440]">
              {hearts}
            </span>
          )}
        </m.div>
      </header>

      {/* Scrollable Exercise Canvas */}
      <div className="no-scrollbar relative flex-1 overflow-y-auto px-5 pb-32">
        <AnimatePresence mode="wait">
          <m.div
            key={currentExercise.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col"
          >
            {/* Exercise Header Pill + Instruction */}
            <div className="mb-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8E1FA] px-3 py-1 text-[11px] font-extrabold tracking-wide text-[#1E2A78] uppercase">
                  <Sparkles className="h-3 w-3 text-[#F5A623]" />
                  {currentExercise.badge}
                </span>
                <span className="font-sans-num text-[12px] font-bold text-[#6F769E]">
                  {stepIdx + 1} / {exercises.length}
                </span>
              </div>

              <h2 className="mt-2.5 text-[19px] leading-[1.3] font-extrabold text-[#1A1F3C]">
                {currentExercise.instruction}
              </h2>
            </div>

            {/* Dynamic Exercise View */}
            {currentExercise.type === 'chip-assembly' && (
              <ChipAssemblyView
                exercise={currentExercise}
                placedChips={placedChips}
                disabled={feedback !== null}
                onPlaceChip={handlePlaceChip}
                onRemoveSlot={handleRemoveSlot}
                onClearAll={() =>
                  setPlacedChips(currentExercise.slotLabels.map(() => null))
                }
              />
            )}

            {currentExercise.type === 'ab-compare' && (
              <ABCompareView
                exercise={currentExercise}
                selected={selectedAB}
                disabled={feedback !== null}
                revealed={feedback !== null}
                onSelect={setSelectedAB}
              />
            )}

            {currentExercise.type === 'fix-weak' && (
              <FixWeakView
                exercise={currentExercise}
                selectedOptionId={selectedFixId}
                disabled={feedback !== null}
                revealed={feedback !== null}
                onSelect={setSelectedFixId}
              />
            )}

            {currentExercise.type === 'prompt-sandbox' && (
              <PromptSandboxView
                exercise={currentExercise}
                selectedParams={resolvedSandboxParams}
                isRunning={sandboxRunning}
                outputKey={sandboxOutputKey}
                onSelectParam={(key, value) => {
                  if (sandboxTimerRef.current !== null) {
                    window.clearTimeout(sandboxTimerRef.current);
                    sandboxTimerRef.current = null;
                  }
                  setSandboxRunning(false);
                  setSandboxOutputKey(null);
                  setSandboxParams({
                    ...resolvedSandboxParams,
                    [key]: value,
                  });
                }}
                onRunPrompt={handleRunSandbox}
              />
            )}
          </m.div>
        </AnimatePresence>
      </div>

      {/* Bottom Sticky Tactile Check Answer Bar */}
      <div
        className="absolute right-0 bottom-0 left-0 z-30 border-t border-white/75 px-5 pt-3"
        style={{
          paddingBottom: 'calc(var(--safe-bottom) + 18px)',
          background:
            'linear-gradient(180deg, rgba(246, 243, 250, 0.85) 0%, rgba(236, 230, 248, 0.96) 100%)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        }}
      >
        <button
          type="button"
          disabled={!canCheck}
          onClick={handleCheckAnswer}
          className={`flex h-[54px] w-full items-center justify-center rounded-full text-[16px] font-bold transition-all ${
            canCheck
              ? 'btn-tactile-indigo cursor-pointer text-white'
              : 'cursor-not-allowed bg-[#D7D0EE] text-[#8E87B5] shadow-[0_4px_0_#C0B6E0]'
          }`}
        >
          {currentExercise.type === 'prompt-sandbox'
            ? t.completeExercise
            : t.checkAnswer}
        </button>
      </div>

      {/* Slide-Up Tactile Feedback Drawer (Correct -> mascot-celebrate, Wrong -> mascot-think) */}
      <AnimatePresence>
        {feedback && (
          <m.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`absolute right-0 bottom-0 left-0 z-40 rounded-t-[30px] border-t-2 px-5 pt-4 shadow-[0_-18px_42px_-10px_rgba(19,27,79,0.24)] ${
              feedback.status === 'correct'
                ? 'border-[#22C55E] bg-[#F2FCF5]/98'
                : 'border-[#F43F5E] bg-[#FFF4F6]/98'
            }`}
            style={{
              paddingBottom: 'calc(var(--safe-bottom) + 20px)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
            }}
          >
            <div className="flex items-end gap-3.5">
              <m.img
                src={
                  feedback.status === 'correct'
                    ? '/assets/mascot/mascot-celebrate.webp'
                    : '/assets/mascot/mascot-think.webp'
                }
                alt={feedback.status === 'correct' ? 'Celebrating dragon' : 'Thinking dragon'}
                initial={{ scale: 0.78, y: 12 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                className="-mt-8 h-[86px] w-[86px] shrink-0 object-contain drop-shadow-md"
                draggable={false}
              />

              <div className="min-w-0 flex-1 pb-1">
                <div className="flex items-center gap-1.5">
                  {feedback.status === 'correct' ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" />
                  ) : (
                    <HelpCircle className="h-5 w-5 shrink-0 text-[#E11D48]" />
                  )}
                  <h3
                    className={`text-[17px] font-extrabold ${
                      feedback.status === 'correct' ? 'text-[#15803D]' : 'text-[#BE123C]'
                    }`}
                  >
                    {feedback.headline}
                  </h3>
                  {feedback.status === 'wrong' && !isPro && (
                    <span className="ml-auto rounded-full bg-[#FFE4E6] px-2 py-0.5 text-[11px] font-extrabold text-[#BE123C]">
                      {t.minusOneHeart}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[13px] leading-snug font-semibold text-[#3B4268]">
                  {feedback.message}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdvanceOrRetry}
              className={`mt-4 flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full text-[15.5px] font-extrabold text-white transition-transform active:translate-y-[2px] ${
                feedback.status === 'correct'
                  ? 'bg-gradient-to-b from-[#22C55E] to-[#16A34A] shadow-[0_4px_0_#15803D]'
                  : 'bg-gradient-to-b from-[#F43F5E] to-[#E11D48] shadow-[0_4px_0_#9F1239]'
              }`}
            >
              {feedback.status === 'correct'
                ? stepIdx === exercises.length - 1
                  ? t.finishLesson
                  : t.continueBtn
                : t.tryAgainBtn}
            </button>
          </m.div>
        )}
      </AnimatePresence>

      {/* Out of Hearts Quick Refill Sheet (never traps user in live demo) */}
      <AnimatePresence>
        {hearts === 0 && !isPro && !completionInfo && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#131B4F]/45 px-6 backdrop-blur-sm"
          >
            <div className="neuro-frosted flex w-full max-w-[330px] flex-col items-center rounded-[28px] border border-white p-6 text-center shadow-2xl">
              <img
                src="/assets/mascot/mascot-think.webp"
                alt="Encouraging dragon"
                className="h-[108px] w-[108px] object-contain"
                draggable={false}
              />
              <h3 className="font-display mt-2 text-[34px] leading-none font-extrabold text-[#1E2A78]">
                {t.outOfHearts}
              </h3>
              <p className="mt-2 text-[13px] font-semibold text-[#545C85]">
                {t.outOfHeartsDesc}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playCorrect();
                  refillHearts();
                  setFeedback(null);
                }}
                className="btn-tactile-indigo mt-4 flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[14.5px] font-bold text-white"
              >
                <Heart className="h-4 w-4 fill-[#F5A623] text-[#F5A623]" />
                <span>{t.refillHeartsBtn}</span>
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Full Celebration Lesson Complete Modal */}
      <AnimatePresence>
        {completionInfo && (
          <LessonCompleteModal
            lesson={lesson}
            earnedXp={completionInfo.earnedXp}
            newStreak={completionInfo.newStreak}
            accuracyPct={completionInfo.accuracyPct}
            unlockedLesson={unlockedLessonObj}
            onContinue={() => onExit(isDrill ? undefined : (completionInfo.unlockedId ?? lesson.id))}
          />
        )}
      </AnimatePresence>
    </m.div>
  );
};
