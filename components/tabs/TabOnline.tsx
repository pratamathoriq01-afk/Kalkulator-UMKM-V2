'use client';

import { useState } from 'react';
import FlexibleInput from '@/components/FlexibleInput';
import { formatIDR, calculateHPP, calculateOfflinePrice, calculateOnlinePrice } from '@/lib/math';
import type { Product } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  ArrowRight, Smartphone, AlertTriangle, ShieldCheck, CheckCircle2,
  ChevronDown, ChevronUp, Zap, Receipt, SlidersHorizontal, Pencil, Lock, RotateCcw
} from 'lucide-react';

interface TabOnlineProps {
  prod: Product;
  onUpdateProduct: (field: string, value: unknown) => void;
  onUpdateFields?: (patch: Partial<Product>) => void;
  onNavigateTab: (tab: string) => void;
}

const PLATFORM_PRESETS = [
  { id: 'gofood', label: 'GoFood', comm: 20, fee: 1000 },
  { id: 'grabfood', label: 'GrabFood', comm: 20, fee: 1000 },
  { id: 'shopeefood', label: 'ShopeeFood', comm: 15, fee: 1000 },
  { id: 'custom', label: 'Custom', comm: 0, fee: 0 },
] as const;

type PlatformId = (typeof PLATFORM_PRESETS)[number]['id'];

