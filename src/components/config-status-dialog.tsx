"use client";

import * as React from "react";
import { Check, CircleAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ConfigStatus } from "@/lib/config";

interface ConfigStatusIndicatorProps {
  status: ConfigStatus;
}

export function ConfigStatusIndicator({ status }: ConfigStatusIndicatorProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className={
            status.metaReady
              ? "inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#E7F8EF] px-2.5 py-1 text-xs font-semibold text-[#15803D] transition-colors hover:bg-[#D9F4E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25C16F]"
              : "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E6E4DF] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#646A73] transition-colors hover:bg-[#F1F0EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25C16F]"
          }
          title="Vérifier les variables d'environnement Meta"
        >
          <span
            className={
              status.metaReady
                ? "h-2 w-2 rounded-full bg-[#25C16F]"
                : "h-2 w-2 rounded-full border border-[#646A73] bg-transparent"
            }
          />
          <span>{status.metaReady ? "Webhook OK" : "Webhook incomplet"}</span>
        </button>
      </DialogTrigger>

      <DialogContent className="rounded-2xl border-[#E6E4DF] bg-white sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle className="font-display text-[#111315]">
            Variables Meta API
          </DialogTitle>
          <DialogDescription className="text-[#646A73]">
            État de la configuration serveur ({status.configuredCount}/{status.totalMetaCount} variables Meta définies). Les valeurs ne sont jamais exposées au navigateur.
          </DialogDescription>
        </DialogHeader>

        <div className="divide-y divide-[#E6E4DF] rounded-xl border border-[#E6E4DF] bg-[#FAF9F6]/50">
          {status.variables.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-medium text-[#111315]">
                  {item.key}
                </p>
                <p className="text-[11px] text-[#646A73]">{item.label}</p>
              </div>
              {item.configured ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E7F8EF] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                  <Check className="h-3 w-3 text-[#25C16F]" />
                  Définie
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-[#D5D2CA] bg-white px-2.5 py-0.5 text-[11px] text-[#646A73]">
                  <CircleAlert className="h-3 w-3" />
                  Manquante
                </span>
              )}
            </div>
          ))}
        </div>

        <p className="text-[11px] text-[#646A73]">
          Webhook public :{" "}
          <code className="rounded bg-[#E7F8EF] px-1.5 py-0.5 font-mono text-[#15803D]">
            /api/webhook
          </code>{" "}
          (abonnements{" "}
          <code className="rounded bg-[#FAF9F6] px-1 py-0.5 font-mono text-[#111315]">
            comments
          </code>{" "}
          +{" "}
          <code className="rounded bg-[#FAF9F6] px-1 py-0.5 font-mono text-[#111315]">
            messages
          </code>
          )
        </p>
      </DialogContent>
    </Dialog>
  );
}
