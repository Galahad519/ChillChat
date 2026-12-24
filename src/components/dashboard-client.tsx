"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Check,
  Clock,
  Film,
  Filter,
  Home,
  LogOut,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react";
import { ChillChatLogo } from "@/components/chillchat-logo";
import { ConfigStatusIndicator } from "@/components/config-status-dialog";
import { RuleDialog, type SerializedRule } from "@/components/rule-dialog";
import { SimulateDialog } from "@/components/simulate-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import type { ConfigStatus } from "@/lib/config";
import { parseKeywords } from "@/lib/matcher";

export interface SerializedLog {
  id: string;
  commentId: string;
  mediaId: string | null;
  senderId: string | null;
  commentText: string | null;
  matchedKeyword: string | null;
  actionType: string;
  status: string;
  errorMessage: string | null;
  createdAt: string;
}

interface DashboardClientProps {
  initialRules: SerializedRule[];
  initialLogs: SerializedLog[];
  configStatus: ConfigStatus;
}

type NavSection = "dashboard" | "publications" | "stats";
type RuleFilter = "all" | "active" | "inactive" | "tunnel24h";

const FILTER_LABELS: Record<RuleFilter, string> = {
  all: "Toutes",
  active: "Actives",
  inactive: "Inactives",
  tunnel24h: "Avec tunnel 24h",
};

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

function hasTunnel24h(rule: SerializedRule): boolean {
  return Boolean(
    rule.buttonLabel?.trim() &&
      (rule.followUpMessage?.trim() || rule.followUpUrl?.trim())
  );
}

function formatScope(mediaId: string | null): string {
  if (!mediaId) return "Tous les posts";
  const shortId = mediaId.length > 8 ? mediaId.slice(-6) : mediaId;
  return `Reel #${shortId}`;
}

function formatActionType(actionType: string): string {
  switch (actionType) {
    case "private_reply":
      return "Private Reply";
    case "public_reply":
      return "Réponse publique";
    case "followup_dm":
      return "DM suivi 24h";
    default:
      return actionType;
  }
}

