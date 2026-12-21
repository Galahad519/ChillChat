"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ChillChatLogo } from "@/components/chillchat-logo";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "#fonctionnalites", label: "Fonctionnalités" },
  { href: "#comment-ca-marche", label: "Comment ça marche" },
  { href: "#tarifs", label: "Tarifs" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E6E4DF] bg-[#FAF9F6]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25C16F] focus-visible:ring-offset-2 rounded-md"
        >
          <ChillChatLogo
            size="md"
            wordmarkClassName="text-[17px] font-bold tracking-tight text-[#111315]"
          />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#646A73] transition-colors hover:text-[#111315]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 rounded-full border-[#E6E4DF] bg-white px-4 text-sm font-medium text-[#111315] shadow-none hover:bg-[#F3F1EC] hover:text-[#111315]"
          >
            <Link href="/login">Connexion</Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="h-9 rounded-full bg-[#25C16F] px-4 text-sm font-semibold text-[#092214] shadow-none transition-colors hover:bg-[#1FA85F]"
          >
            <Link href="/login">Essayer gratuitement</Link>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E4DF] bg-white text-[#111315] md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E6E4DF] bg-[#FAF9F6] px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1 text-sm font-medium text-[#646A73] transition-colors hover:text-[#111315]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-[#E6E4DF] pt-4">
            <Button
              asChild
              variant="outline"
              className="w-full rounded-full border-[#E6E4DF] bg-white text-[#111315] shadow-none hover:bg-[#F3F1EC]"
            >
              <Link href="/login">Connexion</Link>
            </Button>
            <Button
              asChild
              className="w-full rounded-full bg-[#25C16F] font-semibold text-[#092214] shadow-none hover:bg-[#1FA85F]"
            >
              <Link href="/login">Essayer gratuitement</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
