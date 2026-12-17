import { useState } from 'react';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../../data/landingFaqData';
import Reveal from './Reveal';
import Section from './Section';

export default function FaqSection() {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <Section
      id="faq"
      eyebrow="FAQ"
      title="Common questions."
      subtitle="Straight answers about supported languages, the AI assistant, and current limitations."
      align="center"
      narrow
      className="border-t border-border/60"
    >
      <Reveal>
        <div className="divide-y divide-border border-y border-border">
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
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left transition-colors duration-150 ease-out hover:text-accent"
                >
                  <span className="font-display text-[17px] font-semibold leading-[1.35] text-text md:text-[18px]">
                    {item.question}
                  </span>
                  <Plus
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-text-muted transition-transform duration-150 ease-out motion-reduce:transition-none ${
                      isOpen ? 'rotate-45 text-accent' : 'rotate-0'
                    }`}
                  />
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-5 text-[15px] leading-[1.6] text-text-muted">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Reveal>
    </Section>
  );
}
