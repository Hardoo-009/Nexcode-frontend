import { BotMessageSquare, History, Terminal, Video } from 'lucide-react';
import Badge from './Badge';
import Reveal from './Reveal';
import Section from './Section';

const FEATURES = [
  {
    icon: Terminal,
    badge: 'JUDGE0 CE',
    badgeVariant: 'accent',
    title: 'Real execution on visible and hidden tests',
    body: 'Write code in a Monaco editor, verify your logic against visible sample inputs, and submit against hidden test suites. Judge0 CE compiles and runs your JavaScript, Java, and C++ code in isolated sandboxes.',
  },
  {
    icon: BotMessageSquare,
    badge: 'STREAMING AI',
    badgeVariant: 'accent',
    title: 'An AI tutor that reads your current code',
    body: 'When you get stuck on a test case, open the streaming AI DSA assistant. It sees the problem statement, your editor code, and your language so it can point out edge cases or complexity bottlenecks without dumping the full solution.',
  },
  {
    icon: History,
    badge: 'HISTORY',
    badgeVariant: 'neutral',
    title: 'Full submission history with code inspection',
    body: 'Every submission is stored with its verdict, runtime, memory usage, and exact code snapshot. Revisit older attempts to see what changed between a failing run and an accepted solution.',
  },
  {
    icon: Video,
    badge: 'ADMIN UPLOAD LIVE · PLAYBACK NEXT',
    badgeVariant: 'warning',
    title: 'Admin-authored video editorials',
    body: 'Problem authors can already create problems and upload walkthrough videos via Cloudinary through the admin suite. The student-facing video player is currently being built and is next on the roadmap.',
  },
];

export default function FeaturesSection() {
  return (
    <Section
      id="features"
      eyebrow="CAPABILITIES"
      title="Built for focused practice, not feed scrolling."
      subtitle="Every feature inside Nexcode exists to help you write, test, and understand DSA solutions faster."
      className="border-t border-border/60"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <Reveal key={feature.title} delay={index * 60}>
              <article className="nexcode-card-highlight flex h-full flex-col rounded-[8px] border border-border bg-surface p-6 transition-colors duration-150 ease-out hover:border-border-hover">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-border bg-bg">
                    <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                  </div>
                  <Badge variant={feature.badgeVariant}>{feature.badge}</Badge>
                </div>

                <h3 className="mt-5 font-display text-[18px] font-semibold leading-[1.3] tracking-[-0.015em] text-text md:text-[20px]">
                  {feature.title}
                </h3>

                <p className="mt-2.5 text-[15px] leading-[1.6] text-text-muted">
                  {feature.body}
                </p>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
