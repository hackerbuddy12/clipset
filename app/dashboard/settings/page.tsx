"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  const supabase = createClient();
  const [plan, setPlan] = useState<string>("free");
  const [email, setEmail] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setEmail(user.email ?? "");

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

  const handleUpgrade = () => {
    // MVP: manual upgrade — user emails admin, admin flips plan in Supabase
    window.location.href = "/pricing";
  };

  return (
    <div className="max-w-lg mx-auto pb-12">
      <h1 className="text-2xl font-bold text-zinc-900 mb-6">Settings</h1>

      <div className="border border-zinc-200 rounded-xl p-6 mb-6">
        <h2 className="text-lg font-bold text-zinc-900 mb-4">Account</h2>
        <div className="flex items-center gap-4 mb-4">
          <span className="text-sm text-zinc-600">Email</span>
          <span className="text-sm font-medium text-zinc-900 truncate">
            {email}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-600">Plan</span>
          <span className={`text-sm font-medium ${
            plan === "pro" ? "text-green-600" : "text-zinc-900"
          }`}>
            {plan === "pro" ? "Pro" : "Free"}
          </span>
        </div>
      </div>

      <div className="border border-zinc-200 rounded-xl p-6">
        <h2 className="text-lg font-bold text-zinc-900 mb-4">Subscription</h2>
        {plan === "pro" ? (
          <div className="text-sm text-zinc-600">
            You&rsquo;re on the Pro plan. Unlimited sets, .txt export, and
            favorites are unlocked.
          </div>
        ) : (
          <>
            <p className="text-sm text-zinc-600 mb-4">
              Free tier: up to 3 sets. Upgrade for unlimited sets, .txt export,
              and favorites.
            </p>
            <Button onClick={handleUpgrade} className="w-full">
              Upgrade to Pro — $9/month
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
