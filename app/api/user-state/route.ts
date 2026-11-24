import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseConfigured, createAdminClient, createClient } from '../../../lib/supabase/server';
import { getAuthenticatedActor } from '../../../lib/supabase/marketplace-server';

const stateMutationSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('toggle_wishlist'),
    productId: z.string().min(1),
    wishlisted: z.boolean(),
  }),
  z.object({
    action: z.literal('create_room'),
    name: z.string().trim().min(1),
    description: z.string().optional(),
    occasionDate: z.string().optional(),
    shareToken: z.string().min(4),
  }),
  z.object({
    action: z.literal('add_room_item'),
    roomId: z.string().min(1),
    productId: z.string().min(1),
    note: z.string().optional(),
  }),
  z.object({
    action: z.literal('remove_room_item'),
    roomId: z.string().min(1),
    productId: z.string().min(1),
  }),
  z.object({
    action: z.literal('delete_room'),
    roomId: z.string().min(1),
  }),
]);

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ mode: 'local_fallback', wishlist: null, rooms: null });
  }

  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ mode: 'unauthenticated', wishlist: null, rooms: null });
  }

  const db = createAdminClient() || (await createClient());
  if (!db) return NextResponse.json({ mode: 'local_fallback', wishlist: null, rooms: null });

  const [wishRes, roomRes] = await Promise.all([
    db.from('wishlists').select('product_id').eq('user_id', actor.id),
    db.from('rooms').select('*, room_items(*)').eq('owner_id', actor.id).order('created_at', { ascending: false }),
  ]);

  const wishlist = (wishRes.data || []).map((w) => w.product_id as string);
  const rooms = (roomRes.data || []).map((r) => ({
    id: r.id as string,
    name: r.name as string,
    description: (r.description as string) || '',
    theme: (r.theme as string) || 'classic-gold',
    occasionDate: (r.occasion_date as string) || undefined,
    items: Array.isArray(r.room_items)
      ? (r.room_items as Record<string, unknown>[]).map((ri) => ({
          productId: ri.product_id as string,
          note: (ri.note as string) || undefined,
          addedAt: ri.created_at as string,
        }))
      : [],
    shareToken: r.share_token as string,
    isPublic: Boolean(r.is_public),
    createdAt: r.created_at as string,
  }));

  return NextResponse.json({ mode: 'supabase', wishlist, rooms });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = stateMutationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid user state action.' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const actor = await getAuthenticatedActor();
    if (!actor) {
      return NextResponse.json({ ok: true, mode: 'guest_local' });
    }

    const db = createAdminClient() || (await createClient());
    if (!db) return NextResponse.json({ ok: true, mode: 'local_fallback' });

    const isUuid = (val: string) => /^[0-9a-f-]{36}$/i.test(val);
    const data = parsed.data;

    if (data.action === 'toggle_wishlist' && isUuid(data.productId)) {
      if (data.wishlisted) {
        await db.from('wishlists').upsert({ user_id: actor.id, product_id: data.productId });
      } else {
        await db
          .from('wishlists')
          .delete()
          .eq('user_id', actor.id)
          .eq('product_id', data.productId);
      }
    } else if (data.action === 'create_room') {
      const { data: room } = await db
        .from('rooms')
        .insert({
          owner_id: actor.id,
          name: data.name,
          description: data.description || '',
          occasion_date: data.occasionDate || null,
          share_token: data.shareToken,
          is_public: true,
        })
        .select('id')
        .single();
      return NextResponse.json({ ok: true, mode: 'supabase', roomId: room?.id });
    } else if (data.action === 'add_room_item' && isUuid(data.roomId) && isUuid(data.productId)) {
      await db.from('room_items').insert({
        room_id: data.roomId,
        product_id: data.productId,
        note: data.note || null,
      });
    } else if (data.action === 'remove_room_item' && isUuid(data.roomId) && isUuid(data.productId)) {
      await db
        .from('room_items')
        .delete()
        .eq('room_id', data.roomId)
        .eq('product_id', data.productId);
    } else if (data.action === 'delete_room' && isUuid(data.roomId)) {
      await db.from('rooms').delete().eq('id', data.roomId).eq('owner_id', actor.id);
    }

    return NextResponse.json({ ok: true, mode: 'supabase' });
  } catch {
    return NextResponse.json({ ok: false, error: 'Failed to sync user state.' }, { status: 400 });
  }
}
