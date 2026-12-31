import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  ArrowCounterClockwise,
  ArrowDown,
  ArrowRight,
  ArrowsClockwise,
  Bug,
  Check,
  Copy,
  LightbulbFilament,
  Lightning,
  PaperPlaneTilt,
  Sparkle,
  Stop,
  ThumbsDown,
  ThumbsUp,
} from '@phosphor-icons/react';
import axiosClient, { formatRetryCountdown } from '../utils/axiosClient';
import ChatMessage from './ai/ChatMessage';
import TypingIndicator from './ai/TypingIndicator';

const suggestions = [
  {
    label: 'Give me a hint',
    subtitle: 'Get a targeted clue for your next step without spoilers.',
    prompt:
      'Give me a small hint for solving this problem. Do not reveal the complete solution.',
    icon: LightbulbFilament,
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
    icon: Lightning,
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
  const [showJumpToBottom, setShowJumpToBottom] = useState(false);
  const chatScrollRef = useRef(null);
  const isAtBottomRef = useRef(true);
  const streamBufferRef = useRef('');
  const streamRafRef = useRef(null);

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
  const abortControllerRef = useRef(null);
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

  const lastMessageContent =
    chatMessages[chatMessages.length - 1]?.parts?.[0]?.text || '';

  useEffect(() => {
    if (!isAtBottomRef.current) return;

    chatScrollRef.current?.scrollTo({
      top: chatScrollRef.current.scrollHeight,
      behavior: 'auto',
    });
  }, [lastMessageContent, chatMessages.length]);

  // Reset chat & abort any in-flight stream when switching problems
  useEffect(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    requestLock.current = false;
    streamBufferRef.current = '';
    if (streamRafRef.current) {
      cancelAnimationFrame(streamRafRef.current);
      streamRafRef.current = null;
    }
    setMessages([]);
    setChatMessages([]);
    setLoading(false);
    setStreaming(false);
    setShowJumpToBottom(false);
  }, [problem?._id]);

  const flushStreamBuffer = () => {
    if (streamRafRef.current) {
      cancelAnimationFrame(streamRafRef.current);
      streamRafRef.current = null;
    }
    const text = streamBufferRef.current;
    setChatMessages((prev) => {
      const updated = [...prev];
      const lastIndex = updated.length - 1;
      if (updated[lastIndex]?.role === 'model') {
        updated[lastIndex] = {
          role: 'model',
          parts: [{ text }],
        };
      }
      return updated;
    });
  };

  const handleStop = () => {
    if (!abortControllerRef.current) return;
    abortControllerRef.current.abort();
    abortControllerRef.current = null;
    flushStreamBuffer();
  };

  const requestAI = async (conversation) => {
    if (requestLock.current) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    requestLock.current = true;
    setLoading(true);
    setStreaming(true);
    streamBufferRef.current = '';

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
        signal: controller.signal,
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
        let retryAfter = Number(response.headers.get('retry-after')) || null;

        try {
          const errorData = await response.json();
          errorText = errorData.message || errorText;
          if (errorData.retryAfter) {
            retryAfter = Number(errorData.retryAfter) || retryAfter;
          }
        } catch {
          // Response wasn't valid JSON
        }

        if (response.status === 429) {
          const hint = formatRetryCountdown(retryAfter);
          const friendlyMsg = `${errorText} ${hint}`;
          toast.warning(friendlyMsg, {
            id: 'nexcode-rate-limit',
            duration: 5000,
          });
          throw new Error(friendlyMsg);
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
        streamBufferRef.current = fullResponse;
        if (!streamRafRef.current) {
          streamRafRef.current = requestAnimationFrame(flushStreamBuffer);
        }
      }

      const remaining = decoder.decode();

      if (remaining) {
        fullResponse += remaining;
        streamBufferRef.current = fullResponse;
      }

      if (streamRafRef.current) {
        cancelAnimationFrame(streamRafRef.current);
        streamRafRef.current = null;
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
      if (error?.name === 'AbortError') {
        if (fullResponse.trim()) {
          const partialMessage = {
            role: 'model',
            parts: [{ text: fullResponse }],
          };
          setMessages([...conversation, partialMessage]);
        } else if (assistantAdded) {
          setChatMessages((prev) => {
            const updated = [...prev];
            if (updated[updated.length - 1]?.role === 'model') {
              updated.pop();
            }
            return updated;
          });
        }
        return;
      }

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
      abortControllerRef.current = null;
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
      toast.success('Response copied to clipboard');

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
  const lastMsg = chatMessages[chatMessages.length - 1];
  const hasStartedText =
    streaming && lastMsg?.role === 'model' && getText(lastMsg).length > 0;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[var(--lp-surface)]">
      {/* Live Workspace Context Strip */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Sparkle
            size={15}
            weight="duotone"
            className="shrink-0 text-[var(--lp-warning)]"
            aria-hidden="true"
          />
          <span className="font-sans text-[13px] font-semibold text-[var(--lp-text)]">
            AI Tutor
          </span>
          <span aria-hidden="true" className="text-[var(--lp-text-muted)]">
            &middot;
          </span>
          <span className="rounded-[5px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-2 py-0.5 font-sans text-[11px] font-medium text-[var(--lp-text)]">
            {languageLabel}
          </span>
          {lineCount !== null && (
            <span className="hidden rounded-[5px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--lp-text-muted)] sm:inline-block">
              {lineCount}{' '}
              <span className="font-sans">
                {lineCount === 1 ? 'line' : 'lines'}
              </span>
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {problem?.title && (
            <span className="hidden max-w-[160px] truncate rounded-[5px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-2 py-0.5 font-sans text-[11px] text-[var(--lp-text-secondary)] sm:inline-block">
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
                streamBufferRef.current = '';
                setShowJumpToBottom(false);
              }}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-transparent text-[var(--lp-text-muted)] transition-colors duration-150 ease-out hover:border-[var(--lp-border)] hover:bg-[var(--lp-surface-well)] hover:text-[var(--lp-text)]"
            >
              <ArrowCounterClockwise size={14} weight="duotone" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Thread / Editorial Empty State */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={chatScrollRef}
          onScroll={handleChatScroll}
          className="ws-scroll h-full overflow-y-auto px-4 py-5 sm:px-5"
        >
          {chatMessages.length === 0 && (
            <div className="mx-auto max-w-[460px] py-3">
              <h2 className="font-display text-[18px] font-semibold tracking-[-0.015em] text-[var(--lp-text)]">
                Debug, analyze, or get a nudge.
              </h2>

              <p className="mt-1.5 font-sans text-[13.5px] leading-[1.6] text-[var(--lp-text-secondary)]">
                Context-aware for this problem and your active editor buffer.
                Guides your thinking before giving away the answer.
              </p>

              <div className="mt-6">
                <p className="mb-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                  Quick Actions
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
                        className="group flex w-full cursor-pointer items-center gap-3 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] px-3.5 py-3 text-left transition-[border-color,background-color,transform] duration-150 ease-out hover:-translate-y-0.5 hover:border-[var(--lp-border-hover)] hover:bg-[var(--lp-surface-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <div
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border transition-transform duration-150 ease-out motion-safe:group-hover:-translate-y-0.5"
                          style={{
                            backgroundColor:
                              'color-mix(in srgb, var(--lp-warning) 10%, var(--lp-surface))',
                            borderColor:
                              'color-mix(in srgb, var(--lp-warning) 28%, transparent)',
                            color: 'var(--lp-warning)',
                          }}
                        >
                          <Icon size={16} weight="duotone" aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="font-sans text-[13.5px] font-medium text-[var(--lp-text)]">
                            {item.label}
                          </div>
                          <div className="mt-0.5 font-sans text-[12px] leading-[1.4] text-[var(--lp-text-secondary)]">
                            {item.subtitle}
                          </div>
                        </div>

                        <ArrowRight
                          size={15}
                          weight="duotone"
                          aria-hidden="true"
                          className="shrink-0 text-[var(--lp-text-muted)] transition-transform duration-150 ease-out group-hover:text-[var(--lp-warning)] motion-safe:group-hover:translate-x-1"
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
                      className="rounded-[10px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] px-3.5 py-2.5"
                    >
                      <div className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                        You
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
                          className="h-1.5 w-1.5 rounded-full bg-[var(--lp-warning)]"
                        />
                        <span className="font-sans text-[11px] font-medium text-[var(--lp-text-muted)]">
                          AI Tutor
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => copyResponse(text, index)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-2 py-0.5 font-sans text-[11px] text-[var(--lp-text-muted)] transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated)] hover:text-[var(--lp-text)]"
                        title="Copy response"
                      >
                        {copiedMessage === index ? (
                          <Check
                            size={13}
                            weight="bold"
                            className="text-[var(--lp-success)]"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy size={13} weight="duotone" aria-hidden="true" />
                        )}
                        <span>
                          {copiedMessage === index ? 'Copied' : 'Copy'}
                        </span>
                      </button>
                    </div>

                    <ChatMessage message={msg} onApplyCode={onApplyCode} />

                    <div className="mt-2 flex items-center gap-1">
                      {index === chatMessages.length - 1 && (
                        <button
                          type="button"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-2 py-1 font-sans text-[11px] text-[var(--lp-text-muted)] transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated)] hover:text-[var(--lp-text)] disabled:cursor-not-allowed disabled:opacity-50"
                          onClick={regenerateResponse}
                          disabled={loading}
                          title="Regenerate response"
                        >
                          <ArrowsClockwise size={13} weight="duotone" aria-hidden="true" />
                          <span>Retry</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleFeedback(index, 'up')}
                        aria-label="Mark response helpful"
                        className={`inline-flex cursor-pointer items-center rounded-[5px] p-1 transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated)] ${
                          feedback[index] === 'up'
                            ? 'text-[var(--lp-success)]'
                            : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                        }`}
                        title="Helpful"
                      >
                        <ThumbsUp size={14} weight="duotone" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFeedback(index, 'down')}
                        aria-label="Mark response not helpful"
                        className={`inline-flex cursor-pointer items-center rounded-[5px] p-1 transition-colors duration-150 ease-out hover:bg-[var(--lp-surface-elevated)] ${
                          feedback[index] === 'down'
                            ? 'text-[var(--lp-danger)]'
                            : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                        }`}
                        title="Not helpful"
                      >
                        <ThumbsDown size={14} weight="duotone" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {loading && !hasStartedText && (
            <TypingIndicator languageLabel={languageLabel} />
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Floating Jump to Bottom Pill */}
        {showJumpToBottom && (
          <button
            type="button"
            onClick={jumpToBottom}
            className="absolute bottom-3 left-1/2 z-10 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-3 py-1 font-sans text-[11px] font-medium text-[var(--lp-text)] shadow-md transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)]"
          >
            <ArrowDown
              size={13}
              weight="bold"
              className="text-[var(--lp-warning)]"
              aria-hidden="true"
            />
            <span>Jump to bottom</span>
          </button>
        )}
      </div>

      {/* Machined Inset Composer Footer */}
      <div className="shrink-0 border-t border-[var(--lp-border)] bg-[var(--lp-surface)] p-3">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] transition-[border-color,box-shadow] duration-150 ease-out focus-within:border-[var(--lp-accent)] focus-within:ring-2 focus-within:ring-[var(--lp-accent)]/20"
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
            className="ws-scroll max-h-[140px] w-full resize-none bg-transparent px-3.5 pt-3 pb-1 font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />

          <div className="flex items-center justify-between px-3 pt-1 pb-2.5">
            <span className="font-sans text-[11px] text-[var(--lp-text-muted)]">
              Enter to send &middot; Shift+Enter for new line
            </span>

            {loading || streaming ? (
              <button
                type="button"
                onClick={handleStop}
                aria-label="Stop generating"
                title="Stop generating"
                className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[7px] bg-[var(--lp-accent)] text-[var(--lp-accent-fg)] transition-opacity duration-150 ease-out hover:opacity-90"
              >
                <Stop size={14} weight="duotone" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Send message"
                disabled={!!errors.message}
                className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[7px] bg-[var(--lp-accent)] text-[var(--lp-accent-fg)] transition-opacity duration-150 ease-out hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <PaperPlaneTilt size={15} weight="duotone" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>

        <p className="mt-2 text-center font-sans text-[11px] text-[var(--lp-text-muted)]">
          AI can make mistakes. Verify code on Judge0 CE.
        </p>
      </div>
    </div>
  );
}

export default ChatAi;
