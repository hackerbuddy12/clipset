import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { SetDetailView } from "@/components/sets/SetDetailView";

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

export default async function SetDetailPage({
  params,
}: {
  params: Promise<{ setId: string }>;
}) {
  const supabase = await createServer();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { setId } = await params;

  const { data: set, error } = await supabase
    .from("sets")
    .select("*")
    .eq("id", setId)
    .eq("user_id", user.id)
    .single();

  if (error || !set) redirect("/dashboard");

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .single();

  return (
    <SetDetailView
      set={{ ...set, plan: profile?.plan ?? "free" }}
    />
  );
}
