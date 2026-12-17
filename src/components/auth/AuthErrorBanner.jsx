import { AlertCircle } from 'lucide-react';

const NETWORK_ERROR_FRIENDLY =
  'Cannot reach Nexcode servers right now. Check your connection and try again.';

function normalizeErrorMessage(error, fallbackMessage) {
  if (!error) return null;

  let raw = '';
  if (typeof error === 'string') {
    raw = error.trim();
  } else if (typeof error === 'object' && typeof error.message === 'string') {
    raw = error.message.trim();
  }

  if (!raw) return fallbackMessage;
  if (raw.toLowerCase() === 'network error') return NETWORK_ERROR_FRIENDLY;
  return raw;
}

export default function AuthErrorBanner({ error, fallbackMessage }) {
  const message = normalizeErrorMessage(error, fallbackMessage);
  if (!message) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex items-start gap-2.5 rounded-[6px] border border-danger/30 bg-danger/12 px-3.5 py-3 text-sm text-danger"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
