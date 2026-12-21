import { Clock, RefreshCw, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function Features() {
  return (
    <section id="fonctionnalites" className="scroll-mt-16 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#25C16F]/25 bg-[#E7F8EF] px-3 py-1 text-xs font-semibold text-[#126B3C]">
            L&apos;essentiel, sans la complexité
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111315] sm:text-4xl">
            Tout ce qu&apos;il faut pour convertir vos Reels. Rien de superflu.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#646A73]">
            Fini les arborescences illisibles et les 40 menus cachés. ChillChat se concentre
            sur les 3 mécaniques qui génèrent vraiment des clics et des ventes.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Card 1: Mots-clés magiques */}
          <Card className="group flex flex-col justify-between rounded-2xl border-[#E6E4DF] bg-white p-7 shadow-[0_1px_3px_rgba(17,19,21,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6D3CB] hover:shadow-[0_10px_28px_rgba(17,19,21,0.05)]">
            <CardContent className="p-0">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E7F8EF] text-[#126B3C]">
                <Sparkles className="h-5 w-5 text-[#25C16F]" />
              </div>

              <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-[#111315]">
                Mots-clés magiques
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#646A73]">
                Détectez automatiquement des mots comme{" "}
                <code className="rounded bg-[#E7F8EF] px-1.5 py-0.5 font-mono text-xs font-medium text-[#126B3C]">
                  GUIDE
                </code>
                ,{" "}
                <code className="rounded bg-[#E7F8EF] px-1.5 py-0.5 font-mono text-xs font-medium text-[#126B3C]">
                  PROMO
                </code>{" "}
                ou{" "}
                <code className="rounded bg-[#E7F8EF] px-1.5 py-0.5 font-mono text-xs font-medium text-[#126B3C]">
                  LIEN
                </code>{" "}
                sur tous vos Reels et posts, ou sur une publication précise.
              </p>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-[#E6E4DF] pt-5">
                {["GUIDE", "PROMO", "PRESET", "LIEN"].map((kw) => (
                  <span
                    key={kw}
                    className="rounded-lg border border-[#25C16F]/25 bg-[#E7F8EF] px-2.5 py-1 font-mono text-xs font-semibold text-[#126B3C]"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Boutons interactifs (24 h) */}
          <Card className="group flex flex-col justify-between rounded-2xl border-[#E6E4DF] bg-white p-7 shadow-[0_1px_3px_rgba(17,19,21,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6D3CB] hover:shadow-[0_10px_28px_rgba(17,19,21,0.05)]">
            <CardContent className="p-0">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#6366F1]">
                <Clock className="h-5 w-5" />
              </div>

              <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-[#111315]">
                Boutons interactifs (24 h)
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#646A73]">
                Ouvrez la fenêtre de conversation officielle de 24 h avec un CTA cliquable
                dans le premier message, puis livrez vos liens, PDF ou offres en toute
                conformité.
              </p>

              <div className="mt-6 space-y-2 border-t border-[#E6E4DF] pt-5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-medium text-[#4F46E5]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6366F1]" />
                  Tunnel 24 h conforme Meta
                </div>
                <p className="text-xs text-[#646A73]">
                  Quick Reply → fenêtre ouverte → lien envoyé automatiquement.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Anti-spam & rotation */}
          <Card className="group flex flex-col justify-between rounded-2xl border-[#E6E4DF] bg-white p-7 shadow-[0_1px_3px_rgba(17,19,21,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6D3CB] hover:shadow-[0_10px_28px_rgba(17,19,21,0.05)]">
            <CardContent className="p-0">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6E4DF] bg-[#FAF9F6] text-[#111315]">
                <RefreshCw className="h-5 w-5" />
              </div>

              <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-[#111315]">
                Anti-spam &amp; rotation
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#646A73]">
                Variez automatiquement vos réponses publiques en commentaire pour booster
                l&apos;algorithme sans jamais spammer, avec protection anti-doublon stricte.
              </p>

              <div className="mt-6 space-y-1.5 border-t border-[#E6E4DF] pt-5">
                {[
                  "« C'est envoyé en DM ! »",
                  "« Regarde tes messages privés ! »",
                  "« Je viens de te l'envoyer ! »",
                ].map((line) => (
                  <p
                    key={line}
                    className="truncate rounded-lg bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#646A73]"
                  >
                    {line}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
