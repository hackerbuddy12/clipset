export default function PricingPage() {
  return (
    <div className="bg-zinc-50 pb-20">
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h2 className="text-3xl font-bold text-zinc-900 mb-4">Simple pricing</h2>
        <p className="text-zinc-600 mb-12">
          Free forever for up to 3 sets. Pro unlocks unlimited sets, .txt
          export, and favorites.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="border border-zinc-200 rounded-xl p-6 bg-white">
            <h3 className="text-lg font-bold text-zinc-900 mb-2">Free</h3>
            <div className="text-2xl font-bold text-zinc-900 mb-6">$0</div>
            <ul className="space-y-3 text-sm text-zinc-600 mb-8">
              <li className="flex items-center gap-2">
                <span className="text-zinc-400">✓</span> Up to 3 sets
              </li>
              <li className="flex items-center gap-2">
                <span className="text-zinc-400">✓</span> Copy to clipboard
              </li>
              <li className="flex items-center gap-2 text-zinc-400">
                <span>✗</span> .txt export
              </li>
              <li className="flex items-center gap-2 text-zinc-400">
                <span>✗</span> Favorite sets
              </li>
              <li className="flex items-center gap-2 text-zinc-400">
                <span>✗</span> Last used tracking
              </li>
            </ul>
            <button
              className="w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-50 transition-colors"
            >
              Get started
            </button>
          </div>

          <div className="border border-zinc-200 rounded-xl p-6 bg-zinc-900 relative overflow-hidden">
            <div className="absolute top-0 right-0 px-4 py-1 bg-zinc-600 text-white text-xs font-semibold rounded-bl-md">
              Most popular
            </div>
            <h3 className="text-lg font-bold text-zinc-100 mb-2">Pro</h3>
            <div className="text-2xl font-bold text-zinc-100 mb-6">$9<span className="text-xs font-normal text-zinc-400">/month</span></div>
            <ul className="space-y-3 text-sm text-zinc-300 mb-8">
              <li className="flex items-center gap-2">
                <span className="text-zinc-400">✓</span> Unlimited sets
              </li>
              <li className="flex items-center gap-2">
                <span className="text-zinc-400">✓</span> Copy to clipboard
              </li>
              <li className="flex items-center gap-2">
                <span className="text-zinc-400">✓</span> .txt export
              </li>
              <li className="flex items-center gap-2">
                <span className="text-zinc-400">✓</span> Favorite sets
              </li>
              <li className="flex items-center gap-2">
                <span className="text-zinc-400">✓</span> Last used tracking
              </li>
            </ul>
            <button
              className="w-full rounded-md bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-200 transition-colors"
            >
              Upgrade to Pro
            </button>
          </div>
        </div>

        <p className="text-sm text-zinc-500">
          Upgrade is manual for MVP — email us and we&rsquo;ll flip your plan to
          Pro in Supabase.
        </p>
      </div>
    </div>
  );
}
