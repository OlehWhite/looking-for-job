import { NextResponse } from "next/server";
import { analyzeMissing } from "@/lib/scrape";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { source?: string; limit?: number };
  const res = await analyzeMissing({ source: body.source, limit: body.limit });
  return NextResponse.json({ ok: true, ...res });
}

