import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoVideoButton } from "@/components/landing/demo-video-button";
import { HeroMockup } from "@/components/landing/hero-mockup";

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-14 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Column */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#25C16F]/25 bg-[#E7F8EF] px-3.5 py-1.5 text-xs font-semibold text-[#126B3C]">
            <span aria-hidden="true">⚡</span>
            <span>Automatisation officielle Meta</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.06] tracking-tight text-[#111315] sm:text-5xl lg:text-[54px]">
            Transformez vos commentaires Instagram en clients.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#646A73] sm:text-lg">
            Envoyez automatiquement un guide, un lien ou une promo en DM dès qu&apos;un
            utilisateur commente votre Reel ou publication. 100&nbsp;% conforme à
            l&apos;API Meta, installé en 3 minutes.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full bg-[#25C16F] px-6 text-sm font-semibold text-[#092214] shadow-[0_2px_10px_rgba(37,193,111,0.25)] transition-all hover:-translate-y-0.5 hover:bg-[#1FA85F]"
            >
              <Link href="/login">
                Lancer mon premier tunnel
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>

            <DemoVideoButton />
          </div>

          <p className="mt-5 text-xs font-medium text-[#646A73] sm:text-[13px]">
            Sans carte bancaire &nbsp;•&nbsp; API officielle Meta &nbsp;•&nbsp; Installation rapide
          </p>
        </div>

        {/* Right Column: Interactive Visual Mockup */}
        <div className="lg:col-span-6 lg:pl-4">
          <HeroMockup />
        </div>
      </div>
    </section>
  );
}
