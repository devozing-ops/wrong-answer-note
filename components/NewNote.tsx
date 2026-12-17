'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/client-api';
import type { Note, NoteInput } from '@/lib/types';
import NoteForm from '@/components/NoteForm';

export default function NewNote() {
  const router = useRouter();
  // 다른 화면으로 이동하면 이 화면은 숨겨진 채 상태가 남는다. 숨겨질 때 폼을 새것으로 바꿔
  // 다시 열었을 때 이전 입력이나 '저장 중' 상태가 보이지 않게 한다.
  const [formKey, setFormKey] = useState(0);
  useEffect(() => () => setFormKey((k) => k + 1), []);

  async function create(values: NoteInput) {
    const created = await apiFetch<Note>('/api/notes', { method: 'POST', body: JSON.stringify(values) });
    router.push(`/notes/${created.id}`);
  }

  return (
    <div>
      <Link href="/" className="inline-block text-sm text-navy-600 hover:text-navy-800">
        ← 목록으로
      </Link>
      <h1 className="mb-5 mt-3 text-xl font-bold">새 오답 기록</h1>
      <NoteForm key={formKey} submitLabel="저장" onSubmit={create} />
    </div>
  );
}
