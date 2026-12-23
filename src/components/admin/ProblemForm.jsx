import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import AdminShell from './AdminShell';
import axiosClient from '../../utils/axiosClient';

const LANGUAGES = [
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'javascript', label: 'JavaScript' },
];

const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.enum(['array', 'linkedList', 'graph', 'dp']),
  visibleTestCases: z
    .array(
      z.object({
        input: z.string().min(1, 'Input is required'),
        output: z.string().min(1, 'Output is required'),
        explanation: z.string().min(1, 'Explanation is required'),
      }),
    )
    .min(1, 'At least one visible test case is required'),
  hiddenTestCases: z
    .array(
      z.object({
        input: z.string().min(1, 'Input is required'),
        output: z.string().min(1, 'Output is required'),
      }),
    )
    .min(1, 'At least one hidden test case is required'),
  starterCode: z
    .array(
      z.object({
        language: z.enum(['cpp', 'java', 'javascript']),
        boilerplateCode: z.string().min(1, 'Starter code is required'),
      }),
    )
    .length(3, 'All three languages are required'),
  referenceSolution: z
    .array(
      z.object({
        language: z.enum(['cpp', 'java', 'javascript']),
        completeCode: z.string().min(1, 'Complete code is required'),
      }),
    )
    .length(3, 'All three languages are required'),
});

function normalizeLanguageKey(lang) {
  const normalized = String(lang || '').trim().toLowerCase();
  if (normalized === 'c++' || normalized === 'cpp') return 'cpp';
  if (normalized === 'java') return 'java';
  if (normalized === 'javascript' || normalized === 'js') return 'javascript';
  return normalized;
}

