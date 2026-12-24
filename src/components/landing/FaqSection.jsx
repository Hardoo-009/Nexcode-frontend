import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from '@phosphor-icons/react';
import { FAQ_ITEMS } from '../../data/landingFaqData';
import Section from './Section';

export default function FaqSection() {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <Section
      id="faq"
      title="Common questions."
      subtitle="Straight answers about supported languages, the AI tutor, and current limitations."
      align="center"
      narrow
    >
      <div className="divide-y divide-[var(--lp-border)] border-y border-[var(--lp-border)]">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          const buttonId = `faq-trigger-${item.id}`;
          const panelId = `faq-panel-${item.id}`;

          return (
            <div key={item.id}>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left transition-colors duration-150 ease-out hover:text-[var(--lp-accent)]"
              >
                <span className="font-display text-[17px] font-semibold leading-[1.35] text-[var(--lp-text)] sm:text-[18px]">
                  {item.question}
                </span>
                <Plus
                  size={16}
                  weight="duotone"
                  aria-hidden="true"
                  className={`shrink-0 text-[var(--lp-text-muted)] transition-transform duration-200 ease-out ${
                    isOpen ? 'rotate-45 text-[var(--lp-accent)]' : 'rotate-0'
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pb-5 text-[15px] leading-[1.65] text-[var(--lp-text-muted)]">
                      {item.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
