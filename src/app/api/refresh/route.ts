import { NextResponse } from "next/server";
import { refreshNow } from "@/lib/scrape";

export async function POST() {
  const res = await refreshNow();
  return NextResponse.json({ ok: true, ...res });
}

