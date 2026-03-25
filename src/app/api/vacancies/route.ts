import { NextResponse } from "next/server";
import { parseVacanciesMd, removeVacancyFromMd } from "@/lib/storage";

export async function GET() {
  const sections = await parseVacanciesMd();
  return NextResponse.json(sections);
}

export async function DELETE(req: Request) {
  const body = (await req.json().catch(() => null)) as { url?: string } | null;
  const url = body?.url || "";
  if (!url) return NextResponse.json({ ok: false, error: "url required" }, { status: 400 });

  const ok = await removeVacancyFromMd(url);
  if (!ok) return NextResponse.json({ ok: false, error: "not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

