import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
const amounts = new Set([200, 500, 750, 1000, 1500, 2500, 5000, 7500, 10000, 15000, 25000, 50000]);
const schema = z.object({ amountRupees: z.number().int().positive() });
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  try {
    const { amountRupees } = schema.parse(await request.json());
    if (!amounts.has(amountRupees)) return NextResponse.json({ error: "Choose one of the available demo plans." }, { status: 400 });
    const amountPaise = amountRupees * 100;
    const dailyReturnPaise = Math.floor(amountPaise * 0.1);
    const result = await prisma.$transaction(async tx => {
      const debit = await tx.user.updateMany({ where: { id: user.id, demoBalancePaise: { gte: amountPaise } }, data: { demoBalancePaise: { decrement: amountPaise } } });
      if (debit.count !== 1) throw new Error("INSUFFICIENT_DEMO_BALANCE");
      const plan = await tx.planPurchase.create({ data: { userId: user.id, principalPaise: amountPaise, dailyReturnPaise } });
      await tx.transaction.create({ data: { userId: user.id, type: "DEMO_PLAN_PURCHASE", status: "POSTED", amountPaise: -amountPaise, description: `Bought INR ${amountRupees.toLocaleString("en-IN")} demo plan`, idempotencyKey: randomUUID(), reference: plan.id } });
      const wallet = await tx.user.findUniqueOrThrow({ where: { id: user.id }, select: { demoBalancePaise: true } });
      return { plan, balancePaise: wallet.demoBalancePaise };
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Choose a valid demo plan." }, { status: 400 });
    if (error instanceof Error && error.message === "INSUFFICIENT_DEMO_BALANCE") return NextResponse.json({ error: "Not enough demo balance. Add demo credits first." }, { status: 409 });
    console.error("Demo plan purchase failed", error);
    return NextResponse.json({ error: "Could not buy the demo plan." }, { status: 500 });
  }
}
