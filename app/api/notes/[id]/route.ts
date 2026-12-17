import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase-server';
import { noteUpdateSchema, firstErrorMessage } from '@/lib/validation';
import { jsonError, serverError, parseId, isAdminPassword, NOTE_SELECT } from '@/lib/api';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const id = parseId((await params).id);
    if (id === null) return jsonError('오답 번호가 올바르지 않습니다.', 400);

    const { data, error } = await getSupabase().from('notes').select(NOTE_SELECT).eq('id', id).maybeSingle();
    if (error) return serverError(error);
    if (!data) return jsonError('해당 오답을 찾을 수 없습니다.', 404);
    return NextResponse.json(data);
  } catch (e) {
    return serverError(e);
  }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const id = parseId((await params).id);
    if (id === null) return jsonError('오답 번호가 올바르지 않습니다.', 400);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return jsonError('요청 본문이 올바른 JSON 이 아닙니다.', 400);
    }
    const parsed = noteUpdateSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstErrorMessage(parsed.error), 400);

    const { data, error } = await getSupabase()
      .from('notes')
      .update({ ...parsed.data, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select(NOTE_SELECT)
      .maybeSingle();
    if (error) {
      if (error.code === '23503') return jsonError('존재하지 않는 단원입니다.', 400);
      return serverError(error);
    }
    if (!data) return jsonError('해당 오답을 찾을 수 없습니다.', 404);
    return NextResponse.json(data);
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  try {
    if (!isAdminPassword(req.headers.get('x-admin-password'))) {
      return jsonError('삭제 권한이 없습니다. 관리자 비밀번호를 확인해 주세요.', 403);
    }

    const id = parseId((await params).id);
    if (id === null) return jsonError('오답 번호가 올바르지 않습니다.', 400);

    const { data, error } = await getSupabase().from('notes').delete().eq('id', id).select('id').maybeSingle();
    if (error) return serverError(error);
    if (!data) return jsonError('해당 오답을 찾을 수 없습니다.', 404);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
