import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MarginLab — Kalkulator Keuangan & HPP UMKM (SAK EMKM)',
  description:
    'Platform kalkulasi HPP Murni, strategi harga toko offline, reverse-margin aplikasi online, proteksi promo, dan AI Financial Advisor berstandar SAK EMKM.',
  keywords: ['MarginLab', 'kalkulator HPP', 'UMKM', 'kuliner', 'SAK EMKM', 'harga pokok penjualan', 'reverse margin'],
  openGraph: {
    title: 'MarginLab — Financial Engine untuk UMKM Kuliner',
    description: 'HPP Murni • Pricing Offline • Reverse-Margin Online • Proteksi Promo • AI Advisor',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-[#F8FAFC] text-slate-900 min-h-screen antialiased font-sans selection:bg-indigo-100 selection:text-indigo-950">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
