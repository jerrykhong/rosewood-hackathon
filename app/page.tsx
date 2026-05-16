export default function HomePage() {
  return (
    <main className="homepage">
      <section className="home-hero">
        <div className="home-brand">
          <div className="brand-glyph">R</div>
          <div>
            <div className="brand-eyebrow">Rosewood</div>
            <div className="brand-title">Living Profile</div>
          </div>
        </div>
        <div className="home-copy">
          <div className="portal-kicker">Private Client Operations</div>
          <h1>Rosewood Living Profile</h1>
          <p>
            A staff workspace for day-of service, source-grounded guest memory, and manager-approved relationship
            follow-up across Rosewood properties.
          </p>
        </div>
        <div className="home-signal-row" aria-label="Current demo state">
          <div>
            <span>Operations</span>
            <strong>Front desk, dining, spa, and housekeeping</strong>
          </div>
          <div>
            <span>Relationship memory</span>
            <strong>Consented sources, sensitivity tags, and staff notes</strong>
          </div>
          <div>
            <span>Governance</span>
            <strong>Manager approval before guest-facing communication</strong>
          </div>
        </div>
        <div className="home-actions">
          <a className="portal-primary" href="/portal">
            Open hotel portal
          </a>
          <a className="portal-secondary" href="/console">
            Inspect memory console
          </a>
        </div>
      </section>

      <section className="home-grid" aria-label="Rosewood Living Profile entry points">
        <a className="home-card" href="/portal">
          <span>01</span>
          <h2>Hotel Portal</h2>
          <p>Run today’s reservations, front-desk ownership, team handoffs, service notes, and booking/sales follow-up.</p>
        </a>
        <a className="home-card" href="/console">
          <span>02</span>
          <h2>Memory Console</h2>
          <p>Inspect Sarah’s Living Profile, approved sources, workflow stage, role cards, voice brief, and discretion checks.</p>
        </a>
        <a className="home-card" href="/rosewood-living-profile/index.html" target="_blank">
          <span>03</span>
          <h2>Presentation</h2>
          <p>The concise judge narrative: first stay, memory, durable workflow, Rosewood London, and staff approval.</p>
        </a>
      </section>
    </main>
  );
}
