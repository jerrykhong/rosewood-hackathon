import type { DesignEvent, DesignGuest, DesignSensitivity } from "@/components/memory-console/types";

const SENS_CLASS: Record<DesignSensitivity, { dot: string; text: string; label: string }> = {
  operational: { dot: "bg-moss", text: "text-moss", label: "Operational" },
  personalized: { dot: "bg-brass", text: "text-brass", label: "Personalized" },
  sensitive: { dot: "bg-wine", text: "text-wine", label: "Sensitive" }
};

export function Portrait({ guest, revealBlockedEvents }: { guest: DesignGuest; revealBlockedEvents?: boolean }) {
  const attributes = guest.attributes;
  const events = visibleEvents(guest.events, revealBlockedEvents);

  return (
    <section className="portrait" data-guest={guest.id}>
      <div className="portrait-grid">
        <div className="portrait-left">
          <div className="portrait-eyebrow">Living Profile</div>
          <div className="bucket-hero">
            <span className="bucket-code">{guest.bucket.id}</span>
            <span className="bucket-divider" />
            <span className="bucket-label">{guest.bucket.label}</span>
          </div>
          <h1 className="portrait-name">{guest.name}</h1>
          <div className="portrait-meta">
            <span>{guest.city}</span>
            <span className="meta-sep">·</span>
            <span>{guest.archetype}</span>
            <span className="meta-sep">·</span>
            <span>
              {guest.stay.property}, {guest.stay.checkedOut}
            </span>
          </div>

          <div className="portrait-scores">
            <div className="score-pill">
              <span className="score-pill-label">Primary</span>
              <span className="score-pill-value">{guest.bucket.primaryScore}%</span>
            </div>
            <div className="score-pill score-pill-secondary">
              <span className="score-pill-label">Secondary</span>
              <span className="score-pill-value">
                {guest.bucket.secondary.id} · {guest.bucket.secondary.score}%
              </span>
            </div>
          </div>

          <div className="signal-block signal-signature">
            <div className="signal-eyebrow">
              <span className="signal-dot signal-dot-brass" />
              {guest.signature.label}
            </div>
            <div className="signal-title">{guest.signature.title}</div>
            <div className="signal-source">{guest.signature.source}</div>
          </div>

          <div className="signal-block signal-critical">
            <div className="signal-eyebrow">
              <span className="signal-dot signal-dot-moss" />
              {guest.constraint.label}
            </div>
            <div className="signal-title">{guest.constraint.title}</div>
            <div className="signal-source">{guest.constraint.source}</div>
          </div>
        </div>

        <div className="portrait-right">
          <div className="attr-grid">
            {[
              ["Income", attributes.income],
              ["Life stage", attributes.stage],
              ["Travel party", attributes.party],
              ["Motive", attributes.motive],
              ["Home base", attributes.home],
              ["Trip pace", attributes.pace]
            ].map(([key, value]) => (
              <div className="attr-cell" key={key}>
                <div className="attr-key">{key}</div>
                <div className="attr-val">{value}</div>
              </div>
            ))}
          </div>

          <div className="events-block">
            <div className="events-header">
              <div className="events-eyebrow">Living profile · {guest.events.length} events</div>
              <div className="events-sub">{guest.rejectedInferences.length} inferences filtered</div>
            </div>
            <div className="events-stream">
              {events.map((event, index) => (
                <div className={`event-row event-${event.sensitivity}`} key={`${event.domain}-${index}`}>
                  <span className={`event-dot ${SENS_CLASS[event.sensitivity].dot}`} />
                  <span className="event-domain">{event.domain}</span>
                  <span className={`event-text ${event.redacted ? "is-redacted" : ""}`}>
                    {event.redacted ? (
                      <span>
                        Late return · <span className="redact">redacted</span>
                      </span>
                    ) : (
                      event.text
                    )}
                  </span>
                  <span className="event-when">{event.when}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function visibleEvents(events: DesignEvent[], revealBlockedEvents?: boolean) {
  const ordinary = events.filter((event) => !event.redacted);
  if (!revealBlockedEvents) {
    return ordinary.slice(0, 8);
  }
  const redacted = events.find((event) => event.redacted);
  if (!redacted) {
    return ordinary.slice(0, 8);
  }
  return [...ordinary.slice(0, 7), redacted];
}
