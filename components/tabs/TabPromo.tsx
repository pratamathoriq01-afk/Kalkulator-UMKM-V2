'use client';

import { useState } from 'react';
import FlexibleInput from '@/components/FlexibleInput';
import {
  formatIDR,
  calculateHPP,
  calculateOfflinePrice,
  calculateOfflinePromo,
  calculateOnlinePrice,
  calculatePromoSim,
} from '@/lib/math';
import type { Product } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  Tag, Store, Smartphone, ShieldAlert, Sparkles, ArrowUpRight,
  AlertTriangle, ShieldCheck, SlidersHorizontal, Receipt, User, ArrowRight, Percent
} from 'lucide-react';

interface TabPromoProps {
  prod: Product;
  onUpdateProduct: (field: string, value: unknown) => void;
}

export default function TabPromo({ prod, onUpdateProduct }: TabPromoProps) {
  const [activeSubTab, setActiveSubTab] = useState<'online' | 'offline'>('online');

  const hppData = calculateHPP(prod);
  const offlineData = calculateOfflinePrice(hppData.hppMurni, prod);
  const offlinePromo = calculateOfflinePromo(offlineData.effectiveOfflinePrice, hppData.hppMurni, prod);
  const onlineData = calculateOnlinePrice(offlineData.effectiveOfflinePrice, prod);
  const promoData = calculatePromoSim(hppData.hppMurni, onlineData.effectiveOnlinePrice, offlineData.effectiveOfflinePrice, prod);

  return (
    <div className="space-y-5 animate-in fade-in duration-300 pb-6">

      {/* ── Module Banner ── */}
      <Card className="bg-white border-slate-200/80 rounded-2xl">
        <CardHeader className="p-5 sm:p-6 space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="uppercase tracking-wider text-[10px]">
              Modul 04 · Promo Simulator
            </Badge>
            <span className="text-xs text-slate-500 font-medium">Pemisah Diskon Toko &amp; Proteksi Aplikasi</span>
          </div>
          <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Tag className="h-4 w-4 text-indigo-300" />
            </div>
            <span>Pusat Simulasi Diskon &amp; Proteksi Promo</span>
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Uji skenario promo toko (offline) dan aplikasi (online) secara terpisah — deteksi risiko rugi dan hitung Harga Kampanye yang aman.
          </CardDescription>

          {/* Reference Pills */}
          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs">
              <span className="text-slate-500 font-medium">HPP Murni:</span>
              <span className="font-mono font-bold text-slate-900">{formatIDR(hppData.hppMurni)}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50/80 border border-indigo-200/70 text-xs">
              <Store className="h-3 w-3 text-indigo-600" />
              <span className="text-indigo-700 font-medium">Harga Toko:</span>
              <span className="font-mono font-bold text-indigo-950">{formatIDR(offlineData.effectiveOfflinePrice)}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50/80 border border-emerald-200/70 text-xs">
              <Smartphone className="h-3 w-3 text-emerald-600" />
              <span className="text-emerald-700 font-medium">Harga Online:</span>
              <span className="font-mono font-bold text-emerald-950">{formatIDR(onlineData.effectiveOnlinePrice)}</span>
            </div>
          </div>

          {/* Sub-tab Switcher */}
          <div className="pt-1">
            <Tabs value={activeSubTab} onValueChange={v => setActiveSubTab(v as 'online' | 'offline')} className="w-full">
              <TabsList className="w-full grid grid-cols-2 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
                <TabsTrigger value="online" className="flex items-center gap-2 text-xs font-semibold data-[state=active]:bg-slate-900 data-[state=active]:text-white rounded-lg">
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Promo Aplikasi Online</span>
                </TabsTrigger>
                <TabsTrigger value="offline" className="flex items-center gap-2 text-xs font-semibold data-[state=active]:bg-slate-900 data-[state=active]:text-white rounded-lg">
                  <Store className="h-3.5 w-3.5" />
                  <span>Promo Toko Fisik</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
      </Card>

      {/* ════════════════════════════════
          SUB-TAB: PROMO ONLINE
          ════════════════════════════════ */}
      {activeSubTab === 'online' && (
        <div className="space-y-5">
          <Card className="border-slate-200/80 bg-white rounded-2xl">
            <CardContent className="p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
                    Skenario Promo Aplikasi Online
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Simulasikan syarat voucher diskon dari GoFood, GrabFood, atau ShopeeFood
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="promo-online-switch" className="text-xs font-semibold text-slate-700">Aktifkan</Label>
                  <Switch
                    id="promo-online-switch"
                    checked={!!prod.promoEnabled}
                    onCheckedChange={c => onUpdateProduct('promoEnabled', c)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                {/* Qty */}
                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3">
                  <span className="text-xs font-bold text-slate-900 block">1. Asumsi Pesanan dalam 1 Struk</span>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2.5">
                      <Label className="text-xs text-slate-600 font-medium shrink-0">Jumlah Porsi:</Label>
                      <div className="w-24">
                        <FlexibleInput
                          value={prod.simOrderQty || 1}
                          onChange={v => onUpdateProduct('simOrderQty', Math.max(1, v))}
                          min={1}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-500">porsi</span>
                    </div>
                    <div className="ml-auto text-right">
                      <span className="text-[10px] text-slate-500 font-semibold block uppercase">Subtotal Awal</span>
                      <span className="text-base font-bold text-slate-900 font-mono">{formatIDR(promoData.orderSubtotal)}</span>
                    </div>
                  </div>
                </div>

                {/* Promo Terms */}
                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3">
                  <span className="text-xs font-bold text-slate-900 block">2. Syarat &amp; Ketentuan Voucher</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <Label className="text-[11px] font-semibold text-slate-600 block mb-1.5">Minimal Belanja (Rp)</Label>
                      <FlexibleInput value={prod.promoMinOrder} onChange={v => onUpdateProduct('promoMinOrder', v)} prefix="Rp" />
                    </div>
                    <div>
                      <Label className="text-[11px] font-semibold text-slate-600 block mb-1.5">Diskon Promo (%)</Label>
                      <FlexibleInput value={prod.promoPercent} onChange={v => onUpdateProduct('promoPercent', Math.min(99, v))} suffix="%" max={99} />
                    </div>
                    <div>
                      <Label className="text-[11px] font-semibold text-slate-600 block mb-1.5">Maks. Diskon / Cap (Rp)</Label>
                      <FlexibleInput value={prod.promoMaxDiscount} onChange={v => onUpdateProduct('promoMaxDiscount', v)} prefix="Rp" />
                    </div>
                  </div>
                </div>

                {/* Deduction Mode */}
                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
                  <span className="text-xs font-bold text-slate-900 block">3. Kebijakan Pemotongan Komisi Platform</span>
                  <RadioGroup
                    value={prod.commissionDeductionMode || 'before_discount'}
                    onValueChange={v => onUpdateProduct('commissionDeductionMode', v)}
                    className="flex flex-col sm:flex-row gap-4 pt-1"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="before_discount" id="before_discount" />
                      <Label htmlFor="before_discount" className="text-xs font-medium cursor-pointer text-slate-700">
                        Dari Harga Awal (Sebelum Diskon) — <span className="text-slate-400">umum</span>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="after_discount" id="after_discount" />
                      <Label htmlFor="after_discount" className="text-xs font-medium cursor-pointer text-slate-700">
                        Dari Harga Akhir (Setelah Diskon) — <span className="text-slate-400">sebagian platform</span>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Simulation Result Card */}
          <Card className="border-slate-200/80 bg-white rounded-2xl">
            <CardHeader className="p-5 sm:p-6 pb-3.5 border-b border-slate-100">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <Receipt className="h-4 w-4 text-indigo-600" />
                Simulasi Hasil Transaksi Online Real-Time
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Sisi Konsumen */}
                <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 pb-2 flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-slate-600" />
                    Sisi Konsumen
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600 font-medium">
                      <span>Belanja {promoData.orderQty} × {formatIDR(onlineData.effectiveOnlinePrice)}</span>
                      <span className="font-mono font-bold text-slate-900">{formatIDR(promoData.orderSubtotal)}</span>
                    </div>
                    <div className="flex justify-between font-semibold">
                      <span className="text-slate-600">Syarat Min. ({formatIDR(promoData.minOrder)})</span>
                      <span className={promoData.isMinOrderMet ? 'text-emerald-600' : 'text-rose-600'}>
                        {promoData.isMinOrderMet ? 'Terpenuhi' : 'Belum'}
                      </span>
                    </div>
                    <div className="flex justify-between text-rose-600 font-semibold">
                      <span>Diskon {promoData.promoPercent}%{promoData.isDiscountCapped ? ` (cap ${formatIDR(promoData.maxDiscountCap)})` : ''}</span>
                      <span className="font-mono">− {formatIDR(promoData.effectiveDiscount)}</span>
                    </div>
                    <div className="flex justify-between pt-2.5 border-t border-slate-200/80 font-bold text-sm text-slate-900">
                      <span>Total Dibayar Konsumen</span>
                      <span className="font-mono">{formatIDR(promoData.customerPays)}</span>
                    </div>
                  </div>
                </div>

                {/* Sisi Penjual */}
                <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 pb-2 flex items-center gap-1.5">
                    <Store className="h-3.5 w-3.5 text-indigo-600" />
                    Sisi Penjual
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600 font-medium">
                      <span>Pembayaran konsumen</span>
                      <span className="font-mono font-bold text-slate-900">{formatIDR(promoData.customerPays)}</span>
                    </div>
                    <div className="flex justify-between text-rose-600 font-semibold">
                      <span>Komisi platform ({prod.commissionPercent}%)</span>
                      <span className="font-mono">− {formatIDR(promoData.commissionOnlyAmount)}</span>
                    </div>
                    <div className="flex justify-between text-rose-600 font-semibold">
                      <span>Biaya layanan tetap</span>
                      <span className="font-mono">− {formatIDR(prod.fixedFee)}</span>
                    </div>
                    <div className="flex justify-between pt-2.5 border-t border-slate-200/80 font-bold text-sm">
                      <span className="text-slate-900">Uang Cair ke Penjual</span>
                      <span className={`font-mono ${promoData.netPayout > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {formatIDR(promoData.netPayout)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* BEP Safety Analysis */}
              <div className={`rounded-2xl p-5 border transition-colors ${
                promoData.isBoncos
                  ? 'bg-rose-50/80 border-rose-200/80 text-rose-950'
                  : 'bg-emerald-50/80 border-emerald-200/80 text-emerald-950'
              }`}>
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-current/10">
                  <div className="flex items-center gap-2">
                    {promoData.isBoncos
                      ? <ShieldAlert className="h-4 w-4 text-rose-600" />
                      : <ShieldCheck className="h-4 w-4 text-emerald-600" />}
                    <h3 className="text-sm font-bold uppercase tracking-wider">Analisis Keamanan Promo Online</h3>
                  </div>
                  <Badge variant={promoData.isBoncos ? 'destructive' : 'success'} className="text-[11px] py-0.5 px-3">
                    {promoData.isBoncos ? 'BONCOS / RUGI' : 'PROFIT AMAN'}
                  </Badge>
                </div>

                <div className="space-y-2 text-xs font-medium">
                  <div className="flex justify-between">
                    <span>Uang cair bersih ke penjual</span>
                    <span className="font-mono font-bold">{formatIDR(promoData.netPayout)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total beban HPP ({promoData.orderQty} × {formatIDR(hppData.hppMurni)})</span>
                    <span className="font-mono font-bold text-rose-600">− {formatIDR(promoData.totalHPPOrder)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-current/10">
                    <span className="text-sm font-bold">Keuntungan Bersih Promo</span>
                    <span className={`text-xl font-bold font-mono ${promoData.isBoncos ? 'text-rose-700' : 'text-emerald-700'}`}>
                      {promoData.netProfit >= 0 ? '+' : ''}{formatIDR(promoData.netProfit)}
                    </span>
                  </div>
                </div>

                {promoData.isBoncos && (
                  <div className="mt-3 flex items-start gap-2 text-xs text-rose-700 font-semibold">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>Harga online saat ini menyebabkan kerugian. Naikkan ke Harga Kampanye {formatIDR(promoData.recommendedCampaignPrice)}/porsi sebelum promo dijalankan.</span>
                  </div>
                )}
              </div>

              {/* Auto-Markup Campaign Price Hero */}
              <Card className="bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white border-slate-800 ring-1 ring-inset ring-white/10 shadow-md rounded-2xl relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-indigo-500/20 blur-2xl"
                />
                <CardContent className="p-6 space-y-4 relative z-10">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                    <Sparkles className="h-4 w-4 text-indigo-300" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Rekomendasi Harga Kampanye (Auto-Markup)
                    </h4>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                    <div>
                      <span className="text-xs text-slate-300 font-medium block mb-1">
                        Pasang harga ini di aplikasi <em>sebelum</em> voucher promo aktif:
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-3xl font-bold text-white tracking-tight">
                          {formatIDR(promoData.recommendedCampaignPrice)}
                        </span>
                        <span className="text-sm font-medium text-slate-400">/ porsi</span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono block mt-1">
                        Subtotal {promoData.orderQty} porsi: {formatIDR(promoData.recommendedCampaignSubtotal)}
                      </span>
                    </div>
                    <div className="p-4 bg-white/[0.05] rounded-xl border border-white/10 text-xs text-slate-300 max-w-[240px] leading-relaxed font-medium">
                      <ArrowUpRight className="h-4 w-4 mb-1.5 text-indigo-300" />
                      Setelah didiskon <strong className="text-white">{promoData.promoPercent}%</strong> dan dipotong komisi app, uang cair ke rekening <strong className="text-white">tetap setara harga toko</strong>.
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ════════════════════════════════
          SUB-TAB: PROMO OFFLINE
          ════════════════════════════════ */}
      {activeSubTab === 'offline' && (
        <div className="space-y-5">
          <Card className="border-slate-200/80 bg-white rounded-2xl">
            <CardContent className="p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Store className="h-4 w-4 text-indigo-600" />
                    Diskon &amp; Promo Toko Fisik
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Simulasikan promo walk-in, dine-in, atau takeaway beserta Harga Coret menu
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="offline-promo-switch-tab" className="text-xs font-semibold text-slate-700">Aktifkan</Label>
                  <Switch
                    id="offline-promo-switch-tab"
                    checked={!!prod.offlinePromoEnabled}
                    onCheckedChange={c => onUpdateProduct('offlinePromoEnabled', c)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
                  <Label className="text-xs font-bold text-slate-800 block">Jenis Diskon</Label>
                  <RadioGroup
                    value={prod.offlineDiscountMode || 'percent'}
                    onValueChange={v => onUpdateProduct('offlineDiscountMode', v)}
                    className="flex gap-4 pt-1"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="percent" id="disc_percent_tab" />
                      <Label htmlFor="disc_percent_tab" className="text-xs font-medium cursor-pointer text-slate-700">Persentase (%)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="nominal" id="disc_nominal_tab" />
                      <Label htmlFor="disc_nominal_tab" className="text-xs font-medium cursor-pointer text-slate-700">Nominal (Rp)</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2">
                  <Label className="text-xs font-bold text-slate-800 block">
                    {(prod.offlineDiscountMode || 'percent') === 'percent' ? 'Besar Diskon (%)' : 'Nominal Potongan (Rp)'}
                  </Label>
                  {(prod.offlineDiscountMode || 'percent') === 'percent'
                    ? <FlexibleInput value={prod.offlineDiscountPercent || 0} onChange={v => onUpdateProduct('offlineDiscountPercent', Math.min(99, v))} suffix="%" max={99} />
                    : <FlexibleInput value={prod.offlineDiscountNominal || 0} onChange={v => onUpdateProduct('offlineDiscountNominal', v)} prefix="Rp" />}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200/80 bg-white rounded-2xl overflow-hidden">
            <CardContent className="p-6 space-y-5">
              <div className={`p-5 rounded-2xl border transition-colors ${
                offlinePromo.isLosing
                  ? 'bg-rose-50/80 border-rose-200/80'
                  : 'bg-slate-50/70 border-slate-200/80'
              }`}>
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-current/10">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Hasil Simulasi Diskon Toko</h3>
                  <Badge variant={offlinePromo.isLosing ? 'destructive' : 'success'} className="text-[11px] px-3 py-0.5">
                    {offlinePromo.isLosing ? 'RUGI HPP' : 'MARGIN AMAN'}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold block mb-0.5">Harga Normal (Toko)</span>
                    <span className="font-mono font-bold text-lg text-slate-900">{formatIDR(offlineData.effectiveOfflinePrice)}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-[10px] text-rose-500 font-semibold block mb-0.5">Diskon ({offlinePromo.discountPercent.toFixed(0)}%)</span>
                    <span className="font-mono font-bold text-rose-600">− {formatIDR(offlinePromo.discountNominal)}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold block mb-0.5">Harga Setelah Diskon</span>
                    <span className="font-mono font-bold text-xl text-slate-900">{formatIDR(offlinePromo.priceAfterDiscount)}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs font-medium">
                  <div className="flex justify-between text-slate-600">
                    <span>Modal HPP Murni</span>
                    <span className="font-mono font-bold text-rose-600">− {formatIDR(hppData.hppMurni)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2.5 border-t border-slate-200/80">
                    <span className="text-sm font-bold text-slate-900">Laba Bersih / Porsi</span>
                    <span className={`text-xl font-bold font-mono ${offlinePromo.isLosing ? 'text-rose-700' : 'text-emerald-700'}`}>
                      {offlinePromo.netMarginAfterDiscount >= 0 ? '+' : ''}{formatIDR(offlinePromo.netMarginAfterDiscount)}
                    </span>
                  </div>
                </div>

                {offlinePromo.isLosing && (
                  <div className="mt-3 flex items-start gap-2 text-xs text-rose-700 font-semibold p-3 bg-rose-100/70 rounded-xl border border-rose-200">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>Diskon ini mengakibatkan kerugian <strong className="font-mono">{formatIDR(Math.abs(offlinePromo.netMarginAfterDiscount))}/porsi</strong>. Kurangi persentase diskon.</span>
                  </div>
                )}
              </div>

              {offlinePromo.isOfflinePromoActive && (
                <Card className="bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white border-slate-800 ring-1 ring-inset ring-white/10 shadow-md rounded-2xl">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
                      <Percent className="h-4 w-4 text-indigo-300" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Harga Coret yang Dipasang di Menu / Display Toko
                      </h4>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-[11px] text-slate-300 font-medium block mb-1.5">
                          Pasang harga coret ini agar setelah diskon {offlinePromo.discountPercent.toFixed(0)}% konsumen membayar harga toko:
                        </span>
                        <div className="flex items-baseline gap-3">
                          <span className="text-2xl sm:text-3xl font-bold font-mono text-slate-400 line-through decoration-rose-400 decoration-2">
                            {formatIDR(offlinePromo.hargaFinalCoret)}
                          </span>
                          <ArrowRight className="h-4 w-4 text-slate-400" />
                          <span className="text-2xl font-bold font-mono text-indigo-300">
                            {formatIDR(offlineData.effectiveOfflinePrice)}
                          </span>
                        </div>
                      </div>
                      <div className="p-3 bg-white/[0.05] rounded-xl border border-white/10 text-xs text-slate-300 font-mono leading-relaxed">
                        {formatIDR(offlineData.effectiveOfflinePrice)} ÷ (1 − {(offlinePromo.discountPercent / 100).toFixed(2)})
                        <br />= <strong className="text-white">{formatIDR(offlinePromo.hargaFinalCoret)}</strong>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
