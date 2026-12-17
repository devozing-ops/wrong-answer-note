import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase-server';
import { serverError } from '@/lib/api';

export async function GET() {
  try {
    const { data, error } = await getSupabase().from('subjects').select('id, name').order('id');
    if (error) return serverError(error);
    return NextResponse.json(data);
  } catch (e) {
    return serverError(e);
  }
}
