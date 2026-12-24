import { NextResponse, type NextRequest } from "next/server";
import { isAuthenticatedRequest } from "@/lib/auth-node";
import {
  buildFollowUpPayload,
  buildFollowUpText,
  findMatchingRuleWithKeyword,
  parseKeywords,
  parsePublicReplies,
  pickRandomPublicReply,
} from "@/lib/matcher";
import { prisma } from "@/lib/prisma";
import { simulateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = simulateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Payload de simulation invalide." },
      { status: 400 }
    );
  }

  const { text, mediaId, senderId, commentId } = parsed.data;
  const ownIgUserId = process.env.IG_USER_ID?.trim();

  // 1. Own account filter check
  if (ownIgUserId && senderId && senderId === ownIgUserId) {
    return NextResponse.json(
      {
        matched: false,
        reason: "OWN_ACCOUNT",
        message: `Commentaire ignoré : l'auteur (${senderId}) correspond à votre propre IG_USER_ID.`,
        rule: null,
        selectedPublicReply: null,
        dmPreview: null,
      },
      { status: 200 }
    );
  }

  // 2. Duplicate commentId check (if provided)
  if (commentId) {
    const existing = await prisma.log.findUnique({
      where: { commentId },
      select: { id: true, status: true },
    });
    if (existing) {
      return NextResponse.json(
        {
          matched: false,
          reason: "DUPLICATE_COMMENT",
          message: `Commentaire ignoré : le comment_id « ${commentId} » a déjà été traité (statut : ${existing.status}).`,
          rule: null,
          selectedPublicReply: null,
          dmPreview: null,
        },
        { status: 200 }
      );
    }
  }

  // 3. Evaluate active rules with the exact production matcher
  const activeRules = await prisma.keywordRule.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });

  if (activeRules.length === 0) {
    return NextResponse.json(
      {
        matched: false,
        reason: "NO_ACTIVE_RULES",
        message: "Aucune règle active n'est actuellement configurée.",
        rule: null,
        selectedPublicReply: null,
        dmPreview: null,
      },
      { status: 200 }
    );
  }

  const match = findMatchingRuleWithKeyword(activeRules, text, mediaId);

  if (!match) {
    return NextResponse.json(
      {
        matched: false,
        reason: "NO_MATCH",
        message: "Aucune règle active ne correspond à ce commentaire et cette portée.",
        matchedKeyword: null,
        rule: null,
        selectedPublicReply: null,
        dmPreview: null,
      },
      { status: 200 }
    );
  }

  const { rule: matchedRule, matchedKeyword } = match;
  const ruleKeywords = parseKeywords(matchedRule.keyword);
  const publicReplyVariants = parsePublicReplies(matchedRule.publicReplies);
  const selectedPublicReply = pickRandomPublicReply(matchedRule.publicReplies);
  const followUpText = buildFollowUpText(matchedRule.followUpMessage, matchedRule.followUpUrl);
  const hasTunnel24h = Boolean(matchedRule.buttonLabel?.trim() && followUpText);

  return NextResponse.json(
    {
      matched: true,
      reason: "MATCHED",
      message: "Correspondance trouvée. Aucun appel Meta n'a été effectué (mode simulation).",
      matchedKeyword,
      rule: {
        id: matchedRule.id,
        keyword: matchedRule.keyword,
        keywords: ruleKeywords,
        matchMode: matchedRule.matchMode,
        mediaId: matchedRule.mediaId,
        dmMessage: matchedRule.dmMessage,
        buttonLabel: matchedRule.buttonLabel,
        followUpMessage: matchedRule.followUpMessage,
        followUpUrl: matchedRule.followUpUrl,
        publicRepliesCount: publicReplyVariants.length,
      },
      selectedPublicReply,
      dmPreview: {
        privateReplyText: matchedRule.dmMessage,
        quickReplyButton: hasTunnel24h
          ? {
              title: matchedRule.buttonLabel,
              payload: buildFollowUpPayload(matchedRule.id),
            }
          : null,
        followUpText: hasTunnel24h ? followUpText : null,
        followUpUrl: hasTunnel24h ? matchedRule.followUpUrl : null,
      },
    },
    { status: 200 }
  );
}
