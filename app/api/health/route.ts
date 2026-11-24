import { NextResponse } from 'next/server';
import { createClient, isSupabaseConfigured } from '../../../lib/supabase/server';

export async function GET() {
  const configured = isSupabaseConfigured();
  if (!configured) {
    return NextResponse.json({
      ok: true,
      supabaseConfigured: false,
      connected: false,
      mode: 'local_fallback',
    });
  }

  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({
        ok: true,
        supabaseConfigured: false,
        connected: false,
        mode: 'local_fallback',
      });
    }
    const { error } = await supabase.from('categories').select('id').limit(1);
    return NextResponse.json({
      ok: true,
      supabaseConfigured: true,
      connected: !error,
      mode: error ? 'schema_pending' : 'supabase_live',
    });
  } catch {
    return NextResponse.json({
      ok: true,
      supabaseConfigured: true,
      connected: false,
      mode: 'connection_error',
    });
  }
}
