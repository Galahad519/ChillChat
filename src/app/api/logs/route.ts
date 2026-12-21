import { NextResponse, type NextRequest } from "next/server";
import { isAuthenticatedRequest } from "@/lib/auth-node";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const limitParam = Number(request.nextUrl.searchParams.get("limit") ?? "50");
  const take = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 100) : 50;

  const logs = await prisma.log.findMany({
    orderBy: { createdAt: "desc" },
    take,
  });

  return NextResponse.json({ logs }, { status: 200 });
}
