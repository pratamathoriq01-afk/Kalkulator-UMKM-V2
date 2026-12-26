import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getProductsBySession, createProduct, initDB } from '@/lib/db';
import { DEFAULT_PRESETS } from '@/lib/config';
import type { Product } from '@/lib/types';

function getOrCreateSession(cookieStore: Awaited<ReturnType<typeof cookies>>): string {
  let session = cookieStore.get('umkm_session')?.value;
  if (!session) {
    session = crypto.randomUUID();
  }
  return session;
}

function isValidProductPayload(body: unknown): body is Product {
  if (!body || typeof body !== 'object') return false;
  const p = body as Record<string, unknown>;
  return (
    typeof p.name === 'string' &&
    p.name.trim().length > 0 &&
    p.name.length <= 200 &&
    Array.isArray(p.mainMaterials) &&
    Array.isArray(p.bopMaterials) &&
    Array.isArray(p.packagings)
  );
}

export async function GET() {
  try {
    await initDB();
    const cookieStore = await cookies();
    const session = getOrCreateSession(cookieStore);

    let products = await getProductsBySession(session);

    if (products.length === 0) {
      for (const preset of DEFAULT_PRESETS) {
        await createProduct(session, preset);
      }
      products = await getProductsBySession(session);
    }

    const response = NextResponse.json({ products });
    response.cookies.set('umkm_session', session, {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
      path: '/',
    });
    return response;
  } catch (error) {
    console.error('[GET /api/products]', error);
    return NextResponse.json({ error: 'Gagal memuat produk' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await initDB();
    const cookieStore = await cookies();
    const session = getOrCreateSession(cookieStore);
    const body: unknown = await req.json();

    if (!isValidProductPayload(body)) {
      return NextResponse.json({ error: 'Format data produk tidak valid' }, { status: 400 });
    }

    const dbId = await createProduct(session, body);
    const response = NextResponse.json({ dbId }, { status: 201 });
    response.cookies.set('umkm_session', session, {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
      path: '/',
    });
    return response;
  } catch (error) {
    console.error('[POST /api/products]', error);
    return NextResponse.json({ error: 'Gagal membuat produk' }, { status: 500 });
  }
}
