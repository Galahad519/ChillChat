"use client";

import * as React from "react";
import {
  ArrowDown,
  Check,
  Clock,
  Download,
  Film,
  Heart,
  MessageCircle,
  Send,
  Sparkles,
} from "lucide-react";

export function HeroMockup() {
  const [tunnelOpened, setTunnelOpened] = React.useState(false);

  return (
    <div className="relative mx-auto w-full max-w-[500px] lg:max-w-none">
      {/* Subtle warm radial glow behind the visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-br from-[#E7F8EF]/70 via-transparent to-[#EEF2FF]/60 blur-2xl"
      />

      <div className="relative space-y-3.5">
        {/* 1. Simplified Instagram Reel Card */}
        <div className="animate-dm-rise rounded-2xl border border-[#E6E4DF] bg-white p-4 shadow-[0_2px_12px_rgba(17,19,21,0.04)] transition-transform duration-300 hover:-translate-y-0.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111315] text-white">
                <Film className="h-3.5 w-3.5" />
              </div>
              <div>
                <p className="font-display text-xs font-semibold text-[#111315]">
                  Reel Instagram
                </p>
                <p className="text-[11px] text-[#646A73]">
                  @atelier_crea • Il y a 2 min
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#646A73]">
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3 w-3 text-[#111315]" /> 412
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="h-3 w-3 text-[#111315]" /> 89
              </span>
            </div>
          </div>

          {/* Incoming comment */}
          <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-[#E6E4DF] bg-[#FAF9F6] p-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E6E4DF] bg-white font-display text-[11px] font-bold text-[#111315]">
              SC
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#111315]">
                  @sarah_crea
                </span>
                <span className="text-[11px] text-[#646A73]">à l&apos;instant</span>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-[#111315]">
                <span>Trop bien ce Reel, je veux bien le</span>
                <span className="inline-flex items-center rounded-md border border-[#25C16F]/30 bg-[#E7F8EF] px-2 py-0.5 font-mono text-xs font-semibold text-[#126B3C]">
                  GUIDE
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* 2. Animated Trigger Connector */}
        <div className="animate-dm-rise-delay-1 flex items-center justify-center py-0.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#25C16F]/30 bg-[#E7F8EF] px-3.5 py-1.5 text-xs font-medium text-[#126B3C] shadow-[0_1px_4px_rgba(37,193,111,0.12)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25C16F] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#25C16F]" />
            </span>
            <span>ChillChat déclenche instantanément…</span>
            <ArrowDown className="h-3.5 w-3.5 text-[#126B3C]" />
          </div>
        </div>

        {/* 3. Mobile Instagram DM Card */}
        <div className="animate-dm-rise-delay-2 relative rounded-2xl border border-[#E6E4DF] bg-white p-4 shadow-[0_8px_28px_rgba(17,19,21,0.06)] transition-transform duration-300 hover:-translate-y-0.5">
          {/* Mobile DM header */}
          <div className="flex items-center justify-between border-b border-[#E6E4DF] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#E7F8EF] font-display text-xs font-bold text-[#126B3C]">
                SC
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#25C16F]" />
              </div>
              <div>
                <p className="font-display text-xs font-semibold text-[#111315]">
                  DM Instagram • @sarah_crea
                </p>
                <p className="text-[11px] text-[#646A73]">
                  Private Reply automatique • En ligne
                </p>
              </div>
            </div>
            <Send className="h-3.5 w-3.5 text-[#646A73]" />
          </div>

          {/* DM 1 bubble with clickable CTA */}
          <div className="mt-3.5 space-y-2.5">
            <div className="max-w-[92%] rounded-2xl rounded-tl-md border border-[#E6E4DF] bg-[#FAF9F6] p-3.5">
              <p className="text-[13px] leading-relaxed text-[#111315]">
                Hey Sarah ! Merci pour ton commentaire. Clique juste ici pour recevoir le
                guide complet en PDF :
              </p>

              <button
                type="button"
                onClick={() => setTunnelOpened((prev) => !prev)}
                className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#25C16F] px-4 py-2 text-xs font-semibold text-[#092214] transition-all hover:bg-[#1FA85F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25C16F] focus-visible:ring-offset-2"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Télécharger le guide (PDF)</span>
              </button>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-medium text-[#4F46E5]">
                  <Clock className="h-3 w-3 text-[#6366F1]" />
                  Tunnel 24h ouvert après clic
                </span>
                <span className="text-[10px] text-[#646A73]">
                  {tunnelOpened ? "Cliquez pour replier" : "Testez le clic"}
                </span>
              </div>
            </div>

            {/* Interactive 24h follow-up bubble when clicked */}
            {tunnelOpened && (
              <div className="animate-dm-rise space-y-2 pt-1">
                <div className="flex justify-end">
                  <span className="rounded-full bg-[#111315] px-3 py-1 text-[11px] font-medium text-white">
                    Télécharger le guide (PDF)
                  </span>
                </div>
                <div className="max-w-[92%] rounded-2xl rounded-tl-md border border-[#6366F1]/25 bg-[#EEF2FF]/60 p-3">
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#4F46E5]">
                    <Sparkles className="h-3 w-3 text-[#6366F1]" />
                    <span>Fenêtre 24 h ouverte • DM de suivi envoyé</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#111315]">
                    Voici ton accès direct au PDF :{" "}
                    <span className="font-mono text-[11px] underline decoration-[#6366F1]/50">
                      atelier.co/guide-reels.pdf
                    </span>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 4. Floating Metric Mini-Card */}
        <div className="animate-float-gentle sm:absolute sm:-bottom-5 sm:-right-4">
          <div className="inline-flex items-center gap-3 rounded-2xl border border-[#E6E4DF] bg-white px-4 py-2.5 shadow-[0_8px_24px_rgba(17,19,21,0.08)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E7F8EF] text-[#126B3C]">
              <Check className="h-4 w-4 stroke-[2.5]" />
            </div>
            <div>
              <p className="font-display text-sm font-bold leading-tight text-[#111315]">
                +1 482 DMs envoyés
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[#646A73]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#25C16F]" />
                3 règles actives
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
