import type { DesignGuest, DesignStage } from "@/components/memory-console/types";
import { stageLabel } from "@/components/memory-console/state-bridge";

export function GuestRail({
  guests,
  selected,
  onSelect,
  stages
}: {
  guests: DesignGuest[];
  selected: string;
  onSelect: (id: string) => void;
  stages: Record<string, DesignStage>;
}) {
  return (
    <aside className="rail">
      <div className="rail-eyebrow">On the book</div>
      <div className="rail-list">
        {guests.map((guest) => {
          const isSelected = guest.id === selected;
          const stage = stages[guest.id] || "arrived";
          return (
            <button
              key={guest.id}
              className={`rail-card ${isSelected ? "is-selected" : ""}`}
              onClick={() => onSelect(guest.id)}
            >
              <div className="rail-card-top">
                <div className="rail-initials">{guest.initials}</div>
                <div className="rail-card-text">
                  <div className="rail-name">{guest.name}</div>
                  <div className="rail-archetype">{guest.segment}</div>
                </div>
              </div>
              <div className="rail-card-bottom">
                <span className="rail-bucket-code">{guest.bucket.id}</span>
                <span className="rail-stage">{stageLabel(stage)}</span>
              </div>
            </button>
          );
        })}
      </div>
      <div className="rail-foot">
        <div className="rail-foot-row">
          <span>How we mark it</span>
          <span className="rail-foot-dim">three levels</span>
        </div>
        <div className="rail-legend">
          <span>
            <span className="dot-mini bg-moss" />
            For the service
          </span>
          <span>
            <span className="dot-mini bg-brass" />
            Personal, with consent
          </span>
          <span>
            <span className="dot-mini bg-wine" />
            Manager's eye only
          </span>
        </div>
      </div>
    </aside>
  );
}
