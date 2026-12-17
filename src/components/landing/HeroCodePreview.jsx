import { useEffect, useRef, useState } from 'react';
import Badge from './Badge';

const CPP_LINES = [
  {
    num: 1,
    tokens: [
      { text: 'bool ', cls: 'text-accent' },
      { text: 'isValid', cls: 'text-text' },
      { text: '(', cls: 'text-text-muted' },
      { text: 'string ', cls: 'text-accent' },
      { text: 's) {', cls: 'text-text' },
    ],
  },
  {
    num: 2,
    tokens: [
      { text: '  stack<', cls: 'text-text' },
      { text: 'char', cls: 'text-accent' },
      { text: '> st;', cls: 'text-text' },
    ],
  },
  {
    num: 3,
    tokens: [
      { text: '  for ', cls: 'text-accent' },
      { text: '(', cls: 'text-text-muted' },
      { text: 'char ', cls: 'text-accent' },
      { text: 'c : s) {', cls: 'text-text' },
    ],
  },
  {
    num: 4,
    tokens: [
      { text: '    if ', cls: 'text-accent' },
      { text: "(c == ", cls: 'text-text' },
      { text: "'('", cls: 'text-success' },
      { text: ') st.push(', cls: 'text-text' },
      { text: "')'", cls: 'text-success' },
      { text: ');', cls: 'text-text-muted' },
    ],
  },
  {
    num: 5,
    tokens: [
      { text: '    else if ', cls: 'text-accent' },
      { text: '(c == ', cls: 'text-text' },
      { text: "'{'", cls: 'text-success' },
      { text: ') st.push(', cls: 'text-text' },
      { text: "'}'", cls: 'text-success' },
      { text: ');', cls: 'text-text-muted' },
    ],
  },
  {
    num: 6,
    tokens: [
      { text: '    else if ', cls: 'text-accent' },
      { text: '(c == ', cls: 'text-text' },
      { text: "'['", cls: 'text-success' },
      { text: ') st.push(', cls: 'text-text' },
      { text: "']'", cls: 'text-success' },
      { text: ');', cls: 'text-text-muted' },
    ],
  },
  {
    num: 7,
    tokens: [
      { text: '    else if ', cls: 'text-accent' },
      { text: '(st.empty() || st.top() != c)', cls: 'text-text' },
    ],
  },
  {
    num: 8,
    tokens: [
      { text: '      return ', cls: 'text-accent' },
      { text: 'false', cls: 'text-success' },
      { text: ';', cls: 'text-text-muted' },
    ],
  },
  {
    num: 9,
    tokens: [{ text: '    else', cls: 'text-accent' }],
  },
  {
    num: 10,
    tokens: [{ text: '      st.pop();', cls: 'text-text' }],
  },
  {
    num: 11,
    tokens: [{ text: '  }', cls: 'text-text-muted' }],
  },
  {
    num: 12,
    tokens: [
      { text: '  return ', cls: 'text-accent' },
      { text: 'st.empty();', cls: 'text-text' },
    ],
  },
  {
    num: 13,
    tokens: [{ text: '}', cls: 'text-text-muted' }],
  },
];

const LINE_TOTALS = CPP_LINES.map((line) =>
  line.tokens.reduce((sum, tok) => sum + tok.text.length, 0),
);
const TOTAL_CHARS = LINE_TOTALS.reduce((sum, n) => sum + n, 0);

const TYPING_DURATION_MS = 3500;
const COMPILING_DURATION_MS = 1000;
const ACCEPTED_DURATION_MS = 2800;
const RESET_PAUSE_MS = 400;

