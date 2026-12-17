import { NextResponse } from 'next/server';

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export function serverError(cause: unknown) {
  console.error('[API 오류]', cause);
  return jsonError('서버 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.', 500);
}

export const NOTE_SELECT =
  'id, subject_id, title, question, my_answer, correct_answer, explanation, reviewed, created_at, updated_at, subjects(name)';
