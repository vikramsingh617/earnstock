import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, app: "EarnStock", database: "connected", mode: process.env.APP_MODE ?? "local" });
  } catch {
    return NextResponse.json({ ok: false, app: "EarnStock", database: "disconnected" }, { status: 503 });
  }
}