function normalizeTagEnum(rawTags) {
  const first = Array.isArray(rawTags) ? rawTags[0] : rawTags;
  const normalized = String(first || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (normalized === 'linkedlist') return 'linkedList';
  if (normalized === 'graph') return 'graph';
  if (normalized === 'dp') return 'dp';
  return 'array';
}

function mapProblemToFormValues(problem) {
  if (!problem) {
    return {
      title: '',
      description: '',
      difficulty: 'easy',
      tags: 'array',
      visibleTestCases: [{ input: '', output: '', explanation: '' }],
      hiddenTestCases: [{ input: '', output: '' }],
      starterCode: LANGUAGES.map((lang) => ({
        language: lang.id,
        boilerplateCode: '',
      })),
      referenceSolution: LANGUAGES.map((lang) => ({
        language: lang.id,
        completeCode: '',
      })),
    };
  }

  const rawStarterCode = Array.isArray(problem.starterCode)
    ? problem.starterCode
    : Array.isArray(problem.startCode)
      ? problem.startCode
      : [];

  const rawReference = Array.isArray(problem.referenceSolution)
    ? problem.referenceSolution
    : [];

  const visible =
    Array.isArray(problem.visibleTestCases) &&
    problem.visibleTestCases.length > 0
      ? problem.visibleTestCases.map((tc) => ({
          input: tc?.input || '',
          output: tc?.output || '',
          explanation: tc?.explanation || '',
        }))
      : [{ input: '', output: '', explanation: '' }];

  const hidden =
    Array.isArray(problem.hiddenTestCases) &&
    problem.hiddenTestCases.length > 0
      ? problem.hiddenTestCases.map((tc) => ({
          input: tc?.input || '',
          output: tc?.output || '',
        }))
      : [{ input: '', output: '' }];

  const difficultyVal = String(problem.difficulty || 'easy')
    .trim()
    .toLowerCase();

  return {
    title: problem.title || '',
    description: problem.description || '',
    difficulty: ['easy', 'medium', 'hard'].includes(difficultyVal)
      ? difficultyVal
      : 'easy',
    tags: normalizeTagEnum(problem.tags),
    visibleTestCases: visible,
    hiddenTestCases: hidden,
    starterCode: LANGUAGES.map((lang) => {
      const found = rawStarterCode.find(
        (item) => normalizeLanguageKey(item?.language) === lang.id,
      );
      return {
        language: lang.id,
        boilerplateCode: found?.boilerplateCode ?? found?.initialCode ?? '',
      };
    }),
    referenceSolution: LANGUAGES.map((lang) => {
      const found = rawReference.find(
        (item) => normalizeLanguageKey(item?.language) === lang.id,
      );
      return {
        language: lang.id,
        completeCode: found?.completeCode ?? '',
      };
    }),
  };
}

function parseBackendError(err) {
  const data = err?.response?.data;
  if (typeof data === 'string' && data.trim()) {
    return { title: data.trim(), detail: null };
  }
  const message =
    data?.message || err?.message || 'Request failed. Please try again.';
  let detail = null;
  if (data?.error) {
    detail =
      typeof data.error === 'string'
        ? data.error
        : JSON.stringify(data.error, null, 2);
  }
  return { title: message, detail };
}

const inputBaseClass =
  'w-full rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 py-2.5 font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] transition-colors focus:border-[var(--lp-accent)] focus:outline-none';

const monoTextareaClass =
  'w-full rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 py-2.5 font-mono text-[13px] leading-[1.6] text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] transition-colors focus:border-[var(--lp-accent)] focus:outline-none';

export default function ProblemForm({
  mode = 'create',
  problemId,
  initialData = null,
}) {
  const isEdit = mode === 'edit';
  const [activeLangIndex, setActiveLangIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(problemSchema),
    shouldUnregister: false,
    defaultValues: mapProblemToFormValues(initialData),
  });

  useEffect(() => {
    if (isEdit && initialData) {
      reset(mapProblemToFormValues(initialData));
    }
  }, [isEdit, initialData, reset]);

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible,
  } = useFieldArray({
    control,
    name: 'visibleTestCases',
  });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden,
  } = useFieldArray({
    control,
    name: 'hiddenTestCases',
  });

  const watchedStarterCode = useWatch({ control, name: 'starterCode' });
  const watchedReference = useWatch({ control, name: 'referenceSolution' });

  const onInvalid = (formErrors) => {
    toast.error('Please fix the highlighted form errors before saving.');

    if (formErrors.starterCode || formErrors.referenceSolution) {
      const firstBadTab = LANGUAGES.findIndex(
        (_, idx) =>
          Boolean(formErrors.starterCode?.[idx]) ||
          Boolean(formErrors.referenceSolution?.[idx]),
      );
      if (firstBadTab !== -1) {
        setActiveLangIndex(firstBadTab);
      }
    }

    requestAnimationFrame(() => {
      const firstErrorEl = document.querySelector('[data-field-error="true"]');
      firstErrorEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  const onSubmit = async (data) => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitFeedback(null);
    const toastId = toast.loading('Verifying reference solutions on Judge0...');

    try {
      if (isEdit) {
        await axiosClient.put(`/problem/update/${problemId}`, data);
        toast.success('Problem updated successfully', { id: toastId });
        setSubmitFeedback({
          type: 'success',
          title: 'Problem updated successfully.',
          detail: 'All reference solutions passed Judge0 verification.',
          savedId: problemId,
        });
      } else {
        const res = await axiosClient.post('/problem/create', data);
        const createdId = res?.data?.problem?._id || res?.data?._id || null;
        toast.success('Problem created successfully', { id: toastId });
        setSubmitFeedback({
          type: 'success',
          title: 'Problem created successfully.',
          detail: 'Reference solutions verified on Judge0 and saved.',
          savedId: createdId,
        });
        reset(mapProblemToFormValues(null));
      }
    } catch (err) {
      console.error('Problem save error:', err);
      const parsed = parseBackendError(err);
      toast.error(parsed.title, { id: toastId });
      setSubmitFeedback({
        type: 'error',
        title: parsed.title,
        detail: parsed.detail,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminShell
      backTo={isEdit ? '/admin/update' : '/admin'}
      backLabel={isEdit ? 'Update Problems' : 'Admin Panel'}
      breadcrumb={
        isEdit ? initialData?.title || 'Edit Problem' : 'Create Problem'
      }
    >
      <div className="mx-auto max-w-[900px]">
        {/* Header */}
        <div className="mb-7">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
            {isEdit ? 'Edit Problem' : 'New Problem'}
          </p>
          <h1 className="mt-1.5 font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--lp-text)] sm:text-[30px]">
            {isEdit ? 'Update Problem' : 'Create Problem'}
          </h1>
          <p className="mt-1.5 font-sans text-[14px] text-[var(--lp-text-secondary)]">
            Reference solutions are verified against visible test cases on
            Judge0 before saving.
          </p>
        </div>

        {/* Submission Feedback Banner */}
        {submitFeedback && (
          <div
            role={submitFeedback.type === 'error' ? 'alert' : 'status'}
            className="mb-6 rounded-[12px] border p-4"
            style={{
              backgroundColor: `color-mix(in srgb, ${
                submitFeedback.type === 'success'
                  ? 'var(--lp-success)'
                  : 'var(--lp-danger)'
              } 10%, var(--lp-surface))`,
              borderColor: `color-mix(in srgb, ${
                submitFeedback.type === 'success'
                  ? 'var(--lp-success)'
                  : 'var(--lp-danger)'
              } 32%, transparent)`,
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {submitFeedback.type === 'success' ? (
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lp-success)]"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lp-danger)]"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-sans text-sm font-semibold text-[var(--lp-text)]">
                    {submitFeedback.title}
                  </p>
                  {submitFeedback.detail && (
                    <pre className="mt-1.5 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-[var(--lp-text-secondary)]">
                      {submitFeedback.detail}
                    </pre>
                  )}
                  {submitFeedback.type === 'success' && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Link
                        to="/problems"
                        className="inline-flex h-8 items-center rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
                      >
                        View Problems
                      </Link>
                      {submitFeedback.savedId && (
                        <Link
                          to={`/problem/${submitFeedback.savedId}`}
                          className="inline-flex h-8 items-center rounded-[7px] bg-[var(--lp-accent)] px-3 font-sans text-xs font-semibold text-[var(--lp-accent-fg)] hover:opacity-90"
                        >
                          Open in Workspace
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSubmitFeedback(null)}
                aria-label="Dismiss notification"
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-6">
          {/* Section 1: Basic Information */}
          <section className="admin-card rounded-[12px] p-5 sm:p-6">
            <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
              Basic Information
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="problem-title"
                  className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  Title
                </label>
                <input
                  id="problem-title"
                  type="text"
                  placeholder="e.g. Two Sum"
                  {...register('title')}
                  className={inputBaseClass}
                />
                {errors.title && (
                  <p
                    data-field-error="true"
                    className="mt-1 font-sans text-xs text-[var(--lp-danger)]"
                  >
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="problem-description"
                  className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  Description
                </label>
                <textarea
                  id="problem-description"
                  rows={5}
                  placeholder="Describe the problem statement, constraints, and edge cases..."
                  {...register('description')}
                  className={`${inputBaseClass} resize-y`}
                />
                {errors.description && (
                  <p
                    data-field-error="true"
                    className="mt-1 font-sans text-xs text-[var(--lp-danger)]"
                  >
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="problem-difficulty"
                    className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                  >
                    Difficulty
                  </label>
                  <select
                    id="problem-difficulty"
                    {...register('difficulty')}
                    className={inputBaseClass}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                  {errors.difficulty && (
                    <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                      {errors.difficulty.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="problem-tags"
                    className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                  >
                    Topic Tag
                  </label>
                  <select
                    id="problem-tags"
                    {...register('tags')}
                    className={inputBaseClass}
                  >
                    <option value="array">Array</option>
                    <option value="linkedList">Linked List</option>
                    <option value="graph">Graph</option>
                    <option value="dp">DP</option>
                  </select>
                  {errors.tags && (
                    <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                      {errors.tags.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Test Cases */}
          <section className="admin-card rounded-[12px] p-5 sm:p-6">
            <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
              Test Cases
            </h2>

            {/* Visible Test Cases */}
            <div className="mt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-sans text-sm font-medium text-[var(--lp-text)]">
                    Visible Test Cases
                  </h3>
                  <span className="rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--lp-text-secondary)]">
                    {visibleFields.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    appendVisible({ input: '', output: '', explanation: '' })
                  }
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Visible Case</span>
                </button>
              </div>

              {errors.visibleTestCases?.message && (
                <p className="font-sans text-xs text-[var(--lp-danger)]">
                  {errors.visibleTestCases.message}
                </p>
              )}

              <div className="space-y-3">
                {visibleFields.map((field, index) => (
                  <div
                    key={field.id}
                    className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-mono text-xs font-medium text-[var(--lp-text-secondary)]">
                        Case #{index + 1}
                      </span>
                      <button
                        type="button"
                        disabled={visibleFields.length <= 1}
                        onClick={() => removeVisible(index)}
                        style={{ color: 'var(--lp-danger)' }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-1 font-sans text-xs font-medium transition-colors hover:bg-[color-mix(in_srgb,var(--lp-danger)_10%,transparent)] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-sans text-[11px] font-medium text-[var(--lp-text-muted)]">
                          Input
                        </label>
                        <textarea
                          rows={2}
                          placeholder="e.g. nums = [2,7,11,15], target = 9"
                          {...register(`visibleTestCases.${index}.input`)}
                          className={monoTextareaClass}
                        />
                        {errors.visibleTestCases?.[index]?.input && (
                          <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                            {errors.visibleTestCases[index].input.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1 block font-sans text-[11px] font-medium text-[var(--lp-text-muted)]">
                          Output
                        </label>
                        <textarea
                          rows={2}
                          placeholder="e.g. [0,1]"
                          {...register(`visibleTestCases.${index}.output`)}
                          className={monoTextareaClass}
                        />
                        {errors.visibleTestCases?.[index]?.output && (
                          <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                            {errors.visibleTestCases[index].output.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-3">
                      <label className="mb-1 block font-sans text-[11px] font-medium text-[var(--lp-text-muted)]">
                        Explanation
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Explain why this output is expected..."
                        {...register(`visibleTestCases.${index}.explanation`)}
                        className={inputBaseClass}
                      />
                      {errors.visibleTestCases?.[index]?.explanation && (
                        <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                          {errors.visibleTestCases[index].explanation.message}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hidden Test Cases */}
            <div className="mt-7 space-y-3 border-t border-[var(--lp-border)] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-sans text-sm font-medium text-[var(--lp-text)]">
                    Hidden Test Cases
                  </h3>
                  <span className="rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--lp-text-secondary)]">
                    {hiddenFields.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => appendHidden({ input: '', output: '' })}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Hidden Case</span>
                </button>
              </div>

              {errors.hiddenTestCases?.message && (
                <p className="font-sans text-xs text-[var(--lp-danger)]">
                  {errors.hiddenTestCases.message}
                </p>
              )}

              <div className="space-y-3">
                {hiddenFields.map((field, index) => (
                  <div
                    key={field.id}
                    className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-mono text-xs font-medium text-[var(--lp-text-secondary)]">
                        Hidden Case #{index + 1}
                      </span>
                      <button
                        type="button"
                        disabled={hiddenFields.length <= 1}
                        onClick={() => removeHidden(index)}
                        style={{ color: 'var(--lp-danger)' }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-1 font-sans text-xs font-medium transition-colors hover:bg-[color-mix(in_srgb,var(--lp-danger)_10%,transparent)] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-sans text-[11px] font-medium text-[var(--lp-text-muted)]">
                          Input
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Hidden input..."
                          {...register(`hiddenTestCases.${index}.input`)}
                          className={monoTextareaClass}
                        />
                        {errors.hiddenTestCases?.[index]?.input && (
                          <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                            {errors.hiddenTestCases[index].input.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1 block font-sans text-[11px] font-medium text-[var(--lp-text-muted)]">
                          Output
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Expected output..."
                          {...register(`hiddenTestCases.${index}.output`)}
                          className={monoTextareaClass}
                        />
                        {errors.hiddenTestCases?.[index]?.output && (
                          <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                            {errors.hiddenTestCases[index].output.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 3: Tabbed Code Templates */}
          <section className="admin-card rounded-[12px] p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
                  Code Templates
                </h2>
                <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
                  Provide starter code and a verified reference solution for all
                  three languages.
                </p>
              </div>

              {/* Language Tabs: C++ | Java | JavaScript */}
              <div
                role="tablist"
                aria-label="Code template languages"
                className="inline-flex w-fit items-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-1"
              >
                {LANGUAGES.map((lang, idx) => {
                  const isActive = activeLangIndex === idx;
                  const hasStart = Boolean(
                    watchedStarterCode?.[idx]?.boilerplateCode?.trim(),
                  );
                  const hasRef = Boolean(
                    watchedReference?.[idx]?.completeCode?.trim(),
                  );
                  const isComplete = hasStart && hasRef;
                  const hasError = Boolean(
                    errors.starterCode?.[idx] ||
                      errors.referenceSolution?.[idx],
                  );

                  return (
                    <button
                      key={lang.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveLangIndex(idx)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-3 py-1.5 font-sans text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--lp-accent)] text-[var(--lp-accent-fg)]'
                          : 'text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                      }`}
                    >
                      <span>{lang.label}</span>
                      {hasError ? (
                        <span
                          aria-label="Validation error"
                          className="h-1.5 w-1.5 rounded-full bg-[var(--lp-danger)]"
                        />
                      ) : (
                        isComplete && (
                          <span
                            aria-label="Complete"
                            className="h-1.5 w-1.5 rounded-full bg-[var(--lp-success)]"
                          />
                        )
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* All 3 panels stay mounted so switching tabs never loses edits */}
            <div className="mt-5">
              {LANGUAGES.map((lang, idx) => (
                <div
                  key={lang.id}
                  className={activeLangIndex === idx ? 'space-y-4' : 'hidden'}
                >
                  <input
                    type="hidden"
                    value={lang.id}
                    {...register(`starterCode.${idx}.language`)}
                  />
                  <input
                    type="hidden"
                    value={lang.id}
                    {...register(`referenceSolution.${idx}.language`)}
                  />

                  <div>
                    <label
                      htmlFor={`starter-code-${idx}`}
                      className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                    >
                      {lang.label} &middot; Starter / Initial Code
                    </label>
                    <textarea
                      id={`starter-code-${idx}`}
                      rows={7}
                      spellCheck={false}
                      placeholder={`Enter ${lang.label} starter code...`}
                      {...register(`starterCode.${idx}.boilerplateCode`)}
                      className={`${monoTextareaClass} ws-code-font`}
                    />
                    {errors.starterCode?.[idx]?.boilerplateCode && (
                      <p
                        data-field-error="true"
                        className="mt-1 font-sans text-xs text-[var(--lp-danger)]"
                      >
                        {errors.starterCode[idx].boilerplateCode.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`reference-code-${idx}`}
                      className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                    >
                      {lang.label} &middot; Reference Solution
                    </label>
                    <textarea
                      id={`reference-code-${idx}`}
                      rows={9}
                      spellCheck={false}
                      placeholder={`Enter ${lang.label} reference solution...`}
                      {...register(`referenceSolution.${idx}.completeCode`)}
                      className={`${monoTextareaClass} ws-code-font`}
                    />
                    {errors.referenceSolution?.[idx]?.completeCode && (
                      <p
                        data-field-error="true"
                        className="mt-1 font-sans text-xs text-[var(--lp-danger)]"
                      >
                        {errors.referenceSolution[idx].completeCode.message}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Submit Footer */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Link
              to={isEdit ? '/admin/update' : '/admin'}
              className="inline-flex h-10 items-center justify-center rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 font-sans text-sm font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-[var(--lp-cta-bg)] px-5 font-sans text-sm font-semibold text-[var(--lp-cta-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {submitting
                  ? 'Verifying reference solutions on Judge0...'
                  : isEdit
                    ? 'Save Changes'
                    : 'Create Problem'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </AdminShell>
  );
}
