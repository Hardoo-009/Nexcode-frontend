import { useEffect, useState } from 'react';
import { ArrowRight, CircleNotch } from '@phosphor-icons/react';
import { getOAuthUrl } from '../../utils/oauth';

export function GoogleMark({ className = 'h-[18px] w-[18px] shrink-0' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.225 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.22 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.02 14.03A7.2 7.2 0 0 1 4.64 12c0-.7.13-1.39.38-2.03V6.83H1.01A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.01 5.17l4.01-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.78 1.01 6.83l4.01 3.14C6 6.94 8.75 4.75 12 4.75Z"
      />
    </svg>
  );
}

export function GitHubMark({ className = 'h-[18px] w-[18px] shrink-0' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

const oauthBtnClass = [
  'group flex h-11 w-full cursor-pointer items-center justify-between rounded-[10px] border px-4 font-sans text-sm font-medium tracking-[-0.01em] transition-all duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60',
  'border-white/22 bg-[#f2ede5] text-[#191715] shadow-[0_2px_8px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.8)] hover:bg-white',
  "[[data-nexcode-theme='light']_&]:border-[#cbd5e1] [[data-nexcode-theme='light']_&]:bg-white [[data-nexcode-theme='light']_&]:text-[#0f172a] [[data-nexcode-theme='light']_&]:shadow-[0_1px_3px_rgba(15,23,42,0.08)] [[data-nexcode-theme='light']_&]:hover:border-[#94a3b8] [[data-nexcode-theme='light']_&]:hover:bg-[#f8fafc]",
].join(' ');

export default function OAuthButtons({ disabled = false }) {
  const [loadingProvider, setLoadingProvider] = useState(null);

  useEffect(() => {
    const resetLoading = () => setLoadingProvider(null);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setLoadingProvider(null);
      }
    };

    window.addEventListener('pageshow', resetLoading);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pageshow', resetLoading);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const isBusy = disabled || loadingProvider !== null;

  const handleOAuth = (provider) => {
    if (isBusy) return;
    setLoadingProvider(provider);
    window.location.assign(getOAuthUrl(provider));
  };

  return (
    <div className="mt-4">
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => handleOAuth('google')}
          className={oauthBtnClass}
        >
          <span className="flex items-center gap-3">
            {loadingProvider === 'google' ? (
              <CircleNotch
                size={18}
                weight="bold"
                className="shrink-0 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <GoogleMark className="h-[18px] w-[18px] shrink-0" />
            )}
            <span>
              {loadingProvider === 'google'
                ? 'Redirecting to Google...'
                : 'Continue with Google'}
            </span>
          </span>
          <ArrowRight
            size={14}
            weight="bold"
            aria-hidden="true"
            className="shrink-0 opacity-40 transition-all duration-150 group-hover:opacity-90 motion-safe:group-hover:translate-x-[3px]"
          />
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => handleOAuth('github')}
          className={oauthBtnClass}
        >
          <span className="flex items-center gap-3">
            {loadingProvider === 'github' ? (
              <CircleNotch
                size={18}
                weight="bold"
                className="shrink-0 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <GitHubMark className="h-[18px] w-[18px] shrink-0" />
            )}
            <span>
              {loadingProvider === 'github'
                ? 'Redirecting to GitHub...'
                : 'Continue with GitHub'}
            </span>
          </span>
          <ArrowRight
            size={14}
            weight="bold"
            aria-hidden="true"
            className="shrink-0 opacity-40 transition-all duration-150 group-hover:opacity-90 motion-safe:group-hover:translate-x-[3px]"
          />
        </button>
      </div>

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#3e3933] [[data-nexcode-theme='light']_&]:bg-[#cbd5e1]" />
        <span className="font-sans text-xs font-medium text-[var(--lp-text-muted)]">
          or continue with email
        </span>
        <span className="h-px flex-1 bg-[#3e3933] [[data-nexcode-theme='light']_&]:bg-[#cbd5e1]" />
      </div>
    </div>
  );
}
