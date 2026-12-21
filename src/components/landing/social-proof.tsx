const STUDIOS = [
  { name: "Studio K", style: "font-display font-bold tracking-tight" },
  { name: "Bloom Media", style: "font-display font-semibold tracking-normal" },
  { name: "LEVEL UP", style: "font-display font-extrabold tracking-[0.14em] text-sm" },
  { name: "Neo Agency", style: "font-display font-semibold tracking-tight" },
  { name: "vibe.", style: "font-display font-bold tracking-tight text-xl" },
];

export function SocialProof() {
  return (
    <section
      aria-label="Créateurs et studios utilisateurs"
      className="border-y border-[#E6E4DF] bg-white py-9"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-medium uppercase tracking-[0.14em] text-[#646A73]">
          Pensé pour les créateurs, studios et marques qui préfèrent la clarté
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 sm:gap-x-14">
          {STUDIOS.map((studio) => (
            <span
              key={studio.name}
              className={`select-none text-lg text-[#111315]/55 transition-colors hover:text-[#111315] ${studio.style}`}
            >
              {studio.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
