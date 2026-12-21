import type { KeywordRule } from "@prisma/client";

export const FOLLOWUP_PAYLOAD_PREFIX = "RULE_FOLLOWUP:";

function normalizeText(value: string): string {
  return value.normalize("NFC").trim().toLowerCase();
}

/**
 * Parses a JSON-encoded string array of public reply variants from the database.
 */
export function parsePublicReplies(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  } catch {
    return [];
  }
}

/**
 * Serializes an array of public reply variants into a JSON string (or null when empty).
 */
export function serializePublicReplies(variants: string[] | null | undefined): string | null {
  if (!variants || variants.length === 0) return null;
  const cleaned = variants.map((v) => v.trim()).filter((v) => v.length > 0);
  return cleaned.length > 0 ? JSON.stringify(cleaned) : null;
}

/**
 * Picks a random public reply variant from a rule's `publicReplies` JSON column.
 */
export function pickRandomPublicReply(raw: string | null | undefined): string | null {
  const variants = parsePublicReplies(raw);
  if (variants.length === 0) return null;
  const index = Math.floor(Math.random() * variants.length);
  return variants[index] ?? null;
}

/**
 * Builds the 24h follow-up DM body from an optional text message and an optional URL.
 */
export function buildFollowUpText(
  followUpMessage: string | null | undefined,
  followUpUrl: string | null | undefined
): string | null {
  const msg = followUpMessage?.trim() ?? "";
  const url = followUpUrl?.trim() ?? "";
  if (!msg && !url) return null;
  if (msg && url) {
    return msg.includes(url) ? msg : `${msg}\n\n${url}`;
  }
  return msg || url;
}

export function buildFollowUpPayload(ruleId: string): string {
  return `${FOLLOWUP_PAYLOAD_PREFIX}${ruleId}`;
}

export function parseFollowUpPayload(payload: string | null | undefined): string | null {
  if (!payload || !payload.startsWith(FOLLOWUP_PAYLOAD_PREFIX)) {
    return null;
  }
  const ruleId = payload.slice(FOLLOWUP_PAYLOAD_PREFIX.length).trim();
  return ruleId.length > 0 ? ruleId : null;
}

/**
 * Checks whether a single active rule matches a comment text and optional mediaId.
 * - Trimmed & case-insensitive.
 * - "exact": normalized comment equals normalized keyword.
 * - "contains": normalized comment contains normalized keyword.
 */
export function doesRuleMatchComment(
  rule: Pick<KeywordRule, "keyword" | "matchMode" | "mediaId" | "isActive">,
  commentText: string,
  mediaId?: string | null
): boolean {
  if (!rule.isActive) return false;

  if (rule.mediaId && rule.mediaId.trim().length > 0) {
    if (!mediaId || rule.mediaId.trim() !== mediaId.trim()) {
      return false;
    }
  }

  const normalizedComment = normalizeText(commentText);
  const normalizedKeyword = normalizeText(rule.keyword);

  if (!normalizedComment || !normalizedKeyword) return false;

  if (rule.matchMode === "exact") {
    return normalizedComment === normalizedKeyword;
  }

  return normalizedComment.includes(normalizedKeyword);
}

/**
 * Finds the best matching active rule for a comment.
 * Priority:
 *   1. Media-specific rules matching `mediaId`
 *   2. Exact matches before contains matches
 *   3. Longer (more specific) keywords before shorter keywords
 *   4. Older rules first (deterministic)
 */
export function findMatchingRule(
  rules: KeywordRule[],
  commentText: string,
  mediaId?: string | null
): KeywordRule | null {
  const matching = rules.filter((rule) => doesRuleMatchComment(rule, commentText, mediaId));
  if (matching.length === 0) return null;

  matching.sort((a, b) => {
    const aSpecific = a.mediaId ? 1 : 0;
    const bSpecific = b.mediaId ? 1 : 0;
    if (aSpecific !== bSpecific) return bSpecific - aSpecific;

    const aExact = a.matchMode === "exact" ? 1 : 0;
    const bExact = b.matchMode === "exact" ? 1 : 0;
    if (aExact !== bExact) return bExact - aExact;

    const lenDiff = b.keyword.trim().length - a.keyword.trim().length;
    if (lenDiff !== 0) return lenDiff;

    return a.createdAt.getTime() - b.createdAt.getTime();
  });

  return matching[0];
}
