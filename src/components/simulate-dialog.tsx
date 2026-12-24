"use client";

import * as React from "react";
import { Check, CornerDownRight, Minus, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";

interface SimulationResult {
  matched: boolean;
  reason: string;
  message: string;
  matchedKeyword?: string | null;
  rule: {
    id: string;
    keyword: string;
    keywords?: string[];
    matchMode: string;
    mediaId: string | null;
    dmMessage: string;
    buttonLabel: string | null;
    followUpMessage: string | null;
    followUpUrl: string | null;
    publicRepliesCount: number;
  } | null;
  selectedPublicReply: string | null;
  dmPreview: {
    privateReplyText: string;
    quickReplyButton: {
      title: string;
      payload: string;
    } | null;
    followUpText: string | null;
    followUpUrl: string | null;
  } | null;
}

interface SimulateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SimulateDialog({ open, onOpenChange }: SimulateDialogProps) {
  const [text, setText] = React.useState("");
  const [mediaId, setMediaId] = React.useState("");
  const [isTesting, setIsTesting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<SimulationResult | null>(null);

  React.useEffect(() => {
    if (!open) {
      setError(null);
      setResult(null);
    }
  }, [open]);

  async function handleSimulate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsTesting(true);

    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          mediaId: mediaId.trim() || null,
        }),
      });

      const data = (await res.json().catch(() => null)) as
        | (SimulationResult & { error?: string })
        | null;

      if (!res.ok || !data) {
        setError(data?.error ?? "Erreur lors de la simulation.");
        setResult(null);
      } else {
        setResult(data);
      }
    } catch {
      setError("Impossible de contacter l'API de simulation.");
      setResult(null);
    } finally {
      setIsTesting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto rounded-2xl border-[#E6E4DF] bg-white sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="font-display text-[#111315]">
            Simuler un commentaire
          </DialogTitle>
          <DialogDescription className="text-[#646A73]">
            Testez instantanément le moteur de matching, le tirage de réponse publique et l&apos;aperçu du DM sans appeler Meta.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSimulate} className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label htmlFor="sim-text">Commentaire</Label>
            <Textarea
              id="sim-text"
              placeholder="ex. Super Reel, je veux bien le GUIDE !"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              required
              disabled={isTesting}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sim-media-id">media_id (optionnel)</Label>
            <Input
              id="sim-media-id"
              placeholder="ex. 18023456789012345"
              className="font-mono text-xs"
              value={mediaId}
              onChange={(e) => setMediaId(e.target.value)}
              disabled={isTesting}
            />
          </div>

          {error && (
            <p className="rounded-md border border-neutral-300 bg-neutral-100 px-3 py-2 text-xs text-neutral-900">
              {error}
            </p>
          )}

          {result && (
            <div className="space-y-3 rounded-xl border border-[#E6E4DF] bg-[#FAF9F6] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#111315]">
                  {result.matched ? (
                    <>
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#25C16F] text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      <span>Règle déclenchée</span>
                    </>
                  ) : (
                    <>
                      <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[#646A73] text-[#646A73]">
                        <Minus className="h-2.5 w-2.5" />
                      </span>
                      <span>Aucune correspondance</span>
                    </>
                  )}
                </div>

                {result.rule && (
                  <Badge className="rounded-md border-0 bg-[#E7F8EF] font-mono text-[11px] font-semibold uppercase text-[#15803D]">
                    {result.matchedKeyword ?? result.rule.keyword}
                  </Badge>
                )}
              </div>

              <p className="text-xs text-muted-foreground">{result.message}</p>

              {result.matched && result.rule && result.dmPreview && (
                <div className="space-y-2.5 border-t border-border pt-3">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <span>
                      Mode :{" "}
                      <strong className="font-medium text-foreground">
                        {result.rule.matchMode === "exact" ? "Exact" : "Contient"}
                      </strong>
                    </span>
                    <span>•</span>
                    <span>
                      Portée :{" "}
                      <strong className="font-medium text-foreground">
                        {result.rule.mediaId ?? "Tous les posts"}
                      </strong>
                    </span>
                  </div>

                  {result.rule.keywords && result.rule.keywords.length > 1 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span>Variantes de la règle :</span>
                      {result.rule.keywords.map((kw) => {
                        const isMatched =
                          result.matchedKeyword &&
                          kw.toLowerCase() === result.matchedKeyword.toLowerCase();
                        return (
                          <span
                            key={kw}
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                              isMatched
                                ? "bg-[#E7F8EF] text-[#15803D] ring-1 ring-[#25C16F]/40"
                                : "bg-white text-[#646A73] ring-1 ring-[#E6E4DF]"
                            }`}
                          >
                            {kw}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Private Reply Preview */}
                  <div className="rounded-md border border-border bg-card p-3">
                    <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      1. Private Reply (DM)
                    </p>
                    <p className="whitespace-pre-wrap text-xs text-foreground">
                      {result.dmPreview.privateReplyText}
                    </p>
                    {result.dmPreview.quickReplyButton && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-semibold text-[#6366F1]">
                          {result.dmPreview.quickReplyButton.title}
                        </span>
                        <span className="font-mono text-[10px] text-[#646A73]">
                          {result.dmPreview.quickReplyButton.payload}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Follow-up 24h DM Preview */}
                  {result.dmPreview.followUpText && (
                    <div className="rounded-md border border-border bg-card p-3">
                      <p className="mb-1.5 flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                        <CornerDownRight className="h-3 w-3" />
                        2. DM de suivi (après clic — fenêtre 24 h ouverte)
                      </p>
                      <p className="whitespace-pre-wrap break-words text-xs text-foreground">
                        {result.dmPreview.followUpText}
                      </p>
                    </div>
                  )}

                  {/* Random Public Reply Preview */}
                  {result.selectedPublicReply && (
                    <div className="rounded-md border border-border bg-card p-3">
                      <div className="mb-1 flex items-center justify-between">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          Réponse publique tirée au sort
                        </p>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          1 / {result.rule.publicRepliesCount}
                        </span>
                      </div>
                      <p className="text-xs text-foreground">
                        {result.selectedPublicReply}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <DialogFooter className="pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl border-[#E6E4DF] bg-white text-[#111315]"
            >
              Fermer
            </Button>
            <Button
              type="submit"
              disabled={isTesting || !text.trim()}
              className="rounded-xl bg-[#111315] text-white hover:bg-[#111315]/90"
            >
              <Play className="h-3.5 w-3.5" />
              {isTesting ? "Analyse..." : "Simuler"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
