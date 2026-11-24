import { NextResponse } from 'next/server';
import { getAuthenticatedActor } from '../../../../lib/supabase/marketplace-server';
import { isSupabaseConfigured } from '../../../../lib/supabase/server';

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      supabaseConfigured: false,
      user: null,
    });
  }

  const actor = await getAuthenticatedActor();
  return NextResponse.json({
    supabaseConfigured: true,
    user: actor,
  });
}
