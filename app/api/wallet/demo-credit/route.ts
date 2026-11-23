import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  if (process.env.NODE_ENV === "production" || process.env.APP_MODE !== "local") return NextResponse.json({ error: "Demo credits are available only in local development." }, { status: 403 });
  const amountPaise = 100000;
  const balance = await prisma.$transaction(async tx => {
    const updated = await tx.user.update({ where: { id: user.id }, data: { demoBalancePaise: { increment: amountPaise } }, select: { demoBalancePaise: true } });
    await tx.transaction.create({ data: { userId: user.id, type: "DEMO_CREDIT", status: "POSTED", amountPaise, description: "Added INR 1,000 demo credits", idempotencyKey: randomUUID() } });
    return updated.demoBalancePaise;
  });
  return NextResponse.json({ balancePaise: balance });
}
