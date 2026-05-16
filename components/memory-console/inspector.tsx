"use client";

import { useState } from "react";
import type { DesignGuest, DesignStage } from "@/components/memory-console/types";

export function Inspector({
  guest,
  stage,
  dispatched,
  blockMode
}: {
  guest: DesignGuest;
  stage: DesignStage;
  dispatched: boolean;
  blockMode: boolean;
}) {
  const [tab, setTab] = useState("memory");
  const tabs = [
    { id: "memory", label: "On file" },
    { id: "timeline", label: "Run sheet" },
    { id: "dispatch", label: "On the floor" },
    { id: "audit", label: "Permissions" }
  ];

  return (
    <aside className="inspector">
      <div className="inspector-tabs">
        {tabs.map((item) => (
          <button
            key={item.id}
            className={`inspector-tab ${tab === item.id ? "is-active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="inspector-body">
        {tab === "memory" && <MemoryTab guest={guest} />}
        {tab === "timeline" && <TimelineTab guest={guest} stage={stage} dispatched={dispatched} blockMode={blockMode} />}
        {tab === "dispatch" && <DispatchTab guest={guest} stage={stage} dispatched={dispatched} />}
        {tab === "audit" && <AuditTab guest={guest} />}
      </div>
    </aside>
  );
}

function MemoryTab({ guest }: { guest: DesignGuest }) {
  return (
    <div className="memory-tab">
      <div className="tab-eyebrow">What we carry · {guest.memories.length} on file</div>
      {guest.memories.map((memory, index) => (
        <div className="memory-card" key={`${memory.source}-${index}`}>
          <div className="memory-text">{memory.text}</div>
          <div className="memory-foot">
            <span className="memory-src">{memory.source}</span>
            <span className="memory-conf">{Math.round(memory.confidence * 100)}%</span>
          </div>
        </div>
      ))}
      <div className="tab-divider" />
      <div className="tab-eyebrow">Held back before AI · {guest.rejectedInferences.length}</div>
      {guest.rejectedInferences.map((rejected, index) => (
        <div className="rejected-row" key={`${rejected}-${index}`}>
          <span className="rej-icon">⊘</span>
          <span className="rej-text">{rejected}</span>
        </div>
      ))}
    </div>
  );
}

function TimelineTab({
  guest,
  stage,
  dispatched,
  blockMode
}: {
  guest: DesignGuest;
  stage: DesignStage;
  dispatched: boolean;
  blockMode: boolean;
}) {
  const events = [
    { type: "DEPARTED", text: `Departed ${guest.stay.property}.`, when: "Day 0" },
    stage !== "arrived" && {
      type: "NOTES ON FILE",
      text: `${guest.memories.length} memories carried. ${guest.rejectedInferences.length} inferences held back.`,
      when: "Day 0"
    },
    stage !== "arrived" &&
      stage !== "memory" && { type: "A MOMENT TO CONSIDER", text: guest.opportunity.moment, when: "Day 0" },
    ["draft", "voiced", "approved", "dispatched"].includes(stage) && {
      type: "COMPOSED",
      text: `“${guest.draft.subject}”`,
      when: "Day 0"
    },
    ["voiced", "approved", "dispatched"].includes(stage) && {
      type: "BRIEFED IN VOICE",
      text: "Audio brief ready for the team.",
      when: "Day 0"
    },
    ["approved", "dispatched"].includes(stage) && {
      type: "CLEARED",
      text: "Manager cleared the note for the floor.",
      when: "Day 0"
    },
    dispatched && { type: "WITH THE TEAM", text: "Five role briefs handed to staff.", when: "Day 0" },
    blockMode && { type: "DISCRETION HELD", text: "Sensitive source attempted. Held back.", when: "Day 0" }
  ].filter(Boolean) as Array<{ type: string; text: string; when: string }>;

  return (
    <div className="timeline-tab">
      <div className="tab-eyebrow">Today's run sheet</div>
      <div className="tl-stream">
        {events.map((event, index) => (
          <div className={`tl-event ${event.type === "DISCRETION HELD" ? "is-block" : ""}`} key={`${event.type}-${index}`}>
            <span className="tl-node" />
            <div className="tl-body">
              <div className="tl-type">{event.type}</div>
              <div className="tl-text">{event.text}</div>
              <div className="tl-when">{event.when}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DispatchTab({ guest, stage, dispatched }: { guest: DesignGuest; stage: DesignStage; dispatched: boolean }) {
  if (!dispatched) {
    return (
      <div className="dispatch-tab empty">
        <div className="tab-eyebrow">On the floor</div>
        <div className="empty-block">
          {stage === "approved" ? "Cleared. Hand to the team when you're ready." : "Clear the desk, then hand to the team."}
        </div>
      </div>
    );
  }

  return (
    <div className="dispatch-tab">
      <div className="tab-eyebrow">With the team · five briefs out</div>
      <div className="dispatch-status-row">
        <span className="dispatch-chip dispatched">On the floor</span>
        <span className="dispatch-time">12s ago</span>
      </div>
      {guest.roleCards.map((card) => (
        <div className="dispatch-action" key={card.role}>
          <div className="dispatch-action-role">{card.role}</div>
          <div className="dispatch-action-text">{card.do}</div>
        </div>
      ))}
    </div>
  );
}

function AuditTab({ guest }: { guest: DesignGuest }) {
  const consentRows: Array<[string, boolean]> = [
    ["Relationship memory", true],
    ["Personalized outreach", true],
    ["In-stay observation", true],
    ["Memory across our houses", true],
    ["Sensitive signals", guest.id === "guest_jazz_design"],
    ["Brief in voice", true]
  ];

  return (
    <div className="audit-tab">
      <div className="tab-eyebrow">What the guest has agreed to</div>
      {consentRows.map(([label, value]) => (
        <div className="consent-row" key={label}>
          <span className="consent-label">{label}</span>
          <span className={`consent-state ${value ? "on" : "off"}`}>{value ? "Yes" : "No"}</span>
        </div>
      ))}
      <div className="tab-divider" />
      <div className="tab-eyebrow">How long we keep it</div>
      <div className="audit-foot">
        Each entry is marked at the moment it lands. Anything sensitive sits with managers only — it shapes our service,
        never appears in a guest-facing word.
      </div>
    </div>
  );
}
