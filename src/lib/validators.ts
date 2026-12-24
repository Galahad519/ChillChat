import { z } from "zod";
import { parseKeywords, serializeKeywords } from "./matcher";

export const MAX_KEYWORDS_PER_RULE = 20;
export const MAX_KEYWORD_LENGTH = 100;

export const MATCH_MODES = ["exact", "contains"] as const;
export type MatchMode = (typeof MATCH_MODES)[number];

export const ACTION_TYPES = ["private_reply", "public_reply", "followup_dm"] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

export const LOG_STATUSES = ["sent", "skipped", "error"] as const;
export type LogStatus = (typeof LOG_STATUSES)[number];

const optionalTrimmedString = (maxLength: number, fieldLabel: string) =>
  z
    .string()
    .trim()
    .max(maxLength, `${fieldLabel} ne peut pas dépasser ${maxLength} caractères.`)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null));

const optionalUrlSchema = z
  .string()
  .trim()
  .max(2048, "L'URL ne peut pas dépasser 2 048 caractères.")
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "L'URL de suivi doit commencer par http:// ou https://." }
  );

const publicRepliesInputSchema = z
  .union([z.array(z.string()), z.string(), z.null(), z.undefined()])
  .transform((val): string[] => {
    if (!val) return [];
    if (Array.isArray(val)) {
      return val.map((item) => item.trim()).filter((item) => item.length > 0);
    }
    const trimmed = val.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter((item) => item.length > 0);
      }
    } catch {
      // Fallback: treat as newline-separated variants
    }
    return trimmed
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
  })
  .refine((arr) => arr.length <= 10, {
    message: "Vous pouvez définir au maximum 10 variantes de réponses publiques.",
  })
  .refine((arr) => arr.every((item) => item.length <= 500), {
    message: "Chaque variante de réponse publique doit faire 500 caractères maximum.",
  });

const keywordsInputSchema = z
  .union([z.array(z.string()), z.string()])
  .transform((val) => parseKeywords(val))
  .refine((arr) => arr.length >= 1, {
    message: "Au moins un mot-clé est requis.",
  })
  .refine((arr) => arr.length <= MAX_KEYWORDS_PER_RULE, {
    message: `Vous pouvez définir au maximum ${MAX_KEYWORDS_PER_RULE} mots-clés par règle.`,
  })
  .refine((arr) => arr.every((kw) => kw.length <= MAX_KEYWORD_LENGTH), {
    message: `Chaque mot-clé ne peut pas dépasser ${MAX_KEYWORD_LENGTH} caractères.`,
  })
  .transform((arr) => serializeKeywords(arr));

export const createRuleSchema = z
  .object({
    keyword: keywordsInputSchema,
    matchMode: z.enum(MATCH_MODES).default("contains"),
    mediaId: optionalTrimmedString(100, "Le media_id"),
    dmMessage: z
      .string()
      .trim()
      .min(1, "Le message DM est requis.")
      .max(1000, "Le message DM ne peut pas dépasser 1 000 caractères (limite Instagram)."),
    buttonLabel: optionalTrimmedString(20, "Le texte du bouton"),
    followUpMessage: optionalTrimmedString(1000, "Le message de suivi"),
    followUpUrl: optionalUrlSchema,
    publicReplies: publicRepliesInputSchema.optional().default([]),
    isActive: z.boolean().optional().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.buttonLabel && !data.followUpMessage && !data.followUpUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["followUpMessage"],
        message: "Renseignez un message de suivi ou une URL lorsque le bouton 24 h est activé.",
      });
    }
  });

export const updateRuleSchema = z
  .object({
    keyword: keywordsInputSchema.optional(),
    matchMode: z.enum(MATCH_MODES).optional(),
    mediaId: z
      .string()
      .trim()
      .max(100, "Le media_id ne peut pas dépasser 100 caractères.")
      .optional()
      .nullable()
      .transform((v) => (v === undefined ? undefined : v && v.length > 0 ? v : null)),
    dmMessage: z
      .string()
      .trim()
      .min(1, "Le message DM est requis.")
      .max(1000, "Le message DM ne peut pas dépasser 1 000 caractères (limite Instagram).")
      .optional(),
    buttonLabel: z
      .string()
      .trim()
      .max(20, "Le texte du bouton ne peut pas dépasser 20 caractères (limite Instagram).")
      .optional()
      .nullable()
      .transform((v) => (v === undefined ? undefined : v && v.length > 0 ? v : null)),
    followUpMessage: z
      .string()
      .trim()
      .max(1000, "Le message de suivi ne peut pas dépasser 1 000 caractères.")
      .optional()
      .nullable()
      .transform((v) => (v === undefined ? undefined : v && v.length > 0 ? v : null)),
    followUpUrl: z
      .string()
      .trim()
      .max(2048, "L'URL ne peut pas dépasser 2 048 caractères.")
      .optional()
      .nullable()
      .transform((v) => (v === undefined ? undefined : v && v.length > 0 ? v : null))
      .refine(
        (v) => {
          if (v === undefined || v === null) return true;
          try {
            const parsed = new URL(v);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
          } catch {
            return false;
          }
        },
        { message: "L'URL de suivi doit commencer par http:// ou https://." }
      ),
    publicReplies: publicRepliesInputSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Au moins un champ doit être fourni.",
  });

export const loginSchema = z.object({
  password: z.string().min(1, "Le mot de passe est requis."),
});

export const simulateSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Le texte du commentaire est requis.")
    .max(2200, "Commentaire trop long."),
  mediaId: optionalTrimmedString(100, "Le media_id"),
  senderId: optionalTrimmedString(100, "L'identifiant auteur"),
  commentId: optionalTrimmedString(100, "Le comment_id"),
});

export type CreateRuleInput = z.infer<typeof createRuleSchema>;
export type UpdateRuleInput = z.infer<typeof updateRuleSchema>;
export type SimulateInput = z.infer<typeof simulateSchema>;
