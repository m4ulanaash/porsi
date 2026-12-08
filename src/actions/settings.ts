"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  CreateCategorySchema,
  UserSettingsInputSchema,
} from "@/lib/validations/settings";
import type { Category } from "@/types/domain";

const UserProfileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Nama tampilan minimal 2 karakter.")
    .max(60, "Nama tampilan maksimal 60 karakter."),
  occupation: z
    .string()
    .trim()
    .max(60, "Status / pekerjaan maksimal 60 karakter.")
    .optional()
    .default(""),
});

export interface SettingsActionResponse {
  ok: boolean;
  error?: string;
  message?: string;
}

export async function updateUserProfileAction(
  rawInput: unknown
): Promise<SettingsActionResponse> {
  const parsed = UserProfileSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data profil tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login kembali." };
  }

  const { error } = await supabase.auth.updateUser({
    data: {
      full_name: parsed.data.full_name,
      occupation: parsed.data.occupation,
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Profil akun berhasil diperbarui." };
}

export async function updateUserSettingsAction(
  rawInput: unknown
): Promise<SettingsActionResponse> {
  const parsed = UserSettingsInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Pengaturan tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login kembali." };
  }

  const { error } = await supabase
    .from("user_settings")
    .update(parsed.data)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    message: "Profil keuangan & rasio default berhasil diperbarui.",
  };
}

export async function createCategoryAction(
  rawInput: unknown
): Promise<SettingsActionResponse> {
  const parsed = CreateCategorySchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data kategori tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login kembali." };
  }

  const { error } = await supabase.from("categories").insert({
    user_id: user.id,
    name: parsed.data.name,
    tx_kind: parsed.data.tx_kind,
    bucket_id: parsed.data.bucket_id,
    is_system_default: false,
    is_archived: false,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "Nama kategori tersebut sudah ada pada pos yang sama.",
      };
    }
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Kategori baru berhasil ditambahkan." };
}

/**
 * Edge Case #4: Archives categories that already have historical transactions
 * instead of hard-deleting them; hard-deletes unused custom categories.
 */
export async function removeOrArchiveCategoryAction(
  categoryId: string
): Promise<SettingsActionResponse> {
  if (!categoryId) {
    return { ok: false, error: "ID kategori tidak valid." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login kembali." };
  }

  const { data: cat } = await supabase
    .from("categories")
    .select("*")
    .eq("id", categoryId)
    .eq("user_id", user.id)
    .maybeSingle<Category>();

  if (!cat) {
    return { ok: false, error: "Kategori tidak ditemukan." };
  }

  const { count } = await supabase
    .from("transactions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("category_id", categoryId);

  if ((count ?? 0) > 0 || cat.is_system_default) {
    const { error } = await supabase
      .from("categories")
      .update({ is_archived: true })
      .eq("id", categoryId)
      .eq("user_id", user.id);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/", "layout");
    return {
      ok: true,
      message:
        "Kategori diarsipkan agar riwayat transaksi lama tetap terjaga.",
    };
  }

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Kategori berhasil dihapus." };
}
