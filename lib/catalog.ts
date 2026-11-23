import { prisma } from "@/lib/db";

const packages = [
  { name: "Starter", description: "Free access to daily activities and your account dashboard.", pricePaise: 0, durationDays: 15 },
  { name: "Explorer", description: "A longer free membership cycle with the same community features.", pricePaise: 0, durationDays: 30 },
];
const tasks = [
  { title: "Complete your profile", description: "Review your account details and keep your profile up to date." },
  { title: "Read the community guidelines", description: "Learn how to use the platform safely and respectfully." },
  { title: "Explore your dashboard", description: "Visit your membership and activity sections." },
];

export async function ensureCatalog() {
  for (const item of packages) await prisma.package.upsert({ where: { name: item.name }, update: item, create: item });
  for (const item of tasks) {
    const existing = await prisma.dailyTask.findFirst({ where: { title: item.title } });
    if (!existing) await prisma.dailyTask.create({ data: item });
  }
}
