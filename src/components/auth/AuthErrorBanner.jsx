import { AnimatePresence, motion } from 'motion/react';
import { WarningCircle } from '@phosphor-icons/react';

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

  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.div
          role="alert"
          aria-live="assertive"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div
            className="flex items-start gap-2.5 rounded-[8px] border px-3.5 py-3 text-sm"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--lp-danger) 11%, transparent)',
              borderColor:
                'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
              color: 'var(--lp-danger)',
            }}
          >
            <WarningCircle
              size={16}
              weight="duotone"
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <span>{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
