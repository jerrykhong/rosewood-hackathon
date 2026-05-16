export default function DemoPage() {
  const steps = [
    "Open the Rosewood Living Profile deck and start with the memory-ends-at-checkout thesis.",
    "Use Sarah Smith as the emotional anchor: first booking, first signals, profile begins to form.",
    "Show the Living Profile substrate: six attributes, sensitivity tags, and the twelve signal domains.",
    "Move from profile to workflow: checkout starts the durable relationship, not the end of the stay.",
    "Open the live Memory Console on Sarah Smith to prove restraint with sparse, source-grounded memory.",
    "Click Open the file, skip the wait, compose, voice brief, clear, and hand to the team.",
    "Switch to Elena Marquez for the live API path: checkout, opportunity, draft, voice, approval, dispatch.",
    "Run the sensitive-source demo and show the visible refusal before any guest-facing copy.",
    "End on the deck close: durable relationship, discretion engine, staff approval.",
    "Final line: Rosewood has A Sense of Place; guests deserve A Sense of Being Known."
  ];

  return (
    <main className="min-h-screen px-5 py-8 text-ivory">
      <div className="mx-auto max-w-5xl">
        <a className="text-sm text-linen hover:text-ivory" href="/">
          Back to dashboard
        </a>
        <div className="mt-6 rounded-lg border border-linen/15 bg-charcoal/80 p-6 shadow-console">
          <div className="text-xs uppercase tracking-[0.18em] text-brass">Judge Runbook</div>
          <h1 className="mt-2 text-4xl font-semibold">Rosewood Living Profile demo</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-linen/80">
            Lead with the pitch deck, then prove it in the Memory Console. Keep Sarah as the story guest and Elena as
            the live backend proof point.
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_320px]">
          <section className="rounded-lg border border-linen/15 bg-charcoal/70 p-5">
            <h2 className="mb-4 text-xl font-semibold">Walkthrough</h2>
            <div className="space-y-3">
              {steps.map((step, index) => (
                <div key={step} className="grid grid-cols-[34px_minmax(0,1fr)] gap-3 rounded-md bg-ivory/[0.04] p-3">
                  <div className="grid h-7 w-7 place-items-center rounded bg-brass text-sm font-bold text-obsidian">{index + 1}</div>
                  <div className="text-sm text-linen/85">{step}</div>
                </div>
              ))}
            </div>
          </section>
          <aside className="space-y-4">
            <div className="rounded-lg border border-linen/15 bg-charcoal/70 p-5">
              <h2 className="text-xl font-semibold">Pitch Deck</h2>
              <p className="mt-2 text-sm leading-6 text-linen/75">
                Open the Claude Design deck as the polished two-minute narrative surface.
              </p>
              <a
                className="mt-4 inline-flex min-h-10 items-center rounded-md bg-brass px-4 py-2 text-sm font-semibold text-obsidian"
                href="/rosewood-living-profile/index.html"
                target="_blank"
              >
                Open Rosewood Living Profile
              </a>
            </div>
            <div className="rounded-lg border border-linen/15 bg-charcoal/70 p-5">
              <h2 className="text-xl font-semibold">Storyboard</h2>
              <p className="mt-2 text-sm leading-6 text-linen/75">Open the static judge-facing storyboard artifact.</p>
              <a
                className="mt-4 inline-flex min-h-10 items-center rounded-md bg-brass px-4 py-2 text-sm font-semibold text-obsidian"
                href="/specs/UNREASONABLE_CONTINUITY_STORYBOARD.html"
              >
                Open storyboard
              </a>
            </div>
            <div className="rounded-lg border border-linen/15 bg-charcoal/70 p-5">
              <h2 className="text-xl font-semibold">What to emphasize</h2>
              <p className="mt-2 text-sm leading-6 text-linen/75">
                Do not sell data collection. Sell restraint: memory becomes staff action only after source grounding,
                visible refusal, and manager approval.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