export default function HeroCodePreview() {
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [stage, setStage] = useState(() =>
    reducedMotion ? 'accepted' : 'typing',
  );
  const [typedChars, setTypedChars] = useState(() =>
    reducedMotion ? TOTAL_CHARS : 0,
  );

  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const clearTimers = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    if (reducedMotion) {
      clearTimers();
      setStage('accepted');
      setTypedChars(TOTAL_CHARS);
      return undefined;
    }

    let cancelled = false;

    const runCycle = () => {
      if (cancelled) return;
      clearTimers();
      setStage('typing');
      setTypedChars(0);

      const tickMs = 25;
      const totalTicks = Math.floor(TYPING_DURATION_MS / tickMs);
      let tick = 0;

      intervalRef.current = setInterval(() => {
        if (cancelled) return;
        tick += 1;
        const nextChars = Math.min(
          TOTAL_CHARS,
          Math.ceil((tick / totalTicks) * TOTAL_CHARS),
        );
        setTypedChars(nextChars);

        if (tick >= totalTicks || nextChars >= TOTAL_CHARS) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          setTypedChars(TOTAL_CHARS);
          setStage('compiling');

          timeoutRef.current = setTimeout(() => {
            if (cancelled) return;
            setStage('accepted');

            timeoutRef.current = setTimeout(() => {
              if (cancelled) return;
              setStage('reset');
              setTypedChars(0);

              timeoutRef.current = setTimeout(() => {
                if (!cancelled) runCycle();
              }, RESET_PAUSE_MS);
            }, ACCEPTED_DURATION_MS);
          }, COMPILING_DURATION_MS);
        }
      }, tickMs);
    };

    runCycle();

    return () => {
      cancelled = true;
      clearTimers();
    };
  }, [reducedMotion]);

  let remaining = typedChars;
  let activeLineIndex = 0;
  for (let i = 0; i < LINE_TOTALS.length; i++) {
    if (typedChars >= LINE_TOTALS.slice(0, i + 1).reduce((a, b) => a + b, 0)) {
      activeLineIndex = Math.min(i + 1, LINE_TOTALS.length - 1);
    }
  }

  return (
    <div
      data-nexcode-theme="dark"
      className="group nexcode-code-window overflow-hidden rounded-[10px] border border-[#1e2e42] bg-[#0f1926] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      aria-label="Animated C++ Valid Parentheses code preview running on Judge0 CE"
    >
      {/* Top Bar */}
      <div className="flex h-[38px] items-center justify-between border-b border-border bg-surface px-4">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#475569] transition-colors duration-150 ease-out group-hover:bg-[#ff5f56]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#475569] transition-colors duration-150 ease-out group-hover:bg-[#ffbd2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#475569] transition-colors duration-150 ease-out group-hover:bg-[#27c93f]" />
        </div>
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs text-text-muted">
            validParentheses.cpp
          </span>
          <Badge variant="neutral" uppercase={false}>
            C++
          </Badge>
        </div>
      </div>

      {/* Code Body (fixed min-height prevents layout shift while typing) */}
      <div className="min-h-[312px] overflow-x-auto bg-bg px-4 py-4">
        <pre className="m-0 font-mono text-[12px] leading-[1.65] md:text-[13px]">
          <code>
            {CPP_LINES.map((line, lineIdx) => {
              const lineLen = LINE_TOTALS[lineIdx];
              const charsForThisLine = Math.max(0, Math.min(lineLen, remaining));
              remaining -= charsForThisLine;

              const isVisible =
                stage !== 'reset' &&
                (charsForThisLine > 0 || (stage === 'typing' && lineIdx === activeLineIndex));

              let tokRemaining = charsForThisLine;

              return (
                <div key={line.num} className="flex whitespace-pre">
                  <span
                    aria-hidden="true"
                    className="mr-4 inline-block w-5 shrink-0 select-none text-right tabular-nums text-text-subtle"
                  >
                    {line.num}
                  </span>
                  <span className="min-h-[1.65em]">
                    {isVisible &&
                      line.tokens.map((tok, tokIdx) => {
                        if (tokRemaining <= 0) return null;
                        const slice = tok.text.slice(0, tokRemaining);
                        tokRemaining -= slice.length;
                        return (
                          <span key={tokIdx} className={tok.cls}>
                            {slice}
                          </span>
                        );
                      })}
                    {stage === 'typing' && lineIdx === activeLineIndex && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-[14px] w-[7px] animate-pulse bg-accent align-middle"
                      />
                    )}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>

      {/* Bottom Status Bar */}
      <div className="flex h-[40px] items-center border-t border-border bg-[#0b1420] px-4 font-mono text-xs tabular-nums">
        {stage === 'typing' && (
          <span className="text-text-muted">&gt; Writing solution...</span>
        )}
        {stage === 'compiling' && (
          <span className="text-accent">&gt; Running on Judge0 CE...</span>
        )}
        {stage === 'accepted' && (
          <span className="text-success">
            &gt; Accepted &middot; 3/3 test cases passed &middot; 8 ms
          </span>
        )}
        {stage === 'reset' && (
          <span className="text-text-subtle">&gt; Ready</span>
        )}
      </div>
    </div>
  );
}
