"use client";

import { SetCard, type SetRow } from "@/components/sets/SetCard";

interface SetListProps {
  sets: SetRow[];
  plan: string;
}

export function SetList({ sets, plan }: SetListProps) {
  return (
    <div className="space-y-0">
      {sets.map((s) => (
        <SetCard key={s.id} set={{ ...s, plan }} />
      ))}
    </div>
  );
}
