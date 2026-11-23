import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
const schema = z.object({ amountRupees: z.number().int().min(1).max(1000000) });
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  if (process.env.APP_MODE !== "local") return NextResponse.json({ error: "Virtual deposits are available only in local demo mode." }, { status: 403 });
  try {
    const { amountRupees } = schema.parse(await request.json());
    const amountPaise = amountRupees * 100;
    const balancePaise = await prisma.$transaction(async tx => {
      const wallet = await tx.user.update({ where: { id: user.id }, data: { demoBalancePaise: { increment: amountPaise } }, select: { demoBalancePaise: true } });
      await tx.transaction.create({ data: { userId: user.id, type: "DEMO_DEPOSIT", status: "POSTED", amountPaise, description: `Added INR ${amountRupees.toLocaleString("en-IN")} fake demo balance`, idempotencyKey: randomUUID() } });
      return wallet.demoBalancePaise;
    });
    return NextResponse.json({ balancePaise });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Enter a whole INR amount between 1 and 1,000,000." }, { status: 400 });
    console.error("Virtual deposit failed", error);
    return NextResponse.json({ error: "Could not add demo balance." }, { status: 500 });
  }
}
