import crypto from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import {
  buildFollowUpPayload,
  buildFollowUpText,
  findMatchingRuleWithKeyword,
  parseFollowUpPayload,
  parseKeywords,
  pickRandomPublicReply,
} from "./matcher";

const GRAPH_API_VERSION = "v21.0";

/**
 * Selects the right Meta Graph host automatically:
 * - Instagram Login tokens (`IGAA...` / `IGA...`) -> https://graph.instagram.com/v21.0
 * - Facebook Page Access tokens (`EAA...`)        -> https://graph.facebook.com/v21.0
 */
function getGraphApiBase(accessToken: string): string {
  const host = accessToken.startsWith("IG")
    ? "https://graph.instagram.com"
    : "https://graph.facebook.com";
  return `${host}/${GRAPH_API_VERSION}`;
}

export interface MetaCommentChangeValue {
  id?: string;
  text?: string;
  from?: {
    id?: string;
    username?: string;
  };
  media?: {
    id?: string;
    media_product_type?: string;
  };
}

export interface MetaMessagingEvent {
  sender?: { id?: string };
  recipient?: { id?: string };
  timestamp?: number;
  message?: {
    mid?: string;
    text?: string;
    is_echo?: boolean;
    quick_reply?: {
      payload?: string;
    };
  };
  postback?: {
    mid?: string;
    title?: string;
    payload?: string;
  };
}

export interface MetaWebhookPayload {
  object?: string;
  entry?: Array<{
    id?: string;
    time?: number;
    changes?: Array<{
      field?: string;
      value?: MetaCommentChangeValue;
    }>;
    messaging?: MetaMessagingEvent[];
  }>;
}

export interface MetaApiResult {
  ok: boolean;
  id?: string;
  errorCode?: string;
  errorMessage?: string;
}

interface MetaGraphResponse {
  id?: string;
  message_id?: string;
  recipient_id?: string;
  error?: {
    message?: string;
    type?: string;
    code?: number;
    error_subcode?: number;
  };
}

/**
 * Verifies Meta's X-Hub-Signature-256 header against the raw request body
 * using HMAC-SHA256 and constant-time comparison.
 */
export function verifyMetaWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const appSecret = process.env.META_APP_SECRET?.trim();
  if (!appSecret || !signatureHeader) return false;

  const prefix = "sha256=";
  if (!signatureHeader.startsWith(prefix)) return false;

  const providedHex = signatureHeader.slice(prefix.length).trim();
  if (!/^[a-fA-F0-9]{64}$/.test(providedHex)) return false;

  const expectedHex = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  const providedBuf = Buffer.from(providedHex, "hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");

  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

function getMetaCredentials(): { igUserId: string; accessToken: string } | null {
  const igUserId = process.env.IG_USER_ID?.trim();
  const accessToken = process.env.META_PAGE_ACCESS_TOKEN?.trim();
  if (!igUserId || !accessToken) return null;
  return { igUserId, accessToken };
}

function formatMetaError(result: MetaApiResult): string {
  if (result.errorCode && result.errorMessage) {
    return `[Meta ${result.errorCode}] ${result.errorMessage}`;
  }
  return result.errorMessage ?? result.errorCode ?? "Erreur Meta inconnue.";
}

async function metaGraphPost(
  path: string,
  body: Record<string, unknown>,
  accessToken: string
): Promise<MetaApiResult> {
  const endpoint = `${getGraphApiBase(accessToken)}${path}`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = (await response.json().catch(() => null)) as MetaGraphResponse | null;

    if (!response.ok || data?.error) {
      const code = data?.error?.code
        ? data.error.error_subcode
          ? `${data.error.code}/${data.error.error_subcode}`
          : String(data.error.code)
        : `HTTP_${response.status}`;

      return {
        ok: false,
        errorCode: code,
        errorMessage:
          data?.error?.message ??
          `Erreur HTTP ${response.status} lors de l'appel à Meta Graph API.`,
      };
    }

    return {
      ok: true,
      id: data?.message_id ?? data?.id,
    };
  } catch (err) {
    return {
      ok: false,
      errorCode: "NETWORK_ERROR",
      errorMessage: err instanceof Error ? err.message : "Erreur réseau inconnue.",
    };
  }
}

/**
 * Sends a Private Reply DM to an Instagram comment via Meta Graph API v21.0:
 * POST https://graph.facebook.com/v21.0/{IG_USER_ID}/messages
 * Optionally attaches a Quick Reply button with payload `RULE_FOLLOWUP:{ruleId}`
 * to open the 24h messaging window when the user taps it.
 */
