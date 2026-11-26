import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DIR = path.join(process.cwd(), ".demo-uploads");
const enabled = () => process.env.NEXT_PUBLIC_DEMO === "1";
const fileFor = (p: string) => path.join(DIR, p.replace(/[^a-zA-Z0-9._-]/g, "_"));

export async function POST(req: Request) {
  if (!enabled()) return new NextResponse(null, { status: 404 });
  const fd = await req.formData();
  const file = fd.get("file");
  const p = String(fd.get("path") || "");
  if (!(file instanceof Blob) || !p) return new NextResponse(null, { status: 400 });
  fs.mkdirSync(DIR, { recursive: true });
  const f = fileFor(p);
  fs.writeFileSync(f, Buffer.from(await file.arrayBuffer()));
  fs.writeFileSync(`${f}.type`, file.type || "application/octet-stream");
  return NextResponse.json({ ok: true });
}

export async function GET(req: Request) {
  if (!enabled()) return new NextResponse(null, { status: 404 });
  const p = new URL(req.url).searchParams.get("path") || "";
  const f = fileFor(p);
  if (!p || !fs.existsSync(f)) return new NextResponse(null, { status: 404 });
  const type = fs.existsSync(`${f}.type`) ? fs.readFileSync(`${f}.type`, "utf8") : "application/octet-stream";
  return new NextResponse(fs.readFileSync(f), { headers: { "content-type": type, "cache-control": "public, max-age=3600" } });
}

export async function DELETE(req: Request) {
  if (!enabled()) return new NextResponse(null, { status: 404 });
  const p = new URL(req.url).searchParams.get("path") || "";
  const f = fileFor(p);
  fs.rmSync(f, { force: true });
  fs.rmSync(`${f}.type`, { force: true });
  return NextResponse.json({ ok: true });
}
