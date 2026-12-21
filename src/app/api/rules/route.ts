import { NextResponse, type NextRequest } from "next/server";
import { isAuthenticatedRequest } from "@/lib/auth-node";
import { serializePublicReplies } from "@/lib/matcher";
import { prisma } from "@/lib/prisma";
import { createRuleSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const rules = await prisma.keywordRule.findMany({
    orderBy: [{ createdAt: "desc" }],
  });

  return NextResponse.json({ rules }, { status: 200 });
}

export async function POST(request: NextRequest) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createRuleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Données invalides.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const rule = await prisma.keywordRule.create({
    data: {
      keyword: data.keyword,
      matchMode: data.matchMode,
      mediaId: data.mediaId ?? null,
      dmMessage: data.dmMessage,
      buttonLabel: data.buttonLabel ?? null,
      followUpMessage: data.followUpMessage ?? null,
      followUpUrl: data.followUpUrl ?? null,
      publicReplies: serializePublicReplies(data.publicReplies),
      isActive: data.isActive,
    },
  });

  return NextResponse.json({ rule }, { status: 201 });
}
