'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { apiFetch, formatDate, useFetch } from '@/lib/client-api';
import type { Note, NoteInput } from '@/lib/types';
import NoteForm from '@/components/NoteForm';
import { btnDanger, btnPrimary, btnSecondary, ErrorBox, ReviewBadge, Spinner } from '@/components/ui';

function Section({
  title,
  text,
  mono,
  emptyText,
}: {
  title: string;
  text: string | null;
  mono?: boolean;
  emptyText?: string;
}): ReactNode {
  const has = !!text && text.trim().length > 0;
  return (
    <section>
      <h2 className="mb-1.5 text-sm font-semibold text-navy-700">{title}</h2>
      <div className="rounded-xl border border-navy-200 bg-white p-4">
        {has ? (
          <p
            className={`whitespace-pre-wrap [overflow-wrap:anywhere] ${mono ? 'font-mono text-sm' : 'text-[15px] leading-relaxed'}`}
          >
            {text}
          </p>
        ) : (
          <p className="text-sm text-navy-500">{emptyText ?? '작성하지 않았어요.'}</p>
        )}
      </div>
    </section>
  );
}

export default function NoteDetail() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const url = `/api/notes/${id}`;
  const { data: note, loading, error, reload, setData } = useFetch<Note>(url);

  const [editing, setEditing] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  // 다른 화면으로 이동하면 이 화면은 숨겨진 채 상태가 남는다. 숨겨질 때 수정·삭제 패널을 닫고
  // 입력한 비밀번호를 지워서, 다시 열었을 때 이전 상태가 보이지 않게 한다.
  useEffect(
    () => () => {
      setEditing(false);
      setDeleting(false);
      setPassword('');
      setDeleteError(null);
      setDeletePending(false);
      setActionError(null);
    },
    [],
  );

  if (loading) return <Spinner />;
  if (error || !note) {
    return (
      <ErrorBox message={error ?? '오답을 불러오지 못했습니다.'} onRetry={reload}>
        <Link href="/" className={btnSecondary}>
          목록으로
        </Link>
      </ErrorBox>
    );
  }

  async function toggleReviewed(current: Note) {
    setToggling(true);
    setActionError(null);
    try {
      const updated = await apiFetch<Note>(url, {
        method: 'PATCH',
        body: JSON.stringify({ reviewed: !current.reviewed }),
      });
      setData(updated);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : '변경하지 못했습니다.');
    } finally {
      setToggling(false);
    }
  }

  async function saveEdit(values: NoteInput) {
    const updated = await apiFetch<Note>(url, { method: 'PATCH', body: JSON.stringify(values) });
    setData(updated);
    setEditing(false);
  }

  async function confirmDelete(e: FormEvent) {
    e.preventDefault();
    if (deletePending) return;
    if (!password) {
      setDeleteError('관리 비밀번호를 입력해 주세요.');
      return;
    }
    setDeletePending(true);
    setDeleteError(null);
    try {
      await apiFetch<{ ok: true }>(url, { method: 'DELETE', headers: { 'x-admin-password': password } });
      router.push('/');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : '삭제하지 못했습니다.');
      setDeletePending(false);
    }
  }

  if (editing) {
    return (
      <div>
        <h1 className="mb-5 text-xl font-bold">오답 수정</h1>
        <NoteForm initial={note} submitLabel="수정 저장" onSubmit={saveEdit} onCancel={() => setEditing(false)} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link href="/" className="inline-block text-sm text-navy-600 hover:text-navy-800">
        ← 목록으로
      </Link>

      <div>
        <h1 className="text-xl font-bold [overflow-wrap:anywhere]">{note.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-navy-600">
          <span className="rounded bg-navy-100 px-2 py-0.5 font-medium text-navy-800">
            {note.subjects?.name ?? '단원 없음'}
          </span>
          <span>{formatDate(note.created_at)}</span>
          <ReviewBadge reviewed={note.reviewed} />
        </div>
      </div>

      <Section title="문제" text={note.question} />
      <Section title="내 답" text={note.my_answer} mono />
      <Section title="정답" text={note.correct_answer} mono />
      <Section title="풀이" text={note.explanation} />

      {actionError && <ErrorBox message={actionError} />}

      <div className="flex flex-wrap gap-2 border-t border-navy-200 pt-5">
        <button
          type="button"
          onClick={() => toggleReviewed(note)}
          disabled={toggling}
          className={`${note.reviewed ? btnSecondary : btnPrimary} w-full sm:w-auto`}
        >
          {toggling ? '변경 중…' : note.reviewed ? '복습 전으로 되돌리기' : '복습 완료로 표시'}
        </button>
        <button type="button" onClick={() => setEditing(true)} className={btnSecondary}>
          수정
        </button>
        <button
          type="button"
          onClick={() => {
            setDeleting((v) => !v);
            setDeleteError(null);
            setPassword('');
          }}
          className={btnDanger}
        >
          삭제
        </button>
      </div>

      {deleting && (
        <form onSubmit={confirmDelete} className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <label htmlFor="admin-password" className="block text-sm font-semibold text-red-800">
            삭제하려면 관리 비밀번호를 입력하세요
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="off"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={deletePending}
            className="block w-full rounded-lg border border-red-300 bg-white px-3 py-2.5 text-base focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
          />
          {deleteError && (
            <p role="alert" className="text-sm text-red-700">
              {deleteError}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={deletePending}
              className="inline-flex items-center justify-center rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deletePending ? '삭제 중…' : '삭제 확인'}
            </button>
            <button type="button" onClick={() => setDeleting(false)} disabled={deletePending} className={btnSecondary}>
              취소
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
