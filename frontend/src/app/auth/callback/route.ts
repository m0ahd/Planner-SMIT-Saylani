import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const callbackError = url.searchParams.get("error_code");
  if (callbackError === "otp_expired") {
    return NextResponse.redirect(new URL("/?auth=confirmation_expired", url.origin));
  }
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/";
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL("/?auth=callback_error", url.origin));
}
