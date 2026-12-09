"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CreateCategorySchema,
  UserSettingsInputSchema,
} from "@/lib/validations/settings";
import type { Category } from "@/types/domain";

const AVATAR_BUCKET = "avatars";
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_AVATAR_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const UserProfileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Nama tampilan minimal 2 karakter.")
    .max(60, "Nama tampilan maksimal 60 karakter."),
  username: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@+/, "").toLowerCase())
    .refine(
      (v) => v === "" || /^[a-z0-9._]{3,30}$/.test(v),
      "Username hanya boleh huruf kecil, angka, titik, atau underscore (3–30 karakter)."
    )
    .optional()
    .default(""),
  occupation: z
    .string()
    .trim()
    .max(60, "Status / pekerjaan maksimal 60 karakter.")
    .optional()
    .default(""),
  financial_goal: z
    .string()
    .trim()
    .max(140, "Target finansial / bio maksimal 140 karakter.")
    .optional()
    .default(""),
  payday_date: z
    .number()
    .int()
    .min(1, "Tanggal gajian antara 1 sampai 31.")
    .max(31, "Tanggal gajian antara 1 sampai 31.")
    .nullable()
    .optional()
    .default(null),
  avatar_style: z
    .enum(["indigo", "cyan", "midnight", "aurora"])
    .optional()
    .default("indigo"),
});

export interface SettingsActionResponse {
  ok: boolean;
  error?: string;
  message?: string;
  avatarUrl?: string | null;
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
      username: parsed.data.username,
      occupation: parsed.data.occupation,
      financial_goal: parsed.data.financial_goal,
      payday_date: parsed.data.payday_date,
      avatar_style: parsed.data.avatar_style,
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Profil akun berhasil diperbarui." };
}

async function ensureAvatarsBucket() {
  const admin = createAdminClient();
  const { data: buckets } = await admin.storage.listBuckets();
  const exists = (buckets ?? []).some((b) => b.id === AVATAR_BUCKET);

  if (!exists) {
    const { error } = await admin.storage.createBucket(AVATAR_BUCKET, {
      public: true,
      fileSizeLimit: MAX_AVATAR_BYTES,
      allowedMimeTypes: Object.keys(ALLOWED_AVATAR_MIME),
    });
    if (error && !error.message.toLowerCase().includes("already exists")) {
      throw new Error(error.message);
    }
  }
  return admin;
}

export async function uploadAvatarAction(
  formData: FormData
): Promise<SettingsActionResponse> {
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Pilih file foto terlebih dahulu." };
  }

  const ext = ALLOWED_AVATAR_MIME[file.type];
  if (!ext) {
    return {
      ok: false,
      error: "Format foto harus JPG, PNG, atau WebP.",
    };
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return {
      ok: false,
      error: "Ukuran foto maksimal 2 MB.",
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

  try {
    const admin = await ensureAvatarsBucket();

    // Remove previous avatar files for this user to keep storage tidy
    const { data: oldFiles } = await admin.storage
      .from(AVATAR_BUCKET)
      .list(user.id);
    if (oldFiles && oldFiles.length > 0) {
      await admin.storage
        .from(AVATAR_BUCKET)
        .remove(oldFiles.map((f) => `${user.id}/${f.name}`));
    }

    const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();
    const { error: uploadError } = await admin.storage
      .from(AVATAR_BUCKET)
      .upload(filePath, Buffer.from(arrayBuffer), {
        contentType: file.type,
        cacheControl: "3600",
        upsert: true,
      });

    if (uploadError) {
      return { ok: false, error: uploadError.message };
    }

    const {
      data: { publicUrl },
    } = admin.storage.from(AVATAR_BUCKET).getPublicUrl(filePath);

    const { error: updateErr } = await supabase.auth.updateUser({
      data: {
        porsi_avatar_url: publicUrl,
        porsi_avatar_removed: false,
      },
    });

    if (updateErr) {
      return { ok: false, error: updateErr.message };
    }

    revalidatePath("/", "layout");
    return {
      ok: true,
      avatarUrl: publicUrl,
      message: "Foto profil berhasil diperbarui.",
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Gagal mengunggah foto profil. Periksa konfigurasi Supabase Storage.",
    };
  }
}

export async function removeAvatarAction(): Promise<SettingsActionResponse> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login kembali." };
  }

  try {
    const admin = createAdminClient();
    const { data: oldFiles } = await admin.storage
      .from(AVATAR_BUCKET)
      .list(user.id);
    if (oldFiles && oldFiles.length > 0) {
      await admin.storage
        .from(AVATAR_BUCKET)
        .remove(oldFiles.map((f) => `${user.id}/${f.name}`));
    }
  } catch {
    // Even if storage cleanup fails or service key is absent, still clear metadata
  }

  const { error } = await supabase.auth.updateUser({
    data: {
      porsi_avatar_url: null,
      porsi_avatar_removed: true,
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    avatarUrl: null,
    message: "Foto profil dihapus dan dikembalikan ke inisial.",
  };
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
