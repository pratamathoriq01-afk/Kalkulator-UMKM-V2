'use client';

import { useRef, useState } from 'react';
import { formatIDR, calculateHPP } from '@/lib/math';
import type { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Layers, X, Trash2, Plus, Download, Upload, RotateCcw, Loader2, SlidersHorizontal, AlertCircle
} from 'lucide-react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  activeId: number;
  onSelectProduct: (id: number) => void;
  onAddProduct: () => void;
  onDeleteProduct: (id: number) => void;
  onUpdateProductCommission: (val: number) => void;
  onUpdateProductFixedFee: (val: number) => void;
  commissionPercent: number;
  fixedFee: number;
  onResetToDefaults: () => Promise<void> | void;
  onImportProducts: (products: Product[]) => Promise<void> | void;
  isResetting?: boolean;
}

export default function Drawer({
  isOpen,
  onClose,
  products,
  activeId,
  onSelectProduct,
  onAddProduct,
  onDeleteProduct,
  onUpdateProductCommission,
  onUpdateProductFixedFee,
  commissionPercent,
  fixedFee,
  onResetToDefaults,
  onImportProducts,
  isResetting = false,
}: DrawerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState('');

  if (!isOpen) return null;

  const handleExport = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(products, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `marginlab_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setImportError('Format JSON harus berupa daftar produk (array).');
        return;
      }
      await onImportProducts(parsed as Product[]);
      onClose();
    } catch {
      setImportError('File JSON tidak valid atau rusak.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Frosted Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <div className="fixed inset-y-0 left-0 max-w-full flex">
        <div className="w-[340px] max-w-[90vw] bg-white text-slate-900 flex flex-col shadow-2xl border-r border-slate-200/80 animate-in slide-in-from-left duration-200">
          {/* Dark Obsidian Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-[#0B1120] to-[#1E293B] text-white flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-white leading-tight">
                  Manajemen Produk
                </h3>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                  MarginLab Financial Engine
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup drawer"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Product List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2.5 bg-[#F8FAFC]">
            <div className="flex items-center justify-between text-[10px] font-bold tracking-widest text-slate-500 uppercase px-1">
              <span>Daftar Resep</span>
              <span className="bg-white text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full font-mono text-[10px]">
                {products.length}
              </span>
            </div>

            {products.map((p) => {
              const isActive = p.id === activeId;
              const hppData = calculateHPP(p);
              return (
                <div
                  key={p.id}
                  onClick={() => {
                    onSelectProduct(p.id);
                    onClose();
                  }}
                  className={`group p-3.5 rounded-xl cursor-pointer transition-all border flex flex-col gap-1.5 ${
                    isActive
                      ? 'bg-slate-900 border-slate-800 text-white shadow-md ring-1 ring-inset ring-white/10'
                      : 'bg-white border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/30 text-slate-900 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          isActive ? 'bg-indigo-400' : 'bg-slate-300 group-hover:bg-indigo-400'
                        }`}
                      />
                      <span className={`text-xs font-bold truncate ${isActive ? 'text-white' : 'text-slate-900'}`}>
                        {p.name}
                      </span>
                    </div>
                    {products.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteProduct(p.id);
                        }}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                          isActive
                            ? 'text-slate-400 hover:bg-rose-500/20 hover:text-rose-300'
                            : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                        }`}
                        title="Hapus Resep"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-[11px] pl-4">
                    <span className={isActive ? 'text-slate-400 font-medium' : 'text-slate-500 font-medium'}>
                      HPP / Porsi
                    </span>
                    <span className={`font-bold font-mono ${isActive ? 'text-white' : 'text-slate-900'}`}>
                      {formatIDR(hppData.hppMurni)}
                    </span>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => {
                onAddProduct();
                onClose();
              }}
              className="w-full mt-2 py-2.5 border border-dashed border-slate-300 hover:border-indigo-500 hover:text-indigo-700 hover:bg-indigo-50/40 rounded-xl text-xs font-semibold text-slate-600 flex items-center justify-center gap-1.5 transition-all bg-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Resep Baru</span>
            </button>
          </div>

          {/* Footer: Commission Quick Settings & Backup/Restore */}
          <div className="p-4 border-t border-slate-200/80 bg-white space-y-3.5">
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-slate-500 uppercase">
              <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
              <span>Komisi Platform Aktif</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10px] font-semibold text-slate-600 block mb-1">Komisi App (%)</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="99"
                    value={commissionPercent}
                    onChange={(e) =>
                      onUpdateProductCommission(Math.min(99, Math.max(0, parseFloat(e.target.value) || 0)))
                    }
                    className="w-full bg-slate-50 focus:bg-white border border-slate-200 text-slate-900 rounded-xl text-xs font-bold font-mono pl-3 pr-7 py-2 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">%</span>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-600 block mb-1">Biaya Tetap (Rp)</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">Rp</span>
                  <input
                    type="number"
                    min="0"
                    value={fixedFee}
                    onChange={(e) => onUpdateProductFixedFee(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-slate-50 focus:bg-white border border-slate-200 text-slate-900 rounded-xl text-xs font-bold font-mono pl-8 pr-2.5 py-2 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all"
                  />
                </div>
              </div>
            </div>

            {importError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-700 font-medium flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{importError}</span>
              </div>
            )}

            <div className="pt-2.5 border-t border-slate-100 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleExport}
                  className="h-9 rounded-xl text-[11px] font-semibold border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 mr-1 text-slate-500" />
                  Export JSON
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-9 rounded-xl text-[11px] font-semibold border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 mr-1 text-indigo-600" />
                  Import JSON
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </div>

              {!confirmReset ? (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={isResetting}
                  onClick={() => setConfirmReset(true)}
                  className="w-full h-9 rounded-xl text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                >
                  {isResetting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      Mereset data...
                    </>
                  ) : (
                    <>
                      <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                      Reset ke Preset Default
                    </>
                  )}
                </Button>
              ) : (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200/80 space-y-2">
                  <p className="text-[11px] font-semibold text-rose-800 text-center">
                    Ganti semua resep ke preset awal?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setConfirmReset(false)}
                      className="h-8 rounded-lg text-[11px] font-semibold border-slate-200 bg-white cursor-pointer"
                    >
                      Batal
                    </Button>
                    <Button
                      type="button"
                      disabled={isResetting}
                      onClick={async () => {
                        setConfirmReset(false);
                        await onResetToDefaults();
                      }}
                      className="h-8 rounded-lg text-[11px] font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                    >
                      Ya, Reset
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
