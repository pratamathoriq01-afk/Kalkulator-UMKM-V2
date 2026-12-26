'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  BookOpen, Box, Store, Smartphone, Tag, BarChart3,
  CheckCircle2, ArrowRight, Lightbulb
} from 'lucide-react';
import { useState } from 'react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GuideModal({ isOpen, onClose }: GuideModalProps) {
  const [activeStep, setActiveStep] = useState<number>(1);

  const steps = [
    {
      step: 1,
      title: 'Modul 1: Hitung HPP Murni per Porsi',
      icon: Box,
      badge: 'Langkah Awal',
      desc: 'Masukkan modal produksi riil yang terdiri dari 3 pilar akuntansi SAK EMKM.',
      details: [
        {
          title: '1. Bahan Baku Utama (Direct Materials)',
          text: 'Isi nama bahan, total harga beli, dan jumlah porsi yang dihasilkan. Contoh: Ayam 1 kg Rp 40.000 untuk 8 porsi = Rp 5.000/porsi.',
        },
        {
          title: '2. BOP Variabel (Mode Simpel atau Detail)',
          text: 'Pilih Mode Simpel untuk input langsung estimasi biaya per resep, atau Mode Detail untuk menghitung presisi dari (Pemakaian ÷ Kapasitas Beli) × Harga Beli.',
        },
        {
          title: '3. Kemasan (Packaging)',
          text: 'Isi harga beli per pack dan jumlah isi per pack. Contoh: Box Makanan Rp 65.000 isi 100 pcs = Rp 650/porsi.',
        },
      ],
      tip: 'HPP Murni adalah modal dasar per porsi sebelum margin keuntungan dan biaya platform.',
    },
    {
      step: 2,
      title: 'Modul 2: Harga Jual Toko (Offline)',
      icon: Store,
      badge: 'Dine-In / Takeaway',
      desc: 'Tentukan harga jual toko fisik menggunakan metode Target Gross Margin.',
      details: [
        {
          title: 'Formula Target Gross Margin',
          text: 'Sistem menghitung otomatis: Harga Jual = HPP ÷ (1 − Target Margin%). Contoh: HPP Rp 10.000 dengan target margin 60% menghasilkan rekomendasi Rp 25.000 (Food Cost 40%).',
        },
        {
          title: 'Preset Cepat & Penyesuaian Manual',
          text: 'Pilih preset 40%–70% atau geser slider margin. Kamu tetap bisa memasukkan harga jual manual jika ingin menyesuaikan harga psikologis pasar.',
        },
        {
          title: 'Indikator Kesehatan Margin F&B',
          text: 'Zona Sehat (>= 50%), Cukup (30%–49%), dan Kritis (< 30%). Tersedia pula simulasi promo toko dan kalkulasi Harga Coret.',
        },
      ],
      tip: 'Standar bisnis kuliner yang sehat umumnya menjaga Gross Margin di kisaran 55%–65% (Food Cost 35%–45%).',
    },
    {
      step: 3,
      title: 'Modul 3: Harga Aplikasi Online (Reverse-Margin)',
      icon: Smartphone,
      badge: 'GoFood / GrabFood / ShopeeFood',
      desc: 'Cegah kebocoran profit akibat komisi platform dengan formula akuntansi Reverse-Margin.',
      details: [
        {
          title: 'Mengapa Markup Sederhana "Harga Toko × 1,20" Merugikan?',
          text: 'Komisi aplikasi (misal 20%) dipotong dari Harga Online (kotor), bukan dari harga offline. Jika Rp 20.000 dinaikkan 20% menjadi Rp 24.000, komisi Rp 4.800 membuat uang cair hanya Rp 19.200 (selisih rugi Rp 800).',
        },
        {
          title: 'Formula Reverse-Margin Otomatis',
          text: 'Sistem memakai rumus: (Harga Toko + Biaya Tetap) ÷ (1 − Komisi%). Uang bersih yang cair ke rekening dijaga tetap setara dengan penjualan di toko.',
        },
      ],
      tip: 'Jika mengaktifkan Override Manual di bawah harga rekomendasi, sistem akan memunculkan peringatan batas aman.',
    },
    {
      step: 4,
      title: 'Modul 4: Simulasi Promo & Proteksi Rugi',
      icon: Tag,
      badge: 'Anti-Boncos Engine',
      desc: 'Uji skenario diskon toko dan promo aplikasi sebelum kampanye dijalankan.',
      details: [
        {
          title: '1. Promo Aplikasi Online (Dual Struk)',
          text: 'Simulasikan jumlah porsi, minimal belanja, persentase diskon, cap maksimal, serta kebijakan potong komisi (sebelum atau setelah diskon).',
        },
        {
          title: '2. Rekomendasi Harga Kampanye (Auto-Markup)',
          text: 'Jika promo berisiko rugi, sistem menghitung Harga Kampanye minimum yang perlu dipasang agar uang cair tetap aman.',
        },
        {
          title: '3. Promo Toko Fisik & Harga Coret',
          text: 'Hitung dampak diskon persen/nominal di toko fisik sekaligus rekomendasi Harga Coret di papan menu.',
        },
      ],
      tip: 'Pastikan indikator Laba Bersih Promo bernilai positif sebelum menyetujui kampanye diskon di aplikasi.',
    },
    {
      step: 5,
      title: 'Modul 5: Ringkasan Eksekutif & AI Advisor',
      icon: BarChart3,
      badge: 'Dashboard & Laporan',
      desc: 'Tinjau kesehatan finansial menyeluruh, perbandingan margin antar kanal, dan cetak laporan.',
      details: [
        {
          title: '1. Dashboard KPI & Grafik Kanal',
          text: 'Bandingkan langsung margin bersih Offline, Online App (setelah komisi), dan Promo dalam satu tampilan visual.',
        },
        {
          title: '2. Cetak / Simpan PDF Laporan',
          text: 'Gunakan tombol Cetak Laporan di Modul Ringkasan untuk mendokumentasikan analisis HPP per resep.',
        },
        {
          title: '3. AI Financial Advisor & Backup JSON',
          text: 'Klik AI Advisor di header untuk konsultasi strategi harga, atau buka menu kiri untuk Export/Import backup data JSON.',
        },
      ],
      tip: 'Gunakan tombol Resep Baru di pojok kanan atas untuk mengelola seluruh menu produk bisnismu.',
    },
  ];

  const current = steps.find(s => s.step === activeStep) || steps[0];
  const StepIcon = current.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl bg-white border-slate-200/80 p-0 overflow-hidden rounded-2xl shadow-2xl">
        <DialogHeader className="p-6 bg-gradient-to-r from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white space-y-2 border-b border-white/10">
          <div className="flex items-center justify-between pr-8">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
                <BookOpen className="h-4 w-4 text-indigo-300" />
              </div>
              <DialogTitle className="font-heading text-lg sm:text-xl font-bold text-white">
                Panduan Penggunaan MarginLab
              </DialogTitle>
            </div>
            <Badge className="bg-indigo-500/20 text-indigo-200 border-indigo-400/30 font-semibold text-[10px]">
              Standar SAK EMKM
            </Badge>
          </div>
          <DialogDescription className="text-xs text-slate-300 font-medium pl-10.5">
            Ikuti alur kalkulasi sekuensial (Modul 1 → 5) untuk menyusun struktur harga yang akurat dan aman.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto custom-scrollbar">
          {/* Step Selector Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none border-b border-slate-200/80">
            {steps.map(s => {
              const Icon = s.icon;
              const isActive = s.step === activeStep;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setActiveStep(s.step)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 border border-slate-200/80 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>Modul {s.step}</span>
                </button>
              );
            })}
          </div>

          {/* Active Step Content */}
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-indigo-50 border border-indigo-200/80 flex items-center justify-center">
                  <StepIcon className="h-4 w-4 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-slate-900">{current.title}</h3>
                  <p className="text-xs text-slate-500">{current.desc}</p>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] text-slate-600 border-slate-200 font-semibold">
                {current.badge}
              </Badge>
            </div>

            <div className="space-y-2.5">
              {current.details.map((d, idx) => (
                <Card key={idx} className="bg-slate-50/70 border-slate-200/70 shadow-none rounded-xl">
                  <CardContent className="p-4 space-y-1 text-xs">
                    <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                      <span>{d.title}</span>
                    </h4>
                    <p className="text-slate-600 leading-relaxed pl-5">{d.text}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200/70 text-xs font-medium text-indigo-900 flex items-start gap-2.5">
              <Lightbulb className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
              <span>{current.tip}</span>
            </div>
          </div>

          {/* Footer Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200/80">
            <Button
              variant="outline"
              disabled={activeStep === 1}
              onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
              className="h-9 text-xs font-semibold rounded-xl border-slate-200 cursor-pointer"
            >
              Sebelumnya
            </Button>
            <span className="text-xs text-slate-500 font-semibold font-mono">
              {activeStep} / 5
            </span>
            {activeStep < 5 ? (
              <Button
                onClick={() => setActiveStep(prev => Math.min(5, prev + 1))}
                className="h-9 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                <span>Lanjut Modul {activeStep + 1}</span>
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            ) : (
              <Button
                onClick={onClose}
                className="h-9 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                <span>Mulai Menggunakan</span>
                <CheckCircle2 className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
