import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const FREE_FEATURES = [
  { text: "Règles et mots-clés illimités", tunnelBadge: false },
  { text: "Connexion 100 % officielle API Meta", tunnelBadge: false },
  { text: "Private Reply instantané sur tous vos posts & Reels", tunnelBadge: false },
  { text: "Boutons interactifs & suivi automatique", tunnelBadge: true },
  { text: "Rotation aléatoire de réponses publiques (anti-spam)", tunnelBadge: false },
  { text: "Ciblage global ou par Reel / publication spécifique", tunnelBadge: false },
  { text: "Simulateur de commentaires & aperçu en direct", tunnelBadge: false },
  { text: "Historique complet, diagnostics Meta & anti-doublon strict", tunnelBadge: false },
];

export function Pricing() {
  return (
    <section
      id="tarifs"
      className="scroll-mt-16 border-t border-[#E6E4DF] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#25C16F]/25 bg-[#E7F8EF] px-3 py-1 text-xs font-semibold text-[#126B3C]">
            100 % gratuit
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111315] sm:text-4xl">
            Toutes les fonctionnalités. Zéro abonnement.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#646A73]">
            Pas de palier caché, pas de limite artificielle : profitez de tout ChillChat
            gratuitement, dès la première minute.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-xl">
          <Card className="relative flex flex-col justify-between rounded-2xl border-2 border-[#25C16F] bg-white p-8 shadow-[0_12px_36px_rgba(37,193,111,0.1)] sm:p-9">
            <CardContent className="p-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold tracking-tight text-[#111315]">
                  ChillChat Gratuit
                </h3>
                <span className="rounded-full bg-[#E7F8EF] px-3 py-0.5 text-xs font-semibold text-[#126B3C]">
                  Accès complet
                </span>
              </div>

              <p className="mt-2 text-sm text-[#646A73]">
                Tout ce qu&apos;il faut pour automatiser vos commentaires Instagram sans
                limite et sans carte bancaire.
              </p>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-5xl font-bold tracking-tight text-[#111315]">
                  0 €
                </span>
                <span className="text-sm text-[#646A73]">/ pour toujours</span>
              </div>

              <ul className="mt-7 space-y-3 border-t border-[#E6E4DF] pt-6">
                {FREE_FEATURES.map((feat) => (
                  <li
                    key={feat.text}
                    className="flex items-start gap-2.5 text-sm text-[#111315]"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E7F8EF] text-[#126B3C]">
                      <Check className="h-3 w-3 stroke-[2.5]" />
                    </span>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span>{feat.text}</span>
                      {feat.tunnelBadge && (
                        <span className="inline-flex items-center rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-semibold text-[#4F46E5]">
                          Tunnel 24 h
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>

            <div className="mt-8 pt-2">
              <Button
                asChild
                size="lg"
                className="h-12 w-full rounded-full bg-[#25C16F] text-sm font-semibold text-[#092214] shadow-[0_2px_10px_rgba(37,193,111,0.22)] transition-all hover:-translate-y-0.5 hover:bg-[#1FA85F]"
              >
                <Link href="/login">
                  Commencer gratuitement
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
