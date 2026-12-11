"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PLATFORMS = ["tiktok", "reels", "shorts", "all"] as const;

interface SetFormProps {
  initialData?: {
    name: string;
    caption: string;
    hashtags: string[];
    platforms: string[];
  };
}

export function SetForm({ initialData }: SetFormProps = {}) {
  const supabase = createClient();
  const router = useRouter();

  const [name, setName] = useState(initialData?.name ?? "");
  const [caption, setCaption] = useState(initialData?.caption ?? "");
  const [hashtagsInput, setHashtagsInput] = useState(
    initialData?.hashtags.join(", ") ?? ""
  );
  const [platforms, setPlatforms] = useState<Set<string>>(
    new Set(initialData?.platforms ?? ["all"])
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [plan, setPlan] = useState("free");
  const [setCount, setSetCount] = useState(0);

  useEffect(() => {
    const loadProfile = async () => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("plan")
        .single();
      setPlan(profile?.plan ?? "free");

      const { data: sets, error: setsError } = await supabase
        .from("sets")
        .select("id", { count: "exact" });
      if (!setsError) {
        setSetCount(sets?.length ?? 0);
      }
    };
    loadProfile();
  }, [supabase]);

  const handleTogglePlatform = (platform: string) => {
    const next = new Set(platforms);
    if (next.has(platform)) {
      next.delete(platform);
    } else {
      next.add(platform);
    }
    setPlatforms(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Set name is required.");
      return;
    }

    const hashtags = hashtagsInput
      .split(",")
      .map((h) => h.trim())
      .filter(Boolean);
    if (hashtags.length === 0) {
      setError("Add at least one hashtag.");
      return;
    }

    // Free-tier gating: max 3 sets
    if (plan === "free" && setCount >= 3 && !initialData) {
      setError("Free tier limited to 3 sets. Upgrade to Pro for unlimited sets.");
      return;
    }

    setLoading(true);

    const { error: insertError } = await supabase.from("sets").insert({
      name: name.trim(),
      caption,
      hashtags,
      platforms: Array.from(platforms),
    });

    setLoading(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    router.push("/dashboard");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-zinc-700 mb-1">
          Set name
        </label>
        <Input
          required
          className="mt-1 block w-full"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Travel TikTok Set"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 mb-1">
          Caption
        </label>
        <textarea
          className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
          rows={3}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Your caption..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 mb-1">
          Hashtags (comma-separated)
        </label>
        <Input
          required
          className="mt-1 block w-full"
          value={hashtagsInput}
          onChange={(e) => setHashtagsInput(e.target.value)}
          placeholder="travel, vlog, tiktok, #fyp"
        />
        <p className="mt-1 text-xs text-zinc-500">
          Separate hashtags with commas.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 mb-3">
          Platforms
        </label>
        <div className="flex flex-wrap gap-3">
          {PLATFORMS.map((p) => (
            <label
              key={p}
              className="flex items-center gap-2 text-sm cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={platforms.has(p)}
                onChange={() => handleTogglePlatform(p)}
                className="rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
              />
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </label>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {plan === "free" && setCount >= 3 && !initialData && (
        <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-700 mb-4">
          You&rsquo;ve reached the 3-set free-tier limit. Upgrade to Pro for
          unlimited sets.
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={loading} className="w-auto">
          {loading ? "Saving..." : "Save set"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/dashboard")}
          disabled={loading}
          className="w-auto"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
