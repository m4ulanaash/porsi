import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Masuk",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; setup?: string }>;
}) {
  const params = await searchParams;
  let initialAlert: string | undefined;

  if (params.setup === "missing_env") {
    initialAlert =
      "Variabel environment Supabase belum dikonfigurasi pada `.env.local`. Salin dari `.env.example` terlebih dahulu.";
  } else if (params.error === "oauth_callback_failed") {
    initialAlert = "Autentikasi Google gagal atau dibatalkan. Silakan coba kembali.";
  }

  return <AuthForm mode="login" initialAlert={initialAlert} />;
}
