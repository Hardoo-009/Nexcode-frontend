import Editor from '@monaco-editor/react';
import {
  AlertCircle,
  Film,
  Loader2,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { logoutUser } from '../authSlice';
import AppNavbar from '../components/app/AppNavbar';
import ChatAi from '../components/chatAi';
import Editorial from '../components/Editorial';
import Badge from '../components/landing/Badge';
import Button from '../components/landing/Button';
import ProblemWorkspaceSkeleton from '../components/problem/ProblemWorkspaceSkeleton';
import ResultPanel from '../components/problem/ResultPanel';
import SolutionsPanel from '../components/problem/SolutionsPanel';
import TestcasePanel from '../components/problem/TestcasePanel';
import DifficultyBadge from '../components/problems/DifficultyBadge';
import SubmissionHistory from '../components/SubmissionHistory';
import useTheme from '../hooks/useTheme';
import axiosClient from '../utils/axiosClient';

function normalizeTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) {
    return tags.map((t) => String(t).trim()).filter(Boolean);
  }
  return String(tags)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

const LEFT_TABS = [
  { id: 'description', label: 'Description' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'submissions', label: 'Submissions' },
  { id: 'chatAI', label: 'AI Tutor' },
];

const RIGHT_TABS = [
  { id: 'code', label: 'Code' },
  { id: 'testcase', label: 'Testcase' },
  { id: 'result', label: 'Result' },
];

