import { NextResponse } from 'next/server';
import { fetchLiveMarketplaceSnapshot } from '../../../lib/supabase/marketplace-server';

export async function GET() {
  try {
    const snapshot = await fetchLiveMarketplaceSnapshot();
    if (!snapshot.configured) {
      return NextResponse.json({
        source: 'fallback',
        supabaseConfigured: false,
      });
    }

    return NextResponse.json({
      source: 'supabase',
      supabaseConfigured: true,
      ...snapshot,
    });
  } catch (err) {
    console.error('Failed to load marketplace snapshot:', err);
    return NextResponse.json({
      source: 'fallback',
      supabaseConfigured: false,
    });
  }
}
