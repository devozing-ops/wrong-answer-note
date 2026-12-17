'use client';

import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { useFetch } from '@/lib/client-api';
import type { Note, NoteInput, Subject } from '@/lib/types';
import { btnPrimary, btnSecondary, ErrorBox, Spinner } from '@/components/ui';

type Props = {
  initial?: Note;
  submitLabel: string;
  onSubmit: (values: NoteInput) => Promise<void>;
  onCancel?: () => void;
};

type Errors = Partial<Record<'subject_id' | 'title' | 'question' | 'correct_answer', string>>;

const inputClass =
  'block w-full rounded-lg border border-navy-300 bg-white px-3 py-2.5 text-base text-navy-900 placeholder:text-navy-300 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-200 disabled:bg-navy-50';

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
        {hint && <span className="ml-2 text-xs font-normal text-navy-600">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default function NoteForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const subjects = useFetch<Subject[]>('/api/subjects');
  // 이동한 화면이 숨겨진 채 남을 수 있어 id 가 겹치지 않게 한다.
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;

  const [subjectId, setSubjectId] = useState(initial ? String(initial.subject_id) : '');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [question, setQuestion] = useState(initial?.question ?? '');
  const [myAnswer, setMyAnswer] = useState(initial?.my_answer ?? '');
  const [correctAnswer, setCorrectAnswer] = useState(initial?.correct_answer ?? '');
  const [explanation, setExplanation] = useState(initial?.explanation ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;

    const next: Errors = {};
    if (!subjectId) next.subject_id = '단원을 선택해 주세요.';
    if (!title.trim()) next.title = '제목을 입력해 주세요.';
    if (!question.trim()) next.question = '문제를 입력해 주세요.';
    if (!correctAnswer.trim()) next.correct_answer = '정답을 입력해 주세요.';
    setErrors(next);
    setServerError(null);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      await onSubmit({
        subject_id: Number(subjectId),
        title: title.trim(),
        question: question.trim(),
        my_answer: myAnswer,
        correct_answer: correctAnswer.trim(),
        explanation,
      });
      // 성공하면 부모가 화면을 전환한다. 전환 전 중복 제출을 막으려고 saving 을 유지한다.
    } catch (err) {
      setServerError(err instanceof Error ? err.message : '저장하지 못했습니다.');
      setSaving(false);
    }
  }

  if (subjects.loading) return <Spinner />;
  if (subjects.error) return <ErrorBox message={subjects.error} onRetry={subjects.reload} />;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field id={fid('subject')} label="단원" required error={errors.subject_id}>
        <select
          id={fid('subject')}
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          disabled={saving}
          aria-invalid={!!errors.subject_id}
          className={inputClass}
        >
          <option value="">단원을 선택하세요</option>
          {subjects.data?.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </Field>

      <Field id={fid('title')} label="제목" required error={errors.title}>
        <input
          id={fid('title')}
          type="text"
          value={title}
          maxLength={100}
          onChange={(e) => setTitle(e.target.value)}
          disabled={saving}
          aria-invalid={!!errors.title}
          placeholder="예: for 문 반복 횟수 착각"
          className={inputClass}
        />
      </Field>

      <Field id={fid('question')} label="문제" required error={errors.question}>
        <textarea
          id={fid('question')}
          rows={5}
          value={question}
          maxLength={2000}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={saving}
          aria-invalid={!!errors.question}
          className={inputClass}
        />
      </Field>

      <Field id={fid('my_answer')} label="내 답" hint="(선택)">
        <textarea
          id={fid('my_answer')}
          rows={3}
          maxLength={2000}
          value={myAnswer}
          onChange={(e) => setMyAnswer(e.target.value)}
          disabled={saving}
          className={`${inputClass} font-mono text-sm`}
        />
      </Field>

      <Field id={fid('correct_answer')} label="정답" required error={errors.correct_answer}>
        <textarea
          id={fid('correct_answer')}
          rows={3}
          maxLength={2000}
          value={correctAnswer}
          onChange={(e) => setCorrectAnswer(e.target.value)}
          disabled={saving}
          aria-invalid={!!errors.correct_answer}
          className={`${inputClass} font-mono text-sm`}
        />
      </Field>

      <Field id={fid('explanation')} label="풀이" hint="(선택)">
        <textarea
          id={fid('explanation')}
          rows={4}
          maxLength={2000}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          disabled={saving}
          className={inputClass}
        />
      </Field>

      {serverError && <ErrorBox message={serverError} />}

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={saving} className={`${btnPrimary} flex-1 sm:flex-none`}>
          {saving ? '저장 중…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={saving} className={btnSecondary}>
            취소
          </button>
        )}
      </div>
    </form>
  );
}
