import { Link2, MessageSquareText, Zap } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Connectez votre compte",
    description:
      "Reliez votre compte Instagram Professionnel via l'API officielle de Meta. Zéro mot de passe Instagram partagé, 100 % officiel.",
    icon: Link2,
  },
  {
    number: "02",
    title: "Choisissez un mot-clé",
    description:
      "Définissez votre mot-clé déclencheur (ex. GUIDE ou PROMO), rédigez votre DM avec le bouton 24 h et testez-le via l'aperçu en direct.",
    icon: MessageSquareText,
  },
  {
    number: "03",
    title: "ChillChat s'occupe du reste",
    description:
      "Dès qu'un utilisateur commente votre Reel ou publication, il reçoit son DM et sa réponse publique en quelques secondes — 24 h/24.",
    icon: Zap,
  },
];

export function HowItWorks() {
  return (
    <section
      id="comment-ca-marche"
      className="scroll-mt-16 border-y border-[#E6E4DF] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#E6E4DF] bg-[#FAF9F6] px-3 py-1 text-xs font-semibold text-[#646A73]">
            Comment ça marche
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111315] sm:text-4xl">
            En ligne en 3 minutes chrono.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#646A73]">
            Pas besoin d&apos;être développeur ni de suivre un tutoriel de deux heures.
          </p>
        </div>

        <div className="relative mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Subtle connecting line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[16%] right-[16%] top-11 hidden h-px bg-[#E6E4DF] md:block"
          />

          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative flex flex-col rounded-2xl border border-[#E6E4DF] bg-[#FAF9F6] p-7 transition-colors duration-200 hover:border-[#D6D3CB]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E6E4DF] bg-white font-mono text-xs font-semibold text-[#111315]">
                    {step.number}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E7F8EF] text-[#126B3C]">
                    <Icon className="h-4 w-4 text-[#25C16F]" />
                  </div>
                </div>

                <h3 className="mt-6 font-display text-lg font-semibold tracking-tight text-[#111315]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#646A73]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
