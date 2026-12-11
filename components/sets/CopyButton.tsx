"use client";

import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface CopyButtonProps {
  set: {
    id: string;
    user_id: string;
    caption: string;
    hashtags: string[];
    name: string;
  };
}

export function CopyButton({ set }: CopyButtonProps) {
  const supabase = createClient();
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    const text = `${set.caption}\n\n${set.hashtags.join(" ")}`.trim();

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);

      // Log usage log
      await supabase.from("usage_logs").insert({
        user_id: set.user_id,
        set_id: set.id,
        action: "copy",
      });

      // Update last_used_at
      await supabase
        .from("sets")
        .update({ last_used_at: new Date().toISOString() })
        .eq("id", set.id);

      toast({
        title: "Copied to clipboard",
        description: "Paste into TikTok, Reels, or Shorts",
      });
    } catch {
      toast({
        title: "Copy failed",
        description: "Clipboard access denied — copy manually",
        variant: "destructive",
      });
    }
  };

  return (
    <Button
      onClick={handleCopy}
      disabled={copied}
      className="w-full"
      size="sm"
    >
      {copied ? "✓ Copied!" : "Copy to clipboard"}
    </Button>
  );
}
