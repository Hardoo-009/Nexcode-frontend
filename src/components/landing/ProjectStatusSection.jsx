import {
  ArrowLeftRight,
  Binary,
  BotMessageSquare,
  Braces,
  Cloud,
  Code2,
  Cpu,
  Database,
  GitBranch,
  GitFork,
  Hash,
  KeyRound,
  Layers,
  Link2,
  Network,
  SlidersHorizontal,
  Terminal,
  Workflow,
} from 'lucide-react';
import Container from './Container';

const DSA_TOPICS = [
  { label: 'Arrays & Hashing', icon: Layers },
  { label: 'Dynamic Programming', icon: GitBranch },
  { label: 'Graphs & BFS/DFS', icon: Network },
  { label: 'Linked Lists', icon: Link2 },
  { label: 'Hash Maps', icon: Hash },
  { label: 'Two Pointers', icon: ArrowLeftRight },
  { label: 'Binary Search', icon: Binary },
  { label: 'Trees & Tries', icon: GitFork },
  { label: 'Sliding Window', icon: SlidersHorizontal },
  { label: 'Backtracking', icon: Workflow },
];

const ENGINE_PRIMITIVES = [
  { label: 'Judge0 CE', icon: Terminal },
  { label: 'C++17', icon: Code2 },
  { label: 'Java', icon: Braces },
  { label: 'Node.js', icon: Cpu },
  { label: 'Groq LPU', icon: BotMessageSquare },
  { label: 'Cloudinary', icon: Cloud },
  { label: 'Monaco Editor', icon: Code2 },
  { label: 'MongoDB', icon: Database },
  { label: 'JWT Auth', icon: KeyRound },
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
        strokeWidth={1.8}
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
            <Layers className="h-4 w-4 text-[var(--lp-accent)]" aria-hidden="true" />
            <span>Core DSA tracks &amp; execution stack</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--lp-text-muted)]">
            <Cpu className="h-4 w-4 text-[var(--lp-accent-sky)]" aria-hidden="true" />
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
