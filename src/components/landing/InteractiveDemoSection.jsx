import { useEffect, useRef, useState } from 'react';
import {
  BotMessageSquare,
  CheckCircle2,
  Loader2,
  Play,
  RotateCcw,
  Send,
} from 'lucide-react';
import {
  DEMO_AI_PROMPT,
  DEMO_LANGUAGE_OPTIONS,
  DEMO_LANGUAGES,
  DEMO_PROBLEM,
  DEMO_TEST_CASES,
} from '../../data/landingDemoData';
import Badge from './Badge';
import Button from './Button';
import Reveal from './Reveal';
import Section from './Section';

const HIGHLIGHTED_LINES = new Set([5, 6]);

export default function InteractiveDemoSection() {
  const [languageId, setLanguageId] = useState('cpp');
  const [runStatus, setRunStatus] = useState('idle'); // 'idle' | 'running' | 'ranVisible' | 'judging' | 'accepted'
  const [activeTab, setActiveTab] = useState('cases'); // 'cases' | 'result'
  const [aiStatus, setAiStatus] = useState('idle'); // 'idle' | 'streaming' | 'done'
  const [revealedWordCount, setRevealedWordCount] = useState(0);

  const runTimerRef = useRef(null);
  const aiTimerRef = useRef(null);

  const currentLang = DEMO_LANGUAGES[languageId] || DEMO_LANGUAGES.cpp;
  const hintWords = currentLang.aiHint.split(' ');

  const clearRunTimer = () => {
    if (runTimerRef.current) {
      clearTimeout(runTimerRef.current);
      runTimerRef.current = null;
    }
  };

  const clearAiTimer = () => {
    if (aiTimerRef.current) {
      clearInterval(aiTimerRef.current);
      clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearRunTimer();
      clearAiTimer();
    };
  }, []);

  const isBusy = runStatus === 'running' || runStatus === 'judging';
  const showAiLineHighlight = aiStatus === 'streaming' || aiStatus === 'done';

  const handleLanguageChange = (nextLangId) => {
    if (nextLangId === languageId) return;
    clearRunTimer();
    clearAiTimer();
    setLanguageId(nextLangId);
    setRunStatus('idle');
    setActiveTab('cases');
    setAiStatus('idle');
    setRevealedWordCount(0);
  };

  const handleRun = () => {
    clearRunTimer();
    setRunStatus('running');
    setActiveTab('cases');
    runTimerRef.current = setTimeout(() => {
      setRunStatus('ranVisible');
      runTimerRef.current = null;
    }, 500);
  };

  const handleSubmit = () => {
    clearRunTimer();
    setRunStatus('judging');
    setActiveTab('result');
    runTimerRef.current = setTimeout(() => {
      setRunStatus('accepted');
      runTimerRef.current = null;
    }, 700);
  };

  const handleAskAi = () => {
    clearAiTimer();
    const words = (DEMO_LANGUAGES[languageId] || DEMO_LANGUAGES.cpp).aiHint.split(' ');
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setRevealedWordCount(words.length);
      setAiStatus('done');
      return;
    }

    setAiStatus('streaming');
    setRevealedWordCount(0);

    const totalWords = words.length;
    const stepMs = 30;
    const wordsPerTick = Math.max(1, Math.ceil(totalWords / (600 / stepMs)));
    let current = 0;

    aiTimerRef.current = setInterval(() => {
      current = Math.min(totalWords, current + wordsPerTick);
      setRevealedWordCount(current);
      if (current >= totalWords) {
        clearAiTimer();
        setAiStatus('done');
      }
    }, stepMs);
  };

  const handleReset = () => {
    clearRunTimer();
    clearAiTimer();
    setRunStatus('idle');
    setActiveTab('cases');
    setAiStatus('idle');
    setRevealedWordCount(0);
  };

  const handleDemoKeyDown = (event) => {
    if (isBusy || event.key !== 'Enter') return;
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      handleRun();
    } else if (event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const getCaseBadge = (testCase) => {
    if (runStatus === 'accepted') {
      return <Badge variant="success">Passed</Badge>;
    }
    if (runStatus === 'ranVisible') {
      if (testCase.hidden) {
        return <Badge variant="neutral">Hidden until submit</Badge>;
      }
      return <Badge variant="success">Passed</Badge>;
    }
    return <Badge variant="neutral">Pending</Badge>;
  };

  const displayedHint = hintWords.slice(0, revealedWordCount).join(' ');

  return (
    <Section
      id="demo"
      eyebrow="INTERACTIVE PREVIEW"
      title="Try a simulated submission right here."
      subtitle="No login required. Run the visible cases, submit against the hidden edge case, and see how the AI tutor gives a hint instead of a spoiler."
      className="border-t border-border/60"
    >
      <Reveal className="relative">
        <div
          aria-hidden="true"
          className="nexcode-code-backlight pointer-events-none absolute -inset-6 -z-10"
        />
        <div
          tabIndex={-1}
          onKeyDown={handleDemoKeyDown}
          className="group nexcode-code-window overflow-hidden rounded-[10px] border border-border bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus:outline-none"
        >
          {/* macOS Window Chrome Top Bar */}
          <div className="flex h-10 items-center justify-between gap-3 border-b border-border bg-surface-elevated px-4">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#475569] transition-colors duration-150 ease-out group-hover:bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#475569] transition-colors duration-150 ease-out group-hover:bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#475569] transition-colors duration-150 ease-out group-hover:bg-[#27c93f]" />
            </div>

            <div className="hidden rounded-[4px] border border-border bg-bg px-3 py-0.5 font-mono text-[11px] text-text-muted sm:inline-block">
              nexcode / problems / two-sum
            </div>

            <span className="rounded-[4px] border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-text-muted">
              Local simulation
            </span>
          </div>

          {/* IDE Action Bar */}
          <div className="flex flex-col gap-3 border-b border-border bg-surface px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display text-sm font-semibold text-text">
                {DEMO_PROBLEM.title}
              </span>
              <Badge variant="success" uppercase={false}>
                {DEMO_PROBLEM.difficulty}
              </Badge>

              <div
                role="group"
                aria-label="Select programming language"
                className="inline-flex items-center rounded-[6px] border border-border bg-bg p-0.5"
              >
                {DEMO_LANGUAGE_OPTIONS.map((option) => {
                  const isSelected = option.id === languageId;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleLanguageChange(option.id)}
                      aria-pressed={isSelected}
                      className={`cursor-pointer rounded-[4px] px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-150 ease-out ${
                        isSelected
                          ? 'bg-surface-elevated text-accent'
                          : 'text-text-muted hover:text-text'
                      }`}
                    >
                      {option.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleRun}
                disabled={isBusy}
              >
                {runStatus === 'running' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Run</span>
                <kbd className="hidden items-center rounded-[4px] border border-border border-b-2 bg-bg px-1.5 py-0.5 font-mono text-[10px] leading-none text-text-muted lg:inline-flex">
                  Ctrl+Enter
                </kbd>
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={handleSubmit}
                disabled={isBusy}
              >
                {runStatus === 'judging' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Submit</span>
                <kbd className="hidden items-center rounded-[4px] border border-accent-fg/30 border-b-2 bg-accent-fg/15 px-1.5 py-0.5 font-mono text-[10px] leading-none text-accent-fg lg:inline-flex">
                  Shift+Enter
                </kbd>
              </Button>

              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </div>
          </div>

          {/* Split Workspace: 55% Left / 45% Right on Desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-[55fr_45fr]">
            {/* Left Panel: Permanently Dark Code Editor + Adaptive Test Cases Tray */}
            <div className="min-w-0 border-b border-border lg:border-r lg:border-b-0">
              <div
                data-nexcode-theme="dark"
                className="border-b border-[#1e2e42] bg-[#0f1926] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              >
                {/* Filename Tab */}
                <div className="flex h-9 items-center justify-between border-b border-[#1e2e42] bg-[#0b1420] px-4">
                  <span className="font-mono text-xs font-medium text-[#f2f1ec]">
                    {currentLang.fileName}
                  </span>
                  <span className="font-mono text-[11px] text-[#94a3b8]">
                    {currentLang.label}
                  </span>
                </div>

                {/* Code Block */}
                <div className="overflow-x-auto py-4">
                  <pre className="m-0 font-mono text-[12px] leading-[1.65] md:text-[13px]">
                    <code>
                      {currentLang.lines.map((line) => {
                        const isHighlighted =
                          showAiLineHighlight && HIGHLIGHTED_LINES.has(line.num);

                        return (
                          <div
                            key={line.num}
                            className={`flex whitespace-pre border-l-2 px-4 transition-colors duration-200 ${
                              isHighlighted
                                ? 'border-[#2ac7df] bg-[rgba(42,199,223,0.12)]'
                                : 'border-transparent'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`mr-5 inline-block w-5 shrink-0 select-none text-right tabular-nums ${
                                isHighlighted ? 'text-accent' : 'text-text-subtle'
                              }`}
                            >
                              {line.num}
                            </span>
                            <span>
                              {line.tokens.map((tok, i) => (
                                <span key={i} className={tok.cls}>
                                  {tok.text}
                                </span>
                              ))}
                            </span>
                          </div>
                        );
                      })}
                    </code>
                  </pre>
                </div>
              </div>

              {/* Test Cases & Submission Result Tray */}
              <div className="bg-surface">
                <div
                  role="tablist"
                  aria-label="Execution output tabs"
                  className="flex items-center gap-6 border-b border-border px-4"
                >
                  <button
                    type="button"
                    role="tab"
                    id="demo-tab-cases"
                    aria-selected={activeTab === 'cases'}
                    aria-controls="demo-panel-cases"
                    onClick={() => setActiveTab('cases')}
                    className={`cursor-pointer border-b-2 py-2.5 font-sans text-xs font-medium transition-colors duration-200 ${
                      activeTab === 'cases'
                        ? 'border-accent text-text'
                        : 'border-transparent text-text-muted hover:text-text'
                    }`}
                  >
                    Test Cases
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="demo-tab-result"
                    aria-selected={activeTab === 'result'}
                    aria-controls="demo-panel-result"
                    onClick={() => setActiveTab('result')}
                    className={`cursor-pointer border-b-2 py-2.5 font-sans text-xs font-medium transition-colors duration-200 ${
                      activeTab === 'result'
                        ? 'border-accent text-text'
                        : 'border-transparent text-text-muted hover:text-text'
                    }`}
                  >
                    Submission Result
                  </button>
                </div>

                <div className="p-4" aria-live="polite">
                  {activeTab === 'cases' ? (
                    <div
                      id="demo-panel-cases"
                      role="tabpanel"
                      aria-labelledby="demo-tab-cases"
                      className="space-y-3"
                    >
                      {runStatus === 'idle' && (
                        <p className="font-mono text-xs text-text-muted">
                          Click Run or Submit to simulate Judge0 CE execution.
                        </p>
                      )}
                      {runStatus === 'running' && (
                        <p className="flex items-center gap-2 font-mono text-xs text-accent">
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Running tests...</span>
                        </p>
                      )}
                      {runStatus === 'judging' && (
                        <p className="flex items-center gap-2 font-mono text-xs text-accent">
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Judging hidden cases...</span>
                        </p>
                      )}

                      <div className="space-y-2">
                        {DEMO_TEST_CASES.map((tc) => (
                          <div
                            key={tc.id}
                            className="flex flex-col gap-2 rounded-[6px] border border-border bg-bg px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0 font-mono text-xs">
                              <span className="font-medium text-text">
                                {tc.label}:
                              </span>{' '}
                              <span className="text-text-muted">{tc.input}</span>
                            </div>
                            <div className="shrink-0">{getCaseBadge(tc)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div
                      id="demo-panel-result"
                      role="tabpanel"
                      aria-labelledby="demo-tab-result"
                      className="space-y-3"
                    >
                      {runStatus === 'judging' && (
                        <p className="flex items-center gap-2 font-mono text-xs text-accent">
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Judging hidden cases...</span>
                        </p>
                      )}

                      {runStatus === 'accepted' ? (
                        <div className="space-y-3">
                          <div className="flex items-start gap-2.5 rounded-[6px] border border-success/25 bg-success/12 px-3.5 py-3 text-success">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <p className="font-mono text-xs leading-[1.5] tabular-nums">
                              {currentLang.telemetry.banner}
                            </p>
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <div className="rounded-[6px] border border-border bg-bg px-3 py-2">
                              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-text-muted">
                                Runtime
                              </div>
                              <div className="mt-0.5 font-mono text-xs tabular-nums text-text">
                                {currentLang.telemetry.runtime}
                              </div>
                            </div>
                            <div className="rounded-[6px] border border-border bg-bg px-3 py-2">
                              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-text-muted">
                                Memory
                              </div>
                              <div className="mt-0.5 font-mono text-xs tabular-nums text-text">
                                {currentLang.telemetry.memory}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        runStatus !== 'judging' && (
                          <p className="font-mono text-xs text-text-muted">
                            Click Submit to run against all visible and hidden
                            test cases.
                          </p>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Panel: AI Tutor */}
            <div className="flex min-w-0 flex-col justify-between gap-4 bg-surface p-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BotMessageSquare
                      className="h-4 w-4 text-accent"
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-base font-semibold text-text">
                      AI DSA Tutor
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-text-muted">
                    {currentLang.aiContext}
                  </span>
                </div>

                <div className="rounded-[8px] border border-border bg-bg p-4">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted">
                    Student prompt
                  </p>
                  <p className="mt-2 text-[14px] leading-[1.6] text-text">
                    {DEMO_AI_PROMPT}
                  </p>
                </div>

                <div
                  aria-live="polite"
                  className="min-h-[168px] rounded-[8px] border border-border bg-bg p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-accent">
                      Socratic hint
                    </p>
                    {aiStatus === 'done' && (
                      <Badge variant="success">Hint received</Badge>
                    )}
                    {aiStatus === 'streaming' && (
                      <span className="font-mono text-[11px] text-text-muted">
                        {currentLang.streamingLabel}
                      </span>
                    )}
                  </div>

                  {aiStatus === 'idle' ? (
                    <p className="mt-3 text-[14px] leading-[1.6] text-text-muted">
                      Click Ask AI tutor below to see how Nexcode highlights the
                      exact lines and guides you through the duplicate-index
                      edge case.
                    </p>
                  ) : (
                    <p className="mt-3 text-[14px] leading-[1.65] text-text">
                      {displayedHint}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="font-mono text-[11px] text-text-muted">
                  Simulated tutor response
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleAskAi}
                  disabled={aiStatus === 'streaming'}
                >
                  <BotMessageSquare
                    className="h-3.5 w-3.5 text-accent"
                    aria-hidden="true"
                  />
                  <span>{aiStatus === 'done' ? 'Replay hint' : 'Ask AI tutor'}</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
