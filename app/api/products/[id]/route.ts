import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { updateProduct, deleteProduct } from '@/lib/db';
import type { Product } from '@/lib/types';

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

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('umkm_session')?.value;
    if (!session) return NextResponse.json({ error: 'Session tidak ditemukan' }, { status: 401 });

    const { id } = await params;
    const dbId = parseInt(id, 10);
    if (isNaN(dbId)) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 });

    const body: unknown = await req.json();
    if (!isValidProductPayload(body)) {
      return NextResponse.json({ error: 'Format data produk tidak valid' }, { status: 400 });
    }

    await updateProduct(dbId, session, body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[PUT /api/products/:id]', error);
    return NextResponse.json({ error: 'Gagal update produk' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('umkm_session')?.value;
    if (!session) return NextResponse.json({ error: 'Session tidak ditemukan' }, { status: 401 });

    const { id } = await params;
    const dbId = parseInt(id, 10);
    if (isNaN(dbId)) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 });

    await deleteProduct(dbId, session);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[DELETE /api/products/:id]', error);
    return NextResponse.json({ error: 'Gagal hapus produk' }, { status: 500 });
  }
}
