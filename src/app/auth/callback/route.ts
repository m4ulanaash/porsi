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

  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  const isLocal =
    origin.includes("localhost") || origin.includes("127.0.0.1");

  const baseOrigin =
    !isLocal && forwardedHost
      ? `${forwardedProto}://${forwardedHost}`.replace(/\/$/, "")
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
