"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toast";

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

export function useSets() {
  const [sets, setSets] = useState<SetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchSets = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("sets")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Failed to load sets", variant: "destructive" });
      return;
    }
    setSets(data ?? []);
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchSets();
  }, [fetchSets]);

  const createSet = useCallback(
    async (set: Omit<SetRow, "id" | "user_id" | "created_at" | "updated_at">) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("sets")
        .insert(set)
        .select()
        .single();
      if (error) {
        toast({ title: "Failed to create set", variant: "destructive" });
        return null;
      }
      setSets((prev) => [data, ...prev]);
      return data;
    },
    [toast]
  );

  const updateSet = useCallback(
    async (id: string, updates: Partial<SetRow>) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("sets")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) {
        toast({ title: "Failed to update set", variant: "destructive" });
        return null;
      }
      setSets((prev) => prev.map((s) => (s.id === id ? data : s)));
      return data;
    },
    [toast]
  );

  const deleteSet = useCallback(async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from("sets").delete().eq("id", id);
    if (error) {
      toast({ title: "Failed to delete set", variant: "destructive" });
      return false;
    }
    setSets((prev) => prev.filter((s) => s.id !== id));
    return true;
  }, [toast]);

  const toggleFavorite = useCallback(async (id: string, current: boolean) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("sets")
      .update({ is_favorite: !current })
      .eq("id", id);
    if (error) {
      toast({ title: "Failed to update favorite", variant: "destructive" });
      return false;
    }
    setSets((prev) => prev.map((s) => (s.id === id ? { ...s, is_favorite: !current } : s)));
    return true;
  }, [toast]);

  return { sets, loading, createSet, updateSet, deleteSet, toggleFavorite, refetch: fetchSets };
}
