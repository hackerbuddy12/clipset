import { SetForm } from "@/components/sets/SetForm";

export default function NewSetPage() {
  return (
    <div className="max-w-lg mx-auto pb-12">
      <h1 className="text-2xl font-bold text-zinc-900 mb-6">Create Set</h1>
      <SetForm />
    </div>
  );
}
