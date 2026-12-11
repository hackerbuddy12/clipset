"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SetList } from "@/components/sets/SetList";
import { UpgradePrompt } from "@/components/upgrade/UpgradePrompt";

type SetRow = {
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
};

export default function DashboardPage() {
  const supabase = createClient();
  const router = useRouter();
  const [sets, setSets] = useState<SetRow[]>([]);
  const [plan, setPlan] = useState<string>("free");
  const [loading, setLoading] = useState(true);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: setsData, error: setsError } = await supabase
        .from("sets")
        .select("*")
        .order("created_at", { ascending: false });
      if (!setsError) {
        setSets(setsData ?? []);
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("plan")
        .single();
      setPlan(profile?.plan ?? "free");
      setLoading(false);
    };
    load();
  }, [supabase]);

  if (loading) return null;

  const isFree = plan === "free";
  const atLimit = isFree && sets.length >= 3;

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">My Sets</h1>
        </div>
        {atLimit ? (
          <button
            onClick={() => setUpgradeOpen(true)}
            className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            Upgrade to Pro
          </button>
        ) : (
          <a
            href="/dashboard/sets/new"
            className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            + Create set
          </a>
        )}
      </div>

      {sets.length === 0 ? (
        <div className="border border-zinc-200 rounded-xl p-8 text-center bg-zinc-50">
          <h2 className="text-lg font-semibold text-zinc-900 mb-2">
            Create your first set
          </h2>
          <p className="text-zinc-500 mb-6">
            Save named hashtag + caption sets and copy them in one tap.
          </p>
          <a
            href="/dashboard/sets/new"
            className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            Create your first set
          </a>
        </div>
      ) : (
        <SetList sets={sets} plan={plan} />
      )}

      <UpgradePrompt
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        onUpgrade={() => {
          setUpgradeOpen(false);
          router.push("/dashboard/settings");
        }}
      />
    </div>
  );
}
