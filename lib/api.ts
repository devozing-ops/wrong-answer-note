import { createHash, timingSafeEqual } from 'node:crypto';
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

// URL 이나 쿼리로 들어온 id 검사: 숫자만, 안전한 정수 범위, 1 이상. 아니면 null.
export function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id >= 1 ? id : null;
}

// 길이가 달라도 안전하게 비교하려고 양쪽을 sha256 으로 해시한 뒤 timingSafeEqual 로 비교한다.
export function isAdminPassword(given: string | null): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || given === null) return false;
  const a = createHash('sha256').update(given).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}
