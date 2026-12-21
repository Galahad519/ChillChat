"use client";

import * as React from "react";
import { PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function DemoVideoButton() {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-12 rounded-full border-[#E6E4DF] bg-white px-6 text-sm font-medium text-[#111315] shadow-none transition-colors hover:bg-[#F3F1EC] hover:text-[#111315]"
        >
          <PlayCircle className="h-4 w-4 text-[#646A73]" />
          Voir la démo (1 min)
        </Button>
      </DialogTrigger>

      <DialogContent className="rounded-2xl border-[#E6E4DF] bg-white p-4 sm:max-w-4xl sm:p-6">
        <DialogHeader>
          <DialogTitle className="font-display text-lg font-bold text-[#111315]">
            Démo ChillChat
          </DialogTitle>
          <DialogDescription className="text-xs text-[#646A73] sm:text-sm">
            Découvrez comment configurer et déclencher un DM Instagram automatique en quelques instants.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-1 overflow-hidden rounded-xl border border-[#E6E4DF] bg-[#111315]">
          {open && (
            <video
              src="/demo.mp4"
              controls
              autoPlay
              playsInline
              preload="metadata"
              className="max-h-[72vh] w-full object-contain"
            >
              Votre navigateur ne supporte pas la lecture vidéo HTML5.
            </video>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
