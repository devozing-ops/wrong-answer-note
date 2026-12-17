import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase-server';
import { noteCreateSchema, firstErrorMessage } from '@/lib/validation';
import { jsonError, serverError, parseId, NOTE_SELECT } from '@/lib/api';

export async function GET(req: NextRequest) {
  try {
    const params = req.nextUrl.searchParams;
    const subject = params.get('subject');
    const reviewed = params.get('reviewed');

    let query = getSupabase().from('notes').select(NOTE_SELECT).order('created_at', { ascending: false });

    if (subject !== null) {
      const id = parseId(subject);
      if (id === null) return jsonError('단원 번호가 올바르지 않습니다.', 400);
      query = query.eq('subject_id', id);
    }
    if (reviewed !== null) {
      if (reviewed !== 'true' && reviewed !== 'false') {
        return jsonError('reviewed 는 true 또는 false 여야 합니다.', 400);
      }
      query = query.eq('reviewed', reviewed === 'true');
    }

    const { data, error } = await query;
    if (error) return serverError(error);
    return NextResponse.json(data);
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return jsonError('요청 본문이 올바른 JSON 이 아닙니다.', 400);
    }
    const parsed = noteCreateSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstErrorMessage(parsed.error), 400);

    const { data, error } = await getSupabase().from('notes').insert(parsed.data).select(NOTE_SELECT).single();
    if (error) {
      if (error.code === '23503') return jsonError('존재하지 않는 단원입니다.', 400);
      return serverError(error);
    }
    return NextResponse.json(data, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
