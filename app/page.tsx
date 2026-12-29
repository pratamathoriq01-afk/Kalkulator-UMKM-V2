import KalkulatorClient from '@/components/KalkulatorClient';
import { getProductsBySession, initDB } from '@/lib/db';
import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import type { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'MarginLab — Kalkulator Keuangan & HPP UMKM (SAK EMKM)',
  description:
    'Platform kalkulasi HPP Murni, Pricing Toko Offline, Reverse-Margin Online, Proteksi Promo, dan AI Financial Advisor berstandar SAK EMKM untuk bisnis F&B Indonesia.',
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const params = await searchParams;
  const isDemoMode = params?.demo === 'true' || params?.demo === '1';

  let initialProducts: Product[] = [];

  if (!isDemoMode) {
    try {
      await initDB();
      const cookieStore = await cookies();
      const session = cookieStore.get('umkm_session')?.value;
      if (session) {
        initialProducts = await getProductsBySession(session);
      }
    } catch (e) {
      console.warn('[Home] DB not ready:', e);
    }
  }

  return <KalkulatorClient initialProducts={initialProducts} isDemoMode={isDemoMode} />;
}
