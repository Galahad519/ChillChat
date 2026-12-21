import { NextResponse, type NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { isAuthenticatedRequest } from "@/lib/auth-node";
import { serializePublicReplies } from "@/lib/matcher";
import { prisma } from "@/lib/prisma";
import { updateRuleSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const { id } = await context.params;
  const rule = await prisma.keywordRule.findUnique({ where: { id } });

  if (!rule) {
    return NextResponse.json({ error: "Règle introuvable." }, { status: 404 });
  }

  return NextResponse.json({ rule }, { status: 200 });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateRuleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Données invalides.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const existing = await prisma.keywordRule.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Règle introuvable." }, { status: 404 });
  }

  const nextButtonLabel =
    parsed.data.buttonLabel !== undefined ? parsed.data.buttonLabel : existing.buttonLabel;
  const nextFollowUpMessage =
    parsed.data.followUpMessage !== undefined
      ? parsed.data.followUpMessage
      : existing.followUpMessage;
  const nextFollowUpUrl =
    parsed.data.followUpUrl !== undefined ? parsed.data.followUpUrl : existing.followUpUrl;

  if (nextButtonLabel && !nextFollowUpMessage && !nextFollowUpUrl) {
    return NextResponse.json(
      {
        error:
          "Renseignez un message de suivi ou une URL lorsque le bouton 24 h est activé.",
      },
      { status: 400 }
    );
  }

  const updateData: Prisma.KeywordRuleUpdateInput = {};
  if (parsed.data.keyword !== undefined) updateData.keyword = parsed.data.keyword;
  if (parsed.data.matchMode !== undefined) updateData.matchMode = parsed.data.matchMode;
  if (parsed.data.mediaId !== undefined) updateData.mediaId = parsed.data.mediaId;
  if (parsed.data.dmMessage !== undefined) updateData.dmMessage = parsed.data.dmMessage;
  if (parsed.data.buttonLabel !== undefined) updateData.buttonLabel = parsed.data.buttonLabel;
  if (parsed.data.followUpMessage !== undefined) {
    updateData.followUpMessage = parsed.data.followUpMessage;
  }
  if (parsed.data.followUpUrl !== undefined) updateData.followUpUrl = parsed.data.followUpUrl;
  if (parsed.data.publicReplies !== undefined) {
    updateData.publicReplies = serializePublicReplies(parsed.data.publicReplies);
  }
  if (parsed.data.isActive !== undefined) updateData.isActive = parsed.data.isActive;

  try {
    const rule = await prisma.keywordRule.update({
      where: { id },
      data: updateData,
    });
    return NextResponse.json({ rule }, { status: 200 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Règle introuvable." }, { status: 404 });
    }
    throw err;
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    await prisma.keywordRule.delete({ where: { id } });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return NextResponse.json({ error: "Règle introuvable." }, { status: 404 });
    }
    throw err;
  }
}