export async function sendPrivateReply(params: {
  commentId: string;
  message: string;
  buttonLabel?: string | null;
  ruleId?: string;
}): Promise<MetaApiResult> {
  const creds = getMetaCredentials();
  if (!creds) {
    return {
      ok: false,
      errorCode: "CONFIG_MISSING",
      errorMessage: "IG_USER_ID ou META_PAGE_ACCESS_TOKEN manquant dans la configuration.",
    };
  }

  const trimmedButton = params.buttonLabel?.trim();
  const messagePayload: Record<string, unknown> = {
    text: params.message,
  };

  if (trimmedButton && params.ruleId) {
    messagePayload.quick_replies = [
      {
        content_type: "text",
        title: trimmedButton.slice(0, 20),
        payload: buildFollowUpPayload(params.ruleId),
      },
    ];
  }

  return metaGraphPost(
    `/${encodeURIComponent(creds.igUserId)}/messages`,
    {
      recipient: { comment_id: params.commentId },
      message: messagePayload,
    },
    creds.accessToken
  );
}

/**
 * Sends a follow-up DM inside the 24h window via Meta Graph API v21.0:
 * POST https://graph.facebook.com/v21.0/{IG_USER_ID}/messages
 */
export async function sendFollowUpMessage(params: {
  recipientId: string;
  message?: string | null;
  url?: string | null;
}): Promise<MetaApiResult> {
  const creds = getMetaCredentials();
  if (!creds) {
    return {
      ok: false,
      errorCode: "CONFIG_MISSING",
      errorMessage: "IG_USER_ID ou META_PAGE_ACCESS_TOKEN manquant dans la configuration.",
    };
  }

  const text = buildFollowUpText(params.message, params.url);
  if (!text) {
    return {
      ok: false,
      errorCode: "EMPTY_FOLLOWUP",
      errorMessage: "Aucun message ou lien de suivi configuré.",
    };
  }

  return metaGraphPost(
    `/${encodeURIComponent(creds.igUserId)}/messages`,
    {
      recipient: { id: params.recipientId },
      message: { text },
    },
    creds.accessToken
  );
}

/**
 * Posts a public comment reply under an Instagram comment via Meta Graph API v21.0:
 * POST https://graph.facebook.com/v21.0/{comment_id}/replies
 */
export async function sendPublicCommentReply(params: {
  commentId: string;
  message: string;
}): Promise<MetaApiResult> {
  const accessToken = process.env.META_PAGE_ACCESS_TOKEN?.trim();
  if (!accessToken) {
    return {
      ok: false,
      errorCode: "CONFIG_MISSING",
      errorMessage: "META_PAGE_ACCESS_TOKEN manquant dans la configuration.",
    };
  }

  return metaGraphPost(
    `/${encodeURIComponent(params.commentId)}/replies`,
    { message: params.message },
    accessToken
  );
}

/**
 * Reserves a Log row atomically using the @unique constraint on commentId.
 * Returns the log ID if newly reserved, or null if already processed.
 */
async function reserveLogRow(data: {
  commentId: string;
  mediaId?: string | null;
  senderId?: string | null;
  commentText?: string | null;
  matchedKeyword?: string | null;
  actionType: "private_reply" | "public_reply" | "followup_dm";
}): Promise<string | null> {
  const existing = await prisma.log.findUnique({
    where: { commentId: data.commentId },
    select: { id: true },
  });
  if (existing) return null;

  try {
    const created = await prisma.log.create({
      data: {
        commentId: data.commentId,
        mediaId: data.mediaId ?? null,
        senderId: data.senderId ?? null,
        commentText: data.commentText ?? null,
        matchedKeyword: data.matchedKeyword ?? null,
        actionType: data.actionType,
        status: "skipped",
      },
      select: { id: true },
    });
    return created.id;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return null;
    }
    console.error("[webhook] Failed to reserve log record:", err);
    return null;
  }
}

