import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  PencilSimple,
  PlusCircle,
  Trash,
  UsersThree,
  VideoCamera,
} from '@phosphor-icons/react';
import AdminShell from '../components/admin/AdminShell';
import axiosClient from '../utils/axiosClient';

const ADMIN_OPTIONS = [
  {
    id: 'create',
    title: 'Create Problem',
    description:
      'Author a new coding problem with description, test cases, and starter code.',
    icon: PlusCircle,
    colorVar: 'var(--lp-success)',
    route: '/admin/create',
  },
  {
    id: 'update',
    title: 'Update Problem',
    description:
      'Edit existing problem statements, tags, difficulty, and reference solutions.',
    icon: PencilSimple,
    colorVar: 'var(--lp-warning)',
    route: '/admin/update',
  },
  {
    id: 'delete',
    title: 'Delete Problem',
    description:
      'Search and safely remove outdated or duplicate problems from the bank.',
    icon: Trash,
    colorVar: 'var(--lp-danger)',
    route: '/admin/delete',
  },
  {
    id: 'video',
    title: 'Video Editorials',
    description:
      'Upload Cloudinary walkthroughs or remove existing video editorials.',
    icon: VideoCamera,
    colorVar: 'var(--lp-accent)',
    route: '/admin/video',
  },
  {
    id: 'admins',
    title: 'Manage Admins',
    description:
      'Create verified administrator accounts and review who has full platform access.',
    icon: UsersThree,
    colorVar: 'var(--lp-accent)',
    route: '/admin/admins',
  },
];

export default function Admin() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosClient.get('/problem/getAllProblem');
        if (cancelled) return;
        const list = Array.isArray(data?.getProblem) ? data.getProblem : [];
        const videoCount = list.filter((p) => Boolean(p?.secureUrl)).length;
        setStats({ total: list.length, videos: videoCount });
      } catch {
        // Optional stats pill — ignore silently if unavailable
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AdminShell backTo="/problems" backLabel="Problems">
      {/* Compact Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
            Administration
          </p>
          <h1 className="mt-1.5 font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--lp-text)] sm:text-[32px]">
            Admin Panel
          </h1>
          <p className="mt-1.5 font-sans text-[14.5px] leading-[1.55] text-[var(--lp-text-secondary)]">
            Manage problems, test cases, and video editorials across Nexcode.
          </p>
        </div>

        {stats && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1 font-sans text-xs text-[var(--lp-text-secondary)]">
              <span className="font-mono font-medium tabular-nums text-[var(--lp-text)]">
                {stats.total}
              </span>
              <span>{stats.total === 1 ? 'problem' : 'problems'}</span>
            </span>
            {stats.videos > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1 font-sans text-xs text-[var(--lp-text-secondary)]">
                <span className="font-mono font-medium tabular-nums text-[var(--lp-text)]">
                  {stats.videos}
                </span>
                <span>{stats.videos === 1 ? 'video' : 'videos'}</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Balanced 2x2 Grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
        {ADMIN_OPTIONS.map((option, index) => {
          const IconComponent = option.icon;
          return (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: index * 0.04 }}
            >
              <Link
                to={option.route}
                className="admin-card group flex h-full flex-col justify-between rounded-[12px] p-5 transition-[border-color,transform] duration-150 ease-out hover:-translate-y-0.5 hover:border-[var(--lp-border-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lp-accent)] sm:p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-[9px] border"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${option.colorVar} 12%, var(--lp-surface-input))`,
                        borderColor: `color-mix(in srgb, ${option.colorVar} 28%, transparent)`,
                        color: option.colorVar,
                      }}
                    >
                      <IconComponent size={20} weight="duotone" aria-hidden="true" />
                    </div>

                    <ArrowUpRight
                      size={16}
                      weight="duotone"
                      className="shrink-0 text-[var(--lp-text-muted)] transition-[color,transform] duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--lp-text)]"
                      aria-hidden="true"
                    />
                  </div>

                  <h2 className="mt-4 font-display text-[18px] font-semibold tracking-[-0.015em] text-[var(--lp-text)]">
                    {option.title}
                  </h2>

                  <p className="mt-1.5 font-sans text-[13.5px] leading-[1.55] text-[var(--lp-text-secondary)]">
                    {option.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-1.5 font-sans text-xs font-medium text-[var(--lp-text-muted)] transition-colors duration-150 group-hover:text-[var(--lp-text)]">
                  <span>Open {option.title.toLowerCase()}</span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </AdminShell>
  );
}
