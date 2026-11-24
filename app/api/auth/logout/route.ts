import { NextResponse } from 'next/server';
import { createClient, isSupabaseConfigured } from '../../../../lib/supabase/server';

export async function POST() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }
  return NextResponse.json({ ok: true });
}
