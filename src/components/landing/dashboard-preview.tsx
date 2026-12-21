"use client";

import * as React from "react";
import { Check, FlaskConical, Plus } from "lucide-react";
import { ChillChatLogo } from "@/components/chillchat-logo";

interface DemoRule {
  id: string;
  keyword: string;
  mode: string;
  tunnel: "24h" | "1dm";
  publicReplies: string;
  scope: string;
  active: boolean;
}

const INITIAL_DEMO_RULES: DemoRule[] = [
  {
    id: "1",
    keyword: "GUIDE",
    mode: "Contient",
    tunnel: "24h",
    publicReplies: "Oui (4)",
    scope: "Tous les posts",
    active: true,
  },
  {
    id: "2",
    keyword: "PROMO",
    mode: "Contient",
    tunnel: "24h",
    publicReplies: "Oui (3)",
    scope: "Reel #180294...",
    active: true,
  },
  {
    id: "3",
    keyword: "PRESET",
    mode: "Exact",
    tunnel: "1dm",
    publicReplies: "Oui (5)",
    scope: "Tous les posts",
    active: true,
  },
];

const DEMO_LOGS = [
  {
    date: "14:22:08",
    comment: "Trop bien ce Reel, je veux le GUIDE !",
    user: "@sarah_crea",
    keyword: "GUIDE",
    action: "DM suivi 24h",
    status: "Envoyé",
  },
  {
    date: "14:21:54",
    comment: "C'est envoyé en DM !",
    user: "@sarah_crea",
    keyword: "GUIDE",
    action: "Réponse publique",
    status: "Envoyé",
  },
  {
    date: "14:21:52",
    comment: "Trop bien ce Reel, je veux le GUIDE !",
    user: "@sarah_crea",
    keyword: "GUIDE",
    action: "Private Reply",
    status: "Envoyé",
  },
  {
    date: "14:15:11",
    comment: "PROMO svp",
    user: "@lucas.studio",
    keyword: "PROMO",
    action: "Private Reply",
    status: "Envoyé",
  },
];

