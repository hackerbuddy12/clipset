import { useState, useCallback } from "react";
import { useToast } from "@/components/ui/toast";

export function useClipboard() {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copy = useCallback(
    async (text: string, title = "Copied!") => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
        toast({
          title,
          description: "Paste into TikTok, Reels, or Shorts",
        });
        return true;
      } catch (err) {
        console.error("Clipboard copy failed:", err);
        toast({
          title: "Copy failed",
          description: "Clipboard access denied — copy manually",
          variant: "destructive",
        });
        return false;
      }
    },
    [toast]
  );

  return { copy, copied };
}
