"use client";

import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface ExportButtonProps {
  set: {
    id: string;
    user_id: string;
    name: string;
    caption: string;
    hashtags: string[];
    plan: string;
  };
}

export function ExportButton({ set }: ExportButtonProps) {
  const supabase = createClient();
  const [exporting, setExporting] = useState(false);
  const { toast } = useToast();

  const handleExport = async () => {
    if (set.plan === "free") {
      toast({
        title: "Export is a Pro feature",
        description: "Upgrade to Pro to export .txt files",
        variant: "destructive",
      });
      return;
    }

    setExporting(true);
    try {
      const content = `ClipSet Export\n\nSet: ${set.name}\n\nCaption:\n${set.caption}\n\nHashtags:\n${set.hashtags.join(" ")}\n`;

      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${set.name.replace(/\s+/g, "_")}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Log usage log
      await supabase.from("usage_logs").insert({
        user_id: set.user_id,
        set_id: set.id,
        action: "export",
      });

      toast({ title: "Exported", description: ".txt download started" });
    } catch {
      toast({ title: "Export failed", variant: "destructive" });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Button
      onClick={handleExport}
      disabled={exporting || set.plan === "free"}
      variant="outline"
      className="w-full"
      size="sm"
    >
      {exporting
        ? "Exporting..."
        : set.plan === "free"
          ? "Export (Pro)"
          : "Export .txt"}
    </Button>
  );
}