async function handleCommentEvent(
  value: MetaCommentChangeValue,
  ownIgUserId: string | undefined
): Promise<void> {
  const commentId = value.id?.trim();
  const commentText = value.text?.trim();
  const senderId = value.from?.id?.trim() ?? null;
  const mediaId = value.media?.id?.trim() ?? null;

  if (!commentId || !commentText) return;

  // 1. Ignore comments from our own Instagram account
  if (ownIgUserId && senderId && senderId === ownIgUserId) {
    return;
  }

  // 2. Strict anti-duplicate check on commentId before any processing
  const alreadyLogged = await prisma.log.findUnique({
    where: { commentId },
    select: { id: true },
  });
  if (alreadyLogged) return;

  // 3. Find matching active KeywordRule
  const activeRules = await prisma.keywordRule.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });
  if (activeRules.length === 0) return;

  const match = findMatchingRuleWithKeyword(activeRules, commentText, mediaId);
  if (!match) return;
  const { rule: matchedRule, matchedKeyword } = match;

  // 4. Atomically reserve private_reply log row
  const privateLogId = await reserveLogRow({
    commentId,
    mediaId,
    senderId,
    commentText,
    matchedKeyword,
    actionType: "private_reply",
  });
  if (!privateLogId) return;

  // 5. Send Private Reply (with optional Quick Reply button to open 24h window)
  const hasFollowUp = Boolean(
    matchedRule.buttonLabel?.trim() &&
      buildFollowUpText(matchedRule.followUpMessage, matchedRule.followUpUrl)
  );

  const privateResult = await sendPrivateReply({
    commentId,
    message: matchedRule.dmMessage,
    buttonLabel: hasFollowUp ? matchedRule.buttonLabel : null,
    ruleId: hasFollowUp ? matchedRule.id : undefined,
  });

  await prisma.log.update({
    where: { id: privateLogId },
    data: privateResult.ok
      ? {
          status: "sent",
          errorMessage: null,
        }
      : {
          status: "error",
          errorMessage: formatMetaError(privateResult),
        },
  });

  // 6. Optional randomized public reply under the comment
  const publicReplyText = pickRandomPublicReply(matchedRule.publicReplies);
  if (!publicReplyText) return;

  const publicLogKey = `public:${commentId}`;
  const publicLogId = await reserveLogRow({
    commentId: publicLogKey,
    mediaId,
    senderId,
    commentText: publicReplyText,
    matchedKeyword,
    actionType: "public_reply",
  });
  if (!publicLogId) return;

  if (!privateResult.ok) {
    await prisma.log.update({
      where: { id: publicLogId },
      data: {
        status: "skipped",
        errorMessage: "Réponse publique ignorée car le Private Reply a échoué.",
      },
    });
    return;
  }

  const publicResult = await sendPublicCommentReply({
    commentId,
    message: publicReplyText,
  });

  await prisma.log.update({
    where: { id: publicLogId },
    data: publicResult.ok
      ? {
          status: "sent",
          errorMessage: null,
        }
      : {
          status: "error",
          errorMessage: formatMetaError(publicResult),
        },
  });
}

async function handleMessagingEvent(
  event: MetaMessagingEvent,
  ownIgUserId: string | undefined
): Promise<void> {
  if (event.message?.is_echo) return;

  const senderId = event.sender?.id?.trim();
  if (!senderId) return;
  if (ownIgUserId && senderId === ownIgUserId) return;

  const rawPayload =
    event.message?.quick_reply?.payload?.trim() ??
    event.postback?.payload?.trim() ??
    null;

  const ruleId = parseFollowUpPayload(rawPayload);
  if (!ruleId) return;

  const eventUniqueId =
    event.message?.mid?.trim() ??
    event.postback?.mid?.trim() ??
    `${senderId}:${ruleId}:${event.timestamp ?? Date.now()}`;

  const logKey = `followup:${eventUniqueId}`;
  const triggerText =
    event.message?.text?.trim() ??
    event.postback?.title?.trim() ??
    rawPayload ??
    "Clic bouton 24 h";

  const rule = await prisma.keywordRule.findUnique({
    where: { id: ruleId },
  });

  const primaryKeyword = rule ? (parseKeywords(rule.keyword)[0] ?? rule.keyword) : null;

  const logId = await reserveLogRow({
    commentId: logKey,
    mediaId: rule?.mediaId ?? null,
    senderId,
    commentText: triggerText,
    matchedKeyword: primaryKeyword,
    actionType: "followup_dm",
  });
  if (!logId) return;

  if (!rule || !rule.isActive) {
    await prisma.log.update({
      where: { id: logId },
      data: {
        status: "skipped",
        errorMessage: "Règle associée introuvable ou désactivée.",
      },
    });
    return;
  }

  const followUpText = buildFollowUpText(rule.followUpMessage, rule.followUpUrl);
  if (!followUpText) {
    await prisma.log.update({
      where: { id: logId },
      data: {
        status: "skipped",
        errorMessage: "Aucun message ni lien de suivi configuré pour cette règle.",
      },
    });
    return;
  }

  const sendResult = await sendFollowUpMessage({
    recipientId: senderId,
    message: rule.followUpMessage,
    url: rule.followUpUrl,
  });

  await prisma.log.update({
    where: { id: logId },
    data: sendResult.ok
      ? {
          status: "sent",
          errorMessage: null,
        }
      : {
          status: "error",
          errorMessage: formatMetaError(sendResult),
        },
  });
}

/**
 * Processes an incoming Instagram webhook payload (comments + messaging events).
 * Safe to invoke asynchronously via Next.js `after()` right after returning 200 OK.
 */
export async function processInstagramWebhookPayload(
  payload: MetaWebhookPayload
): Promise<void> {
  if (payload.object !== "instagram" || !Array.isArray(payload.entry)) {
    return;
  }

  const ownIgUserId = process.env.IG_USER_ID?.trim();

  for (const entry of payload.entry) {
    if (Array.isArray(entry.changes)) {
      for (const change of entry.changes) {
        if (change.field === "comments" && change.value) {
          await handleCommentEvent(change.value, ownIgUserId);
        }
      }
    }

    if (Array.isArray(entry.messaging)) {
      for (const messagingEvent of entry.messaging) {
        await handleMessagingEvent(messagingEvent, ownIgUserId);
      }
    }
  }
}
