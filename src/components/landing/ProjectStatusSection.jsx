import { Check, Minus } from 'lucide-react';
import Reveal from './Reveal';
import Section from './Section';

const STATUS_ROWS = [
  {
    working: 'Email and password accounts with JWT auth',
    notBuilt: 'Google sign-in (button visible, OAuth not wired)',
  },
  {
    working: 'Problem filtering by difficulty, tag, and solved status',
    notBuilt: 'Contests, leaderboards, and daily streaks',
  },
  {
    working: 'Monaco editor with Judge0 CE (JS, Java, C++)',
    notBuilt: 'Student video editorial playback (admin upload is live)',
  },
  {
    working: 'Visible test runs, hidden test submissions, and history',
    notBuilt: 'Community discussions, public profiles, and social features',
  },
  {
    working: 'Context-aware streaming AI DSA assistant',
    notBuilt: 'Paid plans or subscription tiers',
  },
];

export default function ProjectStatusSection() {
  return (
    <Section
      id="honest-status"
      eyebrow="PROJECT STATUS"
      title="Early, student-built, and honest about what works."
      subtitle="Nexcode is an actively developed project built for placement prep. Here is what is live today and what we have not built yet."
      className="border-t border-border/60"
    >
      <Reveal>
        <div className="nexcode-card-highlight rounded-[8px] border border-border bg-surface p-6 md:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[40fr_60fr] lg:items-start">
            <div>
              <p className="text-[15px] leading-[1.65] text-text-muted">
                Too many practice sites hide basic execution behind bloated
                social feeds or promise features that do not exist yet. Nexcode
                starts with the core loop: a clean problem list, a real code
                judge, submission tracking, and an AI tutor that respects your
                learning process. Everything else waits until the fundamentals
                are solid.
              </p>
            </div>

            <div className="overflow-x-auto rounded-[8px] border border-border bg-bg">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-elevated">
                    <th
                      scope="col"
                      className="px-4 py-3 font-mono text-xs font-medium uppercase tracking-[0.06em] text-text-muted"
                    >
                      Working today
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 font-mono text-xs font-medium uppercase tracking-[0.06em] text-text-muted"
                    >
                      Not built yet
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {STATUS_ROWS.map((row) => (
                    <tr
                      key={row.working}
                      className="transition-colors duration-150 hover:bg-surface-elevated/60"
                    >
                      <td className="px-4 py-3 align-top text-[14px] leading-[1.5] text-text">
                        <div className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-success"
                            aria-hidden="true"
                          />
                          <span>{row.working}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top text-[14px] leading-[1.5] text-text-muted">
                        <div className="flex items-start gap-2.5">
                          <Minus
                            className="mt-0.5 h-4 w-4 shrink-0 text-text-subtle"
                            aria-hidden="true"
                          />
                          <span>{row.notBuilt}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
