import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { ensureCatalog } from "@/lib/catalog";
import { prisma } from "@/lib/db";
const schema = z.object({ packageId: z.string().min(1) });
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  try {
    const { packageId } = schema.parse(await request.json());
    await ensureCatalog();
    const pkg = await prisma.package.findFirst({ where: { id: packageId, active: true } });
    if (!pkg) return NextResponse.json({ error: "This membership is unavailable." }, { status: 404 });
    const now = new Date();
    const existing = await prisma.membership.findFirst({ where: { userId: user.id, status: "ACTIVE", endsAt: { gt: now } } });
    if (existing) return NextResponse.json({ error: "You already have an active membership." }, { status: 409 });
    const membership = await prisma.membership.create({ data: { userId: user.id, packageId: pkg.id, endsAt: new Date(now.getTime() + pkg.durationDays * 86400000) }, include: { package: true } });
    return NextResponse.json({ membership }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Select a valid membership." }, { status: 400 });
    console.error("Membership activation failed", error);
    return NextResponse.json({ error: "Could not activate the membership." }, { status: 500 });
  }
}
