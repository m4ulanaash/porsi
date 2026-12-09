"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const AuthCredentialsSchema = z.object({
  email: z.string().trim().email("Masukkan alamat email yang valid."),
  password: z
    .string()
    .min(6, "Kata sandi minimal 6 karakter.")
    .max(128, "Kata sandi terlalu panjang."),
});

export interface ActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

export async function signInWithPasswordAction(
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error:
        "Konfigurasi Supabase belum diisi pada `.env.local`. Salin dari `.env.example` terlebih dahulu.",
    };
  }

  const parsed = AuthCredentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return {
      ok: false,
      error:
        error.message === "Invalid login credentials"
          ? "Email atau kata sandi salah."
          : error.message,
    };
  }

  await supabase.rpc("bootstrap_current_user");
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

async function resolveRequestOrigin(): Promise<string> {
  const headerStore = await headers();
  const originHeader = headerStore.get("origin");
  if (originHeader && originHeader.startsWith("http")) {
    return originHeader.replace(/\/$/, "");
  }

  const forwardedHost = headerStore.get("x-forwarded-host");
  const host = forwardedHost || headerStore.get("host");
  if (host) {
    const proto =
      headerStore.get("x-forwarded-proto") ||
      (host.startsWith("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : "https");
    return `${proto}://${host}`.replace(/\/$/, "");
  }

  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export async function signUpWithPasswordAction(
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error:
        "Konfigurasi Supabase belum diisi pada `.env.local`. Salin dari `.env.example` terlebih dahulu.",
    };
  }

  const parsed = AuthCredentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const origin = await resolveRequestOrigin();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  if (data.session) {
    await supabase.rpc("bootstrap_current_user");
    revalidatePath("/", "layout");
    redirect("/onboarding");
  }

  return {
    ok: true,
    message:
      "Pendaftaran berhasil! Silakan cek inbox email Anda untuk konfirmasi akun sebelum masuk.",
  };
}

export async function signInWithGoogleAction(): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: "Konfigurasi Supabase belum diisi pada `.env.local`.",
    };
  }

  const origin = await resolveRequestOrigin();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  });

  if (error || !data.url) {
    return {
      ok: false,
      error: error?.message ?? "Gagal menginisiasi login Google OAuth.",
    };
  }

  redirect(data.url);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

/**
 * Permanently deletes the authenticated user's account and cascades across all owned tables (REQ-09).
 */
export async function deleteAccountAction(
  confirmationText: string
): Promise<ActionResult> {
  if (confirmationText.trim().toUpperCase() !== "HAPUS AKUN") {
    return {
      ok: false,
      error: 'Ketik tepat "HAPUS AKUN" untuk mengonfirmasi penghapusan permanen.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { ok: false, error: "Sesi tidak valid. Silakan login kembali." };
  }

  try {
    const admin = createAdminClient();
    await supabase.auth.signOut();
    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteError) {
      return { ok: false, error: deleteError.message };
    }
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Gagal menghapus akun. Pastikan SUPABASE_SERVICE_ROLE_KEY sudah diisi.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/?deleted=1");
}
