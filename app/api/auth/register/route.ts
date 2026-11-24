import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createClient,
  createAdminClient,
  isSupabaseConfigured,
  isSupabaseAdminConfigured,
} from '../../../../lib/supabase/server';

const customerSchema = z.object({
  type: z.literal('customer'),
  fullName: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().min(6),
  password: z.string().min(6),
  city: z.string().trim().optional(),
});

const vendorSchema = z.object({
  type: z.literal('vendor'),
  businessName: z.string().trim().min(2),
  fullName: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().min(6),
  city: z.string().trim().min(2),
  gstin: z.string().trim().min(6),
  pan: z.string().trim().min(5),
  bisLicense: z.string().trim().min(4),
  password: z.string().min(6),
});

const registerSchema = z.discriminatedUnion('type', [customerSchema, vendorSchema]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Please complete all required registration fields accurately.' },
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

    const input = parsed.data;
    const role = input.type === 'vendor' ? 'vendor' : 'customer';
    const displayName = input.type === 'vendor' ? input.businessName : input.fullName;

    const { data, error } = await supabase.auth.signUp({
      email: input.email.toLowerCase(),
      password: input.password,
      options: {
        data: {
          role,
          full_name: displayName,
          phone: input.phone,
          city: input.city || 'Mumbai',
        },
      },
    });

    if (error || !data.user) {
      return NextResponse.json(
        { ok: false, error: error?.message || 'Unable to register account.' },
        { status: 400 }
      );
    }

    const db = isSupabaseAdminConfigured() ? createAdminClient() : supabase;
    let vendorId: string | null = null;

    if (db) {
      await db.from('profiles').upsert({
        id: data.user.id,
        role,
        full_name: displayName,
        phone: input.phone,
        email: input.email.toLowerCase(),
        city: input.city || 'Mumbai',
      });

      if (input.type === 'vendor') {
        const { data: vRow } = await db
          .from('vendors')
          .insert({
            owner_id: data.user.id,
            business_name: input.businessName,
            gstin: input.gstin.toUpperCase(),
            pan: input.pan.toUpperCase(),
            bis_license_number: input.bisLicense.toUpperCase(),
            email: input.email.toLowerCase(),
            phone: input.phone,
            city: input.city,
            status: 'pending',
          })
          .select('id')
          .single();

        if (vRow?.id) {
          vendorId = vRow.id as string;
          await db.from('profiles').update({ vendor_id: vendorId }).eq('id', data.user.id);
        }
      }
    }

    return NextResponse.json({
      ok: true,
      mode: 'supabase',
      requiresEmailConfirmation: !data.session,
      user: {
        id: data.user.id,
        role,
        fullName: displayName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        city: input.city || 'Mumbai',
        vendorId,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Registration failed. Please verify your details.' },
      { status: 400 }
    );
  }
}
