import { NextResponse } from "next/server";
import { handle } from "@/demo/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (process.env.NEXT_PUBLIC_DEMO !== "1") return new NextResponse(null, { status: 404 });
  try {
    return NextResponse.json(handle(await req.json()));
  } catch (e) {
    const err = e as { code?: string; message?: string };
    return NextResponse.json({ code: err.code, message: err.message }, { status: 400 });
  }
}
