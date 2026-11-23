import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
const schema = z.object({ amountRupees: z.number().int().min(900).max(1000000) });
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  if (process.env.APP_MODE !== "local") return NextResponse.json({ error: "Virtual withdrawals are available only in local demo mode." }, { status: 403 });
  try {
    const { amountRupees } = schema.parse(await request.json());
    const amountPaise = amountRupees * 100;
    const balancePaise = await prisma.$transaction(async tx => {
      const debit = await tx.user.updateMany({ where: { id: user.id, demoBalancePaise: { gte: amountPaise } }, data: { demoBalancePaise: { decrement: amountPaise } } });
      if (debit.count !== 1) throw new Error("INSUFFICIENT_DEMO_BALANCE");
      await tx.transaction.create({ data: { userId: user.id, type: "DEMO_WITHDRAWAL", status: "POSTED", amountPaise: -amountPaise, description: `Withdrew INR ${amountRupees.toLocaleString("en-IN")} fake demo balance`, idempotencyKey: randomUUID() } });
      const wallet = await tx.user.findUniqueOrThrow({ where: { id: user.id }, select: { demoBalancePaise: true } });
      return wallet.demoBalancePaise;
    });
    return NextResponse.json({ balancePaise });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Minimum withdrawal is INR 900; enter a whole INR amount." }, { status: 400 });
    if (error instanceof Error && error.message === "INSUFFICIENT_DEMO_BALANCE") return NextResponse.json({ error: "Your fake demo balance is lower than this withdrawal amount." }, { status: 409 });
    console.error("Virtual withdrawal failed", error);
    return NextResponse.json({ error: "Could not withdraw demo balance." }, { status: 500 });
  }
}
