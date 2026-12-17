import Reveal from './Reveal';
import Section from './Section';

const STEPS = [
  {
    index: '01',
    title: 'Pick a problem by topic or difficulty',
    body: 'Browse the problem list using difficulty filters, topic tags, and your solved status. Spend your study block on the exact pattern you want to drill.',
  },
  {
    index: '02',
    title: 'Write, test, and submit your solution',
    body: 'Code in the Monaco editor using JavaScript, Java, or C++. Run against visible samples while debugging, then submit to Judge0 CE to test against hidden cases.',
  },
  {
    index: '03',
    title: 'Unstick yourself and inspect your history',
    body: 'Use the streaming AI assistant for targeted hints when your logic stalls. Review past verdicts, runtimes, memory usage, and code snapshots in your submission history.',
  },
];

export default function HowItWorksSection() {
  return (
    <Section
      id="how-it-works"
      eyebrow="WORKFLOW"
      title="Three steps from blank editor to clean submission."
      subtitle="Filter what you need to practice, verify your logic against real test cases, and keep a record of every attempt."
      className="border-t border-border/60"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {STEPS.map((step, idx) => (
          <Reveal key={step.index} delay={idx * 60}>
            <div className="border-t border-border pt-6 md:px-1">
              <span className="font-mono text-sm font-medium tracking-[0.06em] text-accent">
                {step.index}
              </span>
              <h3 className="mt-3 font-display text-[18px] font-semibold leading-[1.3] tracking-[-0.015em] text-text md:text-[20px]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-text-muted">
                {step.body}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
