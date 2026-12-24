import type { KeywordRule } from "@prisma/client";

export const FOLLOWUP_PAYLOAD_PREFIX = "RULE_FOLLOWUP:";

function normalizeText(value: string): string {
  return value.normalize("NFC").trim().toLowerCase();
}

/**
 * Parses a rule's stored keyword string (single keyword or comma/semicolon/newline-separated
 * variants, or a string array) into a deduplicated list of non-empty keywords.
 */
export function parseKeywords(raw: string | string[] | null | undefined): string[] {
  if (!raw) return [];

  const parts = Array.isArray(raw)
    ? raw.flatMap((item) => (typeof item === "string" ? item.split(/[,;\r\n]+/) : []))
    : raw.split(/[,;\r\n]+/);

  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const key = normalizeText(trimmed);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }

  return result;
}

/**
 * Serializes one or more keyword variants into the canonical comma-separated format
 * persisted in `KeywordRule.keyword`.
 */
export function serializeKeywords(raw: string | string[] | null | undefined): string {
  return parseKeywords(raw).join(", ");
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
 * Returns the best matching keyword variant for a single active rule against a comment
 * text and optional mediaId, or null if the rule does not match.
 * - Trimmed & case-insensitive.
 * - "exact": normalized comment equals one of the rule's normalized keywords.
 * - "contains": normalized comment contains one of the rule's normalized keywords.
 * - If multiple variants in the rule match, returns the longest (most specific) one.
 */
export function findMatchedKeyword(
  rule: Pick<KeywordRule, "keyword" | "matchMode" | "mediaId" | "isActive">,
  commentText: string,
  mediaId?: string | null
): string | null {
  if (!rule.isActive) return null;

  if (rule.mediaId && rule.mediaId.trim().length > 0) {
    if (!mediaId || rule.mediaId.trim() !== mediaId.trim()) {
      return null;
    }
  }

  const normalizedComment = normalizeText(commentText);
  if (!normalizedComment) return null;

  const keywords = parseKeywords(rule.keyword);
  if (keywords.length === 0) return null;

  let bestMatch: string | null = null;
  let bestNormalizedLength = -1;

  for (const kw of keywords) {
    const normalizedKeyword = normalizeText(kw);
    if (!normalizedKeyword) continue;

    const isMatch =
      rule.matchMode === "exact"
        ? normalizedComment === normalizedKeyword
        : normalizedComment.includes(normalizedKeyword);

    if (isMatch && normalizedKeyword.length > bestNormalizedLength) {
      bestMatch = kw;
      bestNormalizedLength = normalizedKeyword.length;
    }
  }

  return bestMatch;
}

/**
 * Checks whether a single active rule matches a comment text and optional mediaId.
 */
export function doesRuleMatchComment(
  rule: Pick<KeywordRule, "keyword" | "matchMode" | "mediaId" | "isActive">,
  commentText: string,
  mediaId?: string | null
): boolean {
  return findMatchedKeyword(rule, commentText, mediaId) !== null;
}

export interface MatchedRuleResult {
  rule: KeywordRule;
  matchedKeyword: string;
}

/**
 * Finds the best matching active rule and the exact keyword variant that triggered it.
 * Priority:
 *   1. Media-specific rules matching `mediaId`
 *   2. Exact matches before contains matches
 *   3. Longer (more specific) matched keyword variant before shorter ones
 *   4. Older rules first (deterministic)
 */
export function findMatchingRuleWithKeyword(
  rules: KeywordRule[],
  commentText: string,
  mediaId?: string | null
): MatchedRuleResult | null {
  const matches: MatchedRuleResult[] = [];

  for (const rule of rules) {
    const matchedKeyword = findMatchedKeyword(rule, commentText, mediaId);
    if (matchedKeyword !== null) {
      matches.push({ rule, matchedKeyword });
    }
  }

  if (matches.length === 0) return null;

  matches.sort((a, b) => {
    const aSpecific = a.rule.mediaId ? 1 : 0;
    const bSpecific = b.rule.mediaId ? 1 : 0;
    if (aSpecific !== bSpecific) return bSpecific - aSpecific;

    const aExact = a.rule.matchMode === "exact" ? 1 : 0;
    const bExact = b.rule.matchMode === "exact" ? 1 : 0;
    if (aExact !== bExact) return bExact - aExact;

    const lenDiff =
      normalizeText(b.matchedKeyword).length - normalizeText(a.matchedKeyword).length;
    if (lenDiff !== 0) return lenDiff;

    return a.rule.createdAt.getTime() - b.rule.createdAt.getTime();
  });

  return matches[0];
}

/**
 * Finds the best matching active rule for a comment.
 */
export function findMatchingRule(
  rules: KeywordRule[],
  commentText: string,
  mediaId?: string | null
): KeywordRule | null {
  return findMatchingRuleWithKeyword(rules, commentText, mediaId)?.rule ?? null;
}
