'use client';

import { useState, useEffect, useRef } from 'react';
import { formatIDR, calculateHPP, calculateOfflinePrice, calculateOnlinePrice, calculatePromoSim } from '@/lib/math';
import type { Product, AIAnalysisResult, AIChatMessage, AIHealthScore } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Sparkles, Bot, AlertCircle, RefreshCw, Factory, Wallet,
  ShieldAlert, ShieldCheck, CheckCircle2, Info, MessageSquare,
  FileBarChart2, Send, Copy, Check, ChevronDown, ChevronUp, Settings2
} from 'lucide-react';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  prod: Product;
  apiKey: string;
  model: string;
  onUpdateApiKey: (key: string) => void;
  onUpdateModel: (model: string) => void;
}

const MODELS = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash', 'gemini-1.5-flash'];

const QUICK_PROMPTS = [
  'Cara tekan HPP 10%?',
  'Diskon promo maksimal yang aman?',
  'Bandingkan untung offline vs online',
  'Strategi bundling menu',
];

function computeHealthScore(
  hppData: ReturnType<typeof calculateHPP>,
  offlineData: ReturnType<typeof calculateOfflinePrice>,
  onlineData: ReturnType<typeof calculateOnlinePrice>,
  promoData: ReturnType<typeof calculatePromoSim>
): AIHealthScore {
  // 1. HPP structure (0-25)
  let hppStructure = 25;
  if (hppData.hppMurni <= 0 || hppData.validationErrors.length > 0) hppStructure = 5;
  else {
    if (hppData.mainPct > 75) hppStructure -= 8;
    else if (hppData.mainPct > 65) hppStructure -= 3;
    if (hppData.packPct > 18) hppStructure -= 7;
    else if (hppData.packPct > 12) hppStructure -= 3;
  }
  hppStructure = Math.max(0, hppStructure);

  // 2. Offline margin health (0-25)
  let offlineMargin = 0;
  if (offlineData.marginRatio >= 60) offlineMargin = 25;
  else if (offlineData.marginRatio >= 50) offlineMargin = 22;
  else if (offlineData.marginRatio >= 40) offlineMargin = 16;
  else if (offlineData.marginRatio >= 30) offlineMargin = 11;
  else if (offlineData.marginRatio >= 15) offlineMargin = 6;
  else offlineMargin = 2;

  // 3. Online reverse-margin safety (0-25)
  const onlineSafety = onlineData.isUnderPricingRisk ? 10 : 25;

  // 4. Promo safety (0-25)
  let promoSafety = 25;
  if (promoData.isBoncos) promoSafety = 4;
  else if (promoData.isPromoActive && promoData.customerPays > 0) {
    const promoRatio = (promoData.netProfit / promoData.customerPays) * 100;
    if (promoRatio < 15) promoSafety = 14;
    else if (promoRatio < 25) promoSafety = 20;
  }

  const total = hppStructure + offlineMargin + onlineSafety + promoSafety;

  if (total >= 85) {
    return {
      total,
      label: 'Prima',
      colorClass: 'text-emerald-600',
      strokeColor: '#059669',
      breakdown: { hppStructure, offlineMargin, onlineSafety, promoSafety },
    };
  }
  if (total >= 70) {
    return {
      total,
      label: 'Sehat',
      colorClass: 'text-indigo-600',
      strokeColor: '#4F46E5',
      breakdown: { hppStructure, offlineMargin, onlineSafety, promoSafety },
    };
  }
  if (total >= 50) {
    return {
      total,
      label: 'Perlu Evaluasi',
      colorClass: 'text-amber-600',
      strokeColor: '#D97706',
      breakdown: { hppStructure, offlineMargin, onlineSafety, promoSafety },
    };
  }
  return {
    total,
    label: 'Berisiko',
    colorClass: 'text-rose-600',
    strokeColor: '#E11D48',
    breakdown: { hppStructure, offlineMargin, onlineSafety, promoSafety },
  };
}

