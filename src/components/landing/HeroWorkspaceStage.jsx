import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowCounterClockwise,
  ArrowRight,
  CheckCircle,
  CircleNotch,
  Info,
  Play,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import {
  DEMO_LANGUAGES,
  DEMO_LANGUAGE_OPTIONS,
  DEMO_PROBLEM,
  DEMO_TEST_CASES,
} from '../../data/landingDemoData';
import Badge from './Badge';
import NumberTicker from './NumberTicker';

const KEYWORDS = new Set([
  'vector',
  'int',
  'for',
  'if',
  'return',
  'public',
  'new',
  'function',
  'const',
  'let',
  'unordered_map',
  'Map',
  'HashMap',
  'Integer',
]);

function highlightLineTokens(lineText) {
  const commentIdx = lineText.indexOf('//');
  const codePart = commentIdx >= 0 ? lineText.slice(0, commentIdx) : lineText;
  const commentPart = commentIdx >= 0 ? lineText.slice(commentIdx) : '';

  const parts = codePart.split(/(\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+\b)/g);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (KEYWORDS.has(part)) {
          return (
            <span key={idx} className="text-[var(--lp-accent)]">
              {part}
            </span>
          );
        }
        if (/^\d+$/.test(part)) {
          return (
            <span key={idx} className="text-[var(--lp-warning)]">
              {part}
            </span>
          );
        }
        if (part === 'twoSum') {
          return (
            <span key={idx} className="text-[var(--lp-success)]">
              {part}
            </span>
          );
        }
        return (
          <span key={idx} className="text-[var(--lp-text)]">
            {part}
          </span>
        );
      })}
      {commentPart && (
        <span className="text-[var(--lp-text-muted)]">{commentPart}</span>
      )}
    </>
  );
}

function detectBuggyCode(code, langId) {
  if (code.includes('// bug:')) return true;
  const lines = code.split('\n');
  if (langId === 'cpp') {
    const insertIdx = lines.findIndex((l) => l.includes('seen[nums[i]]'));
    const checkIdx = lines.findIndex((l) => l.includes('seen.count('));
    return insertIdx !== -1 && checkIdx !== -1 && insertIdx < checkIdx;
  }
  if (langId === 'java') {
    const insertIdx = lines.findIndex((l) => l.includes('seen.put('));
    const checkIdx = lines.findIndex((l) => l.includes('seen.containsKey('));
    return insertIdx !== -1 && checkIdx !== -1 && insertIdx < checkIdx;
  }
  const insertIdx = lines.findIndex((l) => l.includes('seen.set('));
  const checkIdx = lines.findIndex((l) => l.includes('seen.has('));
  return insertIdx !== -1 && checkIdx !== -1 && insertIdx < checkIdx;
}

function normalizeCode(str) {
  return str.replace(/\s+/g, ' ').trim();
}