export function DashboardClient({
  initialRules,
  initialLogs,
  configStatus,
}: DashboardClientProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [navSection, setNavSection] = React.useState<NavSection>("dashboard");
  const [rules, setRules] = React.useState<SerializedRule[]>(initialRules);
  const [logs, setLogs] = React.useState<SerializedLog[]>(initialLogs);
  const [activeTab, setActiveTab] = React.useState("rules");

  const [searchQuery, setSearchQuery] = React.useState("");
  const [ruleFilter, setRuleFilter] = React.useState<RuleFilter>("all");
  const [filterMenuOpen, setFilterMenuOpen] = React.useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = React.useState(false);

  const [ruleDialogOpen, setRuleDialogOpen] = React.useState(false);
  const [editingRule, setEditingRule] = React.useState<SerializedRule | null>(null);
  const [deletingRule, setDeletingRule] = React.useState<SerializedRule | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const [simulateOpen, setSimulateOpen] = React.useState(false);
  const [togglingIds, setTogglingIds] = React.useState<Set<string>>(new Set());
  const [isRefreshingLogs, setIsRefreshingLogs] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const filterMenuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(event.target as Node)
      ) {
        setFilterMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setFilterMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const activeCount = React.useMemo(
    () => rules.filter((r) => r.isActive).length,
    [rules]
  );

  const filteredRules = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rules.filter((rule) => {
      if (ruleFilter === "active" && !rule.isActive) return false;
      if (ruleFilter === "inactive" && rule.isActive) return false;
      if (ruleFilter === "tunnel24h" && !hasTunnel24h(rule)) return false;

      if (!q) return true;
      return (
        rule.keyword.toLowerCase().includes(q) ||
        rule.dmMessage.toLowerCase().includes(q) ||
        (rule.buttonLabel?.toLowerCase().includes(q) ?? false) ||
        (rule.mediaId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [rules, searchQuery, ruleFilter]);

  const stats = React.useMemo(() => {
    const sent = logs.filter((l) => l.status === "sent").length;
    const errors = logs.filter((l) => l.status === "error").length;
    const privateReplies = logs.filter(
      (l) => l.actionType === "private_reply" && l.status === "sent"
    ).length;
    const followUps = logs.filter(
      (l) => l.actionType === "followup_dm" && l.status === "sent"
    ).length;
    const publicReplies = logs.filter(
      (l) => l.actionType === "public_reply" && l.status === "sent"
    ).length;
    const tunnelRules = rules.filter((r) => hasTunnel24h(r)).length;
    return { sent, errors, privateReplies, followUps, publicReplies, tunnelRules };
  }, [logs, rules]);

  const publicationGroups = React.useMemo(() => {
    const groups = new Map<string, SerializedRule[]>();
    for (const rule of rules) {
      const key = rule.mediaId?.trim() || "__ALL__";
      const list = groups.get(key) ?? [];
      list.push(rule);
      groups.set(key, list);
    }
    return Array.from(groups.entries());
  }, [rules]);

  function openCreateDialog() {
    setEditingRule(null);
    setRuleDialogOpen(true);
  }

  function openEditDialog(rule: SerializedRule) {
    setEditingRule(rule);
    setRuleDialogOpen(true);
  }

  function handleRuleSaved(saved: SerializedRule, isEdit: boolean) {
    setRules((prev) =>
      isEdit ? prev.map((r) => (r.id === saved.id ? saved : r)) : [saved, ...prev]
    );
    const kws = parseKeywords(saved.keyword);
    toast({
      title: isEdit ? "Règle mise à jour" : "Règle créée",
      description:
        kws.length > 1
          ? `Mots-clés « ${kws.join(", ")} » enregistrés.`
          : `Mot-clé « ${saved.keyword} » enregistré.`,
    });
  }

  async function handleToggleActive(rule: SerializedRule, nextState: boolean) {
    setTogglingIds((prev) => new Set(prev).add(rule.id));
    setRules((prev) =>
      prev.map((r) => (r.id === rule.id ? { ...r, isActive: nextState } : r))
    );

    try {
      const res = await fetch(`/api/rules/${rule.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextState }),
      });

      if (!res.ok) {
        throw new Error("Failed to toggle");
      }

      const kws = parseKeywords(rule.keyword);
      toast({
        title: nextState ? "Règle activée" : "Règle désactivée",
        description:
          kws.length > 1
            ? `Les mots-clés « ${kws.join(", ")} » sont maintenant ${nextState ? "actifs" : "inactifs"}.`
            : `Le mot-clé « ${rule.keyword} » est maintenant ${nextState ? "actif" : "inactif"}.`,
      });
    } catch {
      setRules((prev) =>
        prev.map((r) => (r.id === rule.id ? { ...r, isActive: !nextState } : r))
      );
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de modifier le statut de cette règle.",
      });
    } finally {
      setTogglingIds((prev) => {
        const copy = new Set(prev);
        copy.delete(rule.id);
        return copy;
      });
    }
  }

  async function confirmDeleteRule() {
    if (!deletingRule) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/rules/${deletingRule.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Delete failed");
      }

      const removedId = deletingRule.id;
      const removedKeywords = parseKeywords(deletingRule.keyword);
      setRules((prev) => prev.filter((r) => r.id !== removedId));
      setDeletingRule(null);
      toast({
        title: "Règle supprimée",
        description:
          removedKeywords.length > 1
            ? `Les mots-clés « ${removedKeywords.join(", ")} » ont été supprimés.`
            : `Le mot-clé « ${removedKeywords[0] ?? deletingRule.keyword} » a été supprimé.`,
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de supprimer la règle.",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  async function refreshLogs() {
    setIsRefreshingLogs(true);
    try {
      const res = await fetch("/api/logs", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load logs");
      const data = (await res.json()) as { logs: SerializedLog[] };
      setLogs(data.logs);
    } catch {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible d'actualiser l'historique.",
      });
    } finally {
      setIsRefreshingLogs(false);
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/");
      router.refresh();
    } catch {
      setIsLoggingOut(false);
    }
  }

  const hasActiveFilters = searchQuery.trim().length > 0 || ruleFilter !== "all";

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111315]">
      {/* Global Header (h-16, #FFFFFF, border-b #E6E4DF) */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E6E4DF] bg-white">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Logo + Webhook OK pill */}
          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25C16F]"
              title="Aller à la page d'accueil"
            >
              <ChillChatLogo
                size="md"
                wordmarkClassName="text-[17px] font-bold tracking-tight text-[#111315]"
              />
            </Link>
            <div className="hidden sm:block">
              <ConfigStatusIndicator status={configStatus} />
            </div>
          </div>

          {/* Center: Global Search + Navigation Links */}
          <div className="hidden flex-1 items-center justify-center gap-6 lg:flex">
            <div className="relative w-full max-w-[260px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#646A73]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (navSection !== "dashboard") setNavSection("dashboard");
                  if (activeTab !== "rules") setActiveTab("rules");
                }}
                placeholder="Rechercher une règle..."
                aria-label="Rechercher une règle"
                className="h-9 w-full rounded-xl border border-[#E6E4DF] bg-[#FAF9F6] pl-8 pr-3 text-xs text-[#111315] placeholder:text-[#646A73] transition-colors focus:border-[#25C16F] focus:bg-white focus:outline-none"
              />
            </div>

            <nav aria-label="Navigation tableau de bord" className="flex items-center gap-1">
              {(
                [
                  { id: "dashboard", label: "Dashboard" },
                  { id: "publications", label: "Publications" },
                  { id: "stats", label: "Statistiques" },
                ] as const
              ).map((item) => {
                const isActive = navSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setNavSection(item.id);
                      if (item.id === "stats") void refreshLogs();
                    }}
                    className={`cursor-pointer rounded-xl px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#FAF9F6] text-[#111315]"
                        : "text-[#646A73] hover:bg-[#FAF9F6]/70 hover:text-[#111315]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Simuler + Nouvelle règle + Profile Dropdown */}
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSimulateOpen(true)}
              className="h-9 rounded-xl border-[#E6E4DF] bg-white px-3 text-xs font-medium text-[#111315] shadow-none hover:bg-[#FAF9F6] hover:text-[#111315]"
            >
              <Play className="h-3 w-3 fill-current" />
              <span className="hidden sm:inline">Simuler</span>
            </Button>

            <Button
              size="sm"
              onClick={openCreateDialog}
              className="h-9 rounded-xl bg-[#111315] px-3.5 text-xs font-semibold text-white shadow-none hover:bg-[#111315]/90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Nouvelle règle</span>
            </Button>

            {/* Profile Popup Trigger */}
            <button
              type="button"
              onClick={() => setProfileDialogOpen(true)}
              title="Profil & Déconnexion"
              aria-label="Ouvrir le profil"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E6E4DF] bg-[#FAF9F6] text-[#111315] transition-colors hover:bg-[#F1F0EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25C16F]"
            >
              <User className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Nav Bar */}
      <div className="border-b border-[#E6E4DF] bg-white px-4 py-2 lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {(
              [
                { id: "dashboard", label: "Dashboard" },
                { id: "publications", label: "Publications" },
                { id: "stats", label: "Statistiques" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setNavSection(item.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  navSection === item.id
                    ? "bg-[#FAF9F6] text-[#111315]"
                    : "text-[#646A73]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="sm:hidden">
            <ConfigStatusIndicator status={configStatus} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        {navSection === "publications" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-xl font-bold tracking-tight text-[#111315]">
                  Publications &amp; portée des règles
                </h1>
                <p className="mt-1 text-sm text-[#646A73]">
                  Vue groupée de vos automatisations actives par portée (globale ou par Reel / post).
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setNavSection("dashboard")}
                className="rounded-xl border-[#E6E4DF] bg-white text-xs text-[#111315]"
              >
                Retour au Dashboard
              </Button>
            </div>

            {publicationGroups.length === 0 ? (
              <Card className="rounded-2xl border-[#E6E4DF] bg-white p-12 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <Film className="mx-auto h-7 w-7 text-[#646A73]" />
                <p className="mt-3 font-display text-sm font-semibold text-[#111315]">
                  Aucune publication ciblée
                </p>
                <p className="mt-1 text-xs text-[#646A73]">
                  Créez une règle pour tous vos posts ou indiquez un{" "}
                  <code className="font-mono">media_id</code> spécifique.
                </p>
                <Button
                  size="sm"
                  onClick={openCreateDialog}
                  className="mt-4 rounded-xl bg-[#111315] text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Nouvelle règle
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {publicationGroups.map(([scopeKey, scopedRules]) => (
                  <Card
                    key={scopeKey}
                    className="rounded-2xl border-[#E6E4DF] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-[#111315]">
                        <Film className="h-4 w-4 text-[#25C16F]" />
                        {scopeKey === "__ALL__"
                          ? "Tous les posts & Reels"
                          : formatScope(scopeKey)}
                      </span>
                      <span className="rounded-full bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] text-[#646A73]">
                        {scopedRules.length} règle{scopedRules.length > 1 ? "s" : ""}
                      </span>
                    </div>
                    {scopeKey !== "__ALL__" && (
                      <p className="mt-1 truncate font-mono text-[11px] text-[#646A73]">
                        media_id : {scopeKey}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {scopedRules.map((r) => {
                        const kws = parseKeywords(r.keyword);
                        const primary = kws[0] ?? r.keyword;
                        const extra = kws.length - 1;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            title={kws.join(", ")}
                            onClick={() => {
                              setNavSection("dashboard");
                              setActiveTab("rules");
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#E7F8EF] px-2.5 py-1 font-mono text-xs font-semibold uppercase text-[#15803D] transition-opacity hover:opacity-85"
                          >
                            <span>{primary}</span>
                            {extra > 0 && (
                              <span className="rounded bg-[#15803D]/15 px-1 text-[10px] font-bold">
                                +{extra}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : navSection === "stats" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-xl font-bold tracking-tight text-[#111315]">
                  Statistiques d&apos;activité
                </h1>
                <p className="mt-1 text-sm text-[#646A73]">
                  Synthèse en temps réel basée sur vos règles actives et les 50 derniers événements enregistrés.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={refreshLogs}
                  disabled={isRefreshingLogs}
                  className="rounded-xl border-[#E6E4DF] bg-white text-xs text-[#111315]"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isRefreshingLogs ? "animate-spin" : ""}`}
                  />
                  Actualiser
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setNavSection("dashboard")}
                  className="rounded-xl border-[#E6E4DF] bg-white text-xs text-[#111315]"
                >
                  Retour au Dashboard
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Actions envoyées",
                  value: stats.sent,
                  hint: `${stats.errors} erreur${stats.errors > 1 ? "s" : ""}`,
                  accent: "bg-[#E7F8EF] text-[#15803D]",
                },
                {
                  label: "Private Replies",
                  value: stats.privateReplies,
                  hint: "1er DM sur commentaire",
                  accent: "bg-[#E7F8EF] text-[#15803D]",
                },
                {
                  label: "DMs suivi 24h",
                  value: stats.followUps,
                  hint: `${stats.tunnelRules} règle${stats.tunnelRules > 1 ? "s" : ""} avec tunnel 24h`,
                  accent: "bg-[#EEF2FF] text-[#6366F1]",
                },
                {
                  label: "Réponses publiques",
                  value: stats.publicReplies,
                  hint: `${activeCount}/${rules.length} règles actives`,
                  accent: "bg-[#FAF9F6] text-[#111315]",
                },
              ].map((kpi) => (
                <Card
                  key={kpi.label}
                  className="rounded-2xl border-[#E6E4DF] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[#646A73]">{kpi.label}</p>
                    <span className={`rounded-lg p-1.5 ${kpi.accent}`}>
                      <BarChart3 className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-3xl font-bold tracking-tight text-[#111315]">
                    {kpi.value}
                  </p>
                  <p className="mt-1 text-xs text-[#646A73]">{kpi.hint}</p>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="min-w-0">
            <Tabs
              value={activeTab}
              onValueChange={(val) => {
                setActiveTab(val);
                if (val === "logs") {
                  void refreshLogs();
                }
              }}
            >
              {/* Underline Tabs */}
              <div className="border-b border-[#E6E4DF]">
                <TabsList className="h-auto gap-6 rounded-none bg-transparent p-0">
                  <TabsTrigger
                    value="rules"
                    className="relative gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 pb-3 pt-1 font-display text-sm font-semibold text-[#646A73] shadow-none transition-colors hover:text-[#111315] data-[state=active]:border-[#25C16F] data-[state=active]:bg-transparent data-[state=active]:text-[#111315] data-[state=active]:shadow-none"
                  >
                    <span>Règles</span>
                    <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#E7F8EF] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#15803D]">
                      {rules.length}
                    </span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="logs"
                    className="relative gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 pb-3 pt-1 font-display text-sm font-semibold text-[#646A73] shadow-none transition-colors hover:text-[#111315] data-[state=active]:border-[#25C16F] data-[state=active]:bg-transparent data-[state=active]:text-[#111315] data-[state=active]:shadow-none"
                  >
                    <span>Historique</span>
                    <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#F1F0EC] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#646A73]">
                      {logs.length}
                    </span>
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* RULES TAB */}
              <TabsContent value="rules" className="mt-5 space-y-4">
                {/* Toolbar under tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <h1 className="font-display text-lg font-bold tracking-tight text-[#111315]">
                      {activeCount} règle{activeCount > 1 ? "s" : ""} active
                      {activeCount > 1 ? "s" : ""}
                    </h1>
                    {hasActiveFilters && (
                      <span className="rounded-full border border-[#E6E4DF] bg-[#FAF9F6] px-2.5 py-0.5 text-xs text-[#646A73]">
                        {filteredRules.length} affichée
                        {filteredRules.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Compact Search */}
                    <div className="relative w-48 sm:w-56">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#646A73]" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Rechercher une règle..."
                        aria-label="Filtrer les règles par mot-clé ou message"
                        className="h-9 w-full rounded-xl border border-[#E6E4DF] bg-white pl-8 pr-7 text-xs text-[#111315] placeholder:text-[#646A73] transition-colors focus:border-[#25C16F] focus:outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          aria-label="Effacer la recherche"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#646A73] hover:text-[#111315]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Filter Dropdown Button */}
                    <div ref={filterMenuRef} className="relative">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setFilterMenuOpen((prev) => !prev)}
                        className={`h-9 rounded-xl border-[#E6E4DF] bg-white px-3 text-xs font-medium shadow-none hover:bg-[#FAF9F6] ${
                          ruleFilter !== "all"
                            ? "border-[#25C16F] text-[#15803D]"
                            : "text-[#111315]"
                        }`}
                      >
                        <Filter className="h-3.5 w-3.5" />
                        <span>
                          {ruleFilter === "all" ? "Filter" : FILTER_LABELS[ruleFilter]}
                        </span>
                      </Button>

                      {filterMenuOpen && (
                        <div className="absolute right-0 z-30 mt-2 w-48 overflow-hidden rounded-2xl border border-[#E6E4DF] bg-white p-1.5 shadow-[0_10px_30px_rgba(17,19,21,0.08)]">
                          {(
                            ["all", "active", "inactive", "tunnel24h"] as RuleFilter[]
                          ).map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => {
                                setRuleFilter(option);
                                setFilterMenuOpen(false);
                              }}
                              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                                ruleFilter === option
                                  ? "bg-[#E7F8EF] text-[#15803D]"
                                  : "text-[#111315] hover:bg-[#FAF9F6]"
                              }`}
                            >
                              <span>{FILTER_LABELS[option]}</span>
                              {ruleFilter === option && (
                                <Check className="h-3.5 w-3.5 text-[#25C16F]" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Rules Table Card */}
                <Card className="overflow-hidden rounded-2xl border-[#E6E4DF] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  {rules.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                      <p className="font-display text-base font-semibold text-[#111315]">
                        Aucune règle configurée
                      </p>
                      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#646A73]">
                        Créez votre première règle mot-clé pour envoyer automatiquement un
                        Private Reply (avec tunnel 24h et réponse publique optionnels).
                      </p>
                      <Button
                        size="sm"
                        onClick={openCreateDialog}
                        className="mt-5 h-9 rounded-xl bg-[#111315] px-4 text-xs font-semibold text-white hover:bg-[#111315]/90"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Nouvelle règle
                      </Button>
                    </div>
                  ) : filteredRules.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                      <p className="font-display text-sm font-semibold text-[#111315]">
                        Aucune règle ne correspond à votre recherche
                      </p>
                      <p className="mt-1 text-xs text-[#646A73]">
                        Essayez un autre mot-clé ou réinitialisez les filtres actifs.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSearchQuery("");
                          setRuleFilter("all");
                        }}
                        className="mt-4 rounded-xl border-[#E6E4DF] bg-white text-xs text-[#111315]"
                      >
                        Réinitialiser les filtres
                      </Button>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow className="border-b border-[#E6E4DF] bg-[#FAF9F6]/60 hover:bg-[#FAF9F6]/60">
                          <TableHead className="w-[210px] text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Mots-clés
                          </TableHead>
                          <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Premier DM (Private Reply)
                          </TableHead>
                          <TableHead className="w-[185px] text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Tunnel 24h
                          </TableHead>
                          <TableHead className="w-[140px] text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Portée
                          </TableHead>
                          <TableHead className="w-[82px] text-center text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Statut
                          </TableHead>
                          <TableHead className="w-[90px] text-right text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="divide-y divide-[#E6E4DF]">
                        {filteredRules.map((rule) => {
                          const tunnel24h = hasTunnel24h(rule);
                          const ruleKeywords = parseKeywords(rule.keyword);
                          const visibleKeywords = ruleKeywords.slice(0, 4);
                          const hiddenCount = ruleKeywords.length - visibleKeywords.length;

                          return (
                            <TableRow
                              key={rule.id}
                              className={`border-b-[#E6E4DF] bg-white transition-colors hover:bg-[#FAF9F6]/70 ${
                                !rule.isActive ? "opacity-60" : ""
                              }`}
                            >
                              {/* Mots-clés */}
                              <TableCell className="align-top py-4">
                                <div className="flex flex-col items-start gap-1.5">
                                  <div
                                    className="flex flex-wrap items-center gap-1"
                                    title={
                                      ruleKeywords.length > 1
                                        ? ruleKeywords.join(", ")
                                        : undefined
                                    }
                                  >
                                    {visibleKeywords.map((kw) => (
                                      <span
                                        key={kw}
                                        className="inline-flex max-w-[180px] truncate rounded-md bg-[#E7F8EF] px-2 py-0.5 font-mono text-xs font-semibold uppercase text-[#15803D]"
                                      >
                                        {kw}
                                      </span>
                                    ))}
                                    {hiddenCount > 0 && (
                                      <span className="inline-flex rounded-md border border-[#25C16F]/30 bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#15803D]">
                                        +{hiddenCount}
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[11px] text-[#646A73]">
                                    {rule.matchMode === "exact" ? "Exact" : "Contient"}
                                    {ruleKeywords.length > 1 &&
                                      ` · ${ruleKeywords.length} variantes`}
                                  </span>
                                </div>
                              </TableCell>

                              {/* Premier DM */}
                              <TableCell className="max-w-[360px] align-top py-4">
                                <p className="line-clamp-3 whitespace-pre-wrap text-[13px] leading-relaxed text-[#111315]">
                                  {rule.dmMessage}
                                </p>
                              </TableCell>

                              {/* Tunnel 24h */}
                              <TableCell className="align-top py-4">
                                {tunnel24h ? (
                                  <div className="flex flex-col items-start gap-1">
                                    <span className="inline-flex max-w-[175px] truncate rounded-md bg-[#EEF2FF] px-2.5 py-1 text-xs font-medium text-[#6366F1]">
                                      Bouton + {rule.buttonLabel}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6366F1]">
                                      <Clock className="h-3 w-3" />
                                      24h
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-xs text-[#646A73]">
                                    Direct (sans bouton)
                                  </span>
                                )}
                              </TableCell>

                              {/* Portée */}
                              <TableCell className="align-top py-4">
                                {rule.mediaId ? (
                                  <span
                                    className="inline-block max-w-[130px] truncate rounded-md border border-[#E6E4DF] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] text-[#111315]"
                                    title={rule.mediaId}
                                  >
                                    {formatScope(rule.mediaId)}
                                  </span>
                                ) : (
                                  <span className="text-xs text-[#646A73]">
                                    Tous les posts
                                  </span>
                                )}
                              </TableCell>

                              {/* Statut Switch */}
                              <TableCell className="align-top py-4 text-center">
                                <div className="inline-flex justify-center pt-0.5">
                                  <Switch
                                    checked={rule.isActive}
                                    disabled={togglingIds.has(rule.id)}
                                    onCheckedChange={(checked) =>
                                      handleToggleActive(rule, checked)
                                    }
                                    aria-label={`Activer la règle ${rule.keyword}`}
                                  />
                                </div>
                              </TableCell>

                              {/* Actions */}
                              <TableCell className="align-top py-3.5 text-right">
                                <div className="inline-flex items-center justify-end gap-0.5">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => openEditDialog(rule)}
                                    title="Modifier"
                                    aria-label={`Modifier ${rule.keyword}`}
                                    className="h-8 w-8 rounded-lg text-[#646A73] hover:bg-[#F1F0EC] hover:text-[#111315]"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setDeletingRule(rule)}
                                    title="Supprimer"
                                    aria-label={`Supprimer ${rule.keyword}`}
                                    className="h-8 w-8 rounded-lg text-[#646A73] hover:bg-[#F1F0EC] hover:text-[#111315]"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </Card>
              </TabsContent>

              {/* HISTORIQUE TAB */}
              <TabsContent value="logs" className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold tracking-tight text-[#111315]">
                    Derniers événements ({logs.length})
                  </h2>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={refreshLogs}
                    disabled={isRefreshingLogs}
                    className="h-9 rounded-xl border-[#E6E4DF] bg-white px-3 text-xs font-medium text-[#111315] shadow-none hover:bg-[#FAF9F6]"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isRefreshingLogs ? "animate-spin" : ""}`}
                    />
                    Actualiser
                  </Button>
                </div>

                <Card className="overflow-hidden rounded-2xl border-[#E6E4DF] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  {logs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                      <p className="font-display text-base font-semibold text-[#111315]">
                        Aucun événement enregistré
                      </p>
                      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#646A73]">
                        Les 50 derniers événements reçus par le webhook Meta (Private
                        Replies, réponses publiques et DMs de suivi 24h) apparaîtront ici.
                      </p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow className="border-b border-[#E6E4DF] bg-[#FAF9F6]/60 hover:bg-[#FAF9F6]/60">
                          <TableHead className="w-[130px] text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Date
                          </TableHead>
                          <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Commentaire reçu
                          </TableHead>
                          <TableHead className="w-[125px] text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Mot-clé
                          </TableHead>
                          <TableHead className="w-[145px] text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Action
                          </TableHead>
                          <TableHead className="w-[190px] text-[11px] font-semibold uppercase tracking-wider text-[#646A73]">
                            Statut
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="divide-y divide-[#E6E4DF]">
                        {logs.map((log) => (
                          <TableRow key={log.id} className="border-b-[#E6E4DF]">
                            <TableCell className="whitespace-nowrap py-3 font-mono text-[11px] tabular-nums text-[#646A73]">
                              {formatDateTime(log.createdAt)}
                            </TableCell>

                            <TableCell className="max-w-[280px] py-3">
                              <p
                                className="truncate text-xs font-medium text-[#111315]"
                                title={log.commentText ?? undefined}
                              >
                                {log.commentText || "—"}
                              </p>
                              <p className="mt-0.5 truncate font-mono text-[10px] text-[#646A73]">
                                {log.senderId ? `user:${log.senderId}` : "inconnu"}
                                {" · "}
                                {log.commentId}
                              </p>
                            </TableCell>

                            <TableCell className="py-3">
                              {log.matchedKeyword ? (
                                <span className="inline-flex rounded-md bg-[#E7F8EF] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[#15803D]">
                                  {log.matchedKeyword}
                                </span>
                              ) : (
                                <span className="text-xs text-[#646A73]">—</span>
                              )}
                            </TableCell>

                            <TableCell className="py-3">
                              {log.actionType === "followup_dm" ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-medium text-[#6366F1]">
                                  <Clock className="h-3 w-3" />
                                  DM suivi 24h
                                </span>
                              ) : (
                                <span className="text-xs text-[#111315]">
                                  {formatActionType(log.actionType)}
                                </span>
                              )}
                            </TableCell>

                            <TableCell className="py-3">
                              <div className="flex flex-col items-start gap-1">
                                {log.status === "sent" ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F8EF] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                                    <Check className="h-3 w-3 text-[#25C16F]" />
                                    Envoyé
                                  </span>
                                ) : log.status === "skipped" ? (
                                  <span className="inline-flex rounded-full bg-[#F1F0EC] px-2.5 py-0.5 text-[11px] font-medium text-[#646A73]">
                                    Ignoré
                                  </span>
                                ) : (
                                  <span className="inline-flex rounded-full border border-[#111315]/20 bg-[#FAF9F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#111315]">
                                    Erreur
                                  </span>
                                )}

                                {log.errorMessage && (
                                  <p
                                    className="line-clamp-2 text-[11px] text-[#646A73]"
                                    title={log.errorMessage}
                                  >
                                    {log.errorMessage}
                                  </p>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>

      {/* Create / Edit Rule Modal */}
      <RuleDialog
        open={ruleDialogOpen}
        onOpenChange={setRuleDialogOpen}
        editingRule={editingRule}
        onSaved={handleRuleSaved}
      />

      {/* Simulate Comment Modal */}
      <SimulateDialog open={simulateOpen} onOpenChange={setSimulateOpen} />

      {/* Profile Modal */}
      <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
        <DialogContent className="rounded-2xl border-[#E6E4DF] bg-white sm:max-w-[380px]">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E6E4DF] bg-[#FAF9F6] text-[#111315]">
                <User className="h-5 w-5" />
              </div>
              <div className="min-w-0 text-left">
                <DialogTitle className="font-display text-base font-bold text-[#111315]">
                  Administrateur
                </DialogTitle>
                <DialogDescription className="text-xs text-[#646A73]">
                  Session active • ChillChat V1
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="rounded-xl border border-[#E6E4DF] bg-[#FAF9F6] px-3.5 py-2.5">
              <p className="text-[11px] text-[#646A73]">Règles actives</p>
              <p className="mt-0.5 font-display text-lg font-bold text-[#111315]">
                {activeCount}/{rules.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E4DF] bg-[#FAF9F6] px-3.5 py-2.5">
              <p className="text-[11px] text-[#646A73]">Webhook Meta</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                <span
                  className={
                    configStatus.metaReady
                      ? "h-2 w-2 rounded-full bg-[#25C16F]"
                      : "h-2 w-2 rounded-full border border-[#646A73]"
                  }
                />
                {configStatus.metaReady ? "Webhook OK" : "Incomplet"}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <Button
              asChild
              variant="outline"
              onClick={() => setProfileDialogOpen(false)}
              className="h-10 w-full rounded-xl border-[#E6E4DF] bg-white text-xs font-medium text-[#111315] shadow-none hover:bg-[#FAF9F6]"
            >
              <Link href="/">
                <Home className="h-3.5 w-3.5 text-[#646A73]" />
                Retour à la page d&apos;accueil
              </Link>
            </Button>

            <Button
              type="button"
              onClick={() => {
                setProfileDialogOpen(false);
                void handleLogout();
              }}
              disabled={isLoggingOut}
              className="h-10 w-full rounded-xl bg-[#111315] text-xs font-semibold text-white hover:bg-[#111315]/90"
            >
              <LogOut className="h-3.5 w-3.5" />
              {isLoggingOut ? "Déconnexion..." : "Se déconnecter"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={Boolean(deletingRule)}
        onOpenChange={(open) => {
          if (!open) setDeletingRule(null);
        }}
      >
        <DialogContent className="rounded-2xl border-[#E6E4DF] bg-white sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="font-display text-[#111315]">
              Supprimer la règle ?
            </DialogTitle>
            <DialogDescription className="text-[#646A73]">
              {(() => {
                const kws = parseKeywords(deletingRule?.keyword);
                if (kws.length > 1) {
                  return (
                    <>
                      Les mots-clés{" "}
                      <span className="inline-flex flex-wrap gap-1 align-middle">
                        {kws.map((kw) => (
                          <strong
                            key={kw}
                            className="rounded bg-[#E7F8EF] px-1.5 py-0.5 font-mono uppercase text-[#15803D]"
                          >
                            {kw}
                          </strong>
                        ))}
                      </span>{" "}
                      ne déclencheront plus d&apos;automatisation. L&apos;historique existant est conservé.
                    </>
                  );
                }
                return (
                  <>
                    Le mot-clé{" "}
                    <strong className="rounded bg-[#E7F8EF] px-1.5 py-0.5 font-mono uppercase text-[#15803D]">
                      {deletingRule?.keyword}
                    </strong>{" "}
                    ne déclenchera plus d&apos;automatisation. L&apos;historique existant est conservé.
                  </>
                );
              })()}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-2">
            <Button
              variant="outline"
              onClick={() => setDeletingRule(null)}
              disabled={isDeleting}
              className="rounded-xl border-[#E6E4DF] bg-white text-[#111315]"
            >
              Annuler
            </Button>
            <Button
              onClick={confirmDeleteRule}
              disabled={isDeleting}
              className="rounded-xl bg-[#111315] text-white hover:bg-[#111315]/90"
            >
              {isDeleting ? "Suppression..." : "Supprimer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
