'use client';

import { formatIDR, calculateHPP, calculateOfflinePrice, calculateOnlinePrice, calculatePromoSim } from '@/lib/math';
import type { Product } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PieChart, Store, Smartphone, Receipt, ShieldCheck, ShieldAlert } from 'lucide-react';

interface RightSummaryProps {
  prod: Product;
}

export default function RightSummary({ prod }: RightSummaryProps) {
  const hppData = calculateHPP(prod);
  const offlineData = calculateOfflinePrice(hppData.hppMurni, prod);
  const onlineData = calculateOnlinePrice(offlineData.effectiveOfflinePrice, prod);
  const promoData = calculatePromoSim(hppData.hppMurni, onlineData.effectiveOnlinePrice, offlineData.effectiveOfflinePrice, prod);

  // Anti-aliased SVG Donut metrics
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const mainLen = (hppData.mainPct / 100) * circumference;
  const bopLen = (hppData.bopPct / 100) * circumference;
  const packLen = (hppData.packPct / 100) * circumference;

  const promoDiscountNote = !promoData.isPromoActive
    ? 'Nonaktif'
    : !promoData.isMinOrderMet
      ? 'Min. belum terpenuhi'
      : promoData.isDiscountCapped
        ? `Cap ${formatIDR(promoData.maxDiscountCap)}`
        : `${promoData.promoPercent}%`;

  return (
    <div className="space-y-4 select-none">
      {/* ── Obsidian Depth Hero Card ── */}
      <Card className="bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white border-slate-800 ring-1 ring-inset ring-white/10 shadow-lg relative overflow-hidden rounded-2xl">
        {/* Subtle top-right ambient radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-indigo-500/20 blur-2xl"
        />

        <CardContent className="p-5 space-y-4 relative z-10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
              Total HPP Murni / Porsi
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-indigo-300 bg-indigo-500/15 border border-indigo-400/25 px-2 py-0.5 rounded-full">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
              Live
            </span>
          </div>

          <div>
            <div className="font-mono text-3xl font-bold text-white tracking-tight">
              {formatIDR(hppData.hppMurni)}
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-1">
              Modal dasar produksi per porsi (SAK EMKM)
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center">
            {[
              { label: 'Utama', val: hppData.totalMainMaterials, dot: 'bg-slate-300' },
              { label: 'BOP', val: hppData.totalBopMaterials, dot: 'bg-indigo-400' },
              { label: 'Kemasan', val: hppData.totalPackagings, dot: 'bg-emerald-400' },
            ].map(({ label, val, dot }) => (
              <div key={label} className="bg-white/[0.04] p-2.5 rounded-xl border border-white/[0.08]">
                <div className="flex items-center justify-center gap-1">
                  <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                  <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">{label}</p>
                </div>
                <p className="text-xs font-bold font-mono text-white mt-1">{formatIDR(val)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Anti-Aliased SVG Donut Chart ── */}
      <Card className="border-slate-200/80 bg-white rounded-2xl">
        <CardHeader className="px-4 py-3.5 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <PieChart className="h-3.5 w-3.5 text-indigo-600" />
              Proporsi HPP Murni
            </CardTitle>
            <Badge variant="outline" className="text-[10px] text-slate-500 border-slate-200">
              3 Pilar
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4 space-y-3.5">
          <div className="flex items-center justify-center py-2 bg-slate-50/80 rounded-xl border border-slate-100">
            <div className="relative h-32 w-32 flex items-center justify-center">
              <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90" aria-label="Proporsi biaya HPP">
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="12"
                />
                {hppData.hppMurni > 0 && (
                  <>
                    <circle
                      cx="56"
                      cy="56"
                      r={radius}
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="12"
                      strokeDasharray={`${mainLen} ${circumference}`}
                      strokeDashoffset={0}
                      className="transition-all duration-500"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r={radius}
                      fill="none"
                      stroke="#4F46E5"
                      strokeWidth="12"
                      strokeDasharray={`${bopLen} ${circumference}`}
                      strokeDashoffset={-mainLen}
                      className="transition-all duration-500"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r={radius}
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="12"
                      strokeDasharray={`${packLen} ${circumference}`}
                      strokeDashoffset={-(mainLen + bopLen)}
                      className="transition-all duration-500"
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Total HPP</span>
                <span className="text-xs font-bold text-slate-900 font-mono mt-0.5">{formatIDR(hppData.hppMurni)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            {[
              { label: 'Bahan Utama', pct: hppData.mainPct, val: hppData.totalMainMaterials, color: 'bg-slate-900' },
              { label: 'BOP Variabel', pct: hppData.bopPct, val: hppData.totalBopMaterials, color: 'bg-indigo-600' },
              { label: 'Kemasan', pct: hppData.packPct, val: hppData.totalPackagings, color: 'bg-emerald-500' },
            ].map(({ label, pct, val, color }) => (
              <div key={label} className="px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200/60 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                  <span className="font-semibold text-slate-700 text-[11px]">{label}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-900 font-mono text-[11px]">{pct.toFixed(1)}%</span>
                  <span className="text-[10px] text-slate-500 font-mono block">{formatIDR(val)}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Dual Pricing Cards ── */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="border-slate-200/80 bg-white p-3.5 space-y-1.5 rounded-2xl">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <Store className="h-3 w-3 text-slate-700" />
            Harga Toko
          </div>
          <span className="text-base font-bold font-mono text-slate-900 block">
            {formatIDR(offlineData.effectiveOfflinePrice)}
          </span>
          <Badge className={`text-[10px] px-2 py-0.5 font-semibold border ${offlineData.marginStatus.badgeClass}`}>
            Margin {offlineData.marginRatio.toFixed(0)}%
          </Badge>
        </Card>

        <Card className="border-slate-200/80 bg-white p-3.5 space-y-1.5 rounded-2xl">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <Smartphone className="h-3 w-3 text-indigo-600" />
            Harga Online
          </div>
          <span className="text-base font-bold font-mono text-slate-900 block">
            {formatIDR(onlineData.effectiveOnlinePrice)}
          </span>
          <Badge variant="outline" className="text-[10px] text-slate-600 border-slate-200 px-2 py-0.5 bg-slate-50">
            Komisi {prod.commissionPercent}%
          </Badge>
        </Card>
      </div>

      {/* ── Digital Promo Receipt ── */}
      <Card className="border-slate-200/80 bg-white rounded-2xl">
        <CardContent className="p-4 space-y-2.5 text-xs">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
              <Receipt className="h-3.5 w-3.5 text-slate-800" />
              Struk Simulasi App
            </span>
            <Badge variant={promoData.isBoncos ? 'destructive' : 'success'} className="text-[10px] px-2 py-0.5">
              {promoData.isBoncos ? (
                <><ShieldAlert className="h-3 w-3" /> Rugi Promo</>
              ) : (
                <><ShieldCheck className="h-3 w-3" /> Promo Aman</>
              )}
            </Badge>
          </div>

          <div className="space-y-1.5 font-mono text-[11px]">
            <div className="flex justify-between text-slate-500">
              <span className="font-sans">Pesanan ({promoData.orderQty} porsi)</span>
              <span className="text-slate-900 font-semibold">{formatIDR(promoData.orderSubtotal)}</span>
            </div>
            <div className="flex justify-between text-rose-600">
              <span className="font-sans">Diskon ({promoDiscountNote})</span>
              <span className="font-semibold">− {formatIDR(promoData.effectiveDiscount)}</span>
            </div>
            <div className="flex justify-between text-slate-900 font-bold pt-1.5 border-t border-dashed border-slate-200">
              <span className="font-sans">Dibayar Konsumen</span>
              <span>{formatIDR(promoData.customerPays)}</span>
            </div>
            <div className="flex justify-between text-rose-600">
              <span className="font-sans">Komisi App ({prod.commissionPercent}%)</span>
              <span className="font-semibold">− {formatIDR(promoData.commissionOnlyAmount)}</span>
            </div>
            <div className="flex justify-between text-rose-600">
              <span className="font-sans">Biaya Layanan Tetap</span>
              <span className="font-semibold">− {formatIDR(prod.fixedFee)}</span>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-200/80 space-y-1.5">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
              <span>Net Payout Toko</span>
              <span className="font-mono text-sm font-bold text-slate-900">{formatIDR(promoData.netPayout)}</span>
            </div>
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-900">Laba Bersih Promo</span>
              <span className={`font-mono text-sm font-bold ${promoData.isBoncos ? 'text-rose-600' : 'text-emerald-600'}`}>
                {promoData.netProfit >= 0 ? '+' : ''}{formatIDR(promoData.netProfit)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
