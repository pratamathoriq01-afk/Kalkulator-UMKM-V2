import { NextResponse } from 'next/server';
import type { Product, HPPData, OfflineData, OnlineData, PromoData, AIChatMessage } from '@/lib/types';

interface AIRequestBody {
  mode?: 'audit' | 'chat';
  prod: Product;
  hppData: HPPData;
  offlineData: OfflineData;
  onlineData: OnlineData;
  promoData: PromoData;
  message?: string;
  history?: AIChatMessage[];
  apiKey?: string;
  model?: string;
}

const ALLOWED_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
] as const;

const ALLOWED_MODEL_SET = new Set<string>(ALLOWED_MODELS);
const DEFAULT_MODEL = 'gemini-2.5-flash';
const REQUEST_TIMEOUT_MS = 15000;

const fmt = (val: number) => 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(val));

function buildFinancialContext(
  prod: Product,
  hppData: HPPData,
  offlineData: OfflineData,
  onlineData: OnlineData,
  promoData: PromoData
) {
  return `Nama Produk: ${prod.name}
- HPP Murni per Porsi: ${fmt(hppData.hppMurni)}
  * Bahan Baku Utama: ${hppData.mainPct.toFixed(1)}% (${fmt(hppData.totalMainMaterials)})
  * BOP Variabel: ${hppData.bopPct.toFixed(1)}% (${fmt(hppData.totalBopMaterials)})
  * Kemasan: ${hppData.packPct.toFixed(1)}% (${fmt(hppData.totalPackagings)})
- Strategi Harga Toko (Offline):
  * Target Gross Margin: ${prod.targetMarginPercent ?? 60}%
  * Harga Jual Offline: ${fmt(offlineData.effectiveOfflinePrice)} (Laba kotor: ${fmt(offlineData.netOfflineMargin)} / porsi)
  * Status Margin: ${offlineData.marginStatus.label} (${offlineData.marginRatio.toFixed(1)}%, Food Cost: ${offlineData.foodCostRatio.toFixed(1)}%)
- Strategi Harga Online (Reverse-Margin):
  * Komisi App: ${prod.commissionPercent}% + Biaya Tetap: ${fmt(prod.fixedFee)}
  * Harga Online Aktif: ${fmt(onlineData.effectiveOnlinePrice)} (Rekomendasi: ${fmt(onlineData.recommendedOnline)})
  * Uang Cair Bersih (Net Payout): ${fmt(onlineData.simulatedPayout)}
- Simulasi Diskon Promo Online (${promoData.orderQty} porsi):
  * Diskon: ${promoData.promoPercent}% (Min Order: ${fmt(promoData.minOrder)}, Max Cap: ${fmt(promoData.maxDiscountCap)})
  * Total Dibayar Konsumen: ${fmt(promoData.customerPays)}
  * Uang Cair ke Penjual: ${fmt(promoData.netPayout)}
  * Total HPP Order: ${fmt(promoData.totalHPPOrder)}
  * Laba Bersih Promo: ${fmt(promoData.netProfit)}
  * Status Promo: ${promoData.isBoncos ? 'BONCOS / RUGI' : 'PROFIT / AMAN'}
  * Rekomendasi Harga Kampanye: ${fmt(promoData.recommendedCampaignPrice)}/porsi`;
}

export async function GET() {
  return NextResponse.json({
    configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    defaultModel: DEFAULT_MODEL,
    allowedModels: ALLOWED_MODELS,
  });
}

export async function POST(req: Request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const body: AIRequestBody = await req.json();
    const { prod, hppData, offlineData, onlineData, promoData, model } = body;
    const mode = body.mode === 'chat' ? 'chat' : 'audit';

    if (!prod?.name || !hppData || !offlineData || !onlineData || !promoData) {
      return NextResponse.json({ error: 'Data analisis produk tidak lengkap.' }, { status: 400 });
    }

    const apiKey = (process.env.GEMINI_API_KEY || body.apiKey || '').trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY belum dikonfigurasi di server.' },
        { status: 400 }
      );
    }

    const modelName = model && ALLOWED_MODEL_SET.has(model) ? model : DEFAULT_MODEL;
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const contextText = buildFinancialContext(prod, hppData, offlineData, onlineData, promoData);

    let payload: Record<string, unknown>;

    if (mode === 'chat') {
      const userMessage = (body.message || '').trim();
      if (!userMessage) {
        return NextResponse.json({ error: 'Pertanyaan tidak boleh kosong.' }, { status: 400 });
      }

      const safeHistory = Array.isArray(body.history)
        ? body.history
            .slice(-10)
            .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
            .map(m => ({
              role: m.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: m.content.slice(0, 2000) }],
            }))
        : [];

      const systemText = `Anda adalah AI Financial Advisor dari MarginLab, konsultan keuangan UMKM kuliner profesional berstandar SAK EMKM.
Jawablah pertanyaan pemilik usaha dalam Bahasa Indonesia yang jelas, taktis, ringkas, dan berbasis angka nyata produk berikut:

${contextText}

Aturan jawaban:
- Gunakan angka rupiah/persen langsung dari data di atas.
- Berikan poin rekomendasi konkret yang mudah diterapkan.
- Maksimal 4-6 kalimat atau bullet singkat agar nyaman dibaca di panel chat.`;

      payload = {
        systemInstruction: { parts: [{ text: systemText }] },
        contents: [
          ...safeHistory,
          { role: 'user', parts: [{ text: userMessage.slice(0, 1000) }] },
        ],
        generationConfig: { temperature: 0.35, maxOutputTokens: 600 },
      };
    } else {
      const promptText = `Anda adalah AI Financial Advisor dari MarginLab, konsultan keuangan UMKM kuliner profesional berstandar SAK EMKM.
Berikan analisa taktis & mendalam dalam format JSON murni untuk produk berikut:

${contextText}

HANYA kembalikan respons dalam format JSON valid tanpa markdown tambahan dengan struktur key persis:
{
  "summary": "Ringkasan ringkas kesehatan bisnis produk ini dalam 2 kalimat.",
  "hppAnalysis": "Analisis efisiensi biaya bahan baku vs BOP vs kemasan dan potensi efisiensi.",
  "pricingStrategy": "Saran optimasi harga offline & online agar margin tetap sehat.",
  "promoSafety": "Evaluasi promo online dan peringatan risiko kebocoran diskon.",
  "actionItems": ["Langkah taktis 1", "Langkah taktis 2", "Langkah taktis 3"]
}`;

      payload = {
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      };
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return NextResponse.json(
          { error: 'Kuota Gemini API sedang penuh (429). Coba beberapa saat lagi.' },
          { status: 429 }
        );
      }
      if (response.status === 401 || response.status === 403) {
        return NextResponse.json(
          { error: 'API Key Gemini tidak valid atau tidak memiliki izin.' },
          { status: 403 }
        );
      }
      throw new Error(`Gemini API error ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini');

    if (mode === 'chat') {
      return NextResponse.json({
        source: `Gemini AI (${modelName})`,
        reply: text.trim(),
      });
    }

    const parsed = JSON.parse(text);
    return NextResponse.json({
      source: `Gemini AI (${modelName})`,
      ...parsed,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json(
        { error: 'Permintaan ke Gemini AI melebihi batas waktu (15 detik).' },
        { status: 504 }
      );
    }
    console.error('[POST /api/ai]', error);
    return NextResponse.json({ error: 'Gagal menghubungi Gemini AI.' }, { status: 500 });
  } finally {
    clearTimeout(timeout);
  }
}
