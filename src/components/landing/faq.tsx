import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ_ITEMS = [
  {
    id: "meta-authorized",
    question: "Est-ce autorisé par Instagram / Meta ?",
    answer:
      "Oui, à 100 %. ChillChat utilise exclusivement l'API officielle Instagram Graph de Meta (webhooks officiels + endpoints Private Reply et Messaging). Aucune automatisation non officielle, aucun bot de navigateur et aucun risque de blocage lié au scraping.",
  },
  {
    id: "tunnel-24h",
    question: "Comment fonctionne le tunnel 24 h ?",
    answer:
      "Lorsqu'une personne commente votre mot-clé, ChillChat envoie un premier DM (Private Reply) contenant un bouton Quick Reply cliquable (ex. « Recevoir le guide »). Dès que l'utilisateur appuie sur ce bouton, Instagram ouvre officiellement la fenêtre de messagerie de 24 h et ChillChat lui livre instantanément votre message de suivi et votre lien.",
  },
  {
    id: "pro-account",
    question: "Faut-il un compte Instagram Professionnel ?",
    answer:
      "Oui, c'est une exigence de l'API officielle Meta. Passer en compte Créateur ou Entreprise sur Instagram est entièrement gratuit et se fait en moins d'une minute depuis les paramètres de votre application mobile.",
  },
  {
    id: "pause-rule",
    question: "Puis-je arrêter une règle à tout moment ?",
    answer:
      "Bien sûr. Chaque règle dispose d'un interrupteur actif/inactif directement dans le tableau de bord. Vous pouvez mettre en pause, modifier ou supprimer un mot-clé en un clic, avec effet immédiat et sans perdre votre historique.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center rounded-full border border-[#E6E4DF] bg-white px-3 py-1 text-xs font-semibold text-[#646A73]">
            Questions fréquentes
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111315] sm:text-4xl">
            Tout est clair avant de démarrer.
          </h2>
        </div>

        <div className="mt-12 rounded-2xl border border-[#E6E4DF] bg-white px-6 py-2 shadow-[0_1px_3px_rgba(17,19,21,0.03)] sm:px-8">
          <Accordion type="single" collapsible defaultValue="meta-authorized">
            {FAQ_ITEMS.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger className="font-display text-[15px] font-semibold sm:text-base">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
