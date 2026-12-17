'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatDate, useFetch } from '@/lib/client-api';
import type { Note, Subject } from '@/lib/types';
import { btnPrimary, ErrorBox, ReviewBadge, Spinner } from '@/components/ui';

type Tab = 'todo' | 'done';

function chip(active: boolean) {
  return `rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
    active
      ? 'border-navy-700 bg-navy-700 text-white'
      : 'border-navy-200 bg-white text-navy-800 hover:bg-navy-100'
  }`;
}

export default function NoteList() {
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>('todo');

  const subjects = useFetch<Subject[]>('/api/subjects');
  const url = `/api/notes?reviewed=${tab === 'done'}${subjectId !== null ? `&subject=${subjectId}` : ''}`;
  const notes = useFetch<Note[]>(url);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">내 오답</h1>
        <Link href="/notes/new" className={btnPrimary}>
          새 오답 기록
        </Link>
      </div>

      <div className="mt-5" role="group" aria-label="단원 필터">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={chip(subjectId === null)} onClick={() => setSubjectId(null)}>
            전체 단원
          </button>
          {subjects.data?.map((s) => (
            <button
              key={s.id}
              type="button"
              className={chip(subjectId === s.id)}
              onClick={() => setSubjectId(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>
        {subjects.loading && <p className="mt-2 text-xs text-navy-600">단원을 불러오는 중…</p>}
        {subjects.error && (
          <p className="mt-2 text-xs text-red-700">
            단원 목록을 불러오지 못했습니다. {subjects.error}{' '}
            <button type="button" onClick={subjects.reload} className="underline">
              다시 시도
            </button>
          </p>
        )}
      </div>

      <div role="tablist" aria-label="복습 상태" className="mt-5 grid grid-cols-2 border-b border-navy-200">
        {(
          [
            ['todo', '복습 전'],
            ['done', '복습 완료'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={`-mb-px border-b-2 py-3 text-sm font-semibold transition-colors ${
              tab === value
                ? 'border-navy-700 text-navy-800'
                : 'border-transparent text-navy-500 hover:text-navy-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {notes.loading && <Spinner />}
        {notes.error && <ErrorBox message={notes.error} onRetry={notes.reload} />}
        {notes.data && notes.data.length === 0 && (
          <div className="rounded-xl border border-dashed border-navy-300 bg-white px-4 py-12 text-center text-sm text-navy-700">
            {subjectId !== null
              ? tab === 'todo'
                ? '이 단원에는 복습할 오답이 없어요.'
                : '이 단원에는 복습을 마친 오답이 없어요.'
              : tab === 'todo'
                ? "복습할 오답이 없어요. 오른쪽 위 '새 오답 기록' 버튼으로 틀린 문제를 남겨 보세요."
                : '아직 복습을 마친 오답이 없어요.'}
          </div>
        )}
        {notes.data && notes.data.length > 0 && (
          <ul className="grid grid-cols-1 gap-3">
            {notes.data.map((n) => (
              <li key={n.id} className="min-w-0">
                <Link
                  href={`/notes/${n.id}`}
                  className="block rounded-xl border border-navy-200 bg-white p-4 transition-colors hover:border-navy-500"
                >
                  <h2 className="font-semibold [overflow-wrap:anywhere]">{n.title}</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-navy-600">
                    <span className="rounded bg-navy-100 px-2 py-0.5 font-medium text-navy-800">
                      {n.subjects?.name ?? '단원 없음'}
                    </span>
                    <span>{formatDate(n.created_at)}</span>
                    <span className="ml-auto">
                      <ReviewBadge reviewed={n.reviewed} />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
