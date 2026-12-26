'use client';

import { formatIDR, calculateHPP, calculateOfflinePrice, calculateOnlinePrice, calculatePromoSim } from '@/lib/math';
import type { Product } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles, TrendingUp, Wallet, Package, Lightbulb, Printer,
  CheckCircle2, AlertTriangle, BarChart3
} from 'lucide-react';

interface TabSummarizeProps {
  prod: Product;
  onOpenAI: () => void;
}

export default function TabSummarize({ prod, onOpenAI }: TabSummarizeProps) {
  const hppData = calculateHPP(prod);
  const offlineData = calculateOfflinePrice(hppData.hppMurni, prod);
  const onlineData = calculateOnlinePrice(offlineData.effectiveOfflinePrice, prod);
  const promoData = calculatePromoSim(hppData.hppMurni, onlineData.effectiveOnlinePrice, offlineData.effectiveOfflinePrice, prod);

  const orderQty = Math.max(1, prod.simOrderQty || 1);
  const totalProjRevenue = offlineData.effectiveOfflinePrice * orderQty;

  // Accurate net margin percentages per channel
  const offlineMarginPct = Math.round(offlineData.marginRatio * 10) / 10;
  // Online margin uses simulatedPayout (after platform commission & fixed fee)
  const onlineNetProfitPerUnit = onlineData.simulatedPayout - hppData.hppMurni;
  const onlineMarginPct =
    onlineData.effectiveOnlinePrice > 0
      ? Math.round((onlineNetProfitPerUnit / onlineData.effectiveOnlinePrice) * 1000) / 10
      : 0;
  // Promo margin retains negative sign when boncos
  const promoMarginPct =
    promoData.customerPays > 0
      ? Math.round((promoData.netProfit / promoData.customerPays) * 1000) / 10
      : 0;

  const hasErrors = hppData.validationErrors.length > 0;

  const chartBars = [
    {
      label: 'Toko Offline',
      pct: offlineMarginPct,
      barColor: 'bg-slate-900',
      textColor: 'text-slate-900',
      sub: `${formatIDR(offlineData.netOfflineMargin)}/porsi`,
    },
    {
      label: 'Aplikasi Online',
      pct: onlineMarginPct,
      barColor: 'bg-indigo-600',
      textColor: 'text-indigo-700',
      sub: `${formatIDR(onlineNetProfitPerUnit)}/porsi`,
    },
    {
      label: 'Promo Online',
      pct: promoMarginPct,
      barColor: promoData.isBoncos ? 'bg-rose-600' : 'bg-emerald-600',
      textColor: promoData.isBoncos ? 'text-rose-700' : 'text-emerald-700',
      sub: `${formatIDR(promoData.netProfit)} (${promoData.orderQty} porsi)`,
    },
  ];

  return (
    <div className="space-y-5 animate-in fade-in duration-300 pb-6">

      {/* ── Module Header ── */}
      <Card className="bg-white border-slate-200/80 rounded-2xl">
        <CardHeader className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="uppercase tracking-wider text-[10px]">
                Modul 05 · Ringkasan Eksekutif
              </Badge>
              <span className="text-xs text-slate-500 font-medium">MarginLab Financial Report</span>
            </div>
            <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <BarChart3 className="h-4 w-4 text-indigo-300" />
              </div>
              <span>Ringkasan &amp; Dashboard Profitabilitas</span>
            </CardTitle>
            <p className="text-xs text-slate-500 font-medium">
              Evaluasi kesehatan margin per saluran penjualan untuk produk <strong className="text-slate-800">{prod.name}</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 no-print">
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
              className="h-9 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
              <span>Cetak / PDF</span>
            </Button>
            <Button
              type="button"
              onClick={onOpenAI}
              className="h-9 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold px-4 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1.5 text-indigo-300" />
              <span>AI Advisor</span>
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* ── KPI 3 Cards Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between space-y-2.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Proyeksi Omzet ({orderQty} Porsi)
            </span>
            <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {formatIDR(totalProjRevenue)}
          </div>
          <div className="text-[11px] font-semibold text-emerald-600">
            Baseline Toko Offline
          </div>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between space-y-2.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Gross Margin (Offline)
            </span>
            <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Wallet className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {offlineData.marginRatio.toFixed(1)}%
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            Food Cost: <span className="font-mono font-semibold text-slate-700">{offlineData.foodCostRatio.toFixed(1)}%</span> · Target {prod.targetMarginPercent ?? 60}%
          </div>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between space-y-2.5">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Total HPP Murni / Porsi
            </span>
            <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Package className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {formatIDR(hppData.hppMurni)}
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            3 Pilar Manufaktur SAK EMKM
          </div>
        </Card>
      </div>

      {/* ── Bar Chart + AI Advisor Insights ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main Chart Area (2 Cols) */}
        <Card className="lg:col-span-2 bg-white border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading text-sm font-bold text-slate-900">Net Profit Margin per Kanal</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Sudah memperhitungkan komisi, biaya tetap, dan diskon promo</p>
            </div>
            <Badge variant="outline" className="text-[10px]">Perbandingan</Badge>
          </div>

          {/* Fixed-height proportional bar chart with subtle horizontal gridlines */}
          <div className="relative h-[240px] w-full bg-slate-50/70 rounded-xl border border-slate-200/70 px-6 pt-8 pb-4 flex flex-col justify-end">
            {/* Horizontal gridlines */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-8 bottom-12 flex flex-col justify-between">
              {[100, 75, 50, 25, 0].map(tick => (
                <div key={tick} className="flex items-center gap-2">
                  <span className="text-[9px] font-mono text-slate-400 w-7 text-right">{tick}%</span>
                  <div className="flex-1 border-t border-dashed border-slate-200" />
                </div>
              ))}
            </div>

            {/* Bars */}
            <div className="relative z-10 flex items-end justify-around h-[156px] pl-8 pr-2">
              {chartBars.map(bar => {
                const clampedHeight = Math.min(100, Math.max(8, Math.abs(bar.pct)));
                const isNegative = bar.pct < 0;
                return (
                  <div key={bar.label} className="flex flex-col items-center h-full justify-end w-24">
                    <span className={`font-mono text-xs font-bold mb-1.5 ${bar.textColor}`}>
                      {isNegative ? '' : ''}{bar.pct.toFixed(1)}%
                    </span>
                    <div
                      className={`w-14 sm:w-16 rounded-t-lg transition-all duration-500 shadow-xs ${bar.barColor} ${
                        isNegative ? 'opacity-90 ring-2 ring-rose-300' : ''
                      }`}
                      style={{ height: `${clampedHeight}%` }}
                      title={`${bar.label}: ${bar.pct.toFixed(1)}%`}
                    />
                  </div>
                );
              })}
            </div>

            {/* X-axis Labels */}
            <div className="relative z-10 flex items-start justify-around pl-8 pr-2 pt-2.5 border-t border-slate-200">
              {chartBars.map(bar => (
                <div key={bar.label} className="w-24 text-center">
                  <span className="text-[11px] font-bold text-slate-700 block">{bar.label}</span>
                  <span className="text-[9px] font-mono text-slate-400 block truncate">{bar.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* AI Insights Sidebar (1 Col) */}
        <Card className="bg-white border-slate-200/80 rounded-2xl p-5 flex flex-col">
          <div className="flex items-center gap-2 mb-4 pb-2.5 border-b border-slate-100">
            <Lightbulb className="h-4 w-4 text-indigo-600" />
            <h3 className="font-heading text-sm font-bold text-slate-900">Ringkasan Insight</h3>
          </div>

          <div className="space-y-3 flex-1 text-xs">
            <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/70 space-y-1">
              <strong className="text-slate-900 font-bold block">Status Promo</strong>
              <p className="text-slate-600 leading-relaxed">
                {promoData.isBoncos
                  ? `Skenario promo berisiko rugi ${formatIDR(Math.abs(promoData.netProfit))}. Naikkan ke Harga Kampanye ${formatIDR(promoData.recommendedCampaignPrice)}.`
                  : `Margin promo terjaga (${promoMarginPct.toFixed(1)}%) dengan laba bersih ${formatIDR(promoData.netProfit)}.`}
              </p>
            </div>

            <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/70 space-y-1">
              <strong className="text-slate-900 font-bold block">Kesehatan Kanal Toko</strong>
              <p className="text-slate-600 leading-relaxed">
                Penjualan offline menghasilkan margin kotor {offlineData.marginRatio.toFixed(1)}% ({formatIDR(offlineData.netOfflineMargin)}/porsi).
              </p>
            </div>

            <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/70 space-y-1">
              <strong className="text-slate-900 font-bold block">Struktur HPP</strong>
              <p className="text-slate-600 leading-relaxed">
                Bahan Baku Utama mengambil {hppData.mainPct.toFixed(1)}% dari total HPP Murni {formatIDR(hppData.hppMurni)}.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={onOpenAI}
            className="mt-4 w-full h-9 bg-slate-50 hover:bg-slate-100 text-slate-900 border-slate-200 rounded-xl text-xs font-semibold cursor-pointer no-print"
          >
            Konsultasi AI Lengkap
          </Button>
        </Card>
      </div>

      {/* ── Full Width HPP Breakdown Table ── */}
      <Card className="bg-white border-slate-200/80 rounded-2xl overflow-hidden">
        <CardHeader className="px-5 py-4 bg-slate-50/80 border-b border-slate-200/80">
          <CardTitle className="text-sm font-bold text-slate-900">
            Rincian Komponen HPP Murni (SAK EMKM)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 bg-white text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <th className="p-3.5">Komponen Biaya</th>
                  <th className="p-3.5 text-right">Nilai / Porsi</th>
                  <th className="p-3.5 text-right">Proporsi HPP</th>
                  <th className="p-3.5 text-center">Pilar</th>
                </tr>
              </thead>
              <tbody className="font-mono text-slate-900">
                <tr className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
                  <td className="p-3.5 font-sans font-medium text-slate-800">Bahan Baku Utama (Direct Materials)</td>
                  <td className="p-3.5 text-right font-bold">{formatIDR(hppData.totalMainMaterials)}</td>
                  <td className="p-3.5 text-right font-semibold">{hppData.mainPct.toFixed(1)}%</td>
                  <td className="p-3.5 text-center">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-900" title="Bahan Utama" />
                  </td>
                </tr>
                <tr className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
                  <td className="p-3.5 font-sans font-medium text-slate-800">Overhead / Utilitas Produksi (BOP Variabel)</td>
                  <td className="p-3.5 text-right font-bold">{formatIDR(hppData.totalBopMaterials)}</td>
                  <td className="p-3.5 text-right font-semibold">{hppData.bopPct.toFixed(1)}%</td>
                  <td className="p-3.5 text-center">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-600" title="BOP Variabel" />
                  </td>
                </tr>
                <tr className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
                  <td className="p-3.5 font-sans font-medium text-slate-800">Kemasan Produksi (Packaging)</td>
                  <td className="p-3.5 text-right font-bold">{formatIDR(hppData.totalPackagings)}</td>
                  <td className="p-3.5 text-right font-semibold">{hppData.packPct.toFixed(1)}%</td>
                  <td className="p-3.5 text-center">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500" title="Packaging" />
                  </td>
                </tr>
              </tbody>
              <tfoot className="bg-slate-50/80 border-t border-slate-200/80 font-bold font-sans">
                <tr>
                  <td className="p-3.5 text-slate-900">Total HPP Murni per Porsi</td>
                  <td className="p-3.5 text-right font-mono text-sm font-bold text-slate-900">{formatIDR(hppData.hppMurni)}</td>
                  <td className="p-3.5 text-right font-mono text-sm font-bold text-slate-900">100.0%</td>
                  <td className="p-3.5 text-center">
                    {hasErrors ? (
                      <span className="inline-flex items-center gap-1 text-rose-600 font-bold text-[11px]">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Periksa Input
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Valid SAK EMKM
                      </span>
                    )}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
