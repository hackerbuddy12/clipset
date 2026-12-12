"use client";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SignUpPage() {
  const supabase = createClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      alert(error.message);
      return;
    }

    // Create profile row (plan = 'free') after sign-up resolves
    if (data.user) {
      const { error: profileError } = await supabase
        .from("profiles")
        .insert({ id: data.user.id, plan: "free" });
      if (profileError) {
        alert("Account created, but profile setup failed: " + profileError.message);
        return;
      }
    }

    alert(
      "Account created. Please check your email to confirm, then sign in."
    );
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white p-6 rounded-xl shadow-sm border border-zinc-200"
      >
        <h1 className="text-2xl font-bold mb-6">Create account</h1>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Email
            </label>
            <Input
              type="email"
              required
              className="mt-1 block w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Password
            </label>
            <Input
              type="password"
              required
              className="mt-1 block w-full"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating..." : "Create account"}
          </Button>
        </div>
        <p className="mt-4 text-sm text-center text-zinc-600">
          Already have an account?{" "}
          <a href="/login" className="font-medium text-zinc-900">
            Sign in
          </a>
        </p>
      </form>
    </div>
  );
}