function hasBalancedBraces(str) {
  let depth = 0;
  let totalOpen = 0;
  for (let i = 0; i < str.length; i += 1) {
    if (str[i] === '{') {
      depth += 1;
      totalOpen += 1;
    } else if (str[i] === '}') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return totalOpen > 0 && depth === 0;
}

function evaluateEditorCode(code, langId, currentLang) {
  const trimmed = code.trim();
  if (
    trimmed.length < 35 ||
    !trimmed.includes('twoSum') ||
    !hasBalancedBraces(trimmed)
  ) {
    return 'compile_error';
  }
  if (
    normalizeCode(code) === normalizeCode(currentLang.buggyCode) ||
    detectBuggyCode(code, langId)
  ) {
    return 'wrong_answer';
  }
  if (normalizeCode(code) === normalizeCode(currentLang.optimalCode)) {
    return 'accepted';
  }
  return 'custom_code';
}

export default function HeroWorkspaceStage() {
  const prefersReduced = useReducedMotion();
  const stageRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'center center'],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [4, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.98, 1]);

  const [languageId, setLanguageId] = useState('cpp');
  const [preset, setPreset] = useState('optimal'); // 'optimal' | 'buggy'
  const [code, setCode] = useState(DEMO_LANGUAGES.cpp.optimalCode);
  const [leftTab, setLeftTab] = useState('prompt'); // Always default to 'prompt'
  const [runState, setRunState] = useState('accepted'); // 'idle' | 'running' | 'accepted' | 'wrong_answer' | 'compile_error' | 'custom_code'
  const [caseStatuses, setCaseStatuses] = useState([
    'passed',
    'passed',
    'passed',
  ]);
  const [selectedCaseId, setSelectedCaseId] = useState('case-1');
  const [aiStreamedWords, setAiStreamedWords] = useState(0);
  const [aiStreaming, setAiStreaming] = useState(false);

  const runTimersRef = useRef([]);
  const aiTimerRef = useRef(null);

  const currentLang = DEMO_LANGUAGES[languageId] || DEMO_LANGUAGES.cpp;
  const codeLines = useMemo(() => code.split('\n'), [code]);
  const hintWords = useMemo(
    () => currentLang.aiHint.split(' '),
    [currentLang.aiHint]
  );
  const isTutorActive = leftTab === 'tutor';
  const isBuggy = useMemo(
    () => detectBuggyCode(code, languageId),
    [code, languageId]
  );

  const clearRunTimers = () => {
    runTimersRef.current.forEach((id) => clearTimeout(id));
    runTimersRef.current = [];
  };

  const clearAiTimer = () => {
    if (aiTimerRef.current) {
      clearInterval(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearRunTimers();
      clearAiTimer();
    };
  }, []);

  const startAiHintStream = () => {
    clearAiTimer();
    const total = hintWords.length;
    if (prefersReduced) {
      setAiStreamedWords(total);
      setAiStreaming(false);
      return;
    }
    setAiStreamedWords(0);
    setAiStreaming(true);
    let current = 0;
    aiTimerRef.current = setInterval(() => {
      current = Math.min(total, current + 2);
      setAiStreamedWords(current);
      if (current >= total) {
        clearAiTimer();
        setAiStreaming(false);
      }
    }, 32);
  };

  const openTutorWithHint = () => {
    setLeftTab('tutor');
    startAiHintStream();
  };

  const handleLanguageChange = (nextId) => {
    if (nextId === languageId) return;
    clearRunTimers();
    clearAiTimer();
    const nextLang = DEMO_LANGUAGES[nextId];
    setLanguageId(nextId);
    setCode(preset === 'buggy' ? nextLang.buggyCode : nextLang.optimalCode);
    setRunState('idle');
    setCaseStatuses(['pending', 'pending', 'pending']);
    setAiStreaming(false);
    setAiStreamedWords(nextLang.aiHint.split(' ').length);
  };

  const handlePresetChange = (nextPreset) => {
    clearRunTimers();
    setPreset(nextPreset);
    setCode(
      nextPreset === 'buggy' ? currentLang.buggyCode : currentLang.optimalCode
    );
    setRunState('idle');
    setCaseStatuses(['pending', 'pending', 'pending']);
  };

  const handleRun = () => {
    if (runState === 'running') return;
    clearRunTimers();

    const outcome = evaluateEditorCode(code, languageId, currentLang);

    if (outcome === 'compile_error') {
      setRunState('compile_error');
      setCaseStatuses(['pending', 'pending', 'pending']);
      return;
    }

    if (outcome === 'custom_code') {
      setRunState('custom_code');
      setCaseStatuses(['pending', 'pending', 'pending']);
      return;
    }

    setRunState('running');
    setCaseStatuses(['running', 'pending', 'pending']);

    const t1 = setTimeout(() => {
      setCaseStatuses(['passed', 'running', 'pending']);
    }, 220);

    const t2 = setTimeout(() => {
      setCaseStatuses(['passed', 'passed', 'running']);
    }, 440);

    const t3 = setTimeout(() => {
      if (outcome === 'wrong_answer') {
        setCaseStatuses(['passed', 'passed', 'failed']);
        setSelectedCaseId('case-3');
        setRunState('wrong_answer');
      } else {
        setCaseStatuses(['passed', 'passed', 'passed']);
        setRunState('accepted');
      }
    }, 700);

    runTimersRef.current = [t1, t2, t3];
  };

  const handleReset = () => {
    clearRunTimers();
    clearAiTimer();
    setPreset('optimal');
    setCode(currentLang.optimalCode);
    setRunState('idle');
    setCaseStatuses(['pending', 'pending', 'pending']);
    setSelectedCaseId('case-1');
    setLeftTab('prompt');
    setAiStreaming(false);
    setAiStreamedWords(0);
  };

  const handleKeyDown = (event) => {
    if (runState === 'running') return;
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      handleRun();
    }
  };

  const selectedCase =
    DEMO_TEST_CASES.find((c) => c.id === selectedCaseId) || DEMO_TEST_CASES[0];
  const selectedCaseIndex = DEMO_TEST_CASES.findIndex(
    (c) => c.id === selectedCase.id
  );
  const selectedCaseStatus = caseStatuses[selectedCaseIndex] || 'pending';

  const displayedHint =
    aiStreamedWords > 0
      ? hintWords.slice(0, aiStreamedWords).join(' ')
      : currentLang.aiHint;

  return (
    <div
      ref={stageRef}
      className="relative mx-auto w-full max-w-[1080px] perspective-[1200px]"
    >
      {/* Soft ambient glow strictly behind the card */}
      <div
        aria-hidden="true"
        className="lp-stage-glow pointer-events-none absolute -inset-x-6 -inset-y-8 -z-10"
      />

      <motion.div
        id="workspace"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                scale,
                transformStyle: 'preserve-3d',
              }
        }
        className="lp-stage-frame relative w-full overflow-hidden rounded-[16px] focus:outline-none"
      >
        {/* Razor-thin static top-edge specular light hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px"
          style={{
            background: 'var(--lp-specular-line)',
          }}
        />

        {/* Workspace Top Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--lp-border-hover)]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--lp-border-hover)]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--lp-border-hover)]" />
            </div>
            <span className="hidden h-4 w-px bg-[var(--lp-border)] sm:inline-block" />
            <span className="font-display text-sm font-semibold tracking-[-0.01em] text-[var(--lp-text)]">
              {DEMO_PROBLEM.number}. {DEMO_PROBLEM.title}
            </span>
            <Badge variant="success">{DEMO_PROBLEM.difficulty}</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language Segmented Switcher */}
            <div
              role="group"
              aria-label="Select programming language"
              className="inline-flex items-center rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-bg)] p-0.5"
            >
              {DEMO_LANGUAGE_OPTIONS.map((opt) => {
                const selected = opt.id === languageId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleLanguageChange(opt.id)}
                    aria-pressed={selected}
                    className={`relative cursor-pointer rounded-[7px] px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-150 ${
                      selected
                        ? 'text-[var(--lp-text)]'
                        : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="workspace-lang-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{opt.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleRun}
              disabled={runState === 'running'}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[var(--lp-cta-bg)] px-3 text-xs font-medium text-[var(--lp-cta-fg)] shadow-[var(--lp-cta-shadow)] transition-shadow duration-150 hover:shadow-[var(--lp-cta-shadow-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {runState === 'running' ? (
                <CircleNotch size={14} weight="bold" className="animate-spin" aria-hidden="true" />
              ) : (
                <Play size={14} weight="duotone" aria-hidden="true" />
              )}
              <span>{runState === 'running' ? 'Running' : 'Run'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset workspace"
              title="Reset code and state"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-muted)] transition-colors duration-150 hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
            >
              <ArrowCounterClockwise size={14} weight="duotone" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Split Workspace Body */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[43fr_57fr]">
          {/* Left Panel: Problem (Default) & AI Tutor */}
          <div className="flex min-w-0 flex-col justify-between border-b border-[var(--lp-border)] bg-[var(--lp-surface)] lg:border-r lg:border-b-0">
            <div>
              <div
                role="tablist"
                aria-label="Workspace left panel"
                className="flex items-center gap-1 border-b border-[var(--lp-border)] px-4 pt-2"
              >
                {[
                  { id: 'prompt', label: 'Problem' },
                  { id: 'tutor', label: 'AI Tutor' },
                ].map((tab) => {
                  const active = leftTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        if (tab.id === 'tutor') {
                          openTutorWithHint();
                        } else {
                          setLeftTab('prompt');
                        }
                      }}
                      className={`relative cursor-pointer px-3 py-2 text-xs font-medium transition-colors duration-150 ${
                        active
                          ? 'text-[var(--lp-text)]'
                          : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {tab.id === 'tutor' && (
                          <Sparkle
                            size={14}
                            weight="duotone"
                            className="text-[var(--lp-warning)]"
                            aria-hidden="true"
                          />
                        )}
                        <span>{tab.label}</span>
                      </span>
                      {active && (
                        <motion.span
                          layoutId="workspace-left-tab"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="absolute right-1 bottom-0 left-1 h-0.5 rounded-full bg-[var(--lp-accent)]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="p-3.5 sm:p-5">
                <AnimatePresence mode="wait">
                  {leftTab === 'prompt' ? (
                    <motion.div
                      key="prompt"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="space-y-3 sm:space-y-4 text-left"
                    >
                      <p className="text-[13.5px] leading-[1.6] text-[var(--lp-text-secondary)]">
                        {DEMO_PROBLEM.prompt}
                      </p>

                      <div className="space-y-2">
                        {DEMO_PROBLEM.examples.map((ex, idx) => (
                          <div
                            key={ex.input}
                            className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-2.5 font-mono text-[12px] leading-[1.55]"
                          >
                            <span className="text-[var(--lp-text-muted)]">
                              Example {idx + 1}:{' '}
                            </span>
                            <span className="text-[var(--lp-text)]">
                              {ex.input}
                            </span>
                            <div className="mt-0.5 text-[var(--lp-accent)]">
                              Output: {ex.output}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={openTutorWithHint}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--lp-text)] transition-colors duration-150 hover:border-[var(--lp-border-hover)]"
                        >
                          <Sparkle
                            size={14}
                            weight="duotone"
                            className="text-[var(--lp-warning)]"
                            aria-hidden="true"
                          />
                          <span>Ask AI Tutor</span>
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="tutor"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="space-y-3 text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-medium text-[var(--lp-text-muted)]">
                          {currentLang.aiContext}
                        </span>
                        <Badge variant="warning">
                          {aiStreaming ? 'Streaming…' : 'Socratic Hint'}
                        </Badge>
                      </div>

                      <div
                        className="rounded-[10px] border p-3.5"
                        style={{
                          backgroundColor:
                            'color-mix(in srgb, var(--lp-warning) 9%, var(--lp-bg))',
                          borderColor:
                            'color-mix(in srgb, var(--lp-warning) 30%, transparent)',
                        }}
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--lp-warning)]">
                          <Sparkle
                            size={14}
                            weight="duotone"
                            className="shrink-0"
                            aria-hidden="true"
                          />
                          <span>{currentLang.aiHintTitle}</span>
                        </div>
                        <p className="mt-2 min-h-[76px] text-[13px] leading-[1.6] text-[var(--lp-text-secondary)]">
                          {displayedHint}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--lp-text-muted)]">
                        <span>Line {currentLang.bugLine} highlighted in editor</span>
                        <button
                          type="button"
                          onClick={startAiHintStream}
                          className="cursor-pointer font-medium text-[var(--lp-accent)] hover:underline"
                        >
                          Replay hint
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-[var(--lp-border)] px-3.5 py-2.5 font-mono text-[11px] text-[var(--lp-text-muted)] sm:px-5 sm:py-3">
              <span>Context-aware Groq AI Tutor</span>
              <button
                type="button"
                onClick={() =>
                  isTutorActive ? setLeftTab('prompt') : openTutorWithHint()
                }
                className="cursor-pointer font-medium text-[var(--lp-accent)] hover:underline"
              >
                {isTutorActive ? 'Back to problem' : 'Open hint'}
              </button>
            </div>
          </div>

          {/* Right Panel: Interactive Editable Code + Live Telemetry */}
          <div className="flex min-w-0 flex-col justify-between bg-[var(--lp-surface-code)]">
            <div>
              {/* Editor Header with Optimal / Try Buggy Code Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-medium text-[var(--lp-text)]">
                    {currentLang.fileName}
                  </span>
                  <span className="hidden font-mono text-[10px] text-[var(--lp-text-muted)] sm:inline">
                    Editable
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Code preset"
                  className="inline-flex items-center rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-bg)] p-0.5 font-mono text-[11px]"
                >
                  <button
                    type="button"
                    onClick={() => handlePresetChange('optimal')}
                    className={`cursor-pointer rounded-[5px] px-2 py-0.5 transition-colors duration-150 ${
                      !isBuggy
                        ? 'bg-[var(--lp-surface-elevated)] font-medium text-[var(--lp-success)]'
                        : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                    }`}
                  >
                    Optimal
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetChange('buggy')}
                    className={`cursor-pointer rounded-[5px] px-2 py-0.5 transition-colors duration-150 ${
                      isBuggy
                        ? 'bg-[var(--lp-surface-elevated)] font-medium text-[var(--lp-danger)]'
                        : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                    }`}
                  >
                    Try Buggy Code
                  </button>
                </div>
              </div>

              {/* Synchronized Editable Code Surface */}
              <div className="lp-thin-scrollbar relative overflow-x-auto py-2.5 sm:py-3.5">
                <div className="flex min-h-[196px] min-w-[440px] font-mono text-[12px] leading-relaxed sm:min-h-[210px] sm:text-[13px] sm:leading-[1.7]">
                  {/* Line Numbers Gutter */}
                  <div
                    aria-hidden="true"
                    className="flex shrink-0 select-none flex-col pr-2.5 pl-3 text-right tabular-nums sm:pr-3 sm:pl-4"
                  >
                    {codeLines.map((_, idx) => {
                      const lineNum = idx + 1;
                      const isBugHighlight =
                        (isTutorActive || runState === 'wrong_answer') &&
                        lineNum === currentLang.bugLine;
                      return (
                        <span
                          key={lineNum}
                          className={
                            isBugHighlight
                              ? 'font-semibold text-[var(--lp-warning)]'
                              : 'text-[var(--lp-text-muted)] opacity-55'
                          }
                        >
                          {lineNum}
                        </span>
                      );
                    })}
                  </div>

                  {/* Overlay Container */}
                  <div className="relative flex-1 pr-3 sm:pr-4">
                    <pre
                      aria-hidden="true"
                      className="lp-code-block pointer-events-none m-0 whitespace-pre font-mono text-[12px] leading-relaxed sm:text-[13px] sm:leading-[1.7]"
                    >
                      <code>
                        {codeLines.map((lineText, idx) => {
                          const lineNum = idx + 1;
                          const isBugHighlight =
                            (isTutorActive || runState === 'wrong_answer') &&
                            lineNum === currentLang.bugLine;
                          return (
                            <div
                              key={lineNum}
                              className="-mx-2 rounded-[4px] px-2 transition-colors duration-200"
                              style={
                                isBugHighlight
                                  ? {
                                      backgroundColor:
                                        runState === 'wrong_answer' && !isTutorActive
                                          ? 'color-mix(in srgb, var(--lp-danger) 13%, transparent)'
                                          : 'color-mix(in srgb, var(--lp-warning) 12%, transparent)',
                                    }
                                  : undefined
                              }
                            >
                              {lineText.length > 0
                                ? highlightLineTokens(lineText)
                                : ' '}
                            </div>
                          );
                        })}
                      </code>
                    </pre>

                    <textarea
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value);
                        if (runState !== 'idle') {
                          setRunState('idle');
                          setCaseStatuses(['pending', 'pending', 'pending']);
                        }
                      }}
                      aria-label="Interactive code editor"
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      autoCorrect="off"
                      className="lp-code-block absolute inset-0 h-full w-full resize-none overflow-hidden bg-transparent pr-3 font-mono text-[12px] leading-relaxed text-transparent caret-[var(--lp-accent)] focus:outline-none sm:pr-4 sm:text-[13px] sm:leading-[1.7]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Honest Run Simulation & Clickable Test Case Bar */}
            <div
              aria-live="polite"
              className="border-t border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-3 sm:px-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  {runState === 'running' ? (
                    <>
                      <CircleNotch
                        size={16}
                        weight="bold"
                        className="animate-spin text-[var(--lp-accent)]"
                        aria-hidden="true"
                      />
                      <span className="font-mono text-xs font-medium text-[var(--lp-accent)]">
                        Executing on Judge0 CE…
                      </span>
                    </>
                  ) : runState === 'accepted' ? (
                    <>
                      <CheckCircle
                        size={16}
                        weight="duotone"
                        className="text-[var(--lp-success)]"
                        aria-hidden="true"
                      />
                      <span className="font-mono text-xs font-semibold text-[var(--lp-success)]">
                        <NumberTicker value={currentLang.telemetry.passed} />/
                        {currentLang.telemetry.total} Accepted
                      </span>
                    </>
                  ) : runState === 'wrong_answer' ? (
                    <>
                      <WarningCircle
                        size={16}
                        weight="duotone"
                        className="text-[var(--lp-danger)]"
                        aria-hidden="true"
                      />
                      <span className="font-mono text-xs font-semibold text-[var(--lp-danger)]">
                        Wrong Answer · Hidden Case 3 failed
                      </span>
                    </>
                  ) : runState === 'compile_error' ? (
                    <>
                      <WarningCircle
                        size={16}
                        weight="duotone"
                        className="text-[var(--lp-danger)]"
                        aria-hidden="true"
                      />
                      <span className="font-mono text-xs font-semibold text-[var(--lp-danger)]">
                        Compilation Error
                      </span>
                    </>
                  ) : runState === 'custom_code' ? (
                    <>
                      <Info
                        size={16}
                        weight="duotone"
                        className="text-[var(--lp-accent)]"
                        aria-hidden="true"
                      />
                      <span className="font-mono text-xs font-medium text-[var(--lp-text)]">
                        Custom code detected · Sign in to run live on Judge0 CE
                      </span>
                    </>
                  ) : (
                    <span className="font-mono text-xs text-[var(--lp-text-muted)]">
                      Ready · Press Ctrl+Enter or click Run
                    </span>
                  )}
                </div>

                {runState === 'accepted' && (
                  <div className="flex items-center gap-3 font-mono text-xs text-[var(--lp-text-secondary)]">
                    <NumberTicker
                      value={currentLang.telemetry.runtimeMs}
                      suffix=" ms"
                      className="font-semibold text-[var(--lp-text)]"
                    />
                    <span className="text-[var(--lp-border-hover)]">·</span>
                    <NumberTicker
                      value={currentLang.telemetry.memoryMb}
                      decimals={1}
                      suffix=" MB"
                      className="font-semibold text-[var(--lp-text)]"
                    />
                  </div>
                )}

                {runState === 'wrong_answer' && (
                  <button
                    type="button"
                    onClick={openTutorWithHint}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-150"
                    style={{
                      backgroundColor:
                        'color-mix(in srgb, var(--lp-warning) 13%, transparent)',
                      borderColor:
                        'color-mix(in srgb, var(--lp-warning) 35%, transparent)',
                      color: 'var(--lp-warning)',
                    }}
                  >
                    <span>Ask AI Tutor to debug</span>
                    <ArrowRight size={12} weight="bold" aria-hidden="true" />
                  </button>
                )}

                {runState === 'compile_error' && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--lp-border)] bg-[var(--lp-bg)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
                  >
                    <ArrowCounterClockwise size={12} weight="duotone" aria-hidden="true" />
                    <span>Reset code</span>
                  </button>
                )}

                {runState === 'custom_code' && (
                  <div className="flex items-center gap-2">
                    <Link
                      to="/signup"
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--lp-cta-bg)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--lp-cta-fg)]"
                    >
                      <span>Sign in / Sign up</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--lp-border)] bg-[var(--lp-bg)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
                    >
                      <span>Restore demo</span>
                    </button>
                  </div>
                )}
              </div>

              {runState === 'compile_error' ? (
                <div
                  className="mt-2.5 rounded-[8px] border px-3 py-2 font-mono text-[11.5px]"
                  style={{
                    backgroundColor:
                      'color-mix(in srgb, var(--lp-danger) 10%, var(--lp-bg))',
                    borderColor:
                      'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
                    color: 'var(--lp-danger)',
                  }}
                >
                  Syntax error: expected valid function body before &apos;{'}'}&apos;
                </div>
              ) : (
                <>
                  {/* Clickable Test Case Pills */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {DEMO_TEST_CASES.map((tc, idx) => {
                      const status = caseStatuses[idx];
                      const isSelected = tc.id === selectedCaseId;
                      const dotColor =
                        status === 'passed'
                          ? 'bg-[var(--lp-success)]'
                          : status === 'failed'
                            ? 'bg-[var(--lp-danger)]'
                            : status === 'running'
                              ? 'bg-[var(--lp-accent)]'
                              : 'bg-[var(--lp-text-muted)] opacity-45';

                      return (
                        <button
                          key={tc.id}
                          type="button"
                          onClick={() => setSelectedCaseId(tc.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border px-2.5 py-1 font-mono text-[11px] transition-colors duration-150 ${
                            isSelected
                              ? 'border-[var(--lp-border-hover)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text)]'
                              : 'border-[var(--lp-border)] bg-[var(--lp-bg)] text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${dotColor}`}
                          />
                          <span>{tc.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Test Case Detail */}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3 py-1.5 font-mono text-[11px]">
                    <span className="text-[var(--lp-text-muted)]">
                      {selectedCase.input}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-[var(--lp-text-secondary)]">
                        Expected:{' '}
                        <span className="text-[var(--lp-text)]">
                          {selectedCase.expected}
                        </span>
                      </span>
                      {selectedCaseStatus === 'failed' && (
                        <span className="font-semibold text-[var(--lp-danger)]">
                          Got: {selectedCase.bugOutput}
                        </span>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
