import axios from 'axios';
import { toast } from 'sonner';

const axiosClient = axios.create({
  baseURL: 'http://localhost:3000/',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

const IGNORED_401_PATHS = [
  '/user/check',
  '/user/login',
  '/user/register',
  '/user/verify-email',
  '/user/resend-otp',
  '/user/forgot-password',
  '/user/reset-password',
  '/user/logout',
];

const AUTH_PAGES = [
  '/login',
  '/signup',
  '/verify-email',
  '/forgot-password',
  '/reset-password',
];

let unauthorizedHandler = null;
let isHandlingSessionExpiry = false;

export function registerUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
  return () => {
    if (unauthorizedHandler === fn) {
      unauthorizedHandler = null;
    }
  };
}

export function formatRetryCountdown(retryAfter) {
  const seconds = Number(retryAfter);
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return 'Please wait a moment before trying again.';
  }
  if (seconds >= 60) {
    const mins = Math.ceil(seconds / 60);
    return `Try again in ${mins}m.`;
  }
  return `Try again in ${Math.ceil(seconds)}s.`;
}

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401) {
      const requestPath = String(error.config?.url || '')
        .split('?')[0]
        .toLowerCase();
      const isPublicAuthRequest = IGNORED_401_PATHS.some((path) =>
        requestPath.includes(path),
      );

      if (!isPublicAuthRequest && !isHandlingSessionExpiry) {
        isHandlingSessionExpiry = true;
        window.setTimeout(() => {
          isHandlingSessionExpiry = false;
        }, 3000);

        try {
          const currentPath =
            window.location.pathname + window.location.search;
          const isAuthPage = AUTH_PAGES.some((page) =>
            window.location.pathname.startsWith(page),
          );
          if (currentPath.startsWith('/') && !isAuthPage) {
            sessionStorage.setItem('nexcode_post_login_redirect', currentPath);
          }
        } catch {
          // Ignore storage errors
        }

        if (typeof unauthorizedHandler === 'function') {
          unauthorizedHandler();
        } else if (!window.location.pathname.startsWith('/login')) {
          window.location.replace('/login?reason=expired');
        }
      }
    }

    if (status === 429) {
      const retryAfterHeader = error.response?.headers?.['retry-after'];
      const rawRetry =
        error.response?.data?.retryAfter ?? Number(retryAfterHeader);
      const retryAfter =
        Number.isFinite(Number(rawRetry)) && Number(rawRetry) > 0
          ? Number(rawRetry)
          : null;
      const baseMessage =
        error.response?.data?.message ||
        'You are sending requests too quickly.';

      error.rateLimitInfo = {
        retryAfter,
        message: baseMessage,
      };

      const requestUrl = String(error.config?.url || '');
      const hasDedicatedCountdownUi =
        requestUrl.includes('/user/resend-otp') ||
        requestUrl.includes('/user/forgot-password');

      if (!hasDedicatedCountdownUi) {
        const hint = formatRetryCountdown(retryAfter);
        toast.warning(`${baseMessage} ${hint}`, {
          id: 'nexcode-rate-limit',
          duration: 5000,
        });
      }
    }

    return Promise.reject(error);
  },
);

export default axiosClient;
