export default function Home() {
  return (
    <div className="bg-zinc-50">
      {/* Hero */}
      <section className="px-4 py-24 sm:py-32">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-zinc-900 sm:text-5xl mb-6 tracking-tight">
            Stop pasting hashtags from Notes
          </h1>
          <p className="text-lg text-zinc-600 mb-10 sm:text-xl">
            Save named hashtag + caption sets and copy them in one tap. Built for
            TikTok, Reels, and Shorts creators.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors sm:px-6 sm:py-2.5 sm:text-base"
            >
              Get started — free
            </a>
            <a
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-50 transition-colors sm:px-6 sm:py-2.5 sm:text-base"
            >
              Log in
            </a>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 py-20 border-y border-zinc-200 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-zinc-900 mb-10 text-center">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-zinc-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 text-zinc-900 font-bold text-xl">
                1
              </div>
              <h3 className="font-semibold text-zinc-900 mb-2">Create a set</h3>
              <p className="text-zinc-600 text-sm">
                Name your set, add a caption, and paste your hashtags.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-zinc-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 text-zinc-900 font-bold text-xl">
                2
              </div>
              <h3 className="font-semibold text-zinc-900 mb-2">Copy in one tap</h3>
              <p className="text-zinc-600 text-sm">
                Tap "Copy to clipboard" to get the full caption + hashtags.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-zinc-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 text-zinc-900 font-bold text-xl">
                3
              </div>
              <h3 className="font-semibold text-zinc-900 mb-2">Paste &amp; post</h3>
              <p className="text-zinc-600 text-sm">
                Paste directly into TikTok, Reels, or Shorts. Done in &lt;30s.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-zinc-900 mb-4">
            Free forever for up to 3 sets
          </h2>
          <p className="text-zinc-600 mb-8">
            Pro unlocks unlimited sets, .txt export, and favorites.
          </p>
          <a
            href="/pricing"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-50 transition-colors"
          >
            View pricing
          </a>
        </div>
      </section>
    </div>
  );
}
