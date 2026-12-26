'use client';

import { useState } from 'react';
import FlexibleInput from '@/components/FlexibleInput';
import { formatIDR, calculateHPP, calculateOfflinePrice, calculateOfflinePromo } from '@/lib/math';
import type { Product } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  ArrowRight, Store, ChevronDown, ChevronUp, TrendingUp,
  ShieldCheck, AlertTriangle, Target, Tag, Pencil, Lock, RotateCcw
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface TabOfflineProps {
  prod: Product;
  onUpdateProduct: (field: string, value: unknown) => void;
  onUpdateFields?: (patch: Partial<Product>) => void;
  onNavigateTab: (tab: string) => void;
}

const MARGIN_PRESETS = [
  { label: '40%', value: 40, desc: 'Minimal' },
  { label: '50%', value: 50, desc: 'Standar' },
  { label: '60%', value: 60, desc: 'F&B Ideal' },
  { label: '70%', value: 70, desc: 'Premium' },
];

export default function TabOffline({ prod, onUpdateProduct, onUpdateFields, onNavigateTab }: TabOfflineProps) {
  const [showPromo, setShowPromo] = useState(false);

  const hppData = calculateHPP(prod);
  const offlineData = calculateOfflinePrice(hppData.hppMurni, prod);
  const offlinePromo = calculateOfflinePromo(offlineData.effectiveOfflinePrice, hppData.hppMurni, prod);

  const targetMargin = prod.targetMarginPercent ?? 60;

  const updateMarginAndResetCustom = (nextMargin: number) => {
    if (onUpdateFields) {
      onUpdateFields({ targetMarginPercent: nextMargin, customOfflinePrice: null });
    } else {
      onUpdateProduct('targetMarginPercent', nextMargin);
      onUpdateProduct('customOfflinePrice', null);
    }
  };

  const marginColor =
    offlineData.marginRatio >= 50 ? 'text-emerald-600' :
    offlineData.marginRatio >= 30 ? 'text-amber-600' :
    'text-rose-600';

  const marginBg =
    offlineData.marginRatio >= 50 ? 'bg-emerald-50/70 border-emerald-200/80' :
    offlineData.marginRatio >= 30 ? 'bg-amber-50/70 border-amber-200/80' :
    'bg-rose-50/70 border-rose-200/80';

  return (
    <TooltipProvider>
      <div className="space-y-5 animate-in fade-in duration-300 pb-6">

        {/* ── Module Banner ── */}
        <Card className="bg-white border-slate-200/80 rounded-2xl">
          <CardHeader className="p-5 sm:p-6 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="uppercase tracking-wider text-[10px]">
                Modul 02 · Pricing Offline
              </Badge>
              <span className="text-xs text-slate-500 font-medium">Penjualan Toko / Dine-In / Takeaway</span>
            </div>
            <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Store className="h-4 w-4 text-indigo-300" />
              </div>
              <span>Penentuan Harga Jual Toko (Offline)</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Tetapkan target Gross Margin keuntungan — sistem otomatis menghitung harga jual optimal berbasis HPP Murni.
            </CardDescription>
          </CardHeader>
        </Card>

        {/* ── Main Pricing Card ── */}
        <Card className="border-slate-200/80 bg-white rounded-2xl">
          <CardContent className="p-6 sm:p-7 space-y-7">

            {/* Step 1: HPP Reference */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
                  Modal HPP Murni / Porsi (Modul 01)
                </span>
                <span className="text-2xl font-bold text-slate-900 font-mono">{formatIDR(hppData.hppMurni)}</span>
              </div>
              <div className="sm:text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">Formula Aktif</span>
                <span className="text-xs font-semibold text-indigo-600 font-mono">HPP ÷ (1 − Margin%)</span>
              </div>
            </div>

            {/* Step 2: Target Margin Input */}
            <div className="space-y-4 pb-6 border-b border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Target className="h-4 w-4 text-indigo-600" />
                  Target Margin Keuntungan
                </Label>
                <Tooltip>
                  <TooltipTrigger type="button">
                    <Badge variant="secondary" className="text-[10px]">
                      Gross Margin on Sales
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent className="text-xs max-w-xs">
                    Margin dihitung dari Harga Jual (bukan dari HPP). Rumus: Margin% = ((Harga Jual − HPP) ÷ Harga Jual) × 100%
                  </TooltipContent>
                </Tooltip>
              </div>

              {/* Preset Chips */}
              <div className="flex flex-wrap gap-2">
                {MARGIN_PRESETS.map(preset => {
                  const isSelected = targetMargin === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => updateMarginAndResetCustom(preset.value)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-400 hover:text-indigo-700'
                      }`}
                    >
                      <span className="font-mono font-bold">{preset.label}</span>
                      <span className={`ml-1.5 font-normal ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                        · {preset.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Slider + Number input */}
              <div className="space-y-2">
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={10}
                    max={90}
                    step={1}
                    value={targetMargin}
                    onChange={e => updateMarginAndResetCustom(parseInt(e.target.value, 10))}
                    className="flex-1 h-2 rounded-full accent-indigo-600 cursor-pointer"
                  />
                  <div className="w-24 shrink-0">
                    <FlexibleInput
                      value={targetMargin}
                      onChange={v => updateMarginAndResetCustom(Math.min(90, Math.max(10, v)))}
                      suffix="%"
                      min={10}
                      max={90}
                    />
                  </div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-medium px-0.5">
                  <span>10% (minimal)</span>
                  <span>55–65% (F&amp;B ideal)</span>
                  <span>90% (premium)</span>
                </div>
              </div>
            </div>

            {/* Step 3: Recommended Price Hero */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-slate-500">Kalkulasi Presisi Sebelum Pembulatan</span>
                <span className="font-mono font-bold text-slate-900">{formatIDR(offlineData.recommendedPriceRaw)}</span>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white shadow-md ring-1 ring-inset ring-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-indigo-500/20 blur-2xl"
                />
                <div className="space-y-1.5 relative z-10">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 block">
                    Harga Jual Toko (Offline)
                  </span>
                  <div className="font-mono text-3xl sm:text-4xl font-bold text-white tracking-tight">
                    {formatIDR(offlineData.effectiveOfflinePrice)}
                  </div>
                  <p className="text-[11px] text-slate-300 flex items-center gap-1.5">
                    {prod.customOfflinePrice && prod.customOfflinePrice > 0 ? (
                      <>
                        <Pencil className="h-3 w-3 text-indigo-300 shrink-0" />
                        <span>Harga custom (override manual aktif)</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3 text-indigo-300 shrink-0" />
                        <span className="font-mono">
                          {formatIDR(hppData.hppMurni)} ÷ (1 − {targetMargin}%)
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <div className="w-full sm:w-56 relative z-10">
                  <Label className="text-[10px] text-slate-300 font-semibold uppercase tracking-wider block mb-1.5 px-0.5">
                    Sesuaikan Manual (Opsional)
                  </Label>
                  <div className="bg-white rounded-xl p-1">
                    <FlexibleInput
                      value={offlineData.effectiveOfflinePrice}
                      onChange={v => onUpdateProduct('customOfflinePrice', v > 0 ? v : null)}
                      prefix="Rp"
                    />
                  </div>
                  {prod.customOfflinePrice && prod.customOfflinePrice > 0 && (
                    <button
                      type="button"
                      onClick={() => onUpdateProduct('customOfflinePrice', null)}
                      className="mt-2 inline-flex items-center justify-center gap-1 text-[11px] text-indigo-300 hover:text-white cursor-pointer w-full transition-colors"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset ke harga otomatis</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Step 4: Health Dashboard (Synchronized with MARGIN_STATUS) */}
            <div className={`p-5 rounded-2xl border space-y-4 ${marginBg}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Analisis Keuntungan &amp; Kesehatan Harga
                </span>
                <Badge className={`text-[11px] py-1 px-3 font-semibold border ${offlineData.marginStatus.badgeClass}`}>
                  {offlineData.marginRatio >= 50 ? (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  )}
                  <span>Status: {offlineData.marginStatus.label}</span>
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 text-center">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Gross Margin %</span>
                  <span className={`font-mono font-bold text-xl ${marginColor}`}>{offlineData.marginRatio.toFixed(1)}%</span>
                  <p className="text-[10px] text-slate-400 mt-0.5">Target: {targetMargin}%</p>
                </div>
                <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 text-center">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Food Cost %</span>
                  <span className="font-mono font-bold text-xl text-slate-900">{offlineData.foodCostRatio.toFixed(1)}%</span>
                  <p className="text-[10px] text-slate-400 mt-0.5">Standar F&amp;B: 30–40%</p>
                </div>
                <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 text-center">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Laba Kotor / Porsi</span>
                  <span className="font-mono font-bold text-xl text-slate-900">{formatIDR(offlineData.netOfflineMargin)}</span>
                  <p className="text-[10px] text-slate-400 mt-0.5">per transaksi toko</p>
                </div>
              </div>

              {offlineData.marginRatio < 30 && (
                <div className="flex items-start gap-2 text-xs text-rose-700 font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Margin di bawah 30% sangat berisiko — naikkan target margin atau evaluasi ulang efisiensi bahan baku.</span>
                </div>
              )}

              {offlineData.marginRatio >= 30 && offlineData.marginRatio < 50 && (
                <div className="flex items-start gap-2 text-xs text-amber-800 font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Margin di zona cukup (30%–49%). Pertimbangkan menaikkan ke 55%–60% agar operasional &amp; biaya tetap lebih aman.</span>
                </div>
              )}

              {offlineData.marginRatio >= 50 && (
                <div className="flex items-start gap-2 text-xs text-emerald-700 font-medium">
                  <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Margin sehat! Harga jual sudah menutup HPP dengan buffer keuntungan yang kuat.</span>
                </div>
              )}
            </div>

            {/* Step 5: Collapsible Offline Promo */}
            <div className="border border-slate-200/80 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowPromo(!showPromo)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-indigo-600" />
                  <span className="text-sm font-bold text-slate-900">Simulasi Promo Toko (Offline)</span>
                  {prod.offlinePromoEnabled && (
                    <Badge variant="secondary" className="text-[10px]">Aktif</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <span>{showPromo ? 'Tutup' : 'Buka'}</span>
                  {showPromo ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
              </button>

              {showPromo && (
                <div className="p-5 border-t border-slate-200/80 space-y-5 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="offline-promo-toggle" className="text-xs font-bold text-slate-900">
                      Aktifkan Simulasi Promo Toko
                    </Label>
                    <Switch
                      id="offline-promo-toggle"
                      checked={!!prod.offlinePromoEnabled}
                      onCheckedChange={c => onUpdateProduct('offlinePromoEnabled', c)}
                    />
                  </div>

                  {prod.offlinePromoEnabled && (
                    <>
                      <div className="space-y-2.5">
                        <Label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Jenis Diskon</Label>
                        <RadioGroup
                          value={prod.offlineDiscountMode || 'percent'}
                          onValueChange={v => onUpdateProduct('offlineDiscountMode', v)}
                          className="flex gap-5"
                        >
                          <div className="flex items-center gap-2">
                            <RadioGroupItem value="percent" id="disc-pct" />
                            <Label htmlFor="disc-pct" className="text-xs font-semibold cursor-pointer text-slate-700">Persentase (%)</Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <RadioGroupItem value="nominal" id="disc-nom" />
                            <Label htmlFor="disc-nom" className="text-xs font-semibold cursor-pointer text-slate-700">Nominal (Rp)</Label>
                          </div>
                        </RadioGroup>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-slate-600">
                            {prod.offlineDiscountMode === 'nominal' ? 'Nominal Diskon (Rp)' : 'Persentase Diskon (%)'}
                          </Label>
                          {prod.offlineDiscountMode === 'nominal' ? (
                            <FlexibleInput
                              value={prod.offlineDiscountNominal ?? 0}
                              onChange={v => onUpdateProduct('offlineDiscountNominal', v)}
                              prefix="Rp"
                            />
                          ) : (
                            <FlexibleInput
                              value={prod.offlineDiscountPercent ?? 0}
                              onChange={v => onUpdateProduct('offlineDiscountPercent', Math.min(99, v))}
                              suffix="%"
                              max={99}
                            />
                          )}
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-3">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                          <TrendingUp className="h-3.5 w-3.5 text-indigo-600" />
                          Hasil Simulasi Promo
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Harga Coret (Menu)</span>
                            <span className="font-mono font-bold text-sm text-slate-400 line-through">
                              {formatIDR(offlinePromo.hargaFinalCoret)}
                            </span>
                          </div>
                          <ArrowRight className="h-4 w-4 text-indigo-500" />
                          <div>
                            <span className="text-[10px] text-slate-500 block">Harga Setelah Diskon</span>
                            <span className="font-mono font-bold text-lg text-slate-900">
                              {formatIDR(offlinePromo.priceAfterDiscount)}
                            </span>
                          </div>
                          <div className="sm:ml-auto sm:text-right">
                            <span className="text-[10px] text-slate-500 block">Margin Setelah Promo</span>
                            <span className={`font-mono font-bold text-sm ${offlinePromo.isLosing ? 'text-rose-600' : 'text-emerald-600'}`}>
                              {offlinePromo.marginRatioAfterDiscount.toFixed(1)}%
                            </span>
                          </div>
                        </div>

                        {offlinePromo.isLosing && (
                          <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200/80 rounded-xl text-rose-700 text-xs font-semibold">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span>Harga setelah promo di bawah HPP — transaksi merugi {formatIDR(Math.abs(offlinePromo.netMarginAfterDiscount))}/porsi.</span>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Navigate CTA */}
            <div className="flex justify-end pt-1">
              <Button onClick={() => onNavigateTab('online')} className="h-10 bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-5 text-xs font-semibold shadow-xs cursor-pointer">
                <span>Lanjut ke Modul 03: Harga Aplikasi Online</span>
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </div>

          </CardContent>
        </Card>

      </div>
    </TooltipProvider>
  );
}
