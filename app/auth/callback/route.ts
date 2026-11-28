import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Handles the redirect back from Supabase Auth after:
 * 1. Google OAuth sign-in ("Continue with Google")
 * 2. Email confirmation links (when signing up with email + password)
 *
 * Exchanges the temporary `code` query param for a real session cookie.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const errorDescription = searchParams.get("error_description");
  const rawNext = searchParams.get("next") ?? "/list";

  // Security check: only allow relative paths inside our own app (prevent open redirects)
  const nextPath =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/list";

  // If Google or Supabase returned an error (for example, user clicked "Cancel")
  if (errorDescription) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("error", errorDescription);
    return NextResponse.redirect(loginUrl);
  }

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // On Vercel (production), x-forwarded-host holds your public domain
      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocalEnv = process.env.NODE_ENV === "development";

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${nextPath}`);
      }
      if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${nextPath}`);
      }
      return NextResponse.redirect(`${origin}${nextPath}`);
    }
  }

  // Fallback: code was missing or expired -> send back to /login with an error message
  const loginUrl = new URL("/login", origin);
  loginUrl.searchParams.set(
    "error",
    "We couldn't complete your sign-in. Please try again."
  );
  return NextResponse.redirect(loginUrl);
}
