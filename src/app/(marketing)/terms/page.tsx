import type { Metadata } from "next";
import { LegalPageShell } from "@/components/marketing/LegalPageShell";

export const metadata: Metadata = {
  title: "Syarat, Ketentuan & Disclaimer",
};

export default function TermsAndDisclaimerPage() {
  return (
    <LegalPageShell>
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="card-modern rounded-3xl p-7 sm:p-10">
        <p className="mb-1.5 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
          Ketentuan Layanan
        </p>
        <h1
          className="text-3xl font-medium text-[#111827] dark:text-white"
          style={{ letterSpacing: "-0.03em" }}
        >
          Syarat, Ketentuan &amp; Disclaimer Edukasi Finansial
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Pembaruan Terakhir: Desember 2026
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <div className="rounded-2xl border border-[#06B6D4]/30 bg-[#ECFEFF] p-4 text-xs leading-relaxed text-[#272D73] dark:border-[#06B6D4]/30 dark:bg-[#06B6D4]/15 dark:text-[#A5F3FC]">
            <strong>Disclaimer Penting:</strong> PORSI beserta fitur{" "}
            <em>Investment Readiness</em> dan <em>AI Monthly Advisor</em> adalah{" "}
            <strong>alat bantu pencatatan dan edukasi perencanaan keuangan pribadi</strong>, BUKAN penasihat keuangan, manajer investasi, atau pialang berlisensi OJK maupun Bappebti.
          </div>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              1. Bukan Rekomendasi Jual / Beli Instrumen
            </h2>
            <p className="mt-1">
              Penyebutan kategori instrumen seperti Emas, Reksa Dana Pasar Uang, Obligasi/SBN, Saham, maupun Bitcoin (BTC) di dalam aplikasi semata-mata merupakan referensi edukasi profil risiko dan diversifikasi uang dingin. Tidak ada informasi di PORSI yang merupakan ajakan membeli, menjual, atau menjanjikan imbal hasil tertentu.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              2. Tanggung Jawab Keputusan Finansial
            </h2>
            <p className="mt-1">
              Akurasi laporan bergantung pada kelengkapan transaksi yang Anda catat. Setiap keputusan penganggaran, penempatan dana darurat, dan investasi sepenuhnya menjadi tanggung jawab pribadi pengguna. Selalu lakukan riset mandiri dan konsultasikan dengan perencana keuangan tersertifikasi bila diperlukan.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              3. Batas Kuota Penggunaan Wajar AI
            </h2>
            <p className="mt-1">
              Untuk menjaga keberlanjutan layanan multi-user, generasi analisis AI dibatasi hingga kuota bulanan yang ditentukan (default maksimal 3x generasi per periode bulan per pengguna). Hasil analisis yang telah dibuat tersimpan otomatis dan dapat dibaca ulang kapan saja tanpa mengurangi kuota.
            </p>
          </section>
        </div>
      </div>
    </div>
    </LegalPageShell>
  );
}
