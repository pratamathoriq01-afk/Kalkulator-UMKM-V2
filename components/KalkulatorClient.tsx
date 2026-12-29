'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import Header from '@/components/Header';
import Drawer from '@/components/Drawer';
import RightSummary from '@/components/RightSummary';
import AIAssistantModal from '@/components/AIAssistantModal';
import GuideModal from '@/components/GuideModal';
import TabHPP from '@/components/tabs/TabHPP';
import TabOffline from '@/components/tabs/TabOffline';
import TabOnline from '@/components/tabs/TabOnline';
import TabPromo from '@/components/tabs/TabPromo';
import TabSummarize from '@/components/tabs/TabSummarize';
import type { Product } from '@/lib/types';
import { DEFAULT_PRESETS } from '@/lib/config';
import { calculateHPP, formatIDR } from '@/lib/math';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Box, Store, Smartphone, Tag, BarChart3, Sparkles,
  CloudCheck, CloudUpload, CloudOff, Layers
} from 'lucide-react';

type TabId = 'hpp' | 'offline' | 'online' | 'promo' | 'summarize';
type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const TABS: { id: TabId; num: string; icon: typeof Box; label: string }[] = [
  { id: 'hpp', num: '01', icon: Box, label: 'HPP Murni' },
  { id: 'offline', num: '02', icon: Store, label: 'Harga Toko' },
  { id: 'online', num: '03', icon: Smartphone, label: 'Harga Online' },
  { id: 'promo', num: '04', icon: Tag, label: 'Simulasi Promo' },
  { id: 'summarize', num: '05', icon: BarChart3, label: 'Ringkasan' },
];

const DEMO_LOCAL_STORAGE_KEY = 'marginlab_demo_recipes_v1';

const DEMO_FICTIONAL_PRESETS: Product[] = [
  {
    id: 101,
    name: 'Ayam Geprek Sambal Matah (Demo)',
    mainMaterials: [
      { id: 1, name: 'Ayam Fillet & Tepung Crispy (1,2kg)', totalPrice: 56000, portions: 10, unit: 'porsi' },
      { id: 2, name: 'Beras Pulen & Sambal Matah Segar', totalPrice: 22500, portions: 10, unit: 'porsi' },
    ],
    bopMaterials: [
      { id: 1, name: 'Minyak Goreng', totalPrice: 38000, capacity: 2000, capUnit: 'ml', usage: 420, usageUnit: 'ml', portions: 10 },
      { id: 2, name: 'Gas LPG 3kg & Listrik', totalPrice: 22000, capacity: 3000, capUnit: 'gram', usage: 300, usageUnit: 'gram', portions: 10 },
    ],
    packagings: [
      { id: 1, name: 'Paper Lunch Box Food Grade', totalPrice: 75000, itemsPerPack: 100, unit: 'pcs' },
      { id: 2, name: 'Sendok & Cup Sambal', totalPrice: 15000, itemsPerPack: 50, unit: 'pcs' },
    ],
    targetMarginPercent: 58,
    customOfflinePrice: null,
    onlineManualOverrideEnabled: false,
    commissionPercent: 20,
    fixedFee: 1000,
    customOnlinePrice: null,
    simOrderQty: 3,
    promoEnabled: true,
    promoMinOrder: 50000,
    promoPercent: 20,
    promoMaxDiscount: 15000,
    commissionDeductionMode: 'before_discount',
  },
  {
    id: 102,
    name: 'Kopi Susu Gula Aren 250ml (Demo)',
    mainMaterials: [
      { id: 1, name: 'Espresso Blend & Fresh Milk', totalPrice: 39000, portions: 10, unit: 'porsi' },
      { id: 2, name: 'Sirup Gula Aren Organik & Es', totalPrice: 9500, portions: 10, unit: 'porsi' },
    ],
    bopMaterials: [
      { id: 1, name: 'Listrik Mesin Espresso & Air', totalPrice: 35000, capacity: 100, capUnit: 'porsi', usage: 10, usageUnit: 'porsi', portions: 10 },
    ],
    packagings: [
      { id: 1, name: 'Cup PET 14oz + Lid + Sedotan', totalPrice: 47500, itemsPerPack: 50, unit: 'pcs' },
    ],
    targetMarginPercent: 65,
    customOfflinePrice: null,
    onlineManualOverrideEnabled: false,
    commissionPercent: 20,
    fixedFee: 1000,
    customOnlinePrice: null,
    simOrderQty: 4,
    promoEnabled: true,
    promoMinOrder: 40000,
    promoPercent: 15,
    promoMaxDiscount: 12000,
    commissionDeductionMode: 'before_discount',
  },
  {
    id: 103,
    name: 'Rice Bowl Beef Teriyaki (Demo)',
    mainMaterials: [
      { id: 1, name: 'Shortplate Beef Slice & Saus', totalPrice: 84000, portions: 8, unit: 'porsi' },
      { id: 2, name: 'Beras Jepang & Telur Omega', totalPrice: 22400, portions: 8, unit: 'porsi' },
    ],
    bopMaterials: [
      { id: 1, name: 'Gas LPG & Minyak Wijen', totalPrice: 24000, capacity: 3000, capUnit: 'gram', usage: 400, usageUnit: 'gram', portions: 8 },
    ],
    packagings: [
      { id: 1, name: 'Paper Bowl 650ml + Tutup', totalPrice: 55000, itemsPerPack: 50, unit: 'pcs' },
    ],
    targetMarginPercent: 54,
    customOfflinePrice: null,
    onlineManualOverrideEnabled: false,
    commissionPercent: 20,
    fixedFee: 1000,
    customOnlinePrice: null,
    simOrderQty: 2,
    promoEnabled: true,
    promoMinOrder: 50000,
    promoPercent: 20,
    promoMaxDiscount: 15000,
    commissionDeductionMode: 'before_discount',
  },
];

