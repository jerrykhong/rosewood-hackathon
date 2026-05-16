import type { DesignGuest, DesignStage } from "@/components/memory-console/types";

export function RoleCards({ guest, stage }: { guest: DesignGuest; stage: DesignStage }) {
  if (!["draft", "voiced", "approved", "dispatched"].includes(stage) || guest.roleCards.length === 0) return null;

  return (
    <section className="role-cards">
      <div className="role-header">
        <div className="role-eyebrow">For the floor · three seconds to read</div>
        <div className="role-sub">From AI reasoning into the way the team already speaks. Nothing to relearn.</div>
      </div>
      <div className="role-grid">
        {guest.roleCards.map((card) => (
          <article className="role-card" key={card.role}>
            <div className="role-card-head">
              <h4 className="role-card-role">{card.role}</h4>
              <span className="role-card-tag">Plain language</span>
            </div>
            <RoleRow label="To know" value={card.know} />
            <RoleRow label="To do" value={card.do} />
            <RoleRow label="Not to do" value={card.doNot} tone="warn" />
            <RoleRow label="Hard rule" value={card.critical} tone="critical" />
            <RoleRow label="From" value={card.source} tone="dim" />
          </article>
        ))}
      </div>
    </section>
  );
}

function RoleRow({ label, value, tone }: { label: string; value: string; tone?: "warn" | "critical" | "dim" }) {
  return (
    <div className={`role-row tone-${tone || "default"}`}>
      <span className="role-row-label">{label}</span>
      <span className="role-row-value">{value}</span>
    </div>
  );
}
