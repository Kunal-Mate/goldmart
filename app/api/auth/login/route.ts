import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient, isSupabaseConfigured, createAdminClient, isSupabaseAdminConfigured } from '../../../../lib/supabase/server';
import { UserRole } from '../../../../lib/rbac';

const loginSchema = z.object({
  email: z.string().trim().min(3),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a valid email and password.' },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        ok: true,
        mode: 'local_fallback',
      });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ ok: true, mode: 'local_fallback' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { ok: false, error: error?.message || 'Invalid login credentials.' },
        { status: 401 }
      );
    }

    const db = isSupabaseAdminConfigured() ? createAdminClient() : supabase;
    const { data: profile } = db
      ? await db
          .from('profiles')
          .select('id, role, full_name, phone, email, city, vendor_id')
          .eq('id', data.user.id)
          .maybeSingle()
      : { data: null };

    const meta = (data.user.user_metadata || {}) as Record<string, unknown>;
    return NextResponse.json({
      ok: true,
      mode: 'supabase',
      user: {
        id: data.user.id,
        email: data.user.email || parsed.data.email.toLowerCase(),
        role: ((profile?.role as UserRole) || (meta.role as UserRole) || 'customer') as UserRole,
        fullName:
          (profile?.full_name as string) ||
          (meta.full_name as string) ||
          data.user.email?.split('@')[0] ||
          'User',
        phone: (profile?.phone as string) || (meta.phone as string) || null,
        city: (profile?.city as string) || (meta.city as string) || 'Mumbai',
        vendorId: (profile?.vendor_id as string) || null,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid login payload.' },
      { status: 400 }
    );
  }
}
