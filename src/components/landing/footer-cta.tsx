import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ChillChatLogo } from "@/components/chillchat-logo";
import { Button } from "@/components/ui/button";

export function FooterCta() {
  return (
    <>
      {/* Final Dark CTA Block */}
      <section className="pb-20 pt-4 sm:pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#111315] px-6 py-16 text-center sm:px-12 sm:py-20">
            {/* Subtle CC logo watermark (opacity-5) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/chillchat-logo.png"
                alt=""
                width={354}
                height={226}
                className="w-[420px] max-w-[85%] select-none invert brightness-200 opacity-[0.05]"
              />
            </div>

            <div className="relative mx-auto max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                Prêt à automatiser vos DMs sans le stress ?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/70">
                Lancez votre premier tunnel Comment-to-DM en 3 minutes et transformez
                chaque commentaire Instagram en vraie opportunité.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-full bg-[#25C16F] px-7 text-sm font-semibold text-[#092214] shadow-[0_4px_18px_rgba(37,193,111,0.3)] transition-all hover:-translate-y-0.5 hover:bg-[#1FA85F]"
                >
                  <Link href="/login">
                    Lancer mon premier tunnel
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimalist Footer */}
      <footer className="border-t border-[#E6E4DF] bg-[#FAF9F6] py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <Link href="/" className="inline-flex items-center">
                <ChillChatLogo
                  size="sm"
                  wordmarkClassName="text-[15px] font-bold text-[#111315]"
                />
              </Link>
              <p className="text-xs text-[#646A73]">
                Automatisation Comment-to-DM Instagram via l&apos;API officielle Meta.
              </p>
            </div>

            <nav
              aria-label="Liens de pied de page"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#646A73]"
            >
              <a href="#fonctionnalites" className="transition-colors hover:text-[#111315]">
                Fonctionnalités
              </a>
              <a href="#comment-ca-marche" className="transition-colors hover:text-[#111315]">
                Comment ça marche
              </a>
              <a href="#tarifs" className="transition-colors hover:text-[#111315]">
                Tarifs
              </a>
              <a href="#faq" className="transition-colors hover:text-[#111315]">
                FAQ
              </a>
              <Link href="/login" className="transition-colors hover:text-[#111315]">
                Connexion
              </Link>
            </nav>
          </div>

          <div className="mt-8 border-t border-[#E6E4DF] pt-6 text-xs text-[#646A73]">
            © {new Date().getFullYear()} ChillChat. Tous droits réservés.
          </div>
        </div>
      </footer>
    </>
  );
}