export default function AIAssistantModal({
  isOpen,
  onClose,
  prod,
  apiKey,
  model,
  onUpdateApiKey,
  onUpdateModel,
}: AIAssistantModalProps) {
  const [activeTab, setActiveTab] = useState<'audit' | 'chat'>('audit');
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // Per-product caches so closing/reopening preserves analysis & chat history
  const [auditCache, setAuditCache] = useState<Record<number, AIAnalysisResult>>({});
  const [chatCache, setChatCache] = useState<Record<number, AIChatMessage[]>>({});

  const [isLoadingAudit, setIsLoadingAudit] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [copied, setCopied] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Check server Gemini status when modal opens
  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/ai')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && typeof data.configured === 'boolean') {
          setServerConfigured(data.configured);
        } else {
          setServerConfigured(false);
        }
      })
      .catch(() => setServerConfigured(false));
  }, [isOpen]);

  const currentChat = chatCache[prod.id] || [];
  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentChat.length, activeTab, isLoadingChat]);

  if (!isOpen) return null;

  const hppData = calculateHPP(prod);
  const offlineData = calculateOfflinePrice(hppData.hppMurni, prod);
  const onlineData = calculateOnlinePrice(offlineData.effectiveOfflinePrice, prod);
  const promoData = calculatePromoSim(hppData.hppMurni, onlineData.effectiveOnlinePrice, offlineData.effectiveOfflinePrice, prod);
  const healthScore = computeHealthScore(hppData, offlineData, onlineData, promoData);

  const result = auditCache[prod.id] || null;
  const isGeminiReady = Boolean(serverConfigured || apiKey.trim());

  const gaugeRadius = 30;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCircumference * (1 - healthScore.total / 100);

  const handleAnalyze = async () => {
    setIsLoadingAudit(true);
    setFallbackNotice('');

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'audit', prod, hppData, offlineData, onlineData, promoData, apiKey, model }),
      });

      if (!res.ok) {
        let reason = 'Server AI belum tersedia.';
        try {
          const errBody = await res.json();
          if (errBody?.error) reason = errBody.error;
        } catch {
          // keep default message
        }
        setFallbackNotice(`${reason} Menampilkan analisis dari Local Financial Engine.`);
        const local = generateLocalHeuristic(prod, hppData, offlineData, promoData);
        setAuditCache(prev => ({ ...prev, [prod.id]: local }));
        return;
      }

      const data: AIAnalysisResult = await res.json();
      setAuditCache(prev => ({ ...prev, [prod.id]: data }));
    } catch {
      setFallbackNotice('Koneksi ke layanan AI terputus. Menampilkan analisis dari Local Financial Engine.');
      const local = generateLocalHeuristic(prod, hppData, offlineData, promoData);
      setAuditCache(prev => ({ ...prev, [prod.id]: local }));
    } finally {
      setIsLoadingAudit(false);
    }
  };

  const handleCopySummary = async () => {
    if (!result) return;
    const text = [
      `Laporan AI Financial Advisor — ${prod.name}`,
      `Skor Kesehatan: ${healthScore.total}/100 (${healthScore.label})`,
      `HPP Murni: ${formatIDR(hppData.hppMurni)} | Harga Toko: ${formatIDR(offlineData.effectiveOfflinePrice)} | Harga Online: ${formatIDR(onlineData.effectiveOnlinePrice)}`,
      '',
      `Ringkasan: ${result.summary}`,
      `Analisis HPP: ${result.hppAnalysis}`,
      `Strategi Harga: ${result.pricingStrategy}`,
      `Keamanan Promo: ${result.promoSafety}`,
      ...(result.actionItems?.length
        ? ['', 'Langkah Aksi:', ...result.actionItems.map((a, i) => `${i + 1}. ${a}`)]
        : []),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked
    }
  };

  const handleSendMessage = async (rawQuestion?: string) => {
    const question = (rawQuestion ?? chatInput).trim();
    if (!question || isLoadingChat) return;

    setChatInput('');
    const userMsg: AIChatMessage = { role: 'user', content: question };
    const updatedHistory = [...currentChat, userMsg];
    setChatCache(prev => ({ ...prev, [prod.id]: updatedHistory }));
    setIsLoadingChat(true);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'chat',
          prod,
          hppData,
          offlineData,
          onlineData,
          promoData,
          message: question,
          history: currentChat,
          apiKey,
          model,
        }),
      });

      if (!res.ok) {
        const localReply = generateLocalChatReply(question, prod, hppData, offlineData, onlineData, promoData);
        setChatCache(prev => ({
          ...prev,
          [prod.id]: [...updatedHistory, { role: 'assistant', content: localReply, source: 'Local Financial Engine' }],
        }));
        return;
      }

      const data = await res.json();
      setChatCache(prev => ({
        ...prev,
        [prod.id]: [...updatedHistory, { role: 'assistant', content: data.reply, source: data.source }],
      }));
    } catch {
      const localReply = generateLocalChatReply(question, prod, hppData, offlineData, onlineData, promoData);
      setChatCache(prev => ({
        ...prev,
        [prod.id]: [...updatedHistory, { role: 'assistant', content: localReply, source: 'Local Financial Engine' }],
      }));
    } finally {
      setIsLoadingChat(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 border-slate-200/80 bg-white rounded-2xl overflow-hidden gap-0">
        {/* Dark Obsidian Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white space-y-2 border-b border-white/10 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
                <Bot className="h-4 w-4 text-indigo-300" />
              </div>
              <DialogTitle className="font-heading text-lg font-bold text-white">
                AI Financial Advisor
              </DialogTitle>
            </div>
            {serverConfigured !== null && (
              <Badge
                className={`text-[10px] font-semibold border ${
                  isGeminiReady
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                    : 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${isGeminiReady ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                {isGeminiReady ? 'Gemini AI Ready' : 'Local Engine'}
              </Badge>
            )}
          </div>
          <DialogDescription className="text-xs text-slate-300 font-medium pl-10.5">
            Konsultasi profitabilitas &amp; proteksi margin untuk <span className="text-white font-semibold">{prod.name}</span>
          </DialogDescription>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-6 space-y-4">
          {/* Snapshot Strip */}
          <div className="grid grid-cols-3 gap-3 text-center bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase tracking-wider">HPP Murni</span>
              <span className="text-sm font-bold font-mono text-slate-900 mt-0.5 block">{formatIDR(hppData.hppMurni)}</span>
            </div>
            <div className="border-x border-slate-200/80">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase tracking-wider">Harga Toko</span>
              <span className="text-sm font-bold font-mono text-slate-900 mt-0.5 block">{formatIDR(offlineData.effectiveOfflinePrice)}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase tracking-wider">Status Promo</span>
              <div className="mt-1 flex justify-center">
                <Badge variant={promoData.isBoncos ? 'destructive' : 'success'} className="text-[10px]">
                  {promoData.isBoncos ? (
                    <><ShieldAlert className="h-3 w-3" /> Boncos</>
                  ) : (
                    <><ShieldCheck className="h-3 w-3" /> Aman</>
                  )}
                </Badge>
              </div>
            </div>
          </div>

          {/* 2-Tab Switcher */}
          <Tabs value={activeTab} onValueChange={v => setActiveTab(v as 'audit' | 'chat')} className="w-full">
            <TabsList className="w-full grid grid-cols-2 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
              <TabsTrigger
                value="audit"
                className="flex items-center gap-2 text-xs font-semibold data-[state=active]:bg-slate-900 data-[state=active]:text-white rounded-lg"
              >
                <FileBarChart2 className="h-3.5 w-3.5" />
                <span>Audit Otomatis</span>
              </TabsTrigger>
              <TabsTrigger
                value="chat"
                className="flex items-center gap-2 text-xs font-semibold data-[state=active]:bg-slate-900 data-[state=active]:text-white rounded-lg"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Tanya AI</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Collapsible Advanced Settings */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowSettings(s => !s)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-[11px] font-semibold text-slate-600 hover:bg-slate-100/70 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Settings2 className="h-3.5 w-3.5 text-slate-500" />
                Pengaturan Lanjutan ({model})
              </span>
              {showSettings ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            {showSettings && (
              <div className="p-3.5 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white">
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-[10px] text-slate-500 font-semibold uppercase">API Key Gemini (Opsional)</Label>
                  <Input
                    type="password"
                    value={apiKey}
                    onChange={(e) => onUpdateApiKey(e.target.value)}
                    placeholder="Kosongkan jika sudah aktif di server..."
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-slate-500 font-semibold uppercase">Model AI</Label>
                  <select
                    value={model}
                    onChange={(e) => onUpdateModel(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-xl text-xs font-semibold px-3 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-900"
                  >
                    {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* ════════════════════════════════
              TAB 1: AUDIT OTOMATIS
              ════════════════════════════════ */}
          {activeTab === 'audit' && (
            <div className="space-y-4">
              {/* Financial Health Score Card */}
              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col sm:flex-row items-center gap-4">
                <div className="relative h-20 w-20 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90" aria-label="Skor Kesehatan Finansial">
                    <circle cx="38" cy="38" r={gaugeRadius} fill="none" stroke="#E2E8F0" strokeWidth="7" />
                    <circle
                      cx="38"
                      cy="38"
                      r={gaugeRadius}
                      fill="none"
                      stroke={healthScore.strokeColor}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={gaugeCircumference}
                      strokeDashoffset={gaugeOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-lg font-bold text-slate-900 leading-none">{healthScore.total}</span>
                    <span className="text-[9px] text-slate-400 font-semibold">/100</span>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-2 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Financial Health Score
                      </span>
                      <span className={`font-heading text-sm font-bold ${healthScore.colorClass}`}>
                        Status: {healthScore.label}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
                    {[
                      { label: 'Struktur HPP', val: healthScore.breakdown.hppStructure },
                      { label: 'Margin Toko', val: healthScore.breakdown.offlineMargin },
                      { label: 'Online Aman', val: healthScore.breakdown.onlineSafety },
                      { label: 'Promo Aman', val: healthScore.breakdown.promoSafety },
                    ].map(item => (
                      <div key={item.label} className="bg-white border border-slate-200/70 rounded-lg px-2 py-1.5 text-center">
                        <span className="text-slate-400 block truncate">{item.label}</span>
                        <span className="font-mono font-bold text-slate-900">{item.val}/25</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={handleAnalyze}
                  disabled={isLoadingAudit}
                  className="flex-1 h-10 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer"
                >
                  {isLoadingAudit ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      <span>Sedang Menganalisis...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2 text-indigo-300" />
                      <span>{result ? 'Analisis Ulang' : 'Jalankan Audit Finansial'}</span>
                    </>
                  )}
                </Button>

                {result && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopySummary}
                    className="h-10 rounded-xl text-xs font-semibold border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-3.5 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-600" />
                        <span className="text-emerald-700">Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                        <span>Salin Ringkasan</span>
                      </>
                    )}
                  </Button>
                )}
              </div>

              {fallbackNotice && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-800 font-medium flex items-start gap-2">
                  <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{fallbackNotice}</span>
                </div>
              )}

              {result && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-semibold">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Sumber: {result.source}</span>
                  </div>

                  <div className="bg-gradient-to-br from-[#0B1120] to-[#1E293B] text-white rounded-2xl p-4 space-y-1.5 ring-1 ring-inset ring-white/10">
                    <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">
                      Ringkasan Eksekutif
                    </p>
                    <p className="text-xs font-medium leading-relaxed text-slate-200">{result.summary}</p>
                  </div>

                  <div className="rounded-xl p-4 border border-slate-200/80 bg-slate-50/70 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <Factory className="h-3.5 w-3.5 text-slate-700" />
                      Analisis HPP &amp; Struktur Biaya
                    </p>
                    <p className="text-xs font-medium leading-relaxed text-slate-700">{result.hppAnalysis}</p>
                  </div>

                  <div className="rounded-xl p-4 border border-slate-200/80 bg-slate-50/70 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <Wallet className="h-3.5 w-3.5 text-indigo-600" />
                      Strategi Harga &amp; Margin
                    </p>
                    <p className="text-xs font-medium leading-relaxed text-slate-700">{result.pricingStrategy}</p>
                  </div>

                  <div
                    className={`rounded-xl p-4 border space-y-1.5 ${
                      result.promoSafety.includes('BONCOS') || result.promoSafety.includes('RUGI')
                        ? 'bg-rose-50/80 border-rose-200/80 text-rose-900'
                        : 'bg-emerald-50/80 border-emerald-200/80 text-emerald-900'
                    }`}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                      {result.promoSafety.includes('BONCOS') || result.promoSafety.includes('RUGI') ? (
                        <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      )}
                      Keamanan Promo Online &amp; Offline
                    </p>
                    <p className="text-xs font-medium leading-relaxed">{result.promoSafety}</p>
                  </div>

                  {result.actionItems?.length > 0 && (
                    <div className="bg-indigo-50/60 rounded-xl p-4 border border-indigo-200/70 space-y-2">
                      <p className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />
                        Langkah Aksi Taktis
                      </p>
                      {result.actionItems.map((item, i) => (
                        <div key={i} className="flex gap-2 text-xs text-slate-800 font-medium">
                          <span className="text-indigo-600 font-mono font-bold">{i + 1}.</span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ════════════════════════════════
              TAB 2: TANYA AI (CHAT)
              ════════════════════════════════ */}
          {activeTab === 'chat' && (
            <div className="space-y-3">
              {/* Quick Prompt Chips */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map(prompt => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isLoadingChat}
                    onClick={() => handleSendMessage(prompt)}
                    className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Conversation Area */}
              <div className="h-[260px] overflow-y-auto custom-scrollbar rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-3">
                {currentChat.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center px-6 space-y-2">
                    <div className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shadow-2xs">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-bold text-slate-800">Tanyakan Strategi Bisnis untuk {prod.name}</p>
                    <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm">
                      Klik salah satu pertanyaan cepat di atas atau ketik pertanyaanmu seputar efisiensi HPP, batas diskon aman, atau perbandingan kanal.
                    </p>
                  </div>
                )}

                {currentChat.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-slate-900 text-white rounded-br-md font-medium'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-md shadow-2xs'
                      }`}
                    >
                      {msg.content}
                    </div>
                    {msg.role === 'assistant' && msg.source && (
                      <span className="text-[9px] text-slate-400 font-medium mt-1 px-1">
                        {msg.source}
                      </span>
                    )}
                  </div>
                ))}

                {isLoadingChat && (
                  <div className="flex items-start">
                    <div className="bg-white border border-slate-200/80 rounded-2xl rounded-bl-md px-3.5 py-2.5 text-xs text-slate-500 flex items-center gap-2 shadow-2xs">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                      <span>Menyusun analisis...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input Row */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex gap-2"
              >
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Tulis pertanyaan finansial untuk resep ini..."
                  disabled={isLoadingChat}
                />
                <Button
                  type="submit"
                  disabled={!chatInput.trim() || isLoadingChat}
                  className="h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </form>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function generateLocalHeuristic(
  prod: Product,
  hppData: ReturnType<typeof calculateHPP>,
  offlineData: ReturnType<typeof calculateOfflinePrice>,
  promoData: ReturnType<typeof calculatePromoSim>
): AIAnalysisResult {
  const fmt = formatIDR;
  const actionItems: string[] = [];

  let hppAnalysis = '';
  if (hppData.mainPct > 70) {
    hppAnalysis = `Porsi biaya Bahan Baku Utama sangat dominan (${hppData.mainPct.toFixed(1)}%). Pertimbangkan pembelian grosir atau evaluasi gramasi porsi untuk menjaga efisiensi.`;
    actionItems.push('Negosiasikan harga beli bahan utama dengan supplier untuk pembelian volume lebih besar.');
  } else if (hppData.packPct > 15) {
    hppAnalysis = `Proporsi biaya Kemasan cukup tinggi (${hppData.packPct.toFixed(1)}%). Evaluasi alternatif kemasan yang lebih efisien tanpa menurunkan kualitas presentasi.`;
    actionItems.push('Bandingkan vendor kemasan polos dengan stiker brand custom untuk menekan biaya per porsi.');
  } else {
    hppAnalysis = `Struktur biaya HPP Murni SAK EMKM seimbang: ${hppData.mainPct.toFixed(1)}% Bahan Utama, ${hppData.bopPct.toFixed(1)}% BOP Variabel, dan ${hppData.packPct.toFixed(1)}% Kemasan.`;
  }

  let pricingStrategy = '';
  if (offlineData.marginRatio < 30) {
    pricingStrategy = `Peringatan margin rendah: Gross Margin offline hanya ${offlineData.marginRatio.toFixed(1)}% (${fmt(offlineData.netOfflineMargin)}/porsi). Untuk kuliner F&B, target sehat berada di 50%–65%.`;
    actionItems.push(`Sesuaikan harga toko menuju ${fmt(offlineData.recommendedPrice)} agar margin kotor kembali ke zona sehat.`);
  } else if (offlineData.marginRatio >= 50) {
    pricingStrategy = `Gross Margin offline sangat sehat (${offlineData.marginRatio.toFixed(1)}%, Food Cost ${offlineData.foodCostRatio.toFixed(1)}%). Laba kotor ${fmt(offlineData.netOfflineMargin)} per porsi memberikan buffer operasional yang solid.`;
  } else {
    pricingStrategy = `Gross Margin offline berada di zona cukup (${offlineData.marginRatio.toFixed(1)}%). Sisa laba kotor ${fmt(offlineData.netOfflineMargin)} per porsi masih bisa ditingkatkan menuju target ideal 55–60%.`;
  }

  let promoSafety = '';
  if (promoData.isBoncos) {
    promoSafety = `PROMO RUGI: Uang cair (${fmt(promoData.netPayout)}) lebih kecil dari total HPP (${fmt(promoData.totalHPPOrder)}). Gunakan rekomendasi Harga Kampanye ${fmt(promoData.recommendedCampaignPrice)}/porsi sebelum promo aktif.`;
    actionItems.push(`Pasang Harga Kampanye ${fmt(promoData.recommendedCampaignPrice)}/porsi di aplikasi sebelum mengaktifkan voucher promo.`);
  } else {
    promoSafety = `PROMO AMAN: Pada ${promoData.orderQty} porsi, laba bersih promo mencapai ${fmt(promoData.netProfit)}. Seluruh beban HPP dan komisi platform tertutup penuh.`;
  }

  if (actionItems.length === 0) {
    actionItems.push('Pertahankan konsistensi takaran resep dan pantau fluktuasi harga bahan baku mingguan.');
  }

  const statusText = promoData.isBoncos ? 'membutuhkan penyesuaian harga kampanye segera' : 'berada dalam kondisi finansial yang sehat';
  return {
    source: 'Local Financial Engine (SAK EMKM)',
    summary: `Resep "${prod.name}" memiliki HPP Murni ${fmt(hppData.hppMurni)}/porsi dengan Gross Margin ${offlineData.marginRatio.toFixed(1)}% (Food Cost ${offlineData.foodCostRatio.toFixed(1)}%). Produk ${statusText}.`,
    hppAnalysis,
    pricingStrategy,
    promoSafety,
    actionItems,
  };
}

function generateLocalChatReply(
  question: string,
  prod: Product,
  hppData: ReturnType<typeof calculateHPP>,
  offlineData: ReturnType<typeof calculateOfflinePrice>,
  onlineData: ReturnType<typeof calculateOnlinePrice>,
  promoData: ReturnType<typeof calculatePromoSim>
): string {
  const q = question.toLowerCase();
  const targetCut = Math.round(hppData.hppMurni * 0.1);
  const newHpp = Math.max(0, hppData.hppMurni - targetCut);
  const onlineProfit = onlineData.simulatedPayout - hppData.hppMurni;

  if (q.includes('tekan hpp') || q.includes('efisiensi') || q.includes('hemat') || q.includes('10%')) {
    return `Untuk menekan HPP "${prod.name}" sebesar 10% (hemat ${formatIDR(targetCut)}/porsi, turun ke ${formatIDR(newHpp)}/porsi):\n• Fokus pada Bahan Baku Utama yang menyerap ${hppData.mainPct.toFixed(1)}% (${formatIDR(hppData.totalMainMaterials)}/porsi) — negosiasi harga grosir atau standarisasi gramasi.\n• Evaluasi BOP (${formatIDR(hppData.totalBopMaterials)}/porsi) lewat batch masak lebih besar agar energi lebih efisien.\n• Tinjau biaya kemasan (${formatIDR(hppData.totalPackagings)}/porsi) bila melebihi 10–12% dari HPP.`;
  }

  if (q.includes('diskon') || q.includes('promo') || q.includes('aman') || q.includes('boncos')) {
    const safeCap = Math.max(0, Math.round(onlineData.simulatedPayout - hppData.hppMurni));
    const maxSafePct = onlineData.effectiveOnlinePrice > 0
      ? ((safeCap / onlineData.effectiveOnlinePrice) * 100).toFixed(1)
      : '0';
    return `Berdasarkan simulasi "${prod.name}" saat ini:\n• Status promo aktif (${promoData.promoPercent}%): ${promoData.isBoncos ? `RUGI ${formatIDR(Math.abs(promoData.netProfit))}` : `AMAN (+${formatIDR(promoData.netProfit)})`} pada ${promoData.orderQty} porsi.\n• Margin buffer per porsi online sebelum rugi sekitar ${formatIDR(safeCap)} (~${maxSafePct}% dari harga aplikasi).\n• Jika ingin tetap menjalankan diskon besar, gunakan Harga Kampanye ${formatIDR(promoData.recommendedCampaignPrice)}/porsi.`;
  }

  if (q.includes('offline') || q.includes('online') || q.includes('banding')) {
    return `Perbandingan kanal "${prod.name}" per porsi:\n• Toko Offline: Harga ${formatIDR(offlineData.effectiveOfflinePrice)} → Laba kotor ${formatIDR(offlineData.netOfflineMargin)} (margin ${offlineData.marginRatio.toFixed(1)}%).\n• Aplikasi Online: Harga ${formatIDR(onlineData.effectiveOnlinePrice)} → Net payout ${formatIDR(onlineData.simulatedPayout)} (setelah komisi ${prod.commissionPercent}% + fee ${formatIDR(prod.fixedFee)}) → Laba ${formatIDR(onlineProfit)}.\n• Kesimpulan: ${Math.abs(onlineProfit - offlineData.netOfflineMargin) <= 500 ? 'Reverse-margin sudah presisi — kedua kanal menghasilkan keuntungan setara.' : 'Ada selisih keuntungan antar kanal, cek pengaturan harga online.'}`;
  }

  if (q.includes('bundling') || q.includes('paket') || q.includes('upsell')) {
    const bundlePrice = Math.ceil(((offlineData.effectiveOfflinePrice + 5000) / 500)) * 500;
    return `Ide strategi bundling untuk "${prod.name}" (HPP ${formatIDR(hppData.hppMurni)}):\n• Gabungkan dengan minuman bermargin tinggi (mis. Es Teh Manis) lalu pasang harga paket sekitar ${formatIDR(bundlePrice)} untuk menaikkan nilai rata-rata order (AOV).\n• Di aplikasi online, paket bundling membantu memenuhi minimal belanja (${formatIDR(promoData.minOrder)}) sambil menjaga biaya tetap ${formatIDR(prod.fixedFee)} terbagi ke lebih dari 1 item.`;
  }

  return `Ringkasan cepat untuk "${prod.name}":\n• HPP Murni: ${formatIDR(hppData.hppMurni)}/porsi (Bahan Utama ${hppData.mainPct.toFixed(1)}%, BOP ${hppData.bopPct.toFixed(1)}%, Kemasan ${hppData.packPct.toFixed(1)}%).\n• Harga Toko: ${formatIDR(offlineData.effectiveOfflinePrice)} (margin ${offlineData.marginRatio.toFixed(1)}%) | Harga Online: ${formatIDR(onlineData.effectiveOnlinePrice)} (cair ${formatIDR(onlineData.simulatedPayout)}).\n• Coba tanya lebih spesifik seputar efisiensi HPP, batas diskon aman, atau bundling untuk rekomendasi lebih tajam.`;
}
