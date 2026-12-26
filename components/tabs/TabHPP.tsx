'use client';

import FlexibleInput from '@/components/FlexibleInput';
import { formatIDR, calculateHPP } from '@/lib/math';
import { UNITS } from '@/lib/config';
import type { Product } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Plus, Trash2, Box, Package, Flame, ArrowRight, Info,
  AlertTriangle, TrendingUp, Utensils, Zap, SlidersHorizontal
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface TabHPPProps {
  prod: Product;
  onUpdateProduct: (field: string, value: unknown) => void;
  onNavigateTab: (tab: string) => void;
}

export default function TabHPP({ prod, onUpdateProduct, onNavigateTab }: TabHPPProps) {
  const hppData = calculateHPP(prod);

  const updateMainRow = (id: number, field: string, value: unknown) => {
    const updated = (prod.mainMaterials || []).map(item =>
      item.id === id ? { ...item, [field]: value } : item
    );
    onUpdateProduct('mainMaterials', updated);
  };

  const updateBopRow = (id: number, field: string, value: unknown) => {
    const updated = (prod.bopMaterials || []).map(item => {
      if (item.id !== id) return item;
      if (field === 'capUnit') {
        return { ...item, capUnit: String(value), usageUnit: String(value) };
      }
      return { ...item, [field]: value };
    });
    onUpdateProduct('bopMaterials', updated);
  };

  const updatePackRow = (id: number, field: string, value: unknown) => {
    const updated = (prod.packagings || []).map(item =>
      item.id === id ? { ...item, [field]: value } : item
    );
    onUpdateProduct('packagings', updated);
  };

  const addMain = () => {
    const list = prod.mainMaterials || [];
    const nextId = list.reduce((max, i) => (i.id > max ? i.id : max), 0) + 1;
    onUpdateProduct('mainMaterials', [...list, { id: nextId, name: `Bahan ${nextId}`, totalPrice: 0, portions: 8, unit: 'porsi' }]);
  };

  const addBop = () => {
    const list = prod.bopMaterials || [];
    const nextId = list.reduce((max, i) => (i.id > max ? i.id : max), 0) + 1;
    onUpdateProduct('bopMaterials', [...list, { id: nextId, name: `Overhead ${nextId}`, inputMode: 'detail', totalPrice: 0, capacity: 1000, capUnit: 'ml', usage: 100, usageUnit: 'ml', portions: 8 }]);
  };

  const addPack = () => {
    const list = prod.packagings || [];
    const nextId = list.reduce((max, i) => (i.id > max ? i.id : max), 0) + 1;
    onUpdateProduct('packagings', [...list, { id: nextId, name: `Kemasan ${nextId}`, totalPrice: 0, itemsPerPack: 50, unit: 'pcs' }]);
  };

  const removeMain = (id: number) => {
    if ((prod.mainMaterials || []).length <= 1) return;
    onUpdateProduct('mainMaterials', (prod.mainMaterials || []).filter(i => i.id !== id));
  };

  const removeBop = (id: number) => {
    if ((prod.bopMaterials || []).length <= 1) return;
    onUpdateProduct('bopMaterials', (prod.bopMaterials || []).filter(i => i.id !== id));
  };

  const removePack = (id: number) => {
    if ((prod.packagings || []).length <= 1) return;
    onUpdateProduct('packagings', (prod.packagings || []).filter(i => i.id !== id));
  };

  const inputCls =
    'w-full text-xs font-semibold text-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none transition-all';

  return (
    <TooltipProvider>
      <div className="space-y-5 animate-in fade-in duration-300 pb-6">

        {/* ── Module Banner ── */}
        <Card className="bg-white border-slate-200/80 rounded-2xl">
          <CardHeader className="p-5 sm:p-6 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="uppercase tracking-wider text-[10px]">
                Modul 01 · HPP Murni
              </Badge>
              <span className="text-xs text-slate-500 font-medium">3 Pilar Manufaktur Kuliner SAK EMKM</span>
            </div>
            <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Box className="h-4 w-4 text-indigo-300" />
              </div>
              <span>Biaya Produksi &amp; HPP Murni per Porsi</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Kelola 3 pilar HPP murni: Bahan Baku Utama, BOP Variabel (Utilitas), dan Kemasan untuk mendapatkan modal riil 0% risiko.
            </CardDescription>
          </CardHeader>
        </Card>

        {/* ── HPP Summary Hero (Obsidian) ── */}
        <Card className="bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white border-slate-800 ring-1 ring-inset ring-white/10 shadow-md rounded-2xl relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full bg-indigo-500/15 blur-3xl"
          />
          <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div className="space-y-1 text-center md:text-left">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Total HPP Murni per Porsi
              </span>
              <div className="font-mono text-3xl sm:text-4xl font-bold text-white tracking-tight">
                {formatIDR(hppData.hppMurni)}
              </div>
              <p className="text-xs text-slate-400">Modal bersih sebelum margin keuntungan &amp; biaya platform</p>
            </div>
            <div className="grid grid-cols-3 gap-2.5 w-full md:w-auto">
              {[
                { label: 'Bahan Utama', val: hppData.totalMainMaterials, pct: hppData.mainPct, icon: Box, dot: 'text-slate-300' },
                { label: 'BOP Variabel', val: hppData.totalBopMaterials, pct: hppData.bopPct, icon: Flame, dot: 'text-indigo-400' },
                { label: 'Kemasan', val: hppData.totalPackagings, pct: hppData.packPct, icon: Package, dot: 'text-emerald-400' },
              ].map(({ label, val, pct, icon: Icon, dot }) => (
                <div key={label} className="bg-white/[0.04] border border-white/[0.08] px-3.5 py-3 rounded-xl text-center min-w-[105px]">
                  <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 font-semibold uppercase mb-1">
                    <Icon className={`h-3 w-3 ${dot}`} />
                    <span className="truncate">{label}</span>
                  </div>
                  <span className="font-mono font-bold text-white text-sm block">{formatIDR(val)}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{pct.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ── Validation Errors ── */}
        {hppData.validationErrors.length > 0 && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200/80 space-y-1.5 text-rose-800">
            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              <span>Peringatan Validasi — Nilai Harus Lebih Besar dari 0</span>
            </div>
            <ul className="space-y-1">
              {hppData.validationErrors.map((err, i) => (
                <li key={i} className="text-xs font-medium flex items-start gap-1.5">
                  <span className="mt-0.5 shrink-0">•</span>
                  <span>{err}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ════════════════════════════════
            SECTION A: BAHAN BAKU UTAMA
            ════════════════════════════════ */}
        <Card className="border-slate-200/80 bg-white rounded-2xl overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-4 border-b border-slate-100 flex flex-row flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 border border-slate-200/80 flex items-center justify-center shrink-0">
                <Utensils className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  A. Bahan Baku Utama (Direct Material)
                  <Tooltip>
                    <TooltipTrigger type="button"><Info className="h-3.5 w-3.5 text-indigo-600" /></TooltipTrigger>
                    <TooltipContent className="text-xs max-w-xs">
                      Isi total harga beli bahan &amp; jumlah porsi yang dihasilkan dari pembelian tersebut.
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500">
                  Bahan mentah utama produk kuliner (Daging, Beras, Bumbu Utama, dll.)
                </CardDescription>
              </div>
            </div>
            <Button onClick={addMain} size="sm" className="h-8 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold gap-1.5 px-3 cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Bahan</span>
            </Button>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-3">
            <div className="hidden sm:grid sm:grid-cols-12 gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100">
              <div className="col-span-4">Nama Bahan</div>
              <div className="col-span-3">Total Harga Beli (Rp)</div>
              <div className="col-span-3">Jumlah Porsi Dihasilkan</div>
              <div className="col-span-2 text-right">Modal / Porsi</div>
            </div>

            <div className="space-y-2">
              {hppData.mainList.map(m => (
                <div key={m.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 sm:p-1.5 rounded-xl bg-slate-50/70 sm:bg-transparent border border-slate-200/70 sm:border-none">
                  <div className="w-full sm:col-span-4">
                    <label className="sm:hidden text-[10px] font-semibold text-slate-500 block mb-1">Nama Bahan</label>
                    <input
                      type="text"
                      value={m.name}
                      onChange={e => updateMainRow(m.id, 'name', e.target.value)}
                      className={inputCls}
                      placeholder="Nama Bahan (misal: Daging Sapi)"
                    />
                  </div>
                  <div className="w-full sm:col-span-3">
                    <label className="sm:hidden text-[10px] font-semibold text-slate-500 block mb-1">Total Harga Beli</label>
                    <FlexibleInput value={m.totalPrice} onChange={v => updateMainRow(m.id, 'totalPrice', v)} prefix="Rp" />
                  </div>
                  <div className="w-full sm:col-span-3">
                    <label className="sm:hidden text-[10px] font-semibold text-slate-500 block mb-1">Porsi Dihasilkan</label>
                    <div className="flex items-center gap-2">
                      <div className="w-24 shrink-0">
                        <FlexibleInput value={m.portions} onChange={v => updateMainRow(m.id, 'portions', Math.max(1, v))} min={1} />
                      </div>
                      <span className="text-xs text-slate-500 font-medium shrink-0">{m.unit || 'porsi'}</span>
                    </div>
                  </div>
                  <div className="w-full sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
                    <div className="px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200/80 text-right min-w-[88px]">
                      <span className="text-[9px] text-slate-400 font-semibold block uppercase">Per Porsi</span>
                      <span className="font-mono font-bold text-slate-900 text-xs">{formatIDR(m.hppPerPortion)}</span>
                    </div>
                    {(prod.mainMaterials || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMain(m.id)}
                        className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Bahan"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-slate-700" />
                Sub-total Bahan Utama / Porsi
              </span>
              <span className="font-mono font-bold text-slate-900 text-sm">{formatIDR(hppData.totalMainMaterials)}</span>
            </div>
          </CardContent>
        </Card>

        {/* ════════════════════════════════
            SECTION B: BOP VARIABEL
            ════════════════════════════════ */}
        <Card className="border-slate-200/80 bg-white rounded-2xl overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-4 border-b border-slate-100 flex flex-row flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200/70 flex items-center justify-center shrink-0">
                <Flame className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  B. Biaya Operasional Produksi (BOP Variabel)
                  <Tooltip>
                    <TooltipTrigger type="button"><Info className="h-3.5 w-3.5 text-indigo-600" /></TooltipTrigger>
                    <TooltipContent className="text-xs max-w-xs">
                      Gas, Listrik, Minyak Goreng — gunakan Mode Simpel jika sudah tahu estimasi biaya per resep, atau Mode Detail untuk hitung otomatis dari kapasitas &amp; pemakaian.
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500">
                  Gas LPG, Listrik, Minyak Goreng, Air, dan Bumbu Pelengkap
                </CardDescription>
              </div>
            </div>
            <Button onClick={addBop} size="sm" className="h-8 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold gap-1.5 px-3 cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Overhead</span>
            </Button>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200/60 text-[11px] text-indigo-900">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" />
              <div className="space-y-0.5 font-medium leading-relaxed">
                <p><strong>Mode Simpel:</strong> Langsung isi estimasi biaya per 1 kali masak (mis. gas terpakai Rp 3.000/resep).</p>
                <p><strong>Mode Detail:</strong> Isi harga beli, kapasitas total, dan pemakaian per resep — biaya dihitung otomatis.</p>
              </div>
            </div>

            <div className="space-y-3">
              {hppData.bopList.map(b => {
                const mode = b.inputMode || 'detail';
                const isSimple = mode === 'simple';
                return (
                  <div key={b.id} className="rounded-2xl border border-slate-200/80 bg-slate-50/50 overflow-hidden">
                    {/* Row Header — flex-wrap safe for mobile */}
                    <div className="flex flex-wrap items-center gap-2 px-4 py-3 bg-white border-b border-slate-100">
                      <div className="flex-1 min-w-[160px]">
                        <input
                          type="text"
                          value={b.name}
                          onChange={e => updateBopRow(b.id, 'name', e.target.value)}
                          className={`${inputCls} font-bold`}
                          placeholder="Nama Biaya BOP (Gas LPG, Listrik, Minyak...)"
                        />
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center gap-0.5 bg-slate-100 rounded-xl p-1 border border-slate-200/60">
                          <button
                            type="button"
                            onClick={() => updateBopRow(b.id, 'inputMode', 'simple')}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                              isSimple
                                ? 'bg-slate-900 text-white shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <Zap className="h-3 w-3" />
                            <span>Simpel</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => updateBopRow(b.id, 'inputMode', 'detail')}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                              !isSimple
                                ? 'bg-slate-900 text-white shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <SlidersHorizontal className="h-3 w-3" />
                            <span>Detail</span>
                          </button>
                        </div>

                        <div className="px-3 py-1.5 bg-indigo-50/70 rounded-xl border border-indigo-200/70 text-right min-w-[84px]">
                          <span className="text-[9px] text-indigo-600 font-semibold block uppercase">Per Porsi</span>
                          <span className="font-mono font-bold text-indigo-950 text-xs">{formatIDR(b.hppPerPortion)}</span>
                        </div>

                        {(prod.bopMaterials || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeBop(b.id)}
                            className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus BOP"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Row Body */}
                    <div className="p-4">
                      {isSimple ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-slate-600 block">
                              Biaya per Resep (Rp)
                            </label>
                            <FlexibleInput
                              value={b.directCost ?? 0}
                              onChange={v => updateBopRow(b.id, 'directCost', v)}
                              prefix="Rp"
                            />
                            <p className="text-[10px] text-slate-400">
                              Estimasi biaya untuk 1 kali masak/resep (mis. Gas Rp 3.000)
                            </p>
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-slate-600 block">
                              Porsi yang Dihasilkan per Resep
                            </label>
                            <div className="flex items-center gap-2">
                              <FlexibleInput
                                value={b.portions}
                                onChange={v => updateBopRow(b.id, 'portions', Math.max(1, v))}
                                min={1}
                              />
                              <span className="text-xs font-semibold text-slate-500 shrink-0">porsi</span>
                            </div>
                            <p className="text-[10px] text-slate-400">
                              Jumlah porsi yang dihasilkan dalam 1 kali masak
                            </p>
                          </div>
                          <div className="sm:col-span-2 p-3 rounded-xl bg-white border border-slate-200/80 text-[11px] text-slate-700 font-mono">
                            <span className="font-sans font-bold text-[10px] uppercase tracking-wider text-indigo-600 block mb-1">
                              Preview Kalkulasi
                            </span>
                            {formatIDR(b.directCost ?? 0)} ÷ {b.portions} porsi = <strong className="text-slate-900">{formatIDR(b.hppPerPortion)}/porsi</strong>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-[11px] font-semibold text-slate-600 block">
                                Harga Beli Total (Rp)
                              </label>
                              <FlexibleInput value={b.totalPrice} onChange={v => updateBopRow(b.id, 'totalPrice', v)} prefix="Rp" />
                              <p className="text-[10px] text-slate-400">Harga beli 1 pack / tabung / botol penuh</p>
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[11px] font-semibold text-slate-600 block">
                                Kapasitas Total Beli
                              </label>
                              <div className="flex items-center gap-1.5">
                                <FlexibleInput value={b.capacity} onChange={v => updateBopRow(b.id, 'capacity', Math.max(1, v))} min={1} />
                                <select
                                  value={b.capUnit}
                                  onChange={e => updateBopRow(b.id, 'capUnit', e.target.value)}
                                  className="text-[11px] font-semibold border border-slate-200 rounded-xl px-2 py-2.5 bg-white text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                                >
                                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                                </select>
                              </div>
                              <p className="text-[10px] text-slate-400">
                                Satuan otomatis selaras dengan kolom pemakaian
                              </p>
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[11px] font-semibold text-slate-600 block">
                                Pakai per Resep ({b.capUnit || 'satuan'})
                              </label>
                              <div className="flex items-center gap-2">
                                <FlexibleInput value={b.usage} onChange={v => updateBopRow(b.id, 'usage', Math.max(0, v))} />
                                <span className="text-xs font-semibold text-slate-600 shrink-0 bg-white px-2.5 py-2.5 rounded-xl border border-slate-200">
                                  {b.capUnit || 'satuan'}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-400">
                                Jumlah {b.capUnit || 'satuan'} terpakai per 1 resep
                              </p>
                            </div>
                          </div>
                          <div className="sm:w-48">
                            <label className="text-[11px] font-semibold text-slate-600 block mb-1.5">
                              Porsi per Resep
                            </label>
                            <div className="flex items-center gap-2">
                              <FlexibleInput value={b.portions} onChange={v => updateBopRow(b.id, 'portions', Math.max(1, v))} min={1} />
                              <span className="text-xs font-semibold text-slate-500 shrink-0">porsi</span>
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-white border border-slate-200/80 text-[11px] text-slate-700 font-mono">
                            <span className="font-sans font-bold text-[10px] uppercase tracking-wider text-indigo-600 block mb-1">
                              Preview Kalkulasi
                            </span>
                            ({b.usage} {b.capUnit} ÷ {b.capacity} {b.capUnit}) × {formatIDR(b.totalPrice)} ÷ {b.portions} porsi
                            {' '}= <strong className="text-slate-900">{formatIDR(b.hppPerPortion)}/porsi</strong>
                            <span className="block font-sans text-slate-500 text-[10px] mt-0.5">
                              Biaya per resep {formatIDR(b.recipeCost ?? 0)} ÷ {b.portions} porsi
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-indigo-600" />
                Sub-total BOP Variabel / Porsi
              </span>
              <span className="font-mono font-bold text-slate-900 text-sm">{formatIDR(hppData.totalBopMaterials)}</span>
            </div>
          </CardContent>
        </Card>

        {/* ════════════════════════════════
            SECTION C: KEMASAN
            ════════════════════════════════ */}
        <Card className="border-slate-200/80 bg-white rounded-2xl overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-4 border-b border-slate-100 flex flex-row flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/70 flex items-center justify-center shrink-0">
                <Package className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  C. Kemasan Produksi (Packaging)
                  <Tooltip>
                    <TooltipTrigger type="button"><Info className="h-3.5 w-3.5 text-indigo-600" /></TooltipTrigger>
                    <TooltipContent className="text-xs max-w-xs">
                      Box, Mangkok, Stiker, Paperbag yang melekat langsung ke tiap porsi. Isi harga 1 pack &amp; jumlah isi per pack.
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
                <CardDescription className="text-[11px] text-slate-500">
                  Wadah dan kemasan yang melekat pada setiap porsi penjualan
                </CardDescription>
              </div>
            </div>
            <Button onClick={addPack} size="sm" className="h-8 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold gap-1.5 px-3 cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Kemasan</span>
            </Button>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-3">
            <div className="hidden sm:grid sm:grid-cols-12 gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100">
              <div className="col-span-4">Nama Kemasan</div>
              <div className="col-span-3">Total Harga Beli (Rp)</div>
              <div className="col-span-3">Jumlah Isi Per Pack</div>
              <div className="col-span-2 text-right">Modal / Porsi</div>
            </div>

            <div className="space-y-2">
              {hppData.packList.map(p => (
                <div key={p.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 sm:p-1.5 rounded-xl bg-slate-50/70 sm:bg-transparent border border-slate-200/70 sm:border-none">
                  <div className="w-full sm:col-span-4">
                    <label className="sm:hidden text-[10px] font-semibold text-slate-500 block mb-1">Nama Kemasan</label>
                    <input
                      type="text"
                      value={p.name}
                      onChange={e => updatePackRow(p.id, 'name', e.target.value)}
                      className={inputCls}
                      placeholder="Paper Bowl + Lid"
                    />
                  </div>
                  <div className="w-full sm:col-span-3">
                    <label className="sm:hidden text-[10px] font-semibold text-slate-500 block mb-1">Total Harga Beli</label>
                    <FlexibleInput value={p.totalPrice} onChange={v => updatePackRow(p.id, 'totalPrice', v)} prefix="Rp" />
                  </div>
                  <div className="w-full sm:col-span-3">
                    <label className="sm:hidden text-[10px] font-semibold text-slate-500 block mb-1">Jumlah Isi Per Pack</label>
                    <div className="flex items-center gap-2">
                      <div className="w-24 shrink-0">
                        <FlexibleInput value={p.itemsPerPack} onChange={v => updatePackRow(p.id, 'itemsPerPack', Math.max(1, v))} min={1} />
                      </div>
                      <span className="text-xs text-slate-500 font-medium shrink-0">{p.unit || 'pcs'}</span>
                    </div>
                  </div>
                  <div className="w-full sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
                    <div className="px-3 py-1.5 bg-emerald-50/80 rounded-xl border border-emerald-200/70 text-right min-w-[88px]">
                      <span className="text-[9px] text-emerald-600 font-semibold block uppercase">Per Porsi</span>
                      <span className="font-mono font-bold text-emerald-800 text-xs">{formatIDR(p.hppPerPortion)}</span>
                    </div>
                    {(prod.packagings || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePack(p.id)}
                        className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Kemasan"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                Sub-total Kemasan / Porsi
              </span>
              <span className="font-mono font-bold text-slate-900 text-sm">{formatIDR(hppData.totalPackagings)}</span>
            </div>
          </CardContent>
        </Card>

        {/* ── Navigate CTA ── */}
        <div className="flex justify-end pt-1">
          <Button onClick={() => onNavigateTab('offline')} className="h-10 bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-5 text-xs font-semibold shadow-xs cursor-pointer">
            <span>Lanjut ke Modul 02: Harga Toko (Offline)</span>
            <ArrowRight className="h-4 w-4 ml-1.5" />
          </Button>
        </div>
      </div>
    </TooltipProvider>
  );
}
