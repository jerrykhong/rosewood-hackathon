import type { BusyState, DesignStage, FlowActionId, FlowButtonState } from "@/components/memory-console/types";

export function FlowStrip({
  stage,
  busy,
  onAction,
  hasDraft,
  canDraft,
  draftApproved,
  dispatched
}: {
  stage: DesignStage;
  busy: BusyState | null;
  onAction: (id: FlowActionId) => void;
  hasDraft: boolean;
  canDraft: boolean;
  draftApproved: boolean;
  dispatched: boolean;
}) {
  const acts: Array<{ label: string; buttons: FlowButtonState[] }> = [
    {
      label: "Read in",
      buttons: [
        { id: "checkout", label: "Open the file", icon: "↺", primary: stage === "arrived", disabled: stage !== "arrived" },
        {
          id: "fast",
          label: "Demo · skip the wait",
          icon: "»",
          primary: stage === "memory",
          disabled: stage === "arrived" || stage === "dispatched"
        },
        {
          id: "draft",
          label: "Compose a note",
          icon: "✎",
          primary: stage === "opportunity",
          disabled: !canDraft
        }
      ]
    },
    {
      label: "Review",
      buttons: [
        { id: "voice", label: "Brief in voice", icon: "▸", primary: stage === "draft", disabled: !hasDraft },
        {
          id: "approve",
          label: "Clear the desk",
          icon: "✓",
          primary: stage === "voiced",
          disabled: !["draft", "voiced"].includes(stage)
        }
      ]
    },
    {
      label: "Walk it out",
      buttons: [
        {
          id: "dispatch",
          label: "Hand to the team",
          icon: "→",
          primary: draftApproved && !dispatched,
          disabled: !draftApproved || dispatched
        },
        { id: "email", label: "Read the recommendation", icon: "✉", primary: false, disabled: false }
      ]
    },
    {
      label: "Discretion",
      buttons: [
        { id: "block", label: "Demo · sensitive source", icon: "⊘", primary: false, disabled: false, danger: true }
      ]
    }
  ];

  return (
    <section className="flow-strip">
      <div className="flow-header">
        <div className="flow-eyebrow">From the back of house</div>
        <div className="flow-sub">
          A durable workflow stands behind each step. Anything marked <em>Demo</em> is a control for the judging path,
          not a feature.
        </div>
      </div>
      <div className="flow-acts">
        {acts.map((act) => (
          <div className="flow-act" key={act.label}>
            <div className="flow-act-label">{act.label}</div>
            <div className="flow-act-row">
              {act.buttons.map((button) => (
                <button
                  key={button.id}
                  className={`flow-btn ${button.primary ? "is-primary" : ""} ${button.danger ? "is-danger" : ""}`}
                  disabled={button.disabled || !!busy}
                  onClick={() => onAction(button.id)}
                >
                  <span className="flow-btn-icon">{button.icon}</span>
                  <span className="flow-btn-label">{button.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {busy && (
        <div className="flow-busy" aria-live="polite">
          <span className="busy-pulse" />
          <span className="busy-text">
            <em>{busy.copy}</em>
          </span>
        </div>
      )}
    </section>
  );
}