export function DashboardPreview() {
  const [activeTab, setActiveTab] = React.useState<"rules" | "logs">("rules");
  const [demoRules, setDemoRules] = React.useState<DemoRule[]>(INITIAL_DEMO_RULES);

  function toggleDemoRule(id: string) {
    setDemoRules((prev) =>
      prev.map((rule) => (rule.id === id ? { ...rule, active: !rule.active } : rule))
    );
  }

  const activeCount = demoRules.filter((r) => r.active).length;

  return (
    <section id="apercu" className="scroll-mt-16 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#25C16F]/25 bg-[#E7F8EF] px-3 py-1 text-xs font-semibold text-[#126B3C]">
            Aperçu du tableau de bord
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111315] sm:text-4xl">
            Une interface calme, claire et immédiate.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#646A73]">
            Gérez vos règles, activez ou mettez en pause un mot-clé d&apos;un seul clic et
            suivez chaque DM envoyé en temps réel.
          </p>
        </div>

        {/* Minimalist Browser Frame */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-[#E6E4DF] bg-white shadow-[0_14px_44px_rgba(17,19,21,0.06)]">
          {/* Browser Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4DF] bg-[#FAF9F6] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D9D6CE]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#D9D6CE]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#D9D6CE]" />
            </div>

            <div className="hidden rounded-full border border-[#E6E4DF] bg-white px-4 py-1 font-mono text-[11px] text-[#646A73] sm:block">
              app.chillchat.fr/dashboard
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#25C16F]/25 bg-[#E7F8EF] px-2.5 py-0.5 text-[11px] font-semibold text-[#126B3C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#25C16F]" />
              Webhook OK
            </span>
          </div>

          {/* App Header inside Browser */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E4DF] bg-white px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <ChillChatLogo size="sm" wordmarkClassName="text-[15px] text-[#111315]" />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DF] bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-medium text-[#111315]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#25C16F]" />
                Meta connecté
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4DF] bg-white px-3 py-1.5 text-xs font-medium text-[#111315]">
                <FlaskConical className="h-3.5 w-3.5 text-[#646A73]" />
                Simuler
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#25C16F] px-3.5 py-1.5 text-xs font-semibold text-[#092214]">
                <Plus className="h-3.5 w-3.5" />
                Nouvelle règle
              </span>
            </div>
          </div>

          {/* App Body */}
          <div className="bg-[#FAF9F6]/60 p-5 sm:p-6">
            {/* Tabs */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border border-[#E6E4DF] bg-white p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("rules")}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === "rules"
                      ? "bg-[#111315] text-white"
                      : "text-[#646A73] hover:text-[#111315]"
                  }`}
                >
                  <span>Règles</span>
                  <span
                    className={`font-mono text-[11px] ${
                      activeTab === "rules" ? "text-white/75" : "text-[#646A73]"
                    }`}
                  >
                    {activeCount}/{demoRules.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("logs")}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === "logs"
                      ? "bg-[#111315] text-white"
                      : "text-[#646A73] hover:text-[#111315]"
                  }`}
                >
                  <span>Historique</span>
                  <span
                    className={`font-mono text-[11px] ${
                      activeTab === "logs" ? "text-white/75" : "text-[#646A73]"
                    }`}
                  >
                    1 482
                  </span>
                </button>
              </div>

              <span className="hidden text-xs text-[#646A73] sm:inline">
                Aperçu interactif — cliquez sur les onglets ou les interrupteurs
              </span>
            </div>

            {/* Table Card */}
            <div className="overflow-x-auto rounded-xl border border-[#E6E4DF] bg-white">
              {activeTab === "rules" ? (
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E6E4DF] text-[11px] font-medium uppercase tracking-wider text-[#646A73]">
                      <th className="px-4 py-3">Mot-clé</th>
                      <th className="px-4 py-3">Tunnel</th>
                      <th className="px-4 py-3">Réponse publique</th>
                      <th className="px-4 py-3">Portée</th>
                      <th className="px-4 py-3 text-right">Actif</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E4DF]">
                    {demoRules.map((rule) => (
                      <tr
                        key={rule.id}
                        className={`transition-opacity ${rule.active ? "" : "opacity-55"}`}
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className="rounded-md border border-[#25C16F]/25 bg-[#E7F8EF] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#126B3C]">
                              {rule.keyword}
                            </span>
                            <span className="text-xs text-[#646A73]">{rule.mode}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          {rule.tunnel === "24h" ? (
                            <span className="inline-flex items-center rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-xs font-medium text-[#4F46E5]">
                              DM + Bouton 24 h
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-[#E6E4DF] bg-[#FAF9F6] px-2.5 py-0.5 text-xs font-medium text-[#646A73]">
                              1 DM
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-[#111315]">
                          {rule.publicReplies}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#646A73]">
                          {rule.scope}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={rule.active}
                            aria-label={`Activer la règle ${rule.keyword}`}
                            onClick={() => toggleDemoRule(rule.id)}
                            className={`inline-flex h-5 w-9 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                              rule.active ? "bg-[#25C16F]" : "bg-[#D9D6CE]"
                            }`}
                          >
                            <span
                              className={`h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                                rule.active ? "translate-x-4" : "translate-x-0"
                              }`}
                            />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E6E4DF] text-[11px] font-medium uppercase tracking-wider text-[#646A73]">
                      <th className="px-4 py-3">Heure</th>
                      <th className="px-4 py-3">Événement</th>
                      <th className="px-4 py-3">Mot-clé</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3 text-right">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E4DF]">
                    {DEMO_LOGS.map((item, idx) => (
                      <tr key={idx}>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[#646A73]">
                          {item.date}
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-xs font-medium text-[#111315]">
                            {item.comment}
                          </p>
                          <p className="font-mono text-[11px] text-[#646A73]">
                            {item.user}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-md bg-[#E7F8EF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#126B3C]">
                            {item.keyword}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#111315]">
                          {item.action}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F8EF] px-2.5 py-0.5 text-[11px] font-semibold text-[#126B3C]">
                            <Check className="h-3 w-3 text-[#25C16F]" />
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
