import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { createSession, hashPassword, newReferralCode } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureCatalog } from "@/lib/catalog";

const inputSchema = z.object({ name: z.string().trim().min(2).max(60), email: z.string().trim().email().max(254), password: z.string().min(10).max(128), referralCode: z.string().trim().max(20).optional().or(z.literal("")) });
export async function POST(request: Request) {
  try {
    const input = inputSchema.parse(await request.json());
    const email = input.email.toLowerCase();
    if (await prisma.user.findUnique({ where: { email } })) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    const sponsor = input.referralCode ? await prisma.user.findUnique({ where: { referralCode: input.referralCode.toUpperCase() } }) : null;
    if (input.referralCode && !sponsor) return NextResponse.json({ error: "That referral code was not found." }, { status: 400 });
    const user = await prisma.$transaction(async tx => {
      const created = await tx.user.create({ data: { name: input.name, email, passwordHash: await hashPassword(input.password), referralCode: newReferralCode(), referredById: sponsor?.id } });
      await tx.transaction.create({ data: { userId: created.id, type: "DEMO_CREDIT", status: "POSTED", amountPaise: created.demoBalancePaise, description: "Starting virtual demo balance", idempotencyKey: randomUUID() } });
      if (sponsor) await tx.user.update({ where: { id: sponsor.id }, data: { referralBalanceCents: { increment: 1000 } } });
      return created;
    });
    await ensureCatalog();
    await createSession(user.id);
    return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid form data." }, { status: 400 });
    console.error("Registration failed", error);
    return NextResponse.json({ error: "Could not create your account. Please try again." }, { status: 500 });
  }
}
