"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";
import { Session } from "@supabase/supabase-js";

interface SupabaseProviderProps {
  children: React.ReactNode;
}

export function SupabaseProvider({ children }: SupabaseProviderProps) {
  const [supabase] = useState(() =>
    createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  );

  const [session, setSession] = useState<Session | null>(null);

  return <>{children}</>;
}

export const Providers = SupabaseProvider;
