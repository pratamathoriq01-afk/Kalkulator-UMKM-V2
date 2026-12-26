'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Menu, Plus, Sparkles, BookOpen, Pencil } from 'lucide-react';

interface HeaderProps {
  productName: string;
  onUpdateProductName: (name: string) => void;
  onToggleDrawer: () => void;
  onAddProduct: () => void;
  onOpenAI: () => void;
  onOpenGuide: () => void;
}

function MarginLabLogo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      fill="none"
      className="h-9 w-9 shrink-0 shadow-xs rounded-xl"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ml-bg" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id="ml-fill" x1="8" y1="27" x2="28" y2="9" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#ml-bg)" />
      <rect x="0.75" y="0.75" width="34.5" height="34.5" rx="9.25" stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="1.5" />
      <path d="M9 25V15.5L14.2 20.5L19.8 13.5L27 20.5V25H9Z" fill="url(#ml-fill)" />
      <path d="M9 22.5L14.2 17.5L19.4 20.8L27 11.5" stroke="#A5B4FC" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="27" cy="11.5" r="2.5" fill="#6366F1" stroke="#FFFFFF" strokeWidth="1.3" />
    </svg>
  );
}

export default function Header({
  productName,
  onUpdateProductName,
  onToggleDrawer,
  onAddProduct,
  onOpenAI,
  onOpenGuide,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="max-w-[1380px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Drawer Trigger, Brand Mark & Inline Recipe Name */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Button
            variant="outline"
            size="icon"
            onClick={onToggleDrawer}
            title="Daftar Resep & Pengaturan"
            className="h-9 w-9 rounded-xl border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700 shrink-0 cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-2.5 shrink-0">
            <MarginLabLogo />
            <div className="hidden md:flex flex-col leading-none">
              <span className="font-heading text-[15px] font-bold text-slate-900 tracking-tight">
                MarginLab
              </span>
              <span className="text-[10px] font-medium text-slate-400 tracking-wide uppercase mt-0.5">
                Financial Engine
              </span>
            </div>
          </div>

          <div className="hidden md:block h-5 w-px bg-slate-200 mx-1 shrink-0" />

          {/* Inline Product Name Pill Editor */}
          <div className="flex items-center gap-2 flex-1 min-w-0 max-w-md">
            <div className="group relative flex items-center flex-1 min-w-0">
              <input
                type="text"
                value={productName || ''}
                onChange={(e) => onUpdateProductName(e.target.value)}
                aria-label="Nama Resep atau Produk"
                className="font-heading text-sm sm:text-[15px] font-semibold text-slate-900 bg-slate-50/70 hover:bg-slate-100/80 focus:bg-white border border-transparent hover:border-slate-200/80 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none rounded-xl pl-3 pr-8 py-1.5 w-full truncate transition-all"
                placeholder="Nama Resep / Produk..."
              />
              <Pencil className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-600 pointer-events-none absolute right-2.5 transition-colors" />
            </div>

            <Badge
              variant="secondary"
              className="hidden xl:inline-flex shrink-0 whitespace-nowrap bg-indigo-50 text-indigo-700 border-indigo-200/80 text-[10px] font-semibold px-2.5 py-0.5"
            >
              SAK EMKM
            </Badge>
          </div>
        </div>

        {/* Right Actions — Disciplined 3-action cluster */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            onClick={onOpenGuide}
            className="h-9 rounded-xl font-semibold border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700 text-xs px-3 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5 sm:mr-1.5 text-slate-500" />
            <span className="hidden sm:inline">Panduan</span>
          </Button>

          <Button
            variant="secondary"
            onClick={onOpenAI}
            className="h-9 rounded-xl font-semibold bg-indigo-50 hover:bg-indigo-100/90 text-indigo-700 border border-indigo-200/80 text-xs px-3.5 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 sm:mr-1.5 text-indigo-600" />
            <span className="hidden sm:inline">AI Advisor</span>
          </Button>

          <Button
            onClick={onAddProduct}
            className="h-9 rounded-xl font-semibold bg-slate-900 hover:bg-slate-800 text-white text-xs px-3.5 shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 sm:mr-1" />
            <span className="hidden sm:inline">Resep Baru</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
