import { NextResponse } from "next/server";
import { SOURCES } from "@/lib/config";
import { scrapeDjinni } from "@/lib/scrape";

export async function GET() {
  const url = SOURCES.Djinni?.url;
  if (!url) return NextResponse.json({ ok: false, error: "No Djinni URL" }, { status: 500 });
  const res = await scrapeDjinni(url);
  return NextResponse.json({
    ok: true,
    url,
    count: res.length,
    sample: res.slice(0, 10),
  });
}

