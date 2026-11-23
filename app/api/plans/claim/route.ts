import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
const schema = z.object({ planId: z.string().min(1) });
const DAY = 24 * 60 * 60 * 1000;
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  try {
    const { planId } = schema.parse(await request.json());
    const result = await prisma.$transaction(async tx => {
      const plan = await tx.planPurchase.findFirst({ where: { id: planId, userId: user.id, status: "ACTIVE" } });
      if (!plan) throw new Error("PLAN_NOT_FOUND");
      const now = new Date();
      const eligibleAt = new Date(plan.lastReturnAt.getTime() + DAY);
      if (now < eligibleAt) throw new Error(`RETURN_NOT_READY:${eligibleAt.toISOString()}`);
      const updated = await tx.planPurchase.updateMany({ where: { id: plan.id, userId: user.id, status: "ACTIVE", lastReturnAt: plan.lastReturnAt }, data: { lastReturnAt: now } });
      if (updated.count !== 1) throw new Error("RETURN_ALREADY_CLAIMED");
      const wallet = await tx.user.update({ where: { id: user.id }, data: { demoBalancePaise: { increment: plan.dailyReturnPaise } }, select: { demoBalancePaise: true } });
      await tx.transaction.create({ data: { userId: user.id, type: "DEMO_RETURN", status: "POSTED", amountPaise: plan.dailyReturnPaise, description: "Claimed simulated daily plan return", idempotencyKey: randomUUID(), reference: plan.id } });
      return { balancePaise: wallet.demoBalancePaise, creditedPaise: plan.dailyReturnPaise };
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Choose a valid plan." }, { status: 400 });
    if (error instanceof Error && error.message === "PLAN_NOT_FOUND") return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    if (error instanceof Error && error.message.startsWith("RETURN_NOT_READY:")) return NextResponse.json({ error: `Next simulated claim is available at ${error.message.split(":")[1]}.` }, { status: 409 });
    if (error instanceof Error && error.message === "RETURN_ALREADY_CLAIMED") return NextResponse.json({ error: "This return has already been claimed." }, { status: 409 });
    console.error("Demo return claim failed", error);
    return NextResponse.json({ error: "Could not claim the simulated return." }, { status: 500 });
  }
}
