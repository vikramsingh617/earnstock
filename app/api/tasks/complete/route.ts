import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
const schema = z.object({ taskId: z.string().min(1) });
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  try {
    const { taskId } = schema.parse(await request.json());
    const task = await prisma.dailyTask.findFirst({ where: { id: taskId, active: true } });
    if (!task) return NextResponse.json({ error: "This task is no longer available." }, { status: 404 });
    await prisma.taskCompletion.create({ data: { userId: user.id, taskId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Select a valid task." }, { status: 400 });
    if ((error as { code?: string }).code === "P2002") return NextResponse.json({ error: "You already completed this task." }, { status: 409 });
    console.error("Task completion failed", error);
    return NextResponse.json({ error: "Could not save your task." }, { status: 500 });
  }
}
