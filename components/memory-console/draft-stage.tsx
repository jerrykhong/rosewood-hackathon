import type { DesignGuest, DesignStage } from "@/components/memory-console/types";
import { VoicePlayer } from "@/components/memory-console/voice-player";

const DISCRETION = {
  PASS: { label: "Cleared, without notes", tint: "moss", icon: "✓", note: "Source-grounded. Ready for the floor." },
  PASS_WITH_NOTES: {
    label: "Cleared, with notes",
    tint: "brass",
    icon: "◐",
    note: "Source-grounded. Boundary notes attached."
  },
  REQUIRES_REVIEW: {
    label: "Hold for a manager",
    tint: "wine-soft",
    icon: "!",
    note: "Manager's eye required before this leaves the desk."
  },
  BLOCK: { label: "Will not be sent", tint: "wine", icon: "✕", note: "Sensitive source. Held back from guest-facing copy." }
} as const;

export function DraftStage({
  guest,
  stage,
  blockMode,
  hasVoice,
  dispatched,
  approved
}: {
  guest: DesignGuest;
  stage: DesignStage;
  blockMode: boolean;
  hasVoice: boolean;
  dispatched: boolean;
  approved: boolean;
}) {
  if (stage === "arrived") {
    return (
      <section className="draft-stage empty">
        <div className="empty-mark">·</div>
        <div className="empty-title">The desk is clear</div>
        <div className="empty-sub">
          Open <em>{guest.name}</em>'s file to begin the relationship.
        </div>
      </section>
    );
  }

  if (stage === "memory" || stage === "opportunity") {
    return (
      <section className="draft-stage waiting">
        <div className="waiting-eyebrow">A moment to consider</div>
        <h3 className="waiting-title">{guest.opportunity.moment}</h3>
        <p className="waiting-body">{guest.opportunity.why}</p>
        <div className="waiting-source">
          <span className="why-label">Why now</span>
          {guest.opportunity.reason}
        </div>
      </section>
    );
  }

  const verdict = blockMode ? "BLOCK" : guest.draft.privacyVerdict;
  const discretion = DISCRETION[verdict];

  return (
    <section className={`draft-stage flooded flood-${discretion.tint}`}>
      <div className="draft-grid">
        <div className="draft-main">
          <div className="draft-header">
            <div className="draft-eyebrow">On the desk · {guest.draft.channel}</div>
            <div className="draft-status">
              {dispatched ? (
                <span className="status-chip dispatched">With the team</span>
              ) : approved ? (
                <span className="status-chip approved">Cleared</span>
              ) : (
                <span className="status-chip review">For the manager</span>
              )}
            </div>
          </div>
          <h2 className="draft-subject">{guest.draft.subject}</h2>
          <p className="draft-body">{guest.draft.body}</p>
          <div className="draft-meta">
            <span>Tone · {guest.draft.tone}</span>
            <span className="meta-sep">·</span>
            <span>To · {guest.name}</span>
          </div>

          {hasVoice && <VoicePlayer guest={guest} />}
        </div>

        <aside className="discretion-pane">
          <div className="discretion-eyebrow">Discretion check</div>
          <div className={`discretion-verdict verdict-${discretion.tint}`}>
            <span className="verdict-glyph">{discretion.icon}</span>
            <span className="verdict-text">
              <span className="verdict-label">{discretion.label}</span>
              <span className="verdict-note">{discretion.note}</span>
            </span>
          </div>

          {verdict === "BLOCK" ? (
            <div className="block-detail">
              <div className="block-label">Held back from the page</div>
              <div className="block-text">
                Late-night movement is in the record. It will not appear in any note that leaves the house.
              </div>
              <div className="block-action">
                <strong>What we ask of you ·</strong> do not draw on this source.
              </div>
            </div>
          ) : (
            <div className="discretion-notes">
              <div className="notes-label">Notes attached</div>
              <div className="notes-text">{guest.draft.privacyNotes}</div>
            </div>
          )}

          <div className="discretion-sources">
            <div className="sources-label">Drawn from</div>
            <ul className="sources-list">
              {guest.memories.slice(0, 3).map((memory, index) => (
                <li key={`${memory.source}-${index}`}>
                  <span className="src-dot bg-brass" />
                  {memory.source}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
