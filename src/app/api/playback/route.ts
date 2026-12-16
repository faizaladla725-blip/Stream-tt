import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { playbackGet } from "@/lib/server-api";

export async function GET(request: Request) {
  try {
    const accessToken = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    const showId = new URL(request.url).searchParams.get("showId");
    if (!accessToken || !showId) {
      return NextResponse.json({ error: "Login dan show ID diperlukan." }, { status: 401 });
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("Supabase belum dikonfigurasi.");

    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } }
    });

    const { data: authData, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !authData.user) {
      return NextResponse.json({ error: "Sesi login tidak valid." }, { status: 401 });
    }

    const { data: grant, error: grantError } = await supabase
      .from("show_access_grants")
      .select("schedule_id")
      .eq("user_id", authData.user.id)
      .eq("schedule_id", showId)
      .maybeSingle();

    if (grantError) throw grantError;
    if (!grant) {
      return NextResponse.json({ error: "Redeem token diperlukan untuk show ini.", code: "TOKEN_REQUIRED" }, { status: 403 });
    }

    const payload = await playbackGet();
    return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Playback error" }, { status: 502 });
  }
}