"use client";

import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SetForm } from "@/components/sets/SetForm";
import { CopyButton } from "@/components/sets/CopyButton";
import { ExportButton } from "@/components/sets/ExportButton";
import { Button } from "@/components/ui/button";

export interface SetDetailViewProps {
  set: {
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
    plan: string;
  };
}

export function SetDetailView({ set }: SetDetailViewProps) {
  const supabase = createClient();
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  const handleDelete = async () => {
    if (
      !window.confirm(`Delete "${set.name}"? This cannot be undone.`)
    ) {
      return;
    }
    const { error } = await supabase
      .from("sets")
      .delete()
      .eq("id", set.id)
      .eq("user_id", set.user_id);
    if (error) {
      alert("Failed to delete set");
      return;
    }
    router.push("/dashboard");
  };

  return (
    <div className="max-w-lg mx-auto pb-12">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-zinc-900">{set.name}</h1>
        <a
          href="/dashboard"
          className="text-sm text-zinc-600 hover:text-zinc-900"
        >
          ← Back to sets
        </a>
      </div>

      {editing ? (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-zinc-900 mb-3">Edit Set</h2>
          <SetForm
            initialData={{
              name: set.name,
              caption: set.caption,
              hashtags: set.hashtags,
              platforms: set.platforms,
            }}
          />
          <Button
            variant="outline"
            onClick={() => setEditing(false)}
            className="mt-4"
          >
            Cancel
          </Button>
        </div>
      ) : (
        <div className="border border-zinc-200 rounded-xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-zinc-900 mb-2">
            Caption
          </h2>
          <p className="text-zinc-600 mb-4">{set.caption || "No caption"}</p>

          <h3 className="text-sm font-medium text-zinc-700 mb-1">
            Hashtags
          </h3>
          <p className="text-zinc-600 mb-4">{set.hashtags.join(" ")}</p>

          <div className="flex flex-wrap items-center gap-1.5 mb-6">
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

          <div className="grid grid-cols-2 gap-3 mb-6">
            <CopyButton
              set={{
                id: set.id,
                user_id: set.user_id,
                caption: set.caption,
                hashtags: set.hashtags,
                name: set.name,
              }}
            />
            <ExportButton
              set={{
                id: set.id,
                user_id: set.user_id,
                name: set.name,
                caption: set.caption,
                hashtags: set.hashtags,
                plan: set.plan,
              }}
            />
          </div>

          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => setEditing(true)}
              className="text-sm text-zinc-600 hover:text-zinc-900 flex items-center gap-1"
            >
              ✏️ Edit
            </button>
            <button
              onClick={handleDelete}
              className="text-sm text-red-600 hover:text-red-800 flex items-center gap-1"
            >
              🗑️ Delete
            </button>
          </div>

          <div className="text-xs text-zinc-400">
            Created{" "}
            {new Date(set.created_at).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>
      )}
    </div>
  );
}
