import type { DemoState } from "@/lib/shared/types";

export function Header({
  aiMode,
  onReset,
  resetDisabled
}: {
  aiMode: DemoState["aiMode"];
  onReset: () => void;
  resetDisabled?: boolean;
}) {
  return (
    <header className="brand-header">
      <div className="brand-mark">
        <div className="brand-glyph">
          <span>R</span>
        </div>
        <div className="brand-text">
          <div className="brand-eyebrow">Rosewood · Private Client</div>
          <div className="brand-title">Memory Console</div>
        </div>
      </div>
      <div className="brand-tagline">
        <em>OPERA</em> keeps the books.
        <br />
        We keep <em>the relationship.</em>
      </div>
      <div className="brand-controls">
        <span className={`ai-pill ${aiMode === "live" ? "live" : "demo"}`}>
          <span className="ai-dot" /> {aiMode === "live" ? "Claude on duty" : "Stand-in mode"}
        </span>
        <button className="ghost-btn" disabled={resetDisabled} onClick={onReset}>
          ↻ Reset the stage
        </button>
        <button className="ghost-btn">⌘K</button>
      </div>
    </header>
  );
}