const ProblemPage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { theme } = useTheme();
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [problemError, setProblemError] = useState(false);
  const [fetchRetryKey, setFetchRetryKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('code');
  const [mobilePane, setMobilePane] = useState('problem');
  const [submissionsRefreshKey, setSubmissionsRefreshKey] = useState(0);
  const editorRef = useRef(null);
  const selectedLanguageRef = useRef(selectedLanguage);
  let { problemId } = useParams();

  useEffect(() => {
    selectedLanguageRef.current = selectedLanguage;
  }, [selectedLanguage]);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  // Fetch problem data
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await axiosClient.get(
          `/problem/problemById/${problemId}`,
        );
        if (cancelled) return;
        const initialCode = response.data.starterCode.find(
          (sc) => sc.language === selectedLanguageRef.current,
        )?.boilerplateCode;
        setProblem(response.data);
        setCode(initialCode || '');
        setProblemError(false);
      } catch (error) {
        console.error('Error fetching problem:', error);
        if (!cancelled) {
          setProblemError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [problemId, fetchRetryKey]);

  const handleRetryFetch = () => {
    setLoading(true);
    setProblemError(false);
    setFetchRetryKey((prev) => prev + 1);
  };

  // Update code when language changes
  useEffect(() => {
    if (problem) {
      const initialCode = problem.starterCode.find(
        (sc) => sc.language === selectedLanguage,
      )?.boilerplateCode;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCode(initialCode);
    }
  }, [selectedLanguage, problem]);

  const handleEditorChange = (value) => {
    setCode(value || '');
  };

  const handleEditorBeforeMount = (monaco) => {
    monaco.editor.defineTheme('nexcode-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '0b7485' },
        { token: 'type', foreground: '0369a1' },
        { token: 'string', foreground: '15803d' },
        { token: 'number', foreground: 'b45309' },
        { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
        { token: 'entity.name.function', foreground: '1d4ed8' },
        { token: 'support.function', foreground: '1d4ed8' },
      ],
      colors: {
        'editor.background': '#fafbfd',
        'editorGutter.background': '#f4f7fa',
        'editor.foreground': '#1e293b',
        'editor.lineHighlightBackground': '#edf2f7',
        'editorLineNumber.foreground': '#94a3b8',
        'editorLineNumber.activeForeground': '#0f172a',
        'editor.selectionBackground': '#bae6fd',
        'editorCursor.foreground': '#0b7485',
      },
    });

    monaco.editor.defineTheme('nexcode-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '2ac7df' },
        { token: 'type', foreground: '7dd3fc' },
        { token: 'string', foreground: '6ee7b7' },
        { token: 'number', foreground: 'fbbf24' },
        { token: 'comment', foreground: '5c708a', fontStyle: 'italic' },
        { token: 'entity.name.function', foreground: '93c5fd' },
        { token: 'support.function', foreground: '93c5fd' },
      ],
      colors: {
        'editor.background': '#0a111c',
        'editorGutter.background': '#080e17',
        'editor.foreground': '#e2e8f0',
        'editor.lineHighlightBackground': '#132033',
        'editorLineNumber.foreground': '#475c77',
        'editorLineNumber.activeForeground': '#94a3b8',
        'editor.selectionBackground': '#1e3a54',
        'editorCursor.foreground': '#2ac7df',
      },
    });
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const handleApplyCode = (generatedCode) => {
    setCode(generatedCode);

    if (editorRef.current) {
      editorRef.current.setValue(generatedCode);
    }

    setActiveRightTab('code');
    setMobilePane('code');
  };

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
  };

  const handleRun = async () => {
    setRunning(true);
    setRunResult(null);
    setActiveRightTab('testcase');

    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage,
      });

      setRunResult(response.data);
    } catch (error) {
      console.error('Error running code:', error);
      const serverMsg =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string'
          ? error.response.data
          : null);
      setRunResult({
        success: false,
        error:
          serverMsg ||
          'Unable to run code. Check your connection and try again.',
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    setSubmitting(true);
    setSubmitResult(null);
    setActiveRightTab('result');

    try {
      const response = await axiosClient.post(
        `/submission/submit/${problemId}`,
        {
          code: code,
          language: selectedLanguage,
        },
      );

      setSubmitResult(response.data);
      setSubmissionsRefreshKey((prev) => prev + 1);
    } catch (error) {
      console.error('Error submitting code:', error);
      const serverMsg =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string'
          ? error.response.data
          : null);
      setSubmitResult({
        accepted: false,
        error:
          serverMsg ||
          'Unable to submit code. Check your connection and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const isExecuting = running || submitting;

  const getLanguageForMonaco = (lang) => {
    switch (lang) {
      case 'javascript':
        return 'javascript';
      case 'java':
        return 'java';
      case 'cpp':
        return 'cpp';
      default:
        return 'javascript';
    }
  };

  if (loading && !problem) {
    return (
      <div className="flex min-h-screen flex-col bg-bg text-text">
        <AppNavbar
          user={user}
          onLogout={handleLogout}
          fullWidth
          compact
          backTo="/problems"
          backLabel="All Problems"
        />
        <ProblemWorkspaceSkeleton />
      </div>
    );
  }

  if (problemError || !problem) {
    return (
      <div className="flex min-h-screen flex-col bg-bg text-text">
        <AppNavbar
          user={user}
          onLogout={handleLogout}
          fullWidth
          compact
          backTo="/problems"
          backLabel="All Problems"
        />
        <main className="flex flex-1 items-center justify-center p-5">
          <div
            role="alert"
            aria-live="assertive"
            className="w-full max-w-[440px] rounded-[8px] border border-danger/30 bg-danger/12 p-6 text-center md:p-8"
          >
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-danger/30 bg-bg text-danger">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-[20px] font-semibold text-text">
              Unable to load problem.
            </h1>
            <p className="mt-1.5 text-[14px] leading-[1.6] text-text-muted">
              Check your connection or return to the problem list.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleRetryFetch}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try again</span>
              </Button>
              <Button to="/problems" variant="primary" size="md">
                Back to All Problems
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#060b12] text-text lg:h-screen lg:overflow-hidden [[data-nexcode-theme='light']_&]:bg-[#eef2f6]">
      <AppNavbar
        user={user}
        onLogout={handleLogout}
        fullWidth
        compact
        backTo="/problems"
        backLabel="All Problems"
        breadcrumb={problem?.title}
      />

      {/* Mobile / Tablet Pane Switcher (< 1024px) */}
      <div
        role="tablist"
        aria-label="Workspace panes"
        className="flex h-11 shrink-0 items-center gap-2 border-b border-[#1e2d40] bg-[#111c2b] px-4 lg:hidden [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#f8fafc]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'problem'}
          onClick={() => setMobilePane('problem')}
          className={`flex-1 cursor-pointer rounded-[6px] py-1.5 text-xs font-medium transition-colors duration-150 ease-out ${
            mobilePane === 'problem'
              ? 'bg-surface-elevated text-accent border border-border [[data-nexcode-theme=\'light\']_&]:bg-[#ffffff]'
              : 'text-text-muted hover:text-text border border-transparent'
          }`}
        >
          Problem
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'code'}
          onClick={() => setMobilePane('code')}
          className={`flex-1 cursor-pointer rounded-[6px] py-1.5 text-xs font-medium transition-colors duration-150 ease-out ${
            mobilePane === 'code'
              ? 'bg-surface-elevated text-accent border border-border [[data-nexcode-theme=\'light\']_&]:bg-[#ffffff]'
              : 'text-text-muted hover:text-text border border-transparent'
          }`}
        >
          Code
        </button>
      </div>

      {/* 3-Tier Framed Split Workspace (Layer 0 Canvas) */}
      <div className="flex flex-1 min-h-0 flex-col gap-2 bg-[#060b12] p-2 lg:h-[calc(100vh-52px)] lg:flex-none lg:flex-row lg:overflow-hidden [[data-nexcode-theme='light']_&]:bg-[#eef2f6]">
        {/* Left Pane (Layer 1 Floating Card) */}
        <div
          className={`${
            mobilePane === 'problem' ? 'flex' : 'hidden'
          } min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-[#1e2d40] bg-[#0d1520] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] lg:flex lg:w-[46%] lg:flex-none [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#ffffff] [[data-nexcode-theme='light']_&]:shadow-[0_1px_3px_rgba(15,23,42,0.04)]`}
        >
          {/* Left Tabs (Layer 2 Surface) */}
          <div
            role="tablist"
            aria-label="Problem sections"
            className="flex h-[42px] shrink-0 items-center gap-1 overflow-x-auto border-b border-[#1e2d40] bg-[#111c2b] px-3 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#f8fafc]"
          >
            {LEFT_TABS.map((tab) => {
              const isActive = activeLeftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveLeftTab(tab.id)}
                  className={`inline-flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-b-2 px-3 text-[13px] font-medium transition-colors duration-150 ease-out ${
                    isActive
                      ? 'border-accent text-text'
                      : 'border-transparent text-text-muted hover:text-text'
                  }`}
                >
                  {tab.id === 'chatAI' && (
                    <Sparkles
                      className={`h-3.5 w-3.5 ${
                        isActive ? 'text-accent' : 'text-text-muted'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Left Content */}
          <div
            className={`flex-1 min-h-0 ${
              activeLeftTab === 'chatAI'
                ? 'overflow-hidden p-0'
                : 'overflow-y-auto p-5 md:p-6'
            }`}
          >
          {problem && (
            <>
              {activeLeftTab === 'description' && (
                <div>
                  <div className="border-b border-border pb-5">
                    <h1 className="font-display text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-text md:text-[24px]">
                      {problem.title}
                    </h1>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <DifficultyBadge difficulty={problem.difficulty} />
                      {normalizeTags(problem.tags).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-[4px] border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="py-5">
                    <div className="whitespace-pre-line font-sans text-[15px] leading-[1.7] text-text">
                      {problem.description}
                    </div>
                  </div>

                  {problem.visibleTestCases?.length > 0 && (
                    <div className="pt-2">
                      <h2 className="mb-3 font-display text-[15px] font-semibold text-text">
                        Examples
                      </h2>
                      <div className="space-y-3">
                        {problem.visibleTestCases.map((example, index) => (
                          <div
                            key={index}
                            className="rounded-[8px] border border-border bg-surface p-4"
                          >
                            <p className="mb-2.5 font-mono text-xs font-medium uppercase tracking-[0.06em] text-text-muted">
                              Example {index + 1}
                            </p>
                            <div className="space-y-1.5 font-mono text-[13px] leading-[1.6]">
                              <div className="break-words">
                                <span className="text-text-muted">Input: </span>
                                <span className="text-text">
                                  {example.input}
                                </span>
                              </div>
                              <div className="break-words">
                                <span className="text-text-muted">
                                  Output:{' '}
                                </span>
                                <span className="text-text">
                                  {example.output}
                                </span>
                              </div>
                              {example.explanation && (
                                <p className="pt-1 font-sans text-[13.5px] leading-[1.6] text-text-muted">
                                  <span className="font-medium text-text">
                                    Explanation:{' '}
                                  </span>
                                  {example.explanation}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeLeftTab === 'editorial' && (
                <div>
                  <div className="mb-4 flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-[18px] font-semibold text-text">
                      Editorial
                    </h2>
                    <Badge variant="neutral" uppercase={false}>
                      Video walkthrough
                    </Badge>
                  </div>

                  {problem.secureUrl &&
                  problem.thumbnailUrl &&
                  problem.duration ? (
                    <Editorial
                      secureUrl={problem.secureUrl}
                      thumbnailUrl={problem.thumbnailUrl}
                      duration={problem.duration}
                    />
                  ) : (
                    <div className="rounded-[8px] border border-border bg-surface p-8 text-center">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-border bg-bg text-text-muted">
                        <Film className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 font-display text-[17px] font-semibold text-text">
                        No video editorial yet.
                      </h3>
                      <p className="mx-auto mt-1.5 max-w-[380px] text-[14px] leading-[1.6] text-text-muted">
                        A walkthrough video for this problem has not been
                        uploaded. Check the reference solution or ask the AI
                        Tutor for a hint while you work through it.
                      </p>
                      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setActiveLeftTab('solutions')}
                        >
                          View Solutions
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setActiveLeftTab('chatAI')}
                        >
                          Ask AI Tutor
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeLeftTab === 'solutions' && (
                <SolutionsPanel
                  key={problem?._id}
                  problemTitle={problem?.title}
                  solutions={problem.referenceSolution}
                />
              )}

              {activeLeftTab === 'submissions' && (
                <SubmissionHistory
                  problemId={problemId}
                  refreshKey={submissionsRefreshKey}
                />
              )}
            </>
          )}
          {/* AI Chat - kept mounted during tab switching */}
          <div
            className={`h-full min-h-0 flex-col overflow-hidden ${
              activeLeftTab === 'chatAI' ? 'flex' : 'hidden'
            }`}
          >
            {problem && (
              <ChatAi
                problem={problem}
                code={code}
                language={selectedLanguage}
                onApplyCode={handleApplyCode}
              />
            )}
          </div>
        </div>
      </div>

      {/* Right Pane (Layer 1 Floating Card) */}
      <div
        className={`${
          mobilePane === 'code' ? 'flex' : 'hidden'
        } min-h-[calc(100vh-52px-44px-16px)] min-w-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-[#1e2d40] bg-[#0d1520] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] lg:flex lg:min-h-0 lg:w-[54%] lg:flex-none [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#ffffff] [[data-nexcode-theme='light']_&]:shadow-[0_1px_3px_rgba(15,23,42,0.04)]`}
      >
        {/* Right Tabs (Layer 2 Surface) */}
        <div
          role="tablist"
          aria-label="Editor and execution views"
          className="flex h-[42px] shrink-0 items-center gap-1 border-b border-[#1e2d40] bg-[#111c2b] px-3 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#f8fafc]"
        >
          {RIGHT_TABS.map((tab) => {
            const isActive = activeRightTab === tab.id;
            const dotClass =
              tab.id === 'testcase' && runResult
                ? runResult.success
                  ? 'bg-success'
                  : 'bg-danger'
                : tab.id === 'result' && submitResult
                  ? submitResult.accepted
                    ? 'bg-success'
                    : 'bg-danger'
                  : null;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveRightTab(tab.id)}
                className={`inline-flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-b-2 px-3 text-[13px] font-medium transition-colors duration-150 ease-out ${
                  isActive
                    ? 'border-accent text-text'
                    : 'border-transparent text-text-muted hover:text-text'
                }`}
              >
                <span>{tab.label}</span>
                {dotClass && (
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${dotClass}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Content */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div
            className={
              activeRightTab === 'code'
                ? 'flex-1 min-h-[420px] lg:min-h-0 flex flex-col overflow-hidden'
                : 'hidden'
            }
          >
              {/* Editor Toolbar (Layer 2 Surface) */}
              <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-[#1e2d40] bg-[#111c2b] px-3 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#f8fafc]">
                <div
                  role="group"
                  aria-label="Select programming language"
                  className="inline-flex items-center rounded-[6px] border border-border bg-bg p-0.5 [[data-nexcode-theme='light']_&]:bg-[#eef2f6]"
                >
                  {['javascript', 'java', 'cpp'].map((lang) => {
                    const isSelected = selectedLanguage === lang;
                    const label =
                      lang === 'cpp'
                        ? 'C++'
                        : lang === 'javascript'
                          ? 'JavaScript'
                          : 'Java';
                    return (
                      <button
                        key={lang}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleLanguageChange(lang)}
                        className={`cursor-pointer rounded-[4px] px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-150 ease-out ${
                          isSelected
                            ? 'bg-surface-elevated text-accent [[data-nexcode-theme=\'light\']_&]:bg-[#ffffff]'
                            : 'text-text-muted hover:text-text'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <span className="font-mono text-[11px] text-text-muted">
                  Judge0 CE
                </span>
              </div>

              {/* Harmonized Monaco Editor Surface */}
              <div
                className={`flex-1 min-h-0 ${
                  theme === 'light' ? 'bg-[#fafbfd]' : 'bg-[#0a111c]'
                }`}
              >
                <Editor
                  height="100%"
                  language={getLanguageForMonaco(selectedLanguage)}
                  value={code}
                  beforeMount={handleEditorBeforeMount}
                  onChange={handleEditorChange}
                  onMount={handleEditorDidMount}
                  theme={theme === 'light' ? 'nexcode-light' : 'nexcode-dark'}
                  options={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 13.5,
                    lineHeight: 22,
                    fontLigatures: false,
                    minimap: { enabled: false },
                    padding: { top: 14, bottom: 14 },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 2,
                    insertSpaces: true,
                    wordWrap: 'on',
                    lineNumbers: 'on',
                    glyphMargin: false,
                    folding: true,
                    lineDecorationsWidth: 10,
                    lineNumbersMinChars: 3,
                    renderLineHighlight: 'line',
                    smoothScrolling: true,
                    selectOnLineNumbers: true,
                    roundedSelection: false,
                    readOnly: false,
                    cursorStyle: 'line',
                    mouseWheelZoom: true,
                  }}
                />
              </div>
            </div>

          {activeRightTab === 'testcase' && (
            <TestcasePanel
              visibleTestCases={problem?.visibleTestCases}
              runResult={runResult}
              running={running}
            />
          )}

          {activeRightTab === 'result' && (
            <ResultPanel
              submitResult={submitResult}
              submitting={submitting}
              onViewSubmissions={() => {
                setActiveLeftTab('submissions');
                setMobilePane('problem');
              }}
            />
          )}
        </div>

        {/* Sticky 52px Bottom Action Bar (Layer 2 Surface) */}
        <div className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-t border-[#1e2d40] bg-[#111c2b] px-4 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#f8fafc]">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              setActiveRightTab((prev) =>
                prev === 'testcase' ? 'code' : 'testcase',
              )
            }
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Console</span>
          </Button>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleRun}
              disabled={isExecuting}
              aria-busy={running}
            >
              {running ? (
                <>
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Running...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Run</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSubmitCode}
              disabled={isExecuting}
              aria-busy={submitting}
            >
              {submitting ? (
                <>
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default ProblemPage;
