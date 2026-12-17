import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bug,
  Check,
  Copy,
  Lightbulb,
  Loader2,
  RefreshCw,
  RotateCcw,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import axiosClient from '../utils/axiosClient';
import ChatMessage from './ai/ChatMessage';
import TypingIndicator from './ai/TypingIndicator';

const suggestions = [
  {
    label: 'Give me a hint',
    subtitle: 'Get a targeted clue for your next step without spoilers.',
    prompt:
      'Give me a small hint for solving this problem. Do not reveal the complete solution.',
    icon: Lightbulb,
  },
  {
    label: 'Analyze my code',
    subtitle: 'Spot logic flaws, edge cases, and potential runtime issues.',
    prompt:
      'Analyze my current code and identify any logical mistakes or improvements.',
    icon: Bug,
  },
  {
    label: 'Optimal approach',
    subtitle: 'Walk through the ideal algorithm and time/space complexity.',
    prompt: 'Explain the optimal approach for solving this problem.',
    icon: Zap,
  },
];

function formatLanguageLabel(lang) {
  const normalized = String(lang || '').trim().toLowerCase();
  if (normalized === 'cpp' || normalized === 'c++') return 'C++';
  if (normalized === 'java') return 'Java';
  if (normalized === 'javascript' || normalized === 'js') return 'JavaScript';
  return lang || 'Code';
}

