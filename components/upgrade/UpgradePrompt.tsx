"use client";

import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface UpgradePromptProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpgrade: () => void;
}

export function UpgradePrompt({ open, onOpenChange, onUpgrade }: UpgradePromptProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <h3 className="text-lg font-semibold text-zinc-900 mb-2">
        Upgrade to Pro
      </h3>
      <p className="text-sm text-zinc-600 mb-6">
        This feature is Pro-only. Upgrade for unlimited sets, .txt export, and favorites.
      </p>
      <div className="flex items-center gap-3">
        <Button onClick={() => { onOpenChange(false); onUpgrade(); }} className="flex-1">
          Upgrade to Pro
        </Button>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Not now
        </Button>
      </div>
    </Dialog>
  );
}
