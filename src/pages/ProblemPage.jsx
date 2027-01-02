import Editor from '@monaco-editor/react';
import { motion, MotionConfig } from 'motion/react';
import { toast } from 'sonner';
import {
  ArrowCounterClockwise,
  CaretDown,
  Check,
  CircleNotch,
  ClockCounterClockwise,
  CodeBlock,
  FileText,
  FilmStrip,
  Lock,
  Palette,
  PaperPlaneRight,
  Play,
  PlayCircle,
  Sparkle,
  TerminalWindow,
  WarningCircle,
} from '@phosphor-icons/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { logoutUser } from '../authSlice';
import AppNavbar from '../components/app/AppNavbar';
import ChatAi from '../components/chatAi';
import Editorial from '../components/Editorial';
import ProblemWorkspaceSkeleton from '../components/problem/ProblemWorkspaceSkeleton';
import ResultPanel from '../components/problem/ResultPanel';
import SolutionsPanel from '../components/problem/SolutionsPanel';
import TestcasePanel from '../components/problem/TestcasePanel';
import DifficultyBadge from '../components/common/DifficultyBadge';
import SubmissionHistory from '../components/SubmissionHistory';
import useEditorPreferences from '../hooks/useEditorPreferences';
import useTheme from '../hooks/useTheme';
import axiosClient, { formatRetryCountdown } from '../utils/axiosClient';
import {
  getEditorThemeForMode,
  getProThemesForMode,
  getStoredEditorTheme,
  getThemeMetaById,
  registerProEditorThemes,
  setStoredEditorTheme,
} from '../utils/editorThemes';
import { socket } from '../utils/socketClient';
import TopicIcon from '../utils/topicIcons';
import '../components/problem/workspaceTheme.css';

function normalizeLanguage(lang) {
  const normalized = String(lang || '').trim().toLowerCase();
  if (normalized === 'c++' || normalized === 'cpp') return 'cpp';
  if (normalized === 'java') return 'java';
  if (normalized === 'js' || normalized === 'javascript') return 'javascript';
  return normalized;
}

function getStarterCodeForLanguage(starterCodeList, lang) {
  if (!Array.isArray(starterCodeList) || starterCodeList.length === 0) {
    return '';
  }
  const target = normalizeLanguage(lang);
  const match = starterCodeList.find(
    (sc) => normalizeLanguage(sc.language) === target,
  );
  const entry = match || starterCodeList[0];
  return entry?.boilerplateCode ?? entry?.initialCode ?? '';
}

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
  { id: 'description', label: 'Description', icon: FileText },
  { id: 'editorial', label: 'Editorial', icon: PlayCircle },
  { id: 'solutions', label: 'Solutions', icon: CodeBlock },
  { id: 'submissions', label: 'Submissions', icon: ClockCounterClockwise },
  { id: 'chatAI', label: 'AI Tutor', icon: Sparkle },
];

const RIGHT_TABS = [
  { id: 'code', label: 'Code' },
  { id: 'testcase', label: 'Testcase' },
  { id: 'result', label: 'Result' },
];

const EDITOR_LANGUAGES = [
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'javascript', label: 'JavaScript' },
];

const ProblemPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { theme } = useTheme();
  const isPro = Boolean(user?.isPro);
  const { prefs: editorPrefs } = useEditorPreferences();
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    const norm = normalizeLanguage(editorPrefs.defaultLanguage);
    return ['cpp', 'java', 'javascript'].includes(norm) ? norm : 'cpp';
  });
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
  const [executionStage, setExecutionStage] = useState(null);
  const [socketConnected, setSocketConnected] = useState(() => socket.connected);
  const [darkThemePref, setDarkThemePref] = useState(() =>
    getStoredEditorTheme('dark'),
  );
  const [lightThemePref, setLightThemePref] = useState(() =>
    getStoredEditorTheme('light'),
  );
  const [codeReview, setCodeReview] = useState(null);
  const [loadingCodeReview, setLoadingCodeReview] = useState(false);
  const [edgeCases, setEdgeCases] = useState(null);
  const [loadingEdgeCases, setLoadingEdgeCases] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef(null);
  const editorRef = useRef(null);
  const editorWrapperRef = useRef(null);
  const selectedLanguageRef = useRef(selectedLanguage);
  const activeJobRef = useRef(null);
  const safetyTimeoutRef = useRef(null);
  const fallbackStartTimerRef = useRef(null);
  const fallbackPollIntervalRef = useRef(null);
  let { problemId } = useParams();
  const [prevProblemId, setPrevProblemId] = useState(problemId);
  if (prevProblemId !== problemId) {
    setPrevProblemId(problemId);
    setCodeReview(null);
    setEdgeCases(null);
  }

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
        const initialCode = getStarterCodeForLanguage(
          response.data.starterCode,
          selectedLanguageRef.current,
        );
        setProblem(response.data);
        setCode(initialCode);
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

  // Update code when language or problem changes
  useEffect(() => {
    if (problem) {
      const initialCode = getStarterCodeForLanguage(
        problem.starterCode,
        selectedLanguage,
      );
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCode(initialCode);
    }
  }, [selectedLanguage, problem]);

  const relayoutEditor = useCallback(() => {
    const wrapper = editorWrapperRef.current;
    const editor = editorRef.current;
    if (!wrapper || !editor) return;
    const { width, height } = wrapper.getBoundingClientRect();
    if (width > 20 && height > 20) {
      editor.layout({
        width: Math.floor(width),
        height: Math.floor(height),
      });
    }
  }, []);

  // Re-layout Monaco with explicit pixel dimensions when tabs/panes change
  useEffect(() => {
    if (activeRightTab !== 'code') return undefined;
    const rafId = requestAnimationFrame(relayoutEditor);
    const timerId = window.setTimeout(relayoutEditor, 60);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [mobilePane, activeRightTab, activeLeftTab, relayoutEditor]);

  useEffect(() => {
    const container = editorWrapperRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;

    let rafId = null;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 20 && height > 20) {
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            editorRef.current?.layout({
              width: Math.floor(width),
              height: Math.floor(height),
            });
          });
        }
      }
    });

    observer.observe(container);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [problem]);

  const handleEditorChange = (value) => {
    setCode(value || '');
  };

  const handleResetStarterCode = () => {
    if (!problem?.starterCode) return;
    const starter = getStarterCodeForLanguage(
      problem.starterCode,
      selectedLanguage,
    );
    setCode(starter);
    if (editorRef.current) {
      editorRef.current.setValue(starter);
    }
    toast('Editor reset to starter code');
  };

  useEffect(() => {
    if (!themeMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setThemeMenuOpen(false);
    };
    const handleClickOutside = (event) => {
      if (
        themeMenuRef.current &&
        !themeMenuRef.current.contains(event.target)
      ) {
        setThemeMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [themeMenuOpen]);

  const activeMode = theme === 'light' ? 'light' : 'dark';
  const modeThemes = getProThemesForMode(activeMode);
  const activeThemePref = activeMode === 'light' ? lightThemePref : darkThemePref;

  const handleEditorThemeChange = (nextTheme) => {
    setThemeMenuOpen(false);
    if (nextTheme !== 'default' && !isPro) {
      toast('Exclusive editor themes are included in Nexcode Pro.', {
        action: {
          label: 'Upgrade',
          onClick: () =>
            navigate('/pricing', {
              state: {
                from: location.pathname,
                fromLabel: problem?.title || 'Problem',
              },
            }),
        },
      });
      return;
    }
    if (activeMode === 'light') {
      setLightThemePref(nextTheme);
    } else {
      setDarkThemePref(nextTheme);
    }
    setStoredEditorTheme(activeMode, nextTheme);
  };

  const activeThemeMeta = isPro
    ? getThemeMetaById(activeMode, activeThemePref)
    : null;
  const activeThemeLabel = activeThemeMeta?.label || 'Default';

  const resolvedMonacoTheme = getEditorThemeForMode(
    activeMode,
    isPro,
    activeThemePref,
  );

  const handleEditorBeforeMount = (monaco) => {
    monaco.editor.defineTheme('nexcode-crisp-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '1e293b', fontStyle: 'bold' },
        { token: 'type', foreground: '15803d' },
        { token: 'string', foreground: '15803d' },
        { token: 'number', foreground: 'b45309' },
        { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
        { token: 'entity.name.function', foreground: '0f172a' },
        { token: 'support.function', foreground: '0f172a' },
        { token: 'operator', foreground: '475569' },
      ],
      colors: {
        'editor.background': '#ffffff',
        'editorGutter.background': '#ffffff',
        'editor.foreground': '#0f172a',
        'editor.lineHighlightBackground': '#f8fafc',
        'editorLineNumber.foreground': '#94a3b8',
        'editorLineNumber.activeForeground': '#0f172a',
        'editor.selectionBackground': '#e2e8f0',
        'editorCursor.foreground': '#0f172a',
      },
    });

    monaco.editor.defineTheme('nexcode-warm-stone', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: 'd4c5a3' },
        { token: 'type', foreground: '7bc89c' },
        { token: 'identifier', foreground: 'f0ece6' },
        { token: 'entity.name.function', foreground: 'f0ece6' },
        { token: 'support.function', foreground: 'f0ece6' },
        { token: 'string', foreground: 'a8c99b' },
        { token: 'number', foreground: 'e5b357' },
        { token: 'comment', foreground: '7c756c', fontStyle: 'italic' },
        { token: 'operator', foreground: 'c4b8a6' },
      ],
      colors: {
        'editor.background': '#1c1a18',
        'editorGutter.background': '#1c1a18',
        'editor.foreground': '#f0ece6',
        'editor.lineHighlightBackground': '#262320',
        'editorLineNumber.foreground': '#6e675e',
        'editorLineNumber.activeForeground': '#d4c5a3',
        'editor.selectionBackground': '#3f3930',
        'editorCursor.foreground': '#d4c5a3',
      },
    });

    registerProEditorThemes(monaco);
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
    relayoutEditor();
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

  const clearAllJobTimers = useCallback(() => {
    if (safetyTimeoutRef.current) {
      window.clearTimeout(safetyTimeoutRef.current);
      safetyTimeoutRef.current = null;
    }
    if (fallbackStartTimerRef.current) {
      window.clearTimeout(fallbackStartTimerRef.current);
      fallbackStartTimerRef.current = null;
    }
    if (fallbackPollIntervalRef.current) {
      window.clearInterval(fallbackPollIntervalRef.current);
      fallbackPollIntervalRef.current = null;
    }
  }, []);

  const finalizeRunResult = useCallback(
    (data) => {
      clearAllJobTimers();
      activeJobRef.current = null;
      setExecutionStage(null);
      setRunning(false);
      setRunResult({
        success: Boolean(data?.success),
        runtime: data?.runtime,
        memory: data?.memory,
        testCases: data?.testCases,
        error: data?.error || null,
      });
      if (data?.error && (!data?.testCases || data.testCases.length === 0)) {
        toast.error(data.error);
      }
    },
    [clearAllJobTimers],
  );

  const finalizeSubmitResult = useCallback(
    (data) => {
      clearAllJobTimers();
      activeJobRef.current = null;
      setExecutionStage(null);
      setSubmitting(false);
      setSubmitResult({
        accepted: Boolean(data?.accepted),
        passedTestCases: data?.passedTestCases,
        totalTestCases: data?.totalTestCases,
        runtime: data?.runtime,
        memory: data?.memory,
        error: data?.error || null,
      });
      setSubmissionsRefreshKey((prev) => prev + 1);
    },
    [clearAllJobTimers],
  );

  const pollSubmissionStatus = useCallback(
    async (submissionId) => {
      if (!submissionId) return;
      try {
        const { data } = await axiosClient.get(
          `/submission/status/${submissionId}`,
        );
        if (
          data &&
          data.status !== 'pending' &&
          activeJobRef.current?.type === 'submit' &&
          String(activeJobRef.current?.submissionId) === String(submissionId)
        ) {
          finalizeSubmitResult(data);
        }
      } catch {
        // Silent fallback retry on transient network errors
      }
    },
    [finalizeSubmitResult],
  );

  useEffect(() => {
    const matchesActiveJob = (payload) => {
      const job = activeJobRef.current;
      if (!job || !payload) return false;
      if (payload.type !== job.type) return false;
      if (String(payload.problemId) !== String(job.problemId)) return false;
      if (job.jobId && payload.jobId && String(job.jobId) !== String(payload.jobId)) {
        return false;
      }
      if (
        job.submissionId &&
        payload.submissionId &&
        String(job.submissionId) !== String(payload.submissionId)
      ) {
        return false;
      }
      return true;
    };

    const onConnect = () => {
      setSocketConnected(true);
      const job = activeJobRef.current;
      if (job?.type === 'submit' && job?.submissionId) {
        pollSubmissionStatus(job.submissionId);
      }
    };

    const onDisconnect = () => {
      setSocketConnected(false);
    };

    const onStatus = (data) => {
      if (!matchesActiveJob(data)) return;
      setExecutionStage({
        type: data.type,
        stage: 'judging',
        message: data.message || 'Running test cases...',
        jobId: data.jobId,
        submissionId: data.submissionId,
      });
    };

    const onResult = (data) => {
      if (!matchesActiveJob(data)) return;
      if (data.type === 'run') {
        finalizeRunResult(data);
      } else if (data.type === 'submit') {
        finalizeSubmitResult(data);
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('submission:status', onStatus);
    socket.on('submission:result', onResult);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('submission:status', onStatus);
      socket.off('submission:result', onResult);
      clearAllJobTimers();
    };
  }, [clearAllJobTimers, finalizeRunResult, finalizeSubmitResult, pollSubmissionStatus]);

  const handleRun = async () => {
    clearAllJobTimers();
    setRunning(true);
    setRunResult(null);
    setActiveRightTab('testcase');
    activeJobRef.current = {
      type: 'run',
      problemId,
      jobId: null,
      submissionId: null,
    };
    setExecutionStage({
      type: 'run',
      stage: 'queued',
      message: 'Queued for execution...',
    });

    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage,
      });

      if (response.status === 202 || response.data?.queued) {
        if (activeJobRef.current) {
          activeJobRef.current.jobId = response.data?.jobId || null;
        }
        setExecutionStage((prev) =>
          prev?.type === 'run'
            ? {
                ...prev,
                jobId: response.data?.jobId,
                isPriority: Boolean(response.data?.isPriority),
                message: response.data?.message || prev.message,
              }
            : prev,
        );

        safetyTimeoutRef.current = window.setTimeout(() => {
          if (activeJobRef.current?.type === 'run') {
            clearAllJobTimers();
            activeJobRef.current = null;
            setExecutionStage(null);
            setRunning(false);
            toast.warning('Code execution timed out. Please try again.');
          }
        }, 30000);
      } else {
        finalizeRunResult(response.data);
      }
    } catch (error) {
      console.error('Error running code:', error);
      clearAllJobTimers();
      activeJobRef.current = null;
      setExecutionStage(null);
      setRunning(false);
      const serverMsg =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string'
          ? error.response.data
          : null);
      const rateLimitText =
        error.response?.status === 429
          ? `${serverMsg || 'Rate limit reached.'} ${formatRetryCountdown(error.rateLimitInfo?.retryAfter)}`
          : null;
      setRunResult({
        success: false,
        error:
          rateLimitText ||
          serverMsg ||
          'Unable to run code. Check your connection and try again.',
      });
    }
  };

  const handleSubmitCode = async () => {
    clearAllJobTimers();
    setSubmitting(true);
    setSubmitResult(null);
    setCodeReview(null);
    setActiveRightTab('result');
    activeJobRef.current = {
      type: 'submit',
      problemId,
      jobId: null,
      submissionId: null,
    };
    setExecutionStage({
      type: 'submit',
      stage: 'queued',
      message: 'Submission queued...',
    });

    try {
      const response = await axiosClient.post(
        `/submission/submit/${problemId}`,
        {
          code: code,
          language: selectedLanguage,
        },
      );

      if (response.status === 202 || response.data?.queued) {
        const jobId = response.data?.jobId || null;
        const submissionId = response.data?.submissionId || null;

        if (activeJobRef.current) {
          activeJobRef.current.jobId = jobId;
          activeJobRef.current.submissionId = submissionId;
        }
        setExecutionStage((prev) =>
          prev?.type === 'submit'
            ? {
                ...prev,
                jobId,
                submissionId,
                isPriority: Boolean(response.data?.isPriority),
                message: response.data?.message || prev.message,
              }
            : prev,
        );

        if (submissionId) {
          fallbackStartTimerRef.current = window.setTimeout(() => {
            pollSubmissionStatus(submissionId);
            fallbackPollIntervalRef.current = window.setInterval(() => {
              pollSubmissionStatus(submissionId);
            }, 2500);
          }, 5000);
        }

        safetyTimeoutRef.current = window.setTimeout(() => {
          if (activeJobRef.current?.type === 'submit') {
            clearAllJobTimers();
            activeJobRef.current = null;
            setExecutionStage(null);
            setSubmitting(false);
            toast.warning(
              'Submission is taking longer than expected. Check the Submissions tab shortly.',
            );
          }
        }, 30000);
      } else {
        finalizeSubmitResult(response.data);
      }
    } catch (error) {
      console.error('Error submitting code:', error);
      clearAllJobTimers();
      activeJobRef.current = null;
      setExecutionStage(null);
      setSubmitting(false);
      const serverMsg =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string'
          ? error.response.data
          : null);
      const rateLimitText =
        error.response?.status === 429
          ? `${serverMsg || 'Rate limit reached.'} ${formatRetryCountdown(error.rateLimitInfo?.retryAfter)}`
          : null;
      setSubmitResult({
        accepted: false,
        error:
          rateLimitText ||
          serverMsg ||
          'Unable to submit code. Check your connection and try again.',
      });
    }
  };

  const handleRunCodeReview = async () => {
    if (loadingCodeReview) return;
    setLoadingCodeReview(true);
    try {
      const { data } = await axiosClient.post('/ai/code-review', {
        problemId,
        code,
        language: selectedLanguage,
      });
      setCodeReview(data);
    } catch (error) {
      if (
        error?.response?.status === 403 &&
        error?.response?.data?.code === 'PRO_REQUIRED'
      ) {
        toast.info(
          error.response?.data?.message ||
            'AI Code Audit requires Nexcode Pro.',
        );
        navigate('/pricing');
      } else if (
        error?.response?.status !== 401 &&
        error?.response?.status !== 429
      ) {
        toast.error(
          error?.response?.data?.message || 'Unable to run AI Code Audit.',
        );
      }
    } finally {
      setLoadingCodeReview(false);
    }
  };

  const handleGenerateEdgeCases = async () => {
    if (loadingEdgeCases) return;
    setLoadingEdgeCases(true);
    try {
      const { data } = await axiosClient.post('/ai/edge-cases', {
        problemId,
      });
      setEdgeCases(Array.isArray(data?.edgeCases) ? data.edgeCases : []);
    } catch (error) {
      if (
        error?.response?.status === 403 &&
        error?.response?.data?.code === 'PRO_REQUIRED'
      ) {
        toast.info(
          error.response?.data?.message ||
            'AI Edge-Case Generator requires Nexcode Pro.',
        );
        navigate('/pricing');
      } else if (
        error?.response?.status !== 401 &&
        error?.response?.status !== 429
      ) {
        toast.error(
          error?.response?.data?.message ||
            'Unable to generate edge cases right now.',
        );
      }
    } finally {
      setLoadingEdgeCases(false);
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
        return 'cpp';
    }
  };

  if (loading && !problem) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="nexcode-workspace flex min-h-screen flex-col bg-[var(--lp-bg)] text-[var(--lp-text)]">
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
      </MotionConfig>
    );
  }

  if (problemError || !problem) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="nexcode-workspace flex min-h-screen flex-col bg-[var(--lp-bg)] text-[var(--lp-text)]">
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
              className="w-full max-w-[440px] rounded-[12px] border p-6 text-center md:p-8"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--lp-danger) 10%, var(--lp-surface))',
                borderColor:
                  'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
              }}
            >
              <div
                className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border bg-[var(--lp-surface)]"
                style={{
                  borderColor:
                    'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
                  color: 'var(--lp-danger)',
                }}
              >
                <WarningCircle size={20} weight="duotone" aria-hidden="true" />
              </div>
              <h1 className="mt-4 font-display text-[20px] font-semibold text-[var(--lp-text)]">
                Unable to load problem.
              </h1>
              <p className="mt-1.5 font-sans text-[14px] leading-[1.6] text-[var(--lp-text-secondary)]">
                Check your connection or return to the problem list.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRetryFetch}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3.5 font-sans text-sm font-medium text-[var(--lp-text)] transition-colors duration-150 hover:border-[var(--lp-border-hover)]"
                >
                  <ArrowCounterClockwise size={14} weight="duotone" aria-hidden="true" />
                  <span>Try again</span>
                </button>
                <Link
                  to="/problems"
                  className="inline-flex h-9 items-center justify-center rounded-[8px] bg-[var(--lp-cta-bg)] px-4 font-sans text-sm font-medium text-[var(--lp-cta-fg)] transition-opacity duration-150 hover:opacity-90"
                >
                  Back to All Problems
                </Link>
              </div>
            </div>
          </main>
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="nexcode-workspace flex min-h-screen flex-col bg-[var(--lp-bg)] text-[var(--lp-text)] lg:h-screen lg:overflow-hidden">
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
          className="flex h-11 shrink-0 items-center gap-2 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-4 lg:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'problem'}
            onClick={() => setMobilePane('problem')}
            className={`flex-1 cursor-pointer rounded-[7px] py-1.5 font-sans text-xs font-medium transition-colors duration-150 ease-out ${
              mobilePane === 'problem'
                ? 'border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text)]'
                : 'border border-transparent text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
            }`}
          >
            Problem
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'code'}
            onClick={() => setMobilePane('code')}
            className={`flex-1 cursor-pointer rounded-[7px] py-1.5 font-sans text-xs font-medium transition-colors duration-150 ease-out ${
              mobilePane === 'code'
                ? 'border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text)]'
                : 'border border-transparent text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
            }`}
          >
            Code
          </button>
        </div>

        {/* 3-Tier Framed Split Workspace */}
        <div className="flex flex-1 min-h-0 flex-col gap-2 bg-[var(--lp-bg)] p-2 lg:h-[calc(100vh-52px)] lg:flex-none lg:flex-row lg:overflow-hidden">
          {/* Left Pane */}
          <div
            className={`${
              mobilePane === 'problem' ? 'flex' : 'hidden'
            } ws-pane min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[10px] lg:flex lg:w-[46%] lg:flex-none`}
          >
            {/* Left Tabs */}
            <div
              role="tablist"
              aria-label="Problem sections"
              className="no-scrollbar flex h-[42px] shrink-0 items-center gap-0.5 overflow-x-auto border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-2 sm:gap-1 sm:px-3"
            >
              {LEFT_TABS.map((tab) => {
                const isActive = activeLeftTab === tab.id;
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveLeftTab(tab.id)}
                    className={`relative inline-flex h-full shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap px-2.5 font-sans text-[13px] font-medium transition-colors duration-150 ease-out sm:px-3 ${
                      isActive
                        ? 'text-[var(--lp-text)]'
                        : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                    }`}
                  >
                    <TabIcon
                      size={15}
                      weight="duotone"
                      className={
                        tab.id === 'chatAI' && isActive
                          ? 'text-[var(--lp-warning)]'
                          : isActive
                            ? 'text-[var(--lp-accent)]'
                            : 'text-[var(--lp-text-muted)]'
                      }
                      aria-hidden="true"
                    />
                    <span>{tab.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="ws-left-tab"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute right-1.5 bottom-0 left-1.5 h-[2px] rounded-full bg-[var(--lp-accent)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Left Content */}
            <div
              className={`flex-1 min-h-0 ${
                activeLeftTab === 'chatAI'
                  ? 'overflow-hidden p-0'
                  : 'ws-scroll overflow-y-auto p-5 md:p-6'
              }`}
            >
              {problem && (
                <>
                  {activeLeftTab === 'description' && (
                    <div>
                      <div className="border-b border-[var(--lp-border)] pb-5">
                        <h1 className="font-display text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--lp-text)] md:text-[24px]">
                          {problem.title}
                        </h1>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <DifficultyBadge difficulty={problem.difficulty} />
                          {normalizeTags(problem.tags).map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 rounded-[6px] bg-[var(--lp-surface-tag)] px-2.5 py-0.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                            >
                              <TopicIcon tag={tag} size={12} />
                              <span>{tag}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="py-5">
                        <div className="whitespace-pre-line font-sans text-[15px] leading-[1.7] text-[var(--lp-text)]">
                          {problem.description}
                        </div>
                      </div>

                      {problem.visibleTestCases?.length > 0 && (
                        <div className="pt-2">
                          <h2 className="mb-3 font-display text-[15px] font-semibold text-[var(--lp-text)]">
                            Examples
                          </h2>
                          <div className="space-y-3">
                            {problem.visibleTestCases.map((example, index) => (
                              <div
                                key={index}
                                className="rounded-[8px] border border-[var(--lp-border-well)] border-l-2 border-l-[var(--lp-accent)] bg-[var(--lp-surface-well)] p-4"
                              >
                                <p className="mb-2 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                                  Example {index + 1}
                                </p>
                                <div className="ws-code-font space-y-1.5 font-mono text-[13px] leading-[1.6]">
                                  <div className="break-words">
                                    <span className="text-[var(--lp-text-muted)]">
                                      Input:{' '}
                                    </span>
                                    <span className="text-[var(--lp-text)]">
                                      {example.input}
                                    </span>
                                  </div>
                                  <div className="break-words">
                                    <span className="text-[var(--lp-text-muted)]">
                                      Output:{' '}
                                    </span>
                                    <span className="text-[var(--lp-text)]">
                                      {example.output}
                                    </span>
                                  </div>
                                  {example.explanation && (
                                    <p className="pt-1 font-sans text-[13.5px] leading-[1.6] text-[var(--lp-text-secondary)]">
                                      <span className="font-medium text-[var(--lp-text)]">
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
                        <h2 className="font-display text-[18px] font-semibold text-[var(--lp-text)]">
                          Editorial
                        </h2>
                        <span className="rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-2.5 py-0.5 font-sans text-[11px] font-medium text-[var(--lp-text-secondary)]">
                          Video walkthrough
                        </span>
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
                        <div className="rounded-[10px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] p-8 text-center">
                          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-muted)]">
                            <FilmStrip size={20} weight="duotone" aria-hidden="true" />
                          </div>
                          <h3 className="mt-4 font-display text-[17px] font-semibold text-[var(--lp-text)]">
                            No video editorial yet.
                          </h3>
                          <p className="mx-auto mt-1.5 max-w-[380px] font-sans text-[14px] leading-[1.6] text-[var(--lp-text-secondary)]">
                            A walkthrough video for this problem has not been
                            uploaded. Check the reference solution or ask the AI
                            Tutor for a hint while you work through it.
                          </p>
                          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => setActiveLeftTab('solutions')}
                              className="inline-flex h-8 cursor-pointer items-center rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors duration-150 hover:border-[var(--lp-border-hover)]"
                            >
                              View Solutions
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveLeftTab('chatAI')}
                              className="inline-flex h-8 cursor-pointer items-center rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors duration-150 hover:border-[var(--lp-border-hover)]"
                            >
                              Ask AI Tutor
                            </button>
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

          {/* Right Pane */}
          <div
            className={`${
              mobilePane === 'code' ? 'flex' : 'hidden'
            } ws-pane min-h-[calc(100vh-52px-44px-16px)] min-w-0 flex-1 flex-col overflow-hidden rounded-[10px] lg:flex lg:min-h-0 lg:w-[54%] lg:flex-none`}
          >
            {/* Right Tabs */}
            <div
              role="tablist"
              aria-label="Editor and execution views"
              className="no-scrollbar flex h-[42px] shrink-0 items-center gap-0.5 overflow-x-auto border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-2 sm:gap-1 sm:px-3"
            >
              {RIGHT_TABS.map((tab) => {
                const isActive = activeRightTab === tab.id;
                const dotColor =
                  tab.id === 'testcase' && runResult
                    ? runResult.success
                      ? 'var(--lp-success)'
                      : 'var(--lp-danger)'
                    : tab.id === 'result' && submitResult
                      ? submitResult.accepted
                        ? 'var(--lp-success)'
                        : 'var(--lp-danger)'
                      : null;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveRightTab(tab.id)}
                    className={`relative inline-flex h-full shrink-0 cursor-pointer items-center gap-1.5 px-3 font-sans text-[13px] font-medium transition-colors duration-150 ease-out ${
                      isActive
                        ? 'text-[var(--lp-text)]'
                        : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {dotColor && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                    )}
                    {isActive && (
                      <motion.span
                        layoutId="ws-right-tab"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute right-1.5 bottom-0 left-1.5 h-[2px] rounded-full bg-[var(--lp-accent)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Content */}
            <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
              <div
                className={
                  activeRightTab === 'code'
                    ? 'flex h-full min-h-[420px] flex-1 flex-col overflow-hidden lg:min-h-0'
                    : 'hidden'
                }
              >
                {/* Editor Toolbar: C++ | Java | JavaScript + Reset + Judge0 CE */}
                <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-2.5 sm:gap-3 sm:px-3">
                  <div
                    role="group"
                    aria-label="Select programming language"
                    className="inline-flex shrink-0 items-center rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] p-0.5"
                  >
                    {EDITOR_LANGUAGES.map((lang) => {
                      const isSelected = selectedLanguage === lang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleLanguageChange(lang.id)}
                          className={`relative shrink-0 cursor-pointer whitespace-nowrap rounded-[5px] px-2.5 py-1 font-sans text-xs font-medium transition-colors duration-150 ease-out ${
                            isSelected
                              ? 'text-[var(--lp-accent-fg)]'
                              : 'text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                          }`}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="ws-lang-pill"
                              transition={{
                                type: 'spring',
                                stiffness: 420,
                                damping: 32,
                              }}
                              className="absolute inset-0 rounded-[5px] bg-[var(--lp-accent)]"
                            />
                          )}
                          <span className="relative z-10">{lang.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <div ref={themeMenuRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setThemeMenuOpen((prev) => !prev)}
                        aria-haspopup="listbox"
                        aria-expanded={themeMenuOpen}
                        aria-label="Select editor theme"
                        className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-2 font-sans text-[11px] font-medium text-[var(--lp-text-secondary)] transition-colors hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
                      >
                        <Palette
                          size={13}
                          weight="duotone"
                          className="text-[var(--lp-accent)]"
                          aria-hidden="true"
                        />
                        <span className="hidden sm:inline">
                          {activeThemeLabel}
                        </span>
                        <CaretDown
                          size={11}
                          weight="duotone"
                          className={`transition-transform duration-150 ${
                            themeMenuOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {themeMenuOpen && (
                        <div
                          role="listbox"
                          aria-label="Editor themes"
                          className="absolute right-0 z-50 mt-1.5 w-48 overflow-hidden rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-1 shadow-xl"
                        >
                          <button
                            type="button"
                            role="option"
                            aria-selected={!activeThemeMeta}
                            onClick={() => handleEditorThemeChange('default')}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left font-sans text-xs text-[var(--lp-text)] transition-colors hover:bg-[var(--lp-surface-elevated)]"
                          >
                            <span className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="h-3 w-3 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-well)]"
                              />
                              <span>Default</span>
                            </span>
                            {!activeThemeMeta && (
                              <Check
                                size={12}
                                weight="bold"
                                className="text-[var(--lp-accent)]"
                              />
                            )}
                          </button>

                          {modeThemes.map((t) => {
                            const selected = activeThemeMeta?.id === t.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => handleEditorThemeChange(t.id)}
                                className="mt-0.5 flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left font-sans text-xs text-[var(--lp-text)] transition-colors hover:bg-[var(--lp-surface-elevated)]"
                              >
                                <span className="flex items-center gap-2 truncate">
                                  <span
                                    aria-hidden="true"
                                    className="h-3 w-3 shrink-0 rounded-full border border-[var(--lp-border)]"
                                    style={{ backgroundColor: t.swatch }}
                                  />
                                  <span className="truncate">{t.label}</span>
                                </span>
                                {selected ? (
                                  <Check
                                    size={12}
                                    weight="bold"
                                    className="shrink-0 text-[var(--lp-accent)]"
                                  />
                                ) : !isPro ? (
                                  <Lock
                                    size={12}
                                    weight="duotone"
                                    className="shrink-0 text-[var(--lp-text-muted)]"
                                  />
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <span className="hidden whitespace-nowrap font-sans text-[11px] font-medium text-[var(--lp-text-muted)] sm:inline">
                      Judge0 CE
                    </span>
                    <button
                      type="button"
                      onClick={handleResetStarterCode}
                      title="Reset to starter code"
                      aria-label="Reset to starter code"
                      className="group flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] text-[var(--lp-text-muted)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
                    >
                      <ArrowCounterClockwise
                        size={14}
                        weight="duotone"
                        className="transition-transform duration-200 motion-safe:group-hover:-rotate-45"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                {/* Harmonized Monaco Editor Surface */}
                <div
                  ref={editorWrapperRef}
                  className="relative flex-1 min-h-[420px] w-full overflow-hidden bg-[var(--lp-surface-well)]"
                >
                  <div className="absolute inset-0">
                    <Editor
                      height="100%"
                      width="100%"
                      wrapperProps={{
                        style: {
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                        },
                      }}
                      language={getLanguageForMonaco(selectedLanguage)}
                      value={code}
                      beforeMount={handleEditorBeforeMount}
                      onChange={handleEditorChange}
                      onMount={handleEditorDidMount}
                      loading={
                        <div className="flex h-full w-full flex-col gap-3 bg-[var(--lp-surface-well)] p-5">
                          <div className="nx-skeleton h-4 w-2/3 rounded-[6px]" />
                          <div className="nx-skeleton h-4 w-1/2 rounded-[6px]" />
                          <div className="nx-skeleton h-4 w-3/5 rounded-[6px]" />
                          <div className="nx-skeleton h-4 w-2/5 rounded-[6px]" />
                        </div>
                      }
                      theme={resolvedMonacoTheme}
                      options={{
                        fontFamily:
                          "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
                        fontSize: editorPrefs.fontSize,
                        lineHeight: 22,
                        fontLigatures: true,
                        minimap: { enabled: editorPrefs.minimap },
                        padding: { top: 14, bottom: 14 },
                        scrollBeyondLastLine: false,
                        automaticLayout: false,
                        tabSize: editorPrefs.tabSize,
                        insertSpaces: true,
                        wordWrap: editorPrefs.wordWrap,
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
              </div>

              {activeRightTab === 'testcase' && (
                <TestcasePanel
                  visibleTestCases={problem?.visibleTestCases}
                  runResult={runResult}
                  running={running}
                  executionStage={executionStage}
                  isSocketConnected={socketConnected}
                  isPro={isPro}
                  edgeCases={edgeCases}
                  loadingEdgeCases={loadingEdgeCases}
                  onGenerateEdgeCases={handleGenerateEdgeCases}
                  pricingState={{
                    from: location.pathname,
                    fromLabel: problem?.title || 'Problem',
                  }}
                />
              )}

              {activeRightTab === 'result' && (
                <ResultPanel
                  submitResult={submitResult}
                  submitting={submitting}
                  executionStage={executionStage}
                  isSocketConnected={socketConnected}
                  isPro={isPro}
                  codeReview={codeReview}
                  loadingCodeReview={loadingCodeReview}
                  onRunCodeReview={handleRunCodeReview}
                  pricingState={{
                    from: location.pathname,
                    fromLabel: problem?.title || 'Problem',
                  }}
                  onViewSubmissions={() => {
                    setActiveLeftTab('submissions');
                    setMobilePane('problem');
                  }}
                />
              )}
            </div>

            {/* Sticky 52px Bottom Action Bar: Run (secondary) vs Submit (primary CTA) */}
            <div className="flex h-[52px] shrink-0 items-center justify-between gap-2 border-t border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-2.5 sm:gap-3 sm:px-4">
              <button
                type="button"
                onClick={() =>
                  setActiveRightTab((prev) =>
                    prev === 'testcase' ? 'code' : 'testcase',
                  )
                }
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[7px] px-2 font-sans text-xs font-medium text-[var(--lp-text-secondary)] transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-hover)] hover:text-[var(--lp-text)] sm:px-2.5"
              >
                <TerminalWindow size={15} weight="duotone" aria-hidden="true" />
                <span>Console</span>
              </button>

              <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={handleRun}
                  disabled={isExecuting}
                  aria-busy={running}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2.5 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)] hover:bg-[var(--lp-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:px-3"
                >
                  {running ? (
                    <>
                      <CircleNotch
                        size={14}
                        weight="bold"
                        className="animate-spin"
                        aria-hidden="true"
                      />
                      <span>
                        {executionStage?.stage === 'judging'
                          ? 'Judging...'
                          : 'Queued...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Play size={14} weight="duotone" aria-hidden="true" />
                      <span>Run</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSubmitCode}
                  disabled={isExecuting}
                  aria-busy={submitting}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[7px] bg-[var(--lp-cta-bg)] px-3 font-sans text-xs font-semibold text-[var(--lp-cta-fg)] shadow-xs transition-opacity duration-150 ease-out hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3.5"
                >
                  {submitting ? (
                    <>
                      <CircleNotch
                        size={14}
                        weight="bold"
                        className="animate-spin"
                        aria-hidden="true"
                      />
                      <span>
                        {executionStage?.stage === 'judging'
                          ? 'Judging...'
                          : 'Queued...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <PaperPlaneRight
                        size={14}
                        weight="duotone"
                        aria-hidden="true"
                      />
                      <span>Submit</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
};

export default ProblemPage;
