import { NextResponse } from "next/server";
import { theaterGet } from "@/lib/server-api";
export async function GET() {
  try { return NextResponse.json(await theaterGet("/api/jkt48/theater")); }
  catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Theater API error" }, { status: 502 }); }
}