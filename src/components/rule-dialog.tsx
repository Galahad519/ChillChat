"use client";

import * as React from "react";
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
import type { MatchMode } from "@/lib/validators";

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
  const [keyword, setKeyword] = React.useState("");
  const [matchMode, setMatchMode] = React.useState<MatchMode>("contains");
  const [mediaId, setMediaId] = React.useState("");
  const [dmMessage, setDmMessage] = React.useState("");
  const [buttonLabel, setButtonLabel] = React.useState("");
  const [followUpMessage, setFollowUpMessage] = React.useState("");
  const [followUpUrl, setFollowUpUrl] = React.useState("");
  const [publicRepliesText, setPublicRepliesText] = React.useState("");

  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      if (editingRule) {
        setKeyword(editingRule.keyword);
        setMatchMode(editingRule.matchMode === "exact" ? "exact" : "contains");
        setMediaId(editingRule.mediaId ?? "");
        setDmMessage(editingRule.dmMessage);
        setButtonLabel(editingRule.buttonLabel ?? "");
        setFollowUpMessage(editingRule.followUpMessage ?? "");
        setFollowUpUrl(editingRule.followUpUrl ?? "");
        setPublicRepliesText(parseRepliesToLines(editingRule.publicReplies));
      } else {
        setKeyword("");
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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload = {
      keyword: keyword.trim(),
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
          {/* Déclencheur */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="rule-keyword">Mot-clé</Label>
              <Input
                id="rule-keyword"
                placeholder="ex. GUIDE"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                maxLength={100}
                required
                disabled={isSubmitting}
              />
            </div>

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
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rule-media-id">media_id (optionnel)</Label>
            <Input
              id="rule-media-id"
              placeholder="Laisser vide pour tous les posts / Reels"
              className="font-mono text-xs"
              value={mediaId}
              onChange={(e) => setMediaId(e.target.value)}
              maxLength={100}
              disabled={isSubmitting}
            />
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
              disabled={isSubmitting || !keyword.trim() || !dmMessage.trim()}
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
