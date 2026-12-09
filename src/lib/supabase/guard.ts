import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "./server";
import type { UserSettings } from "@/types/domain";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/transactions",
  "/budget",
  "/advisor",
  "/settings",
  "/onboarding",
];

const AUTH_PAGES = ["/login", "/register"];

export async function updateSessionAndProtectRoutes(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("your-project-ref")) {
    return supabaseResponse;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: Array<{
          name: string;
          value: string;
          options: CookieOptions;
        }>
      ) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Security: always use getUser() to validate the JWT on the Auth server
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // If Supabase OAuth falls back to Site URL root (`/?code=...`), forward cleanly to `/auth/callback`
  if (pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = "/auth/callback";
    return NextResponse.redirect(callbackUrl);
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthPage = AUTH_PAGES.some((page) => pathname === page);

  if (isProtected && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    const redirectResponse = NextResponse.redirect(loginUrl);
    supabaseResponse.cookies.getAll().forEach((c) => {
      redirectResponse.cookies.set(c.name, c.value);
    });
    return redirectResponse;
  }

  if (isAuthPage && user) {
    const dashUrl = request.nextUrl.clone();
    dashUrl.pathname = "/dashboard";
    dashUrl.search = "";
    const redirectResponse = NextResponse.redirect(dashUrl);
    supabaseResponse.cookies.getAll().forEach((c) => {
      redirectResponse.cookies.set(c.name, c.value);
    });
    return redirectResponse;
  }

  return supabaseResponse;
}

const DEFAULT_FALLBACK_SETTINGS: Omit<UserSettings, "user_id"> = {
  emergency_target_months: 6,
  emergency_target_amount: null,
  risk_profile: "moderate",
  default_needs_pct: 50,
  default_wants_pct: 20,
  default_savings_pct: 20,
  default_emergency_pct: 10,
  timezone: "Asia/Jakarta",
  onboarding_completed: false,
};

/**
 * Verifies authenticated user, runs idempotent bootstrap (`REQ-02`) if settings do not exist yet,
 * and enforces onboarding completion for `(app)` routes.
 */
export async function requireAppUser(options?: { allowUnonboarded?: boolean }) {
  if (!isSupabaseConfigured()) {
    redirect("/login?setup=missing_env");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  let { data: settings } = await supabase
    .from("user_settings")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle<UserSettings>();

  if (!settings) {
    await supabase.rpc("bootstrap_current_user");
    const refetched = await supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle<UserSettings>();
    settings =
      refetched.data ?? {
        user_id: user.id,
        ...DEFAULT_FALLBACK_SETTINGS,
      };
  }

  if (!options?.allowUnonboarded && !settings.onboarding_completed) {
    redirect("/onboarding");
  }

  return { supabase, user, settings };
}
