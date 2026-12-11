"use client";

import { CopyButton } from "@/components/sets/CopyButton";
import { ExportButton } from "@/components/sets/ExportButton";

export interface SetRow {
  id: string;
  user_id: string;
  name: string;
  caption: string;
  hashtags: string[];
  platforms: string[];
  is_favorite: boolean;
  last_used_at: string | null;
  created_at: string;
  updated_at: string;
  plan?: string;
}

interface SetCardProps {
  set: SetRow;
}

export function SetCard({ set }: SetCardProps) {
  const hashtagPreview = set.hashtags.slice(0, 3).join(" ");
  const moreCount = set.hashtags.length - 3;
  const lastUsed = set.last_used_at
    ? new Date(set.last_used_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <div className="border border-zinc-200 rounded-xl p-4 mb-3 hover:border-zinc-300 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-zinc-900">{set.name}</h3>
        {set.is_favorite && (
          <span className="text-yellow-500" title="Favorite set">
            ★
          </span>
        )}
      </div>
      <p className="text-sm text-zinc-500 mb-3">
        {set.caption || "No caption"}
      </p>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
          Hashtags
        </span>
        <span className="text-sm text-zinc-700">{hashtagPreview}</span>
        {moreCount > 0 && (
          <span className="text-xs text-zinc-400">+{moreCount} more</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
          Platforms
        </span>
        {set.platforms.map((p) => (
          <span
            key={p}
            className="text-xs px-2 py-1 rounded bg-zinc-100 text-zinc-700"
          >
            {p}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>{lastUsed ? `Last used ${lastUsed}` : "Never used"}</span>
        <span>
          {new Date(set.created_at).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          })}
        </span>
      </div>
      <CopyButton set={set} />
      <ExportButton set={{ ...set, plan: set.plan ?? "free" }} />
    </div>
  );
}