interface KalkulatorClientProps {
  initialProducts: Product[];
  isDemoMode?: boolean;
}

export default function KalkulatorClient({ initialProducts, isDemoMode = false }: KalkulatorClientProps) {
  const defaultList = isDemoMode
    ? DEMO_FICTIONAL_PRESETS
    : initialProducts.length > 0
      ? initialProducts
      : DEFAULT_PRESETS;

  const [products, setProducts] = useState<Product[]>(defaultList);
  const [activeId, setActiveId] = useState<number>(defaultList[0]?.id ?? 1);
  const [activeTab, setActiveTab] = useState<TabId>('hpp');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiModel, setAiModel] = useState('gemini-2.5-flash');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(
    initialProducts.length > 0 ? 'saved' : 'idle'
  );
  const [isResetting, setIsResetting] = useState(false);

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingProdRef = useRef<Product | null>(null);
  const hasSeededRef = useRef(initialProducts.length > 0);

  const activeProd = products.find(p => p.id === activeId) ?? products[0];

  /* ─── Seed session products on first visit so DEFAULT_PRESETS get real dbIds ─── */
  useEffect(() => {
    if (isDemoMode) {
      try {
        const saved = window.localStorage.getItem(DEMO_LOCAL_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setProducts(parsed);
            setActiveId(parsed[0].id);
          }
        }
      } catch {
        // ignore
      }
      setSaveStatus('saved');
      return;
    }

    if (hasSeededRef.current) return;
    hasSeededRef.current = true;
    const controller = new AbortController();

    fetch('/api/products', { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
          setActiveId(prev =>
            data.products.some((p: Product) => p.id === prev) ? prev : data.products[0].id
          );
          setSaveStatus('saved');
        }
      })
      .catch(() => {
        // Offline / DB not configured — app continues smoothly in local state
      });

    return () => controller.abort();
  }, []);

  /* ─── Clear debounce timer on unmount ─── */
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  /* ─── DB Sync Helpers ─── */
  const syncToDb = useCallback(async (product: Product, action: 'create' | 'update' | 'delete') => {
    if (isDemoMode) {
      // Strictly isolated local demo persistence — NEVER calls /api/products or NeonDB
      try {
        setProducts((curr) => {
          window.localStorage.setItem(DEMO_LOCAL_STORAGE_KEY, JSON.stringify(curr));
          return curr;
        });
      } catch {
        // ignore
      }
      return product.id;
    }

    if (action === 'create') {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      if (!res.ok) throw new Error('Create failed');
      const { dbId } = await res.json();
      return dbId as number;
    }

    if (action === 'update') {
      if (!product.dbId) {
        // Auto-create if product doesn't have dbId yet
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(product),
        });
        if (!res.ok) throw new Error('Auto-create failed');
        const { dbId } = await res.json();
        return dbId as number;
      }
      const res = await fetch(`/api/products/${product.dbId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      if (!res.ok) throw new Error('Update failed');
      return product.dbId;
    }

    if (action === 'delete' && product.dbId) {
      const res = await fetch(`/api/products/${product.dbId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
    }

    return null;
  }, []);

  /* ─── Schedule debounced save outside React state updater ─── */
  const scheduleSave = useCallback((updatedProduct: Product) => {
    pendingProdRef.current = updatedProduct;
    setSaveStatus('saving');

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(async () => {
      const target = pendingProdRef.current;
      if (!target) return;
      try {
        const returnedDbId = await syncToDb(target, 'update');
        if (returnedDbId && !target.dbId) {
          setProducts(prev =>
            prev.map(p => (p.id === target.id ? { ...p, dbId: returnedDbId } : p))
          );
        }
        setSaveStatus('saved');
      } catch (err) {
        console.warn('[DB Sync]', err);
        setSaveStatus('error');
      }
    }, 700);
  }, [syncToDb]);

  /* ─── Atomic Multi-Field Product Update ─── */
  const handleUpdateFields = useCallback((patch: Partial<Product>) => {
    setProducts(prev => {
      let nextActive: Product | null = null;
      const updated = prev.map(p => {
        if (p.id !== activeId) return p;
        nextActive = { ...p, ...patch };
        return nextActive;
      });
      if (nextActive) {
        queueMicrotask(() => scheduleSave(nextActive!));
      }
      return updated;
    });
  }, [activeId, scheduleSave]);

  const handleUpdateProduct = useCallback((field: string, value: unknown) => {
    handleUpdateFields({ [field]: value } as Partial<Product>);
  }, [handleUpdateFields]);

  const handleUpdateProductName = useCallback((name: string) => {
    handleUpdateFields({ name });
  }, [handleUpdateFields]);

  /* ─── Add Product ─── */
  const handleAddProduct = useCallback(async () => {
    const nextId = products.reduce((max, p) => (p.id > max ? p.id : max), 0) + 1;
    const newProd: Product = {
      ...DEFAULT_PRESETS[0],
      id: nextId,
      dbId: undefined,
      name: `Resep Baru ${nextId}`,
      targetMarginPercent: 60,
      mainMaterials: [{ id: 1, name: 'Bahan Utama', totalPrice: 0, portions: 8, unit: 'porsi' }],
      bopMaterials: [{ id: 1, name: 'Overhead', inputMode: 'detail', totalPrice: 0, capacity: 1000, capUnit: 'ml', usage: 250, usageUnit: 'ml', portions: 8 }],
      packagings: [{ id: 1, name: 'Kemasan', totalPrice: 0, itemsPerPack: 50, unit: 'pcs' }],
      customOfflinePrice: null,
      onlineManualOverrideEnabled: false,
      customOnlinePrice: null,
    };

    setSaveStatus('saving');
    let dbId: number | null = null;
    try {
      dbId = await syncToDb(newProd, 'create');
      setSaveStatus('saved');
    } catch (err) {
      console.warn('[DB Create]', err);
      setSaveStatus('error');
    }

    const prodWithDbId = { ...newProd, dbId: dbId ?? undefined };
    setProducts(prev => [...prev, prodWithDbId]);
    setActiveId(nextId);
    setActiveTab('hpp');
  }, [products, syncToDb]);

  /* ─── Delete Product ─── */
  const handleDeleteProduct = useCallback(async (id: number) => {
    const prod = products.find(p => p.id === id);
    if (!prod || products.length <= 1) return;
    setSaveStatus('saving');
    try {
      await syncToDb(prod, 'delete');
      setSaveStatus('saved');
    } catch (err) {
      console.warn('[DB Delete]', err);
      setSaveStatus('error');
    }
    const remaining = products.filter(p => p.id !== id);
    setProducts(remaining);
    if (activeId === id) setActiveId(remaining[0].id);
  }, [products, activeId, syncToDb]);

  /* ─── Commission & Fixed Fee ─── */
  const handleUpdateCommission = useCallback((val: number) => {
    handleUpdateFields({ commissionPercent: val });
  }, [handleUpdateFields]);

  const handleUpdateFixedFee = useCallback((val: number) => {
    handleUpdateFields({ fixedFee: val });
  }, [handleUpdateFields]);

  /* ─── Reset to Defaults ─── */
  const handleResetToDefaults = useCallback(async () => {
    setIsResetting(true);
    setSaveStatus('saving');
    if (isDemoMode) {
      try {
        window.localStorage.removeItem(DEMO_LOCAL_STORAGE_KEY);
      } catch {
        // ignore
      }
      setProducts(DEMO_FICTIONAL_PRESETS);
      setActiveId(DEMO_FICTIONAL_PRESETS[0].id);
      setSaveStatus('saved');
      setIsResetting(false);
      return;
    }
    try {
      for (const p of products) {
        try {
          await syncToDb(p, 'delete');
        } catch {
          // continue resetting even if one delete fails
        }
      }
      const newProducts: Product[] = [];
      for (const preset of DEFAULT_PRESETS) {
        let dbId: number | null = null;
        try {
          dbId = await syncToDb(preset, 'create');
        } catch {
          // keep local fallback
        }
        newProducts.push({ ...preset, dbId: dbId ?? undefined });
      }
      setProducts(newProducts);
      setActiveId(newProducts[0].id);
      setSaveStatus('saved');
    } catch (err) {
      console.warn('[Reset]', err);
      setSaveStatus('error');
    } finally {
      setIsResetting(false);
    }
  }, [products, syncToDb]);

  /* ─── Import JSON Backup ─── */
  const handleImportProducts = useCallback(async (imported: Product[]) => {
    if (!Array.isArray(imported) || imported.length === 0) return;
    setSaveStatus('saving');
    const created: Product[] = [];
    for (let i = 0; i < imported.length; i++) {
      const item = imported[i];
      const normalized: Product = {
        ...DEFAULT_PRESETS[0],
        ...item,
        id: i + 1,
        dbId: undefined,
        name: typeof item.name === 'string' && item.name.trim() ? item.name.trim() : `Resep Impor ${i + 1}`,
      };
      let dbId: number | null = null;
      try {
        dbId = await syncToDb(normalized, 'create');
      } catch {
        // fallback local
      }
      created.push({ ...normalized, dbId: dbId ?? undefined });
    }
    setProducts(created);
    setActiveId(created[0].id);
    setActiveTab('hpp');
    setSaveStatus('saved');
  }, [syncToDb]);

  if (!activeProd) return null;

  const activeHpp = calculateHPP(activeProd);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased flex flex-col">
      <Header
        productName={activeProd.name}
        onUpdateProductName={handleUpdateProductName}
        onToggleDrawer={() => setIsDrawerOpen(true)}
        onAddProduct={handleAddProduct}
        onOpenAI={() => setIsAIOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      {/* Slide-over Product Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        products={products}
        activeId={activeId}
        onSelectProduct={setActiveId}
        onAddProduct={handleAddProduct}
        onDeleteProduct={handleDeleteProduct}
        onUpdateProductCommission={handleUpdateCommission}
        onUpdateProductFixedFee={handleUpdateFixedFee}
        commissionPercent={activeProd.commissionPercent}
        fixedFee={activeProd.fixedFee}
        onResetToDefaults={handleResetToDefaults}
        onImportProducts={handleImportProducts}
        isResetting={isResetting}
      />

      {/* AI Financial Advisor Modal */}
      <AIAssistantModal
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        prod={activeProd}
        apiKey={aiApiKey}
        model={aiModel}
        onUpdateApiKey={setAiApiKey}
        onUpdateModel={setAiModel}
      />

      {/* Interactive Guide Modal */}
      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Main Workspace — Flush 2-column grid starting directly below Header */}
      {isDemoMode && (
        <div className="bg-emerald-950 text-emerald-50 border-b border-emerald-800/70 px-4 py-2 text-xs no-print">
          <div className="max-w-[1380px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold">
                Mode Simulasi MarginLab (Data Resep Fiktif · Built by Strata Labs)
              </span>
              <span className="hidden md:inline text-emerald-200/80">
                — Seluruh angka & perubahan resep tersimpan lokal di browser Anda.
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetToDefaults}
              className="px-2.5 py-1 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700/70 font-semibold text-[11px] transition-colors cursor-pointer"
            >
              Reset Resep Demo
            </button>
          </div>
        </div>
      )}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 md:px-6 pt-5 pb-24 lg:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Workspace Column (8 cols): Context Bar + Stepper Tabs + Active Module */}
          <div className="lg:col-span-8 space-y-5 min-w-0">
            {/* Compact Workspace Context & Sync Status */}
            <div className="flex flex-wrap items-center justify-between gap-2 no-print">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200/80 hover:border-slate-300 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  <Layers className="h-3.5 w-3.5 text-indigo-600" />
                  <span>{products.length} Resep</span>
                </button>
                <span className="text-xs text-slate-400 hidden sm:inline">•</span>
                <p className="text-xs text-slate-500 font-medium truncate hidden sm:block">
                  Kalkulasi HPP Murni, Strategi Harga &amp; Proteksi Margin Berstandar SAK EMKM
                </p>
              </div>

              {/* Cloud Auto-save Indicator */}
              <div className="shrink-0">
                {saveStatus === 'saving' && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2.5 py-1 rounded-full">
                    <CloudUpload className="h-3 w-3 animate-pulse" />
                    Menyimpan...
                  </span>
                )}
                {saveStatus === 'saved' && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full">
                    <CloudCheck className="h-3 w-3" />
                    Tersimpan
                  </span>
                )}
                {saveStatus === 'error' && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-full">
                    <CloudOff className="h-3 w-3" />
                    Mode Lokal
                  </span>
                )}
              </div>
            </div>

            {/* Segmented Stepper Tab Bar */}
            <div className="w-full overflow-x-auto pb-0.5 scrollbar-none no-print">
              <Tabs value={activeTab} onValueChange={v => setActiveTab(v as TabId)} className="w-full">
                <TabsList className="w-full sm:w-auto bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-1 h-auto inline-flex min-w-max gap-1 rounded-xl">
                  {TABS.map(t => {
                    const Icon = t.icon;
                    return (
                      <TabsTrigger
                        key={t.id}
                        value={t.id}
                        className="rounded-lg px-3.5 py-2 text-xs font-semibold transition-all data-[state=active]:bg-slate-900 data-[state=active]:text-white data-[state=active]:shadow-xs flex items-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                      >
                        <span className="text-[10px] font-mono opacity-65">{t.num}</span>
                        <Icon className="h-3.5 w-3.5" />
                        <span>{t.label}</span>
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
              </Tabs>
            </div>

            {/* Active Module Content */}
            <div>
              {activeTab === 'hpp' && (
                <TabHPP
                  prod={activeProd}
                  onUpdateProduct={handleUpdateProduct}
                  onNavigateTab={(tab) => setActiveTab(tab as TabId)}
                />
              )}
              {activeTab === 'offline' && (
                <TabOffline
                  prod={activeProd}
                  onUpdateProduct={handleUpdateProduct}
                  onUpdateFields={handleUpdateFields}
                  onNavigateTab={(tab) => setActiveTab(tab as TabId)}
                />
              )}
              {activeTab === 'online' && (
                <TabOnline
                  prod={activeProd}
                  onUpdateProduct={handleUpdateProduct}
                  onUpdateFields={handleUpdateFields}
                  onNavigateTab={(tab) => setActiveTab(tab as TabId)}
                />
              )}
              {activeTab === 'promo' && (
                <TabPromo
                  prod={activeProd}
                  onUpdateProduct={handleUpdateProduct}
                />
              )}
              {activeTab === 'summarize' && (
                <TabSummarize
                  prod={activeProd}
                  onOpenAI={() => setIsAIOpen(true)}
                />
              )}
            </div>
          </div>

          {/* Right Summary Panel (4 cols) — Flush top & Independent Scroll Container */}
          <aside className="hidden lg:block lg:col-span-4 no-print">
            <div className="sticky top-[76px] max-h-[calc(100vh-92px)] overflow-y-auto custom-scrollbar pr-1.5 pb-4">
              <RightSummary prod={activeProd} />
            </div>
          </aside>
        </div>
      </main>

      {/* Subtle Enterprise Footer */}
      <footer className="border-t border-slate-200/70 bg-white/60 py-4 px-4 md:px-6 no-print">
        <div className="max-w-[1380px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400 font-medium">
          <span>MarginLab Financial Engine — Standar Akuntansi SAK EMKM</span>
          <span>Kalkulasi Real-Time • Proteksi Margin &amp; Profitabilitas F&amp;B</span>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Bar (outside hidden lg:block so it actually renders on mobile) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md text-white px-4 py-3 border-t border-white/10 flex items-center justify-between lg:hidden shadow-2xl no-print">
        <div>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
            HPP Murni / Porsi
          </span>
          <span className="text-lg font-bold font-mono text-white">
            {formatIDR(activeHpp.hppMurni)}
          </span>
        </div>
        <Button
          onClick={() => setIsAIOpen(true)}
          className="h-9 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold px-3.5 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 mr-1.5" />
          <span>AI Advisor</span>
        </Button>
      </div>
    </div>
  );
}
