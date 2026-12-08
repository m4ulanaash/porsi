import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const candidate = searchParams.get("next") ?? "/dashboard";

  // Open-redirect guard (nextjs-supabase-auth validation rule)
  const safeNext =
    candidate.startsWith("/") &&
    !candidate.startsWith("//") &&
    !candidate.includes("\\")
      ? candidate
      : "/dashboard";

  const configuredOrigin = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const baseOrigin =
    configuredOrigin && configuredOrigin.startsWith("http")
      ? configuredOrigin.replace(/\/$/, "")
      : origin;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await supabase.rpc("bootstrap_current_user");
      return NextResponse.redirect(`${baseOrigin}${safeNext}`);
    }
  }

  return NextResponse.redirect(`${baseOrigin}/login?error=oauth_callback_failed`);
}
