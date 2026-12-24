import {
  ArrowsLeftRight,
  Binary,
  BracketsCurly,
  Cloud,
  Code,
  Cpu,
  Database,
  FlowArrow,
  GitBranch,
  GitFork,
  Graph,
  Hash,
  Key,
  LinkSimple,
  Robot,
  SlidersHorizontal,
  Stack,
  TerminalWindow,
} from '@phosphor-icons/react';
import Container from './Container';

const DSA_TOPICS = [
  { label: 'Arrays & Hashing', icon: Stack },
  { label: 'Dynamic Programming', icon: GitBranch },
  { label: 'Graphs & BFS/DFS', icon: Graph },
  { label: 'Linked Lists', icon: LinkSimple },
  { label: 'Hash Maps', icon: Hash },
  { label: 'Two Pointers', icon: ArrowsLeftRight },
  { label: 'Binary Search', icon: Binary },
  { label: 'Trees & Tries', icon: GitFork },
  { label: 'Sliding Window', icon: SlidersHorizontal },
  { label: 'Backtracking', icon: FlowArrow },
];

const ENGINE_PRIMITIVES = [
  { label: 'Judge0 CE', icon: TerminalWindow },
  { label: 'C++17', icon: Code },
  { label: 'Java', icon: BracketsCurly },
  { label: 'Node.js', icon: Cpu },
  { label: 'Groq LPU', icon: Robot },
  { label: 'Cloudinary', icon: Cloud },
  { label: 'Monaco Editor', icon: Code },
  { label: 'MongoDB', icon: Database },
  { label: 'JWT Auth', icon: Key },
];

function MarqueePill({ label, icon: Icon, accent = false }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs font-medium whitespace-nowrap ${
        accent
          ? 'border-[var(--lp-border-hover)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text)]'
          : 'border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-secondary)]'
      }`}
    >
      <Icon
        size={14}
        weight="duotone"
        aria-hidden="true"
        className={
          accent ? 'text-[var(--lp-accent)]' : 'text-[var(--lp-success)]'
        }
      />
      <span>{label}</span>
    </span>
  );
}

export default function ProjectStatusSection() {
  return (
    <section
      id="stack"
      aria-label="Supported DSA topics and engineering stack"
      className="border-t border-[var(--lp-border)] py-14 sm:py-16"
    >
      <Container>
        <div className="mb-8 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2 font-mono text-xs font-medium text-[var(--lp-text-muted)]">
            <Stack size={16} weight="duotone" className="text-[var(--lp-accent)]" aria-hidden="true" />
            <span>Core DSA tracks &amp; execution stack</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--lp-text-muted)]">
            <Cpu size={16} weight="duotone" className="text-[var(--lp-accent)]" aria-hidden="true" />
            <span>Built for speed, clarity, and real test coverage</span>
          </div>
        </div>
      </Container>

      <div className="lp-marquee-container lp-marquee-mask mx-auto max-w-[1360px] space-y-3 overflow-hidden">
        {/* Row 1: DSA Topics */}
        <div className="flex w-max gap-3 lp-marquee-track-left">
          {[...DSA_TOPICS, ...DSA_TOPICS].map((item, idx) => (
            <MarqueePill
              key={`topic-${idx}-${item.label}`}
              label={item.label}
              icon={item.icon}
            />
          ))}
        </div>

        {/* Row 2: Engineering Primitives */}
        <div className="flex w-max gap-3 lp-marquee-track-right">
          {[...ENGINE_PRIMITIVES, ...ENGINE_PRIMITIVES].map((item, idx) => (
            <MarqueePill
              key={`eng-${idx}-${item.label}`}
              label={item.label}
              icon={item.icon}
              accent
            />
          ))}
        </div>
      </div>
    </section>
  );
}