function ChatAi({ problem, code, language, onApplyCode }) {
  const [messages, setMessages] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [displayedLastText, setDisplayedLastText] = useState('');
  const [showJumpToBottom, setShowJumpToBottom] = useState(false);
  const chatScrollRef = useRef(null);
  const isAtBottomRef = useRef(true);
  const targetTextRef = useRef('');
  const revealedRef = useRef('');

  const handleChatScroll = () => {
    const el = chatScrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    isAtBottomRef.current = distanceFromBottom < 100;
    setShowJumpToBottom(distanceFromBottom > 120);
  };

  const jumpToBottom = () => {
    const el = chatScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    isAtBottomRef.current = true;
    setShowJumpToBottom(false);
  };

  const [streaming, setStreaming] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(null);
  const [feedback, setFeedback] = useState({});
  const requestLock = useRef(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  const messageField = register('message', {
    required: true,
    minLength: 2,
  });

  const resizeTextarea = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  useEffect(() => {
    if (!isAtBottomRef.current) return;

    chatScrollRef.current?.scrollTo({
      top: chatScrollRef.current.scrollHeight,
      behavior: 'auto',
    });
  }, [displayedLastText, chatMessages.length]);

  useEffect(() => {
    const last = chatMessages[chatMessages.length - 1];

    if (!last || last.role !== 'model') {
      targetTextRef.current = '';
      revealedRef.current = '';
      return;
    }

    const fullText =
      last.parts?.map((part) => part.text || '').join('\n') || '';

    targetTextRef.current = fullText;
  }, [chatMessages]);

  useEffect(() => {
    let animationFrame;
    let previousTime = 0;
    let characterAccumulator = 0;

    const CHARACTERS_PER_SECOND = 18;

    const animate = (timestamp) => {
      if (!previousTime) previousTime = timestamp;

      const delta = Math.min(timestamp - previousTime, 100);
      previousTime = timestamp;

      const target = targetTextRef.current;
      const revealed = revealedRef.current;

      if (revealed.length < target.length) {
        characterAccumulator += (delta / 1000) * CHARACTERS_PER_SECOND;

        const charactersToReveal = Math.floor(characterAccumulator);

        if (charactersToReveal > 0) {
          characterAccumulator -= charactersToReveal;

          const next = target.slice(0, revealed.length + charactersToReveal);

          revealedRef.current = next;
          setDisplayedLastText(next);
        }
      }

      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  const requestAI = async (conversation) => {
    if (requestLock.current) return;

    requestLock.current = true;
    setLoading(true);
    setStreaming(true);
    setDisplayedLastText('');

    let fullResponse = '';
    let assistantAdded = false;

    try {
      const starterCode =
        problem?.starterCode?.find((item) => item.language === language)
          ?.boilerplateCode || '';

      const endpoint = new URL(
        'ai/chat',
        axiosClient.defaults.baseURL,
      ).toString();

      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/plain',
        },
        body: JSON.stringify({
          messages: conversation,
          title: problem?.title,
          description: problem?.description,
          testCases: problem?.visibleTestCases || [],
          startCode: starterCode,
          userCode: code,
          language,
        }),
      });
      if (!response.ok) {
        let errorText = 'Something went wrong. Please try again.';

        try {
          const errorData = await response.json();
          errorText = errorData.message || errorText;
        } catch {
          // Response wasn't valid JSON
        }

        throw new Error(`Server error (${response.status}): ${errorText}`);
      }

      if (!response.body) {
        throw new Error('Response body is missing.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');

      const assistantMessage = {
        role: 'model',
        parts: [{ text: '' }],
      };

      assistantAdded = true;

      setChatMessages((prev) => [...prev, assistantMessage]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        const chunk = decoder.decode(value, {
          stream: true,
        });
        if (!chunk) continue;
        fullResponse += chunk;
        setChatMessages((prev) => {
          const updated = [...prev];
          const lastIndex = updated.length - 1;

          if (updated[lastIndex]?.role === 'model') {
            updated[lastIndex] = {
              role: 'model',
              parts: [{ text: fullResponse }],
            };
          }
          return updated;
        });
      }

      const remaining = decoder.decode();

      if (remaining) {
        fullResponse += remaining;
      }

      if (!fullResponse.trim()) {
        throw new Error(
          'The server completed the stream without sending any text.',
        );
      }

      const aiMessage = {
        role: 'model',
        parts: [{ text: fullResponse }],
      };

      setMessages([...conversation, aiMessage]);

      setChatMessages((prev) => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;

        if (updated[lastIndex]?.role === 'model') {
          updated[lastIndex] = aiMessage;
        }

        return updated;
      });
    } catch (error) {
      console.error('AI streaming error:', error);

      if (assistantAdded) {
        setChatMessages((prev) => {
          const updated = [...prev];

          if (updated[updated.length - 1]?.role === 'model') {
            updated.pop();
          }

          return [
            ...updated,
            {
              role: 'error',
              parts: [
                {
                  text: error.message || 'Unable to connect to AI.',
                },
              ],
            },
          ];
        });
      } else {
        setChatMessages((prev) => [
          ...prev,
          {
            role: 'error',
            parts: [
              {
                text: error.message || 'Unable to connect to AI.',
              },
            ],
          },
        ]);
      }
    } finally {
      requestLock.current = false;
      setLoading(false);
      setStreaming(false);
    }
  };

  const onSubmit = async (data) => {
    if (requestLock.current || loading) return;

    const text = data.message?.trim();

    if (!text) return;

    const userMessage = {
      role: 'user',
      parts: [{ text }],
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setChatMessages((prev) => [...prev, userMessage]);

    reset();
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }

    await requestAI(updatedMessages);
  };

  const handleSuggestion = (prompt) => {
    if (requestLock.current || loading) return;

    setValue('message', prompt, { shouldValidate: true });
    if (inputRef.current) {
      inputRef.current.focus();
      requestAnimationFrame(() => resizeTextarea(inputRef.current));
    }
  };

  const copyResponse = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);

      setCopiedMessage(index);

      setTimeout(() => {
        setCopiedMessage(null);
      }, 1500);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const regenerateResponse = async () => {
    if (requestLock.current || loading || messages.length < 2) return;

    const lastMessage = messages[messages.length - 1];

    if (lastMessage.role !== 'model') return;

    const previousMessages = messages.slice(0, -1);

    setMessages(previousMessages);
    setChatMessages((prev) => prev.slice(0, -1));

    await requestAI(previousMessages);
  };

  const handleFeedback = (index, value) => {
    setFeedback((prev) => ({
      ...prev,
      [index]: value,
    }));
  };

  const getText = (message) =>
    message.parts?.map((part) => part.text || '').join('\n') || '';

  const languageLabel = formatLanguageLabel(language);
  const hasCode = typeof code === 'string';
  const lineCount = hasCode ? (code ? code.split('\n').length : 0) : null;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#0d1520] [[data-nexcode-theme='light']_&]:bg-[#ffffff]">
      {/* Live Workspace Context Strip */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-[#1e2d40] bg-[#111c2b] px-4 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#f8fafc]">
        <div className="flex min-w-0 items-center gap-2">
          <Terminal
            className="h-3.5 w-3.5 shrink-0 text-accent"
            aria-hidden="true"
          />
          <span className="font-sans text-[13px] font-semibold text-text">
            AI Tutor
          </span>
          <span aria-hidden="true" className="text-text-muted/50">
            &middot;
          </span>
          <span className="rounded-[4px] border border-[#1e2d40] bg-[#0d1520] px-1.5 py-0.5 font-mono text-[11px] font-medium text-accent [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#ffffff]">
            {languageLabel}
          </span>
          {lineCount !== null && (
            <span className="hidden rounded-[4px] border border-[#1e2d40] bg-[#0d1520] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-text-muted sm:inline-block [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#ffffff]">
              {lineCount} {lineCount === 1 ? 'line' : 'lines'}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {problem?.title && (
            <span className="max-w-[160px] truncate rounded-[4px] border border-[#1e2d40] bg-[#0d1520] px-2 py-0.5 font-mono text-[11px] text-text-muted [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#ffffff]">
              {problem.title}
            </span>
          )}
          {chatMessages.length > 0 && !loading && (
            <button
              type="button"
              aria-label="Clear conversation"
              title="Clear conversation"
              onClick={() => {
                setMessages([]);
                setChatMessages([]);
                setDisplayedLastText('');
                setShowJumpToBottom(false);
              }}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-transparent text-text-muted transition-colors duration-150 ease-out hover:border-[#1e2d40] hover:bg-[#0d1520] hover:text-text [[data-nexcode-theme='light']_&]:hover:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:hover:bg-[#ffffff]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Thread / Editorial Empty State */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={chatScrollRef}
          onScroll={handleChatScroll}
          className="h-full overflow-y-auto px-4 py-5 sm:px-5"
        >
          {chatMessages.length === 0 && (
            <div className="mx-auto max-w-[460px] py-3">
              <h2 className="font-display text-[18px] font-semibold tracking-[-0.015em] text-text">
                Debug, analyze, or get a nudge.
              </h2>

              <p className="mt-1.5 text-[13.5px] leading-[1.6] text-text-muted">
                Context-aware for this problem and your active editor buffer.
                Guides your thinking before giving away the answer.
              </p>

              <div className="mt-6">
                <p className="mb-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted">
                  QUICK ACTIONS
                </p>

                <div className="space-y-2">
                  {suggestions.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        disabled={loading}
                        onClick={() => handleSuggestion(item.prompt)}
                        className="group flex w-full cursor-pointer items-center gap-3 rounded-[8px] border border-[#1e2d40] bg-[#111c2b] px-3.5 py-3 text-left transition-colors duration-150 ease-out hover:border-accent/40 hover:bg-[#162334] disabled:cursor-not-allowed disabled:opacity-60 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#f8fafc] [[data-nexcode-theme='light']_&]:hover:bg-[#eef2f6]"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-[#1e2d40] bg-[#0d1520] text-accent [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#ffffff]">
                          <Icon className="h-[15px] w-[15px]" aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="text-[13.5px] font-medium text-text">
                            {item.label}
                          </div>
                          <div className="mt-0.5 text-[12px] leading-[1.4] text-text-muted">
                            {item.subtitle}
                          </div>
                        </div>

                        <ArrowRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-text-muted transition-transform duration-150 ease-out group-hover:text-accent motion-safe:group-hover:translate-x-0.5"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Document-Style Conversation Thread */}
          {chatMessages.length > 0 && (
            <div className="space-y-5">
              {chatMessages.map((msg, index) => {
                const isUser = msg.role === 'user';
                const isError = msg.role === 'error';
                const text = getText(msg);

                if (isUser) {
                  return (
                    <div
                      key={index}
                      className="rounded-[8px] border border-[#1e2d40] bg-[#111c2b] px-3.5 py-2.5 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#f8fafc]"
                    >
                      <div className="mb-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-text-muted">
                        YOU
                      </div>
                      <ChatMessage message={msg} onApplyCode={onApplyCode} />
                    </div>
                  );
                }

                if (isError) {
                  return (
                    <div key={index}>
                      <ChatMessage message={msg} onApplyCode={onApplyCode} />
                    </div>
                  );
                }

                return (
                  <div key={index} className="px-1 py-1">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-accent"
                        />
                        <span className="font-mono text-[11px] font-medium text-text-muted">
                          AI Tutor
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => copyResponse(text, index)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] px-2 py-0.5 font-mono text-[11px] text-text-muted transition-colors duration-150 ease-out hover:bg-surface-elevated hover:text-text"
                        title="Copy response"
                      >
                        {copiedMessage === index ? (
                          <Check
                            size={12}
                            className="text-success"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy size={12} aria-hidden="true" />
                        )}
                        <span>
                          {copiedMessage === index ? 'Copied' : 'Copy'}
                        </span>
                      </button>
                    </div>

                    <ChatMessage
                      message={
                        index === chatMessages.length - 1 &&
                        msg.role === 'model'
                          ? { ...msg, parts: [{ text: displayedLastText }] }
                          : msg
                      }
                      onApplyCode={onApplyCode}
                    />

                    <div className="mt-2 flex items-center gap-1">
                      {index === chatMessages.length - 1 && (
                        <button
                          type="button"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] px-2 py-1 font-mono text-[11px] text-text-muted transition-colors duration-150 ease-out hover:bg-surface-elevated hover:text-text disabled:cursor-not-allowed disabled:opacity-50"
                          onClick={regenerateResponse}
                          disabled={loading}
                          title="Regenerate response"
                        >
                          <RefreshCw size={12} aria-hidden="true" />
                          <span>Retry</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleFeedback(index, 'up')}
                        aria-label="Mark response helpful"
                        className={`inline-flex cursor-pointer items-center rounded-[4px] p-1 transition-colors duration-150 ease-out hover:bg-surface-elevated ${
                          feedback[index] === 'up'
                            ? 'text-success'
                            : 'text-text-muted hover:text-text'
                        }`}
                        title="Helpful"
                      >
                        <ThumbsUp size={13} aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFeedback(index, 'down')}
                        aria-label="Mark response not helpful"
                        className={`inline-flex cursor-pointer items-center rounded-[4px] p-1 transition-colors duration-150 ease-out hover:bg-surface-elevated ${
                          feedback[index] === 'down'
                            ? 'text-danger'
                            : 'text-text-muted hover:text-text'
                        }`}
                        title="Not helpful"
                      >
                        <ThumbsDown size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {(loading || streaming) && (
            <TypingIndicator languageLabel={languageLabel} />
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Floating Jump to Bottom Pill */}
        {showJumpToBottom && (
          <button
            type="button"
            onClick={jumpToBottom}
            className="absolute bottom-3 left-1/2 z-10 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-[#1e2d40] bg-[#111c2b] px-3 py-1 font-mono text-[11px] font-medium text-text shadow-md transition-colors duration-150 ease-out hover:border-accent [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#ffffff]"
          >
            <ArrowDown className="h-[13px] w-[13px] text-accent" aria-hidden="true" />
            <span>Jump to bottom</span>
          </button>
        )}
      </div>

      {/* Machined Inset Composer Footer */}
      <div className="shrink-0 border-t border-[#1e2d40] bg-[#0d1520] p-3 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#ffffff]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-[10px] border border-[#1e2d40] bg-[#0a111c] transition-[border-color,box-shadow] duration-150 ease-out focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25 [[data-nexcode-theme='light']_&]:border-[#d8e0ea] [[data-nexcode-theme='light']_&]:bg-[#ffffff]"
        >
          <textarea
            {...messageField}
            ref={(element) => {
              messageField.ref(element);
              inputRef.current = element;
            }}
            onChange={(event) => {
              messageField.onChange(event);
              resizeTextarea(event.target);
            }}
            aria-label="Ask AI Tutor"
            placeholder="Ask about an edge case, complexity, or bug..."
            disabled={loading}
            rows={2}
            onKeyDown={(event) => {
              if (
                event.key === 'Enter' &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            className="max-h-[140px] w-full resize-none bg-transparent px-3.5 pt-3 pb-1 text-sm text-text placeholder:text-text-subtle focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />

          <div className="flex items-center justify-between px-3 pt-1 pb-2.5">
            <span className="font-mono text-[11px] text-text-muted">
              Enter to send &middot; Shift+Enter for new line
            </span>

            <button
              type="submit"
              aria-label="Send message"
              disabled={loading || !!errors.message}
              className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[6px] bg-accent text-accent-fg transition-colors duration-150 ease-out hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ArrowUp className="h-[15px] w-[15px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </form>

        <p className="mt-2 text-center font-mono text-[11px] text-text-muted">
          AI can make mistakes. Verify code on Judge0 CE.
        </p>
      </div>
    </div>
  );
}

export default ChatAi;
