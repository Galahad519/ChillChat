import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/dashboard-client";
import { isAuthenticatedRequest } from "@/lib/auth-node";
import { getConfigStatus } from "@/lib/config";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!(await isAuthenticatedRequest())) {
    redirect("/login");
  }

  const [rules, logs] = await Promise.all([
    prisma.keywordRule.findMany({
      orderBy: [{ createdAt: "desc" }],
    }),
    prisma.log.findMany({
      orderBy: [{ createdAt: "desc" }],
      take: 50,
    }),
  ]);

  const serializedRules = rules.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));

  const serializedLogs = logs.map((l) => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
  }));

  const configStatus = getConfigStatus();

  return (
    <DashboardClient
      initialRules={serializedRules}
      initialLogs={serializedLogs}
      configStatus={configStatus}
    />
  );
}
