"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { parseKeywords } from "@/lib/matcher";
import {
  MAX_KEYWORD_LENGTH,
  MAX_KEYWORDS_PER_RULE,
  type MatchMode,
} from "@/lib/validators";

export interface SerializedRule {
  id: string;
  keyword: string;
  matchMode: string;
  mediaId: string | null;
  dmMessage: string;
  buttonLabel: string | null;
  followUpMessage: string | null;
  followUpUrl: string | null;
  publicReplies: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface RuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRule: SerializedRule | null;
  onSaved: (rule: SerializedRule, isEdit: boolean) => void;
}

const MAX_DM_LENGTH = 1000;
const MAX_BUTTON_LENGTH = 20;

function parseRepliesToLines(raw: string | null | undefined): string {
  if (!raw) return "";
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((v): v is string => typeof v === "string").join("\n");
    }
  } catch {
    // ignore malformed JSON
  }
  return "";
}

function linesToRepliesArray(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function RuleDialog({ open, onOpenChange, editingRule, onSaved }: RuleDialogProps) {
  const [keywords, setKeywords] = React.useState<string[]>([]);
  const [keywordInput, setKeywordInput] = React.useState("");
  const [matchMode, setMatchMode] = React.useState<MatchMode>("contains");
  const [mediaId, setMediaId] = React.useState("");
  const [dmMessage, setDmMessage] = React.useState("");
  const [buttonLabel, setButtonLabel] = React.useState("");
  const [followUpMessage, setFollowUpMessage] = React.useState("");
  const [followUpUrl, setFollowUpUrl] = React.useState("");
  const [publicRepliesText, setPublicRepliesText] = React.useState("");

  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const keywordInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      if (editingRule) {
        setKeywords(parseKeywords(editingRule.keyword));
        setKeywordInput("");
        setMatchMode(editingRule.matchMode === "exact" ? "exact" : "contains");
        setMediaId(editingRule.mediaId ?? "");
        setDmMessage(editingRule.dmMessage);
        setButtonLabel(editingRule.buttonLabel ?? "");
        setFollowUpMessage(editingRule.followUpMessage ?? "");
        setFollowUpUrl(editingRule.followUpUrl ?? "");
        setPublicRepliesText(parseRepliesToLines(editingRule.publicReplies));
      } else {
        setKeywords([]);
        setKeywordInput("");
        setMatchMode("contains");
        setMediaId("");
        setDmMessage("");
        setButtonLabel("");
        setFollowUpMessage("");
        setFollowUpUrl("");
        setPublicRepliesText("");
      }
      setError(null);
      setIsSubmitting(false);
    }
  }, [open, editingRule]);

  const replyVariants = React.useMemo(
    () => linesToRepliesArray(publicRepliesText),
    [publicRepliesText]
  );

  const effectiveKeywords = React.useMemo(
    () => parseKeywords([...keywords, keywordInput]),
    [keywords, keywordInput]
  );

  function addKeywordsFromText(raw: string) {
    const incoming = parseKeywords(raw);
    if (incoming.length === 0) {
      setKeywordInput("");
      return;
    }

    const tooLong = incoming.find((kw) => kw.length > MAX_KEYWORD_LENGTH);
    if (tooLong) {
      setError(
        `Chaque mot-clé ne peut pas dépasser ${MAX_KEYWORD_LENGTH} caractères.`
      );
      return;
    }

    const merged = parseKeywords([...keywords, ...incoming]);
    if (merged.length > MAX_KEYWORDS_PER_RULE) {
      setError(
        `Vous pouvez définir au maximum ${MAX_KEYWORDS_PER_RULE} mots-clés par règle.`
      );
      setKeywords(merged.slice(0, MAX_KEYWORDS_PER_RULE));
      setKeywordInput("");
      return;
    }

    setError(null);
    setKeywords(merged);
    setKeywordInput("");
  }

  function removeKeyword(target: string) {
    setKeywords((prev) => prev.filter((kw) => kw !== target));
    setError(null);
  }

  function handleKeywordKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === "," || e.key === ";") {
      e.preventDefault();
      if (keywordInput.trim().length > 0) {
        addKeywordsFromText(keywordInput);
      }
      return;
    }

    if (e.key === "Backspace" && keywordInput === "" && keywords.length > 0) {
      e.preventDefault();
      setKeywords((prev) => prev.slice(0, -1));
      setError(null);
    }
  }

  function handleKeywordChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    if (/[,;\r\n]/.test(val)) {
      addKeywordsFromText(val);
    } else {
      setKeywordInput(val);
    }
  }

  function handleKeywordPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text");
    if (/[,;\r\n]/.test(pasted)) {
      e.preventDefault();
      addKeywordsFromText(`${keywordInput},${pasted}`);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const finalKeywords = parseKeywords([...keywords, keywordInput]);
    if (finalKeywords.length === 0) {
      setError("Au moins un mot-clé est requis.");
      keywordInputRef.current?.focus();
      return;
    }
    if (finalKeywords.length > MAX_KEYWORDS_PER_RULE) {
      setError(
        `Vous pouvez définir au maximum ${MAX_KEYWORDS_PER_RULE} mots-clés par règle.`
      );
      return;
    }
    if (finalKeywords.some((kw) => kw.length > MAX_KEYWORD_LENGTH)) {
      setError(
        `Chaque mot-clé ne peut pas dépasser ${MAX_KEYWORD_LENGTH} caractères.`
      );
      return;
    }

    setKeywords(finalKeywords);
    setKeywordInput("");
    setIsSubmitting(true);

    const payload = {
      keyword: finalKeywords,
      matchMode,
      mediaId: mediaId.trim() || null,
      dmMessage: dmMessage.trim(),
      buttonLabel: buttonLabel.trim() || null,
      followUpMessage: followUpMessage.trim() || null,
      followUpUrl: followUpUrl.trim() || null,
      publicReplies: replyVariants,
    };

    try {
      const url = editingRule ? `/api/rules/${editingRule.id}` : "/api/rules";
      const method = editingRule ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as {
        rule?: SerializedRule;
        error?: string;
      } | null;

      if (!res.ok || !data?.rule) {
        setError(data?.error ?? "Impossible d'enregistrer la règle.");
        setIsSubmitting(false);
        return;
      }

      onSaved(data.rule, Boolean(editingRule));
      onOpenChange(false);
    } catch {
      setError("Erreur réseau lors de l'enregistrement.");
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto rounded-2xl border-[#E6E4DF] bg-white sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="font-display text-[#111315]">
            {editingRule ? "Modifier la règle" : "Nouvelle règle"}
          </DialogTitle>
          <DialogDescription className="text-[#646A73]">
            Configurez le déclencheur commentaire, le Private Reply, le tunnel 24 h optionnel et la rotation de réponses publiques.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-1">
          {/* Déclencheur : Mots-clés multiples */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="rule-keyword">Mots-clés déclencheurs</Label>
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                {effectiveKeywords.length} / {MAX_KEYWORDS_PER_RULE}
              </span>
            </div>

            <div
              onClick={() => keywordInputRef.current?.focus()}
              className="flex min-h-[42px] cursor-text flex-wrap items-center gap-1.5 rounded-xl border border-input bg-white px-2.5 py-1.5 text-sm transition-colors focus-within:border-[#25C16F] focus-within:ring-1 focus-within:ring-[#25C16F]"
            >
              {keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex max-w-full items-center gap-1 rounded-md bg-[#E7F8EF] px-2 py-0.5 font-mono text-xs font-semibold uppercase text-[#15803D]"
                >
                  <span className="truncate">{kw}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeKeyword(kw);
                    }}
                    disabled={isSubmitting}
                    aria-label={`Supprimer le mot-clé ${kw}`}
                    className="inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-sm text-[#15803D]/70 transition-colors hover:bg-[#15803D]/15 hover:text-[#15803D]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}

              <div className="flex min-w-[160px] flex-1 items-center gap-1.5">
                <input
                  ref={keywordInputRef}
                  id="rule-keyword"
                  type="text"
                  placeholder={
                    keywords.length === 0
                      ? "ex. GUIDE, GUID, GUDE..."
                      : "Ajouter une variante..."
                  }
                  value={keywordInput}
                  onChange={handleKeywordChange}
                  onKeyDown={handleKeywordKeyDown}
                  onPaste={handleKeywordPaste}
                  onBlur={() => {
                    if (keywordInput.trim().length > 0) {
                      addKeywordsFromText(keywordInput);
                    }
                  }}
                  maxLength={MAX_KEYWORD_LENGTH}
                  disabled={isSubmitting || keywords.length >= MAX_KEYWORDS_PER_RULE}
                  className="h-7 w-full min-w-0 bg-transparent text-xs text-[#111315] placeholder:text-[#646A73] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                />

                {keywordInput.trim().length > 0 && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => addKeywordsFromText(keywordInput)}
                    disabled={isSubmitting}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#FAF9F6] px-2 py-1 text-[11px] font-medium text-[#111315] ring-1 ring-[#E6E4DF] transition-colors hover:bg-[#E7F8EF] hover:text-[#15803D] hover:ring-[#25C16F]/40"
                  >
                    <Plus className="h-3 w-3" />
                    Ajouter
                  </button>
                )}
              </div>
            </div>

            <p className="text-[11px] text-[#646A73]">
              Ajoutez plusieurs variantes ou fautes d&apos;orthographe dans la même règle (appuyez sur{" "}
              <kbd className="rounded border border-[#E6E4DF] bg-[#FAF9F6] px-1 py-0.5 font-mono text-[10px] text-[#111315]">
                Entrée
              </kbd>{" "}
              ou{" "}
              <kbd className="rounded border border-[#E6E4DF] bg-[#FAF9F6] px-1 py-0.5 font-mono text-[10px] text-[#111315]">
                ,
              </kbd>{" "}
              pour valider chaque mot).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="rule-match-mode">Mode</Label>
              <Select
                value={matchMode}
                onValueChange={(v) => setMatchMode(v as MatchMode)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="rule-match-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="contains">Contient</SelectItem>
                  <SelectItem value="exact">Exact</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rule-media-id">media_id (optionnel)</Label>
              <Input
                id="rule-media-id"
                placeholder="Tous les posts / Reels"
                className="font-mono text-xs"
                value={mediaId}
                onChange={(e) => setMediaId(e.target.value)}
                maxLength={100}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Message 1 (Private Reply) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="rule-dm-message">Message 1 (Private Reply)</Label>
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                {dmMessage.length} / {MAX_DM_LENGTH}
              </span>
            </div>
            <Textarea
              id="rule-dm-message"
              placeholder="Hey ! Clique sur le bouton ci-dessous pour recevoir le guide complet."
              value={dmMessage}
              onChange={(e) => setDmMessage(e.target.value)}
              maxLength={MAX_DM_LENGTH}
              rows={3}
              required
              disabled={isSubmitting}
            />
          </div>

          {/* Section optionnelle : Tunnel 24 h */}
          <div className="space-y-3 rounded-xl border border-[#6366F1]/20 bg-[#EEF2FF]/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-xs font-semibold text-[#111315]">
                Tunnel 24 h (optionnel)
              </p>
              <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-semibold text-[#6366F1]">
                Quick Reply 24h
              </span>
            </div>
            <p className="text-[11px] text-[#646A73]">
              Ajoute un bouton Quick Reply au 1er DM. Lorsque l&apos;utilisateur clique dessus, la fenêtre de 24 h s&apos;ouvre et ChillChat envoie le message de suivi.
            </p>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="rule-button-label">Texte du bouton Quick Reply</Label>
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {buttonLabel.length} / {MAX_BUTTON_LENGTH}
                </span>
              </div>
              <Input
                id="rule-button-label"
                placeholder="ex. Recevoir le guide"
                value={buttonLabel}
                onChange={(e) => setButtonLabel(e.target.value)}
                maxLength={MAX_BUTTON_LENGTH}
                disabled={isSubmitting}
                className="bg-card"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="rule-followup-message">Message de suivi</Label>
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {followUpMessage.length} / {MAX_DM_LENGTH}
                </span>
              </div>
              <Textarea
                id="rule-followup-message"
                placeholder="Voici ton accès direct !"
                value={followUpMessage}
                onChange={(e) => setFollowUpMessage(e.target.value)}
                maxLength={MAX_DM_LENGTH}
                rows={2}
                disabled={isSubmitting}
                className="bg-card"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rule-followup-url">URL du lien</Label>
              <Input
                id="rule-followup-url"
                type="url"
                placeholder="https://exemple.com/guide"
                value={followUpUrl}
                onChange={(e) => setFollowUpUrl(e.target.value)}
                maxLength={2048}
                disabled={isSubmitting}
                className="bg-card font-mono text-xs"
              />
            </div>
          </div>

          {/* Section optionnelle : Réponses publiques */}
          <div className="space-y-2 rounded-xl border border-[#E6E4DF] bg-[#FAF9F6] p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <Label htmlFor="rule-public-replies" className="text-xs font-semibold">
                  Réponses publiques (optionnel)
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Une variante par ligne (3 à 5 recommandées). Une phrase est tirée au sort sous le commentaire.
                </p>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                {replyVariants.length} variante{replyVariants.length > 1 ? "s" : ""}
              </span>
            </div>

            <Textarea
              id="rule-public-replies"
              placeholder={"C'est envoyé en DM !\nRegarde tes messages privés !\nJe viens de te l'envoyer en DM."}
              value={publicRepliesText}
              onChange={(e) => setPublicRepliesText(e.target.value)}
              rows={3}
              disabled={isSubmitting}
              className="bg-card"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-neutral-300 bg-neutral-100 px-3 py-2 text-xs text-neutral-900"
            >
              {error}
            </p>
          )}

          <DialogFooter className="pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="rounded-xl border-[#E6E4DF] bg-white text-[#111315]"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={
                isSubmitting || effectiveKeywords.length === 0 || !dmMessage.trim()
              }
              className="rounded-xl bg-[#111315] text-white hover:bg-[#111315]/90"
            >
              {isSubmitting
                ? "Enregistrement..."
                : editingRule
                  ? "Enregistrer"
                  : "Créer la règle"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
