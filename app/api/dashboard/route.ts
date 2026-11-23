import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureCatalog } from "@/lib/catalog";
import { prisma } from "@/lib/db";
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
    await ensureCatalog();
    const [tasks, packages, memberships, transactions, referrals, planPurchases] = await Promise.all([
      prisma.dailyTask.findMany({ where: { active: true }, include: { completions: { where: { userId: user.id }, select: { completedAt: true } } }, orderBy: { createdAt: "asc" } }),
      prisma.package.findMany({ where: { active: true }, orderBy: { durationDays: "asc" } }),
      prisma.membership.findMany({ where: { userId: user.id }, include: { package: true }, orderBy: { startsAt: "desc" } }),
      prisma.transaction.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 30 }),
      prisma.user.count({ where: { referredById: user.id } }),
      prisma.planPurchase.findMany({ where: { userId: user.id }, orderBy: { purchasedAt: "desc" } }),
    ]);
    return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, referralCode: user.referralCode, demoBalancePaise: user.demoBalancePaise, referralBalanceCents: user.referralBalanceCents }, tasks: tasks.map(({ completions, ...task }) => ({ ...task, completed: completions.length > 0, completedAt: completions[0]?.completedAt ?? null })), packages, memberships, transactions, referrals, planPurchases, canAddDemoCredit: process.env.NODE_ENV !== "production" && process.env.APP_MODE === "local" });
  } catch (error) {
    console.error("Dashboard load failed", error);
    return NextResponse.json({ error: "Could not load your dashboard." }, { status: 500 });
  }
}