export default function TabOnline({ prod, onUpdateProduct, onUpdateFields, onNavigateTab }: TabOnlineProps) {
  const [showManualOverride, setShowManualOverride] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId>(() => {
    if (prod.commissionPercent === 20 && prod.fixedFee === 1000) return 'gofood';
    if (prod.commissionPercent === 15 && prod.fixedFee === 1000) return 'shopeefood';
    return 'custom';
  });

  const hppData = calculateHPP(prod);
  const offlineData = calculateOfflinePrice(hppData.hppMurni, prod);
  const onlineData = calculateOnlinePrice(offlineData.effectiveOfflinePrice, prod);

  const commPercent = prod.commissionPercent ?? 20;
  const fixedFee = prod.fixedFee ?? 1000;

  const payoutMatchesOffline =
    Math.abs(onlineData.simulatedPayout - offlineData.effectiveOfflinePrice) < 2;

  const handleSelectPlatform = (preset: (typeof PLATFORM_PRESETS)[number]) => {
    setSelectedPlatform(preset.id);
    if (preset.id !== 'custom') {
      if (onUpdateFields) {
        onUpdateFields({ commissionPercent: preset.comm, fixedFee: preset.fee });
      } else {
        onUpdateProduct('commissionPercent', preset.comm);
        onUpdateProduct('fixedFee', preset.fee);
      }
    }
  };

  // Determine active button uniquely so GoFood and GrabFood don't both light up
  const effectivePlatform: PlatformId = (() => {
    const matched = PLATFORM_PRESETS.find(p => p.id === selectedPlatform);
    if (matched && matched.id !== 'custom' && matched.comm === commPercent && matched.fee === fixedFee) {
      return matched.id;
    }
    if (selectedPlatform === 'custom') return 'custom';
    if (commPercent === 15 && fixedFee === 1000) return 'shopeefood';
    if (commPercent === 20 && fixedFee === 1000) return 'gofood';
    return 'custom';
  })();

  return (
    <div className="space-y-5 animate-in fade-in duration-300 pb-6">

      {/* ── Module Banner ── */}
      <Card className="bg-white border-slate-200/80 rounded-2xl">
        <CardHeader className="p-5 sm:p-6 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="uppercase tracking-wider text-[10px]">
              Modul 03 · Harga Online
            </Badge>
            <span className="text-xs text-slate-500 font-medium">GoFood / GrabFood / ShopeeFood</span>
          </div>
          <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Smartphone className="h-4 w-4 text-indigo-300" />
            </div>
            <span>Harga Aplikasi Online (Reverse-Margin)</span>
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Masukkan komisi &amp; biaya layanan aplikasi — harga jual online dihitung otomatis agar uang cair bersih setara dengan harga toko.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card className="border-slate-200/80 bg-white rounded-2xl">
        <CardContent className="p-6 sm:p-7 space-y-7">

          {/* Step 1: Reference */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
                Target Cair Bersih (Harga Toko Offline)
              </span>
              <span className="text-2xl font-bold text-slate-900 font-mono">{formatIDR(offlineData.effectiveOfflinePrice)}</span>
              <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                Nominal bersih yang harus diterima rekening setelah seluruh potongan platform
              </p>
            </div>
            <div className="hidden sm:block text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">Formula Aktif</span>
              <span className="text-xs font-mono font-semibold text-indigo-600">(Offline + Fee) ÷ (1 − Komisi%)</span>
            </div>
          </div>

          {/* Step 2: Platform Selector */}
          <div className="space-y-3 pb-6 border-b border-slate-100">
            <Label className="text-sm font-bold text-slate-900">Pilih Platform / Pengaturan Manual</Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PLATFORM_PRESETS.map(p => {
                const isActive = effectivePlatform === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPlatform(p)}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-left cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50/70 text-slate-900 border-slate-200 hover:border-indigo-400 hover:bg-white'
                    }`}
                  >
                    <span className="block">{p.label}</span>
                    {p.id !== 'custom' ? (
                      <span className={`font-normal font-mono text-[10px] block mt-0.5 ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                        {p.comm}% + Rp {p.fee.toLocaleString('id-ID')}
                      </span>
                    ) : (
                      <span className={`font-normal text-[10px] block mt-0.5 ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                        Atur nominal sendiri
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: 2 Inputs */}
          <div className="space-y-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-indigo-600" />
              <Label className="text-sm font-bold text-slate-900">Struktur Biaya Platform</Label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
                  Komisi Platform (%)
                </label>
                <FlexibleInput
                  value={commPercent}
                  onChange={v => {
                    setSelectedPlatform('custom');
                    onUpdateProduct('commissionPercent', Math.min(99, v));
                  }}
                  suffix="%"
                  max={99}
                />
                <p className="text-[10px] text-slate-500">GoFood / GrabFood ~20%, ShopeeFood ~15%</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block">
                  Biaya Admin / Layanan Tetap (Rp)
                </label>
                <FlexibleInput
                  value={fixedFee}
                  onChange={v => {
                    setSelectedPlatform('custom');
                    onUpdateProduct('fixedFee', v);
                  }}
                  prefix="Rp"
                />
                <p className="text-[10px] text-slate-500">Biaya tetap per transaksi (umumnya Rp 1.000)</p>
              </div>
            </div>
          </div>

          {/* Step 4: Auto Result Hero */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold uppercase tracking-wider text-slate-500">Harga Online Optimal (Otomatis)</span>
              <span className="font-mono text-slate-500">{formatIDR(onlineData.recommendedOnlineRaw)} → dibulatkan ke Rp 500</span>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white shadow-md ring-1 ring-inset ring-white/10 space-y-1.5 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-indigo-500/20 blur-2xl"
              />
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 block relative z-10">
                Harga Terdaftar di Aplikasi
              </span>
              <div className="font-mono text-3xl sm:text-4xl font-bold text-white tracking-tight relative z-10">
                {formatIDR(onlineData.effectiveOnlinePrice)}
              </div>
              <p className="text-[11px] text-slate-300 flex items-center gap-1.5 relative z-10">
                {prod.onlineManualOverrideEnabled && prod.customOnlinePrice && prod.customOnlinePrice > 0 ? (
                  <>
                    <Pencil className="h-3 w-3 text-indigo-300 shrink-0" />
                    <span>Harga custom (override manual aktif)</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3 text-indigo-300 shrink-0" />
                    <span className="font-mono">
                      ({formatIDR(offlineData.effectiveOfflinePrice)} + {formatIDR(fixedFee)}) ÷ (1 − {commPercent}%)
                    </span>
                  </>
                )}
              </p>
            </div>

            {onlineData.isUnderPricingRisk && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200/80 flex items-start gap-3 text-rose-900">
                <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider">Harga Override Di Bawah Batas Aman</p>
                  <p className="text-xs font-medium leading-relaxed">
                    Harga manual {formatIDR(onlineData.effectiveOnlinePrice)} lebih rendah dari rekomendasi {formatIDR(onlineData.recommendedOnline)}.
                    Potensi selisih rugi <strong className="font-mono">{formatIDR(onlineData.recommendedOnline - onlineData.effectiveOnlinePrice)}/porsi</strong>.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Step 5: Net Payout Proof */}
          <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3.5">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Receipt className="h-3.5 w-3.5 text-indigo-600" />
                Simulasi Struk Pencairan
              </span>
              <Badge variant="secondary" className="text-[10px]">
                <CheckCircle2 className="h-3 w-3" />
                Net Payout Presisi
              </Badge>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Harga terdaftar di aplikasi</span>
                <span className="font-mono font-bold text-slate-900">{formatIDR(onlineData.effectiveOnlinePrice)}</span>
              </div>
              <div className="flex justify-between text-rose-600 font-semibold">
                <span>Komisi platform ({commPercent}%)</span>
                <span className="font-mono">− {formatIDR(onlineData.commissionAmount)}</span>
              </div>
              <div className="flex justify-between text-rose-600 font-semibold">
                <span>Biaya admin / layanan tetap</span>
                <span className="font-mono">− {formatIDR(fixedFee)}</span>
              </div>
              <div className="flex justify-between items-center pt-2.5 border-t border-slate-200/80">
                <div className="flex items-center gap-1.5">
                  {payoutMatchesOffline
                    ? <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    : <AlertTriangle className="h-4 w-4 text-amber-500" />}
                  <span className="font-bold text-slate-900 text-sm">Uang Cair Bersih ke Penjual</span>
                </div>
                <div className="text-right">
                  <span className={`font-mono font-bold text-base ${payoutMatchesOffline ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {formatIDR(onlineData.simulatedPayout)}
                  </span>
                  {payoutMatchesOffline && (
                    <p className="text-[10px] text-emerald-600 font-semibold">Setara harga toko</p>
                  )}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white border border-slate-200/80 text-xs flex flex-col sm:flex-row items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                <span className="font-semibold text-slate-600">Verifikasi: Net Payout vs. Harga Toko</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-bold text-slate-900">{formatIDR(onlineData.simulatedPayout)}</span>
                <span className="text-slate-400">vs</span>
                <span className="font-mono font-bold text-slate-900">{formatIDR(offlineData.effectiveOfflinePrice)}</span>
                <Badge variant={payoutMatchesOffline ? 'success' : 'warning'} className="text-[10px]">
                  {payoutMatchesOffline ? 'Cocok' : 'Selisih'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Manual Override Accordion */}
          <div className="border border-slate-200/80 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowManualOverride(!showManualOverride)}
              className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
                Override Manual Harga Online (Opsional)
              </span>
              {showManualOverride ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
            </button>
            {showManualOverride && (
              <div className="p-5 border-t border-slate-200/80 space-y-3.5 bg-slate-50/50">
                <p className="text-xs text-slate-600 font-medium">
                  Aktifkan jika produk sudah memiliki harga live di aplikasi. Sistem akan memunculkan peringatan jika harga berada di bawah batas aman.
                </p>
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="manual-override-toggle"
                    checked={!!prod.onlineManualOverrideEnabled}
                    onChange={e => onUpdateProduct('onlineManualOverrideEnabled', e.target.checked)}
                    className="h-4 w-4 rounded accent-indigo-600 cursor-pointer"
                  />
                  <label htmlFor="manual-override-toggle" className="text-xs font-semibold cursor-pointer text-slate-900">
                    Aktifkan Override Manual
                  </label>
                </div>
                {prod.onlineManualOverrideEnabled && (
                  <div className="space-y-2 max-w-xs">
                    <Label className="text-xs font-semibold text-slate-600">Harga Online Manual (Rp)</Label>
                    <FlexibleInput
                      value={prod.customOnlinePrice ?? onlineData.recommendedOnline}
                      onChange={v => onUpdateProduct('customOnlinePrice', v > 0 ? v : null)}
                      prefix="Rp"
                    />
                    {prod.customOnlinePrice && prod.customOnlinePrice > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (onUpdateFields) {
                            onUpdateFields({ customOnlinePrice: null, onlineManualOverrideEnabled: false });
                          } else {
                            onUpdateProduct('customOnlinePrice', null);
                            onUpdateProduct('onlineManualOverrideEnabled', false);
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Reset ke harga otomatis</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Navigate CTA */}
          <div className="flex justify-end pt-1">
            <Button onClick={() => onNavigateTab('promo')} className="h-10 bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-5 text-xs font-semibold shadow-xs cursor-pointer">
              <span>Lanjut ke Modul 04: Simulasi Promo</span>
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
