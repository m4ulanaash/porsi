import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <h1 className="text-2xl font-extrabold text-brand-ink">
          Kebijakan Privasi PORSI
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Pembaruan Terakhir: Desember 2026
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-bold text-brand-ink">
              1. Data yang Kami Simpan
            </h2>
            <p className="mt-1">
              PORSI hanya menyimpan data minimal yang diperlukan agar aplikasi berfungsi: alamat email akun autentikasi, pengaturan rasio 4 pos &amp; profil risiko, daftar kategori, rencana budget bulanan, catatan transaksi yang Anda input secara manual, serta hasil rekap analisis bulanan. PORSI <strong>tidak</strong> pernah meminta akses mutasi rekening m-Banking, PIN, atau nomor rekening bank Anda.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              2. Isolasi Data Multi-User (Row Level Security)
            </h2>
            <p className="mt-1">
              Seluruh baris data pengguna dilindungi oleh kebijakan <em>Row Level Security (RLS)</em> di tingkat database PostgreSQL (Supabase). Setiap pengguna terautentikasi hanya dapat membaca, mengubah, dan menghapus datanya sendiri.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              3. Pemrosesan Fitur AI Monthly Advisor (Tanpa PII)
            </h2>
            <p className="mt-1">
              Saat Anda menekan tombol <strong>Generate Analisis AI</strong>, server PORSI terlebih dahulu mengagregasi angka ringkasan bulanan Anda. Kami <strong>tidak mengirimkan identitas pribadi (PII)</strong> seperti alamat email, ID akun, atau catatan transaksi mentah ke Google Gemini API — hanya ringkasan nominal per pos, persentase capaian, dan top 5 nama kategori pengeluaran.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              4. Hak Ekspor &amp; Penghapusan Akun Permanen
            </h2>
            <p className="mt-1">
              Anda memegang kendali penuh atas data Anda. Kapan saja melalui menu <strong>Pengaturan</strong>, Anda dapat mengunduh seluruh riwayat transaksi ke format CSV atau menghapus akun secara permanen (yang otomatis menghapus seluruh transaksi, budget, kategori, dan laporan AI Anda dari database).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
