"use client";

import { useMemo, useState } from "react";
import { BedDouble, Bell, CalendarDays, Check, ChevronRight, ClipboardList, Hotel, Mail, Martini, RotateCcw, Send, Sparkles, Waves } from "lucide-react";
import { EmailModal } from "@/components/memory-console/email-modal";
import {
  buildBundle,
  buildDesignGuest,
  deriveLiveStage,
  latestLiveParts,
  refreshState,
  run,
  stageLabel
} from "@/components/memory-console/state-bridge";
import type { BusyState } from "@/components/memory-console/types";
import type { DemoState, GuestBundle } from "@/lib/shared/types";

const SARAH_ID = "guest_first_timer";
const serviceCalendar = {
  month: "May",
  day: "16",
  weekday: "Saturday",
  year: "2026"
};

const reservations = [
  {
    id: SARAH_ID,
    name: "Sarah Smith",
    initials: "SS",
    room: "Room 4101 · Harbour Suite",
    date: "May 16",
    time: "12:30 departure",
    property: "Rosewood Hong Kong",
    status: "Birthday stay",
    signal: "Birthday + DarkSide"
  },
  {
    id: "guest_family_loyalist",
    name: "The Whitaker Family",
    initials: "WF",
    room: "Rooms 1818 / 1819 · Connecting",
    date: "May 16",
    time: "14:00 arrival",
    property: "Rosewood London",
    status: "Family celebration",
    signal: "Breakfast pacing"
  },
  {
    id: "guest_founder_recovery",
    name: "Marcus Chen",
    initials: "MC",
    room: "Room 2204 · Garden Suite",
    date: "May 16",
    time: "18:10 arrival",
    property: "Rosewood Sao Paulo",
    status: "Recovery stay",
    signal: "Quiet arrival"
  }
];

const teamTodos = [
  {
    id: "front-desk",
    label: "Front Desk",
    icon: Hotel,
    summary: "You own the guest handoff. Prepare the desk view and push only what other teams need.",
    target: "Front Desk",
    todos: [
      "Wish Sarah a happy birthday at checkout if the moment is private.",
      "If Sarah asks about London, offer a concierge handoff without over-explaining the source.",
      "Do not mention suite tier, card signal, or any movement pattern."
    ]
  },
  {
    id: "bars",
    label: "Restaurants / Bars",
    icon: Martini,
    summary: "Prepare the DarkSide handoff for Sarah's current stay at Rosewood Hong Kong.",
    target: "DarkSide manager",
    todos: [
      "Prepare a discreet birthday petit four only if Sarah returns to DarkSide.",
      "Seat away from the main room if the first jazz set is busy.",
      "No dietary assumptions are on file; ask normally before anything prepared."
    ]
  },
  {
    id: "spa",
    label: "Spa",
    icon: Waves,
    summary: "Treat wellness as opt-in only, even on a birthday stay.",
    target: "Spa desk",
    todos: [
      "No proactive treatment recommendation from schedule or recovery hints.",
      "If Sarah asks, offer a short birthday reset window before departure.",
      "Do not infer stress, sleep, health, or routine."
    ]
  },
  {
    id: "housekeeping",
    label: "Housekeeping",
    icon: BedDouble,
    summary: "Prepare the room touchpoints without turning recognition into a reveal.",
    target: "Housekeeping coordinator",
    todos: [
      "Coordinate a discreet birthday amenity only after Front Desk confirms timing.",
      "Turndown should feel calm and uncluttered; no printed personal note unless approved.",
      "Do not reference card tier, movement, late return, or inferred routine."
    ]
  }
];

const teamMemoryPackets: Record<string, string> = {
  "front-desk": "Private birthday recognition, Room 4101, and no public surprise.",
  bars: "DarkSide, live jazz, low-lit atmosphere, and no dietary assumptions.",
  spa: "Wellness remains opt-in; no stress, sleep, health, or routine inference.",
  housekeeping: "Room 4101 timing, discreet birthday amenity, and no printed personal note unless approved."
};

const outreachRows = [
  {
    id: SARAH_ID,
    name: "Sarah Smith",
    initials: "SS",
    horizon: "3 months",
    window: "Aug 14-17",
    calendar: { month: "Aug", day: "14", note: "3-month window" },
    property: "Rosewood London",
    trigger: "Scarfes Bar residency announced",
    note: "Reference Sarah's birthday stay warmly, then keep the recommendation anchored to Hong Kong, DarkSide, and Scarfes."
  },
  {
    id: "guest_competitive_convert",
    name: "Isabel Harding",
    initials: "IH",
    horizon: "3 months",
    window: "Aug 22-25",
    calendar: { month: "Aug", day: "22", note: "3-month window" },
    property: "Rosewood London",
    trigger: "Competitive set gap",
    note: "Use recognition and continuity; avoid comparison language."
  },
  {
    id: "guest_founder_recovery",
    name: "Marcus Chen",
    initials: "MC",
    horizon: "6 months",
    window: "Nov 03-06",
    calendar: { month: "Nov", day: "03", note: "6-month window" },
    property: "Rosewood Sao Paulo",
    trigger: "Board calendar window",
    note: "Operational only: same room rhythm, no calls, email channel."
  },
  {
    id: "guest_art_architecture",
    name: "Nadia Laurent",
    initials: "NL",
    horizon: "6 months",
    window: "Nov 12-15",
    calendar: { month: "Nov", day: "12", note: "6-month window" },
    property: "Hotel de Crillon",
    trigger: "Architecture week",
    note: "Offer private gallery access only from guest-shared art signal."
  }
];
const initialNotes: Record<string, string> = Object.fromEntries(outreachRows.map((row) => [row.id, row.note]));
type BookedStay = {
  confirmation: string;
  property: string;
  window: string;
  routedTo: string;
  roomPreference: string;
  bookedAt: string;
  sourceNote: string;
};

export function HotelPortal({
  initialState,
  initialHero
}: {
  initialState: DemoState;
  initialHero: GuestBundle;
}) {
  void initialHero;
  const [state, setState] = useState<DemoState>(initialState);
  const [selectedReservationId, setSelectedReservationId] = useState(SARAH_ID);
  const [selectedOutreachId, setSelectedOutreachId] = useState(SARAH_ID);
  const [activeTeam, setActiveTeam] = useState("front-desk");
  const [activeLane, setActiveLane] = useState<"today" | "post">("today");
  const [pushedTeams, setPushedTeams] = useState<Record<string, boolean>>({});
  const [lastPushedTeam, setLastPushedTeam] = useState<string | null>(null);
  const [sentEmails, setSentEmails] = useState<Record<string, boolean>>({});
  const [bookedStays, setBookedStays] = useState<Record<string, BookedStay>>({});
  const [regeneratedEmails, setRegeneratedEmails] = useState<Record<string, boolean>>({});
  const [emailPreviews, setEmailPreviews] = useState<Record<string, { subject: string; body: string }>>({});
  const [notes, setNotes] = useState(() => initialNotes);
  const [todayNotes, setTodayNotes] = useState<Record<string, string>>({});
  const [appliedTodayNotes, setAppliedTodayNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<BusyState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);

  const guests = useMemo(() => state.guests.map((guest) => buildDesignGuest(state, guest.id)), [state]);
  const selectedGuest = useMemo(() => buildDesignGuest(state, selectedReservationId), [state, selectedReservationId]);
  const sarahGuest = useMemo(() => buildDesignGuest(state, SARAH_ID), [state]);
  const sarahBundle = useMemo(() => buildBundle(state, SARAH_ID), [state]);
  const sarahStage = useMemo(() => deriveLiveStage(sarahBundle), [sarahBundle]);
  const sarahParts = useMemo(() => latestLiveParts(sarahBundle), [sarahBundle]);
  const roomAssignments = useMemo(() => {
    return Object.fromEntries(reservations.map((reservation) => [reservation.id, roomAssignmentFor(state, reservation.id, reservation.room)]));
  }, [state]);
  const selectedReservation = reservations.find((reservation) => reservation.id === selectedReservationId) ?? reservations[0];
  const selectedRoom = roomAssignments[selectedReservationId] ?? selectedReservation.room;
  const activeTeamConfig = teamTodos.find((team) => team.id === activeTeam) ?? teamTodos[0];
  const selectedOutreach = outreachRows.find((row) => row.id === selectedOutreachId) ?? outreachRows[0];
  const checkedOut = sarahBundle.stays.some((stay) => stay.guestId === SARAH_ID && stay.status === "CHECKED_OUT");
  const portalStatus = checkedOut ? stageLabel(sarahStage.stage) : "In house";
  const selectedPortalStatus = selectedReservationId === SARAH_ID ? portalStatus : "Queued";
  const selectedOutreachStatus = sentEmails[selectedOutreach.id]
    ? bookedStays[selectedOutreach.id]
      ? "Booked"
      : "Sent"
    : regeneratedEmails[selectedOutreach.id]
      ? "Preview regenerated"
      : "Ready for review";
  const selectedBookedStay = bookedStays[selectedOutreach.id];
  const selectedMemoryNote = notes[selectedOutreach.id] ?? "";
  const selectedEmailPreview = useMemo(() => {
    const preview = emailPreviews[selectedOutreach.id];
    if (preview) return preview;
    if (selectedOutreach.id === SARAH_ID) {
      return {
        subject: sarahGuest.email.subject,
        body: sarahGuest.email.body
      };
    }
    return buildStaticEmailPreview(selectedOutreach, selectedMemoryNote);
  }, [emailPreviews, sarahGuest.email.body, sarahGuest.email.subject, selectedMemoryNote, selectedOutreach]);
  const isFrontDesk = activeTeamConfig.id === "front-desk";
  const pushedTeamEntries = teamTodos.filter((team) => pushedTeams[team.id]);
  const todayNoteKey = `${selectedReservationId}:${activeTeamConfig.id}`;
  const activeTodayNote = todayNotes[todayNoteKey] ?? "";
  const appliedTodayNote = appliedTodayNotes[todayNoteKey];
  const activeTeamTodos = appliedTodayNote ? [`Staff note: ${appliedTodayNote}`, ...activeTeamConfig.todos] : activeTeamConfig.todos;

  async function refresh() {
    await refreshState(setState);
  }

  async function handleReset() {
    await run("reset", () => fetch("/api/demo/seed", { method: "POST" }), refresh, setBusy, setError);
    setPushedTeams({});
    setLastPushedTeam(null);
    setSentEmails({});
    setBookedStays({});
    setRegeneratedEmails({});
    setEmailPreviews({});
    setNotes(initialNotes);
    setTodayNotes({});
    setAppliedTodayNotes({});
    setSelectedReservationId(SARAH_ID);
    setSelectedOutreachId(SARAH_ID);
    setActiveLane("today");
    setEmailOpen(false);
  }

  async function handleCheckout() {
    if (!sarahParts.checkoutStay) return;
    await run(
      "checkout",
      () =>
        fetch(`/api/guests/${SARAH_ID}/events/checkout`, {
          method: "POST",
          body: JSON.stringify({
            stayId: sarahParts.checkoutStay?.id,
            checkedOutAt: new Date().toISOString()
          })
        }),
      refresh,
      setBusy,
      setError
    );
    setActiveLane("post");
  }

  function pushTeam(teamId: string) {
    setPushedTeams((current) => ({ ...current, [teamId]: true }));
    setLastPushedTeam(teamId);
  }

  function applyTodayNote() {
    const note = activeTodayNote.trim();
    if (!note || selectedReservationId !== SARAH_ID) return;
    setAppliedTodayNotes((current) => ({ ...current, [todayNoteKey]: note }));
  }

  function regenerateEmail(rowId: string) {
    const note = notes[rowId]?.trim();
    if (!note) return;

    const row = outreachRows.find((candidate) => candidate.id === rowId) ?? outreachRows[0];
    setEmailPreviews((current) => ({ ...current, [rowId]: buildStaticEmailPreview(row, note) }));
    setRegeneratedEmails((current) => ({ ...current, [rowId]: true }));
    setSentEmails((current) => ({ ...current, [rowId]: false }));

    if (rowId !== SARAH_ID) {
      return;
    }

    void fetch(`/api/guests/${SARAH_ID}/recommendation-email`, {
          method: "POST",
          body: JSON.stringify({
            trigger: "booking_sales_note_enter",
            staffNote: note
          })
        })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || payload.ok === false) {
          throw new Error(payload.error ?? "Email regeneration failed");
        }
        await refreshState(setState);
      })
      .catch((caught) => {
        setError(caught instanceof Error ? caught.message : "Email regeneration failed");
      });
  }

  async function draftPersonalizedCommunication(rowId: string) {
    if (rowId !== SARAH_ID) {
      setSentEmails((current) => ({ ...current, [rowId]: true }));
      return;
    }

    setEmailOpen(true);
    void run(
      "email",
      () =>
        fetch(`/api/guests/${SARAH_ID}/recommendation-email`, {
          method: "POST",
          body: JSON.stringify({
            trigger: "booking_sales_portal",
            staffNote: notes[SARAH_ID]
          })
        }),
      refresh,
      setBusy,
      setError
    );
  }

  function approveAndSendEmail() {
    setSentEmails((current) => ({ ...current, [selectedOutreach.id]: true }));
    setEmailOpen(false);
  }

  function handleOneClickBook() {
    const row = selectedOutreach;
    const note = notes[row.id] ?? row.note;
    const confirmationPrefix = row.property
      .split(/\s+/)
      .map((part) => part.charAt(0))
      .join("")
      .slice(0, 3)
      .toUpperCase();

    setBookedStays((current) => ({
      ...current,
      [row.id]: {
        confirmation: `${confirmationPrefix}-${row.initials}-${row.calendar.month}${row.calendar.day}`,
        property: row.property,
        window: row.window,
        routedTo: `${row.property} reservations`,
        roomPreference: row.id === SARAH_ID ? "Quiet suite path, Scarfes Bar pre-arrival note" : "Profile-matched arrival and room notes",
        bookedAt: new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit" }).format(new Date()),
        sourceNote: note
      }
    }));
    setSentEmails((current) => ({ ...current, [row.id]: true }));
    setSelectedOutreachId(row.id);
    setActiveLane("post");
    setEmailOpen(false);
    window.setTimeout(() => {
      document.getElementById(`booking-route-${row.id}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 60);
  }

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <a className="portal-brand" href="/" aria-label="Rosewood Living Profile Portal home">
          <div className="brand-glyph">R</div>
          <div>
            <div className="brand-eyebrow">Rosewood</div>
            <div className="brand-title">Living Profile Portal</div>
          </div>
        </a>
        <nav className="portal-nav" aria-label="Portal views">
          <button className={activeLane === "today" ? "is-active" : ""} onClick={() => setActiveLane("today")}>
            <CalendarDays size={15} />
            Today
          </button>
          <button className={activeLane === "post" ? "is-active" : ""} onClick={() => setActiveLane("post")}>
            <Mail size={15} />
            Booking / Sales
          </button>
        </nav>
        <div className="portal-actions">
          <a className="portal-link" href="/console">
            Memory Console
          </a>
          <button className="ghost-btn" onClick={handleReset} disabled={!!busy}>
            <RotateCcw size={14} />
            Reset the stage
          </button>
        </div>
      </header>

      <main className="portal-main">
        <section className="portal-hero">
          <div>
            <div className="portal-kicker">
              {activeLane === "today" ? `${selectedReservation.property} · Front Desk` : "Booking / Sales · Relationship follow-up"}
            </div>
            <h1>{activeLane === "today" ? "Today's guest operations" : "Booking and sales follow-up"}</h1>
            <p>
              {activeLane === "today"
                ? `Coordinate reservations, team briefs, source boundaries, and post-stay handoff. Selected guest: ${selectedReservation.name} · ${selectedReservation.status}.`
                : `Prioritize upcoming relationship moments, review personalization notes, and send approved outreach. Selected guest: ${selectedOutreach.name} · ${selectedOutreach.horizon}.`}
            </p>
          </div>
          <div className="portal-metrics">
            <div className="portal-date-card">
              <span>{activeLane === "today" ? serviceCalendar.month : selectedOutreach.calendar.month}</span>
              <strong>{activeLane === "today" ? serviceCalendar.day : selectedOutreach.calendar.day}</strong>
              <small>{activeLane === "today" ? `${serviceCalendar.weekday} · ${serviceCalendar.year}` : selectedOutreach.calendar.note}</small>
            </div>
            <Metric label="Reservations" value="18" />
            <Metric label="Arrivals" value="9" />
            <Metric label="Departures" value="6" />
          </div>
        </section>

        {activeLane === "today" ? (
          <section className="portal-grid today-grid">
            <aside className="portal-panel reservation-list">
              <PanelHead eyebrow="Today" title="Reservations" icon={ClipboardList} />
              <div className="reservation-stack">
                {reservations.map((reservation) => (
                  <button
                    key={reservation.id}
                    className={`reservation-row ${selectedReservationId === reservation.id ? "is-selected" : ""}`}
                    onClick={() => setSelectedReservationId(reservation.id)}
                  >
                    <span className="reservation-avatar">{reservation.initials}</span>
                    <span className="reservation-copy">
                      <strong>{reservation.name}</strong>
                      <span>{roomAssignments[reservation.id] ?? reservation.room}</span>
                      <span>{reservation.date} · {reservation.time} · {reservation.status}</span>
                    </span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
            </aside>

            <section className="portal-panel guest-workbench">
              <div className="guest-workbench-head">
                <div>
                  <div className="portal-kicker">{selectedGuest.stay.property}</div>
                  <h2>{selectedGuest.name}</h2>
                  <p>{selectedGuest.summary}</p>
                </div>
                <div className="guest-head-actions">
                  {selectedReservationId === SARAH_ID && isFrontDesk && (
                    <button className="portal-primary" onClick={handleCheckout} disabled={!!busy}>
                      <Hotel size={15} />
                      Check out Sarah
                    </button>
                  )}
                  <div className="guest-bucket">
                    <span>{selectedGuest.bucket.id}</span>
                    <small>{selectedGuest.bucket.primaryScore}%</small>
                  </div>
                </div>
              </div>

              <div className="signal-strip">
                <Signal label="Room" value={selectedRoom} />
                <Signal label="Occasion" value={`${selectedReservation.status} · ${selectedReservation.time}`} />
                <Signal label="Party" value={selectedGuest.attributes.party} />
                <Signal label="Signature" value={selectedGuest.signature.title} />
                <Signal label="Boundary" value={selectedGuest.constraint.title} tone="warn" />
              </div>

              <div className="day-plan">
                <div>
                  <span>Now</span>
                  <strong>Discreet birthday recognition</strong>
                  <small>Front desk owned</small>
                </div>
                <div>
                  <span>Today</span>
                  <strong>DarkSide handoff</strong>
                  <small>Rosewood Hong Kong only</small>
                </div>
                <div>
                  <span>After checkout</span>
                  <strong>Booking / Sales follow-up</strong>
                  <small>Manager-reviewed email</small>
                </div>
              </div>

              <div className="team-tabs" role="tablist" aria-label="Team todo lists">
                {teamTodos.map((team) => {
                  const Icon = team.icon;
                  return (
                    <button
                      key={team.id}
                      role="tab"
                      aria-selected={activeTeam === team.id}
                      className={activeTeam === team.id ? "is-active" : ""}
                      onClick={() => setActiveTeam(team.id)}
                    >
                      <Icon size={16} />
                      {team.label}
                      {pushedTeams[team.id] && <span className="team-sent-mark">Sent</span>}
                    </button>
                  );
                })}
              </div>

              {selectedReservationId === SARAH_ID && (
                <label className="notes-box today-service-notes">
                  <span>Today service notes</span>
                  <textarea
                    value={activeTodayNote}
                    onChange={(event) => setTodayNotes((current) => ({ ...current, [todayNoteKey]: event.target.value }))}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        applyTodayNote();
                      }
                    }}
                  />
                </label>
              )}

              <div className="todo-card">
                <div className="todo-card-head">
                  <div>
                    <div className="portal-kicker">Personal to-dos</div>
                    <h3>{activeTeamConfig.label}</h3>
                    <p>{activeTeamConfig.summary}</p>
                  </div>
                  <span className={pushedTeams[activeTeamConfig.id] ? "push-state sent" : "push-state"}>
                    {isFrontDesk ? "Desk owned" : pushedTeams[activeTeamConfig.id] ? "Pushed" : "Draft"}
                  </span>
                </div>
                <div className="todo-actions">
                  {!isFrontDesk && (
                    <button className="portal-primary" onClick={() => pushTeam(activeTeamConfig.id)}>
                      <Send size={15} />
                      Push to {activeTeamConfig.target}
                    </button>
                  )}
                  {selectedReservationId === SARAH_ID && isFrontDesk && (
                    <button className="portal-secondary" onClick={handleCheckout} disabled={!!busy}>
                      <Hotel size={15} />
                      Check out Sarah
                    </button>
                  )}
                </div>
                {pushedTeams[activeTeamConfig.id] && (
                  <div className={`team-memory-packet ${lastPushedTeam === activeTeamConfig.id ? "is-live" : ""}`}>
                    <div className="portal-kicker">Memory packet delivered</div>
                    <strong>{activeTeamConfig.target}</strong>
                    <p>{teamMemoryPackets[activeTeamConfig.id]}</p>
                    {appliedTodayNotes[`${SARAH_ID}:${activeTeamConfig.id}`] && (
                      <small>Staff note included: {appliedTodayNotes[`${SARAH_ID}:${activeTeamConfig.id}`]}</small>
                    )}
                  </div>
                )}
                <ul className="todo-list">
                  {activeTeamTodos.map((todo) => (
                    <li key={todo}>
                      <Check size={15} />
                      <span>{todo}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <aside className="portal-panel live-profile-card">
              <PanelHead eyebrow="Living Profile" title="Sarah Smith" icon={Sparkles} />
              <div className="profile-mini">
                <div className="profile-mini-code">B10</div>
                <div>
                  <strong>Next-Gen Inheritor</strong>
                  <span>First-timer, high-signal, staff-gated.</span>
                </div>
              </div>
              <div className="profile-event-list">
                {sarahGuest.events.slice(0, 6).map((event) => (
                  <div key={`${event.domain}-${event.text}`} className={`profile-event tone-${event.sensitivity}`}>
                    <span>{event.domain}</span>
                    <p>{event.redacted ? "REDACTED — manager-visible only" : event.text}</p>
                  </div>
                ))}
              </div>
              <div className="push-log">
                <div className="portal-kicker">Pushed today</div>
                {pushedTeamEntries.length === 0 ? (
                  <p>No team briefs sent yet.</p>
                ) : (
                  pushedTeamEntries.map((team) => (
                    <div className="push-log-row" key={team.id}>
                      <Check size={14} />
                      <span>{team.target}</span>
                      <small>
                        {teamMemoryPackets[team.id]}
                        <strong>Delivered now</strong>
                      </small>
                    </div>
                  ))
                )}
              </div>
              {error && <div className="portal-error">{error}</div>}
              {busy && (
                <div className="portal-busy">
                  <span className="busy-pulse" />
                  {busy.copy}
                </div>
              )}
            </aside>
          </section>
        ) : (
          <section className="portal-grid post-grid">
            <aside className="portal-panel outreach-list">
              <PanelHead eyebrow="Post-stay" title="Booking / Sales" icon={Bell} />
              <div className="outreach-stack">
                {outreachRows.map((row) => (
                  <button
                    key={row.id}
                    className={`outreach-row ${selectedOutreachId === row.id ? "is-selected" : ""}`}
                    onClick={() => setSelectedOutreachId(row.id)}
                  >
                    <span className="reservation-avatar">{row.initials}</span>
                    <span>
                      <strong>{row.name}</strong>
                      <small>{row.window} · {row.property}</small>
                    </span>
                    <span className={sentEmails[row.id] ? "mini-status sent" : "mini-status"}>
                      {bookedStays[row.id] ? "Booked" : sentEmails[row.id] ? "Sent" : "Ready"}
                    </span>
                  </button>
                ))}
              </div>
            </aside>

            <section className="portal-panel email-workbench">
              <div className="guest-workbench-head">
                <div>
                  <div className="portal-kicker">{selectedOutreach.window} · {selectedOutreach.horizon} relationship moment</div>
                  <h2>{selectedOutreach.name}</h2>
                  <p>{selectedOutreach.trigger}</p>
                </div>
                <span className={sentEmails[selectedOutreach.id] ? "push-state sent" : "push-state"}>{selectedOutreachStatus}</span>
              </div>
              <div className="email-preview">
                {selectedOutreach.property === "Rosewood London" && (
                  <img
                    className="email-preview-image"
                    src="/rosewood-living-profile/images/rosewood-london-entrance.webp"
                    alt="Rosewood London entrance"
                  />
                )}
                <div className="email-preview-meta">
                  <span>To · {selectedOutreach.name}</span>
                  <span>From · Booking / Sales</span>
                </div>
                <h3>{selectedEmailPreview.subject}</h3>
                <p>{selectedEmailPreview.body}</p>
              </div>
              {selectedBookedStay && (
                <div className="booking-route-card" id={`booking-route-${selectedOutreach.id}`}>
                  <div className="booking-route-head">
                    <div>
                      <div className="portal-kicker">One-click booking routed</div>
                      <h3>{selectedBookedStay.property} stay booked</h3>
                    </div>
                    <span>{selectedBookedStay.confirmation}</span>
                  </div>
                  <p>
                    The email CTA converted into a reservation and routed the relationship memory to the right property queue.
                  </p>
                  <div className="booking-route-grid">
                    <div>
                      <span>Stay window</span>
                      <strong>{selectedBookedStay.window}</strong>
                    </div>
                    <div>
                      <span>Destination</span>
                      <strong>{selectedBookedStay.routedTo}</strong>
                    </div>
                    <div>
                      <span>Memory attached</span>
                      <strong>{selectedBookedStay.roomPreference}</strong>
                    </div>
                    <div>
                      <span>Booked</span>
                      <strong>{selectedBookedStay.bookedAt}</strong>
                    </div>
                  </div>
                  <div className="booking-route-note">
                    <span>Source note</span>
                    <p>{selectedBookedStay.sourceNote}</p>
                  </div>
                </div>
              )}
              <label className="notes-box">
                <span>Relationship memory notes</span>
                <textarea
                  value={notes[selectedOutreach.id]}
                  onChange={(event) => setNotes((current) => ({ ...current, [selectedOutreach.id]: event.target.value }))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void regenerateEmail(selectedOutreach.id);
                    }
                  }}
                />
              </label>
              <div className="todo-actions">
                <div className="communication-transition" aria-label="Communication workflow">
                  <span>Relationship context</span>
                  <ChevronRight size={14} />
                  <span>Personalized draft</span>
                  <ChevronRight size={14} />
                  <span>Staff approval</span>
                </div>
                <button
                  className="portal-primary"
                  onClick={() => draftPersonalizedCommunication(selectedOutreach.id)}
                  disabled={!!busy}
                >
                  <Mail size={15} />
                  Draft personalized communication
                </button>
              </div>
            </section>

            <aside className="portal-panel live-profile-card">
              <PanelHead eyebrow="Approved sources" title="What goes out" icon={Check} />
              <div className="memory-note-card">
                <div className="portal-kicker">Applied memory note</div>
                <p>{selectedMemoryNote}</p>
              </div>
              <div className="profile-event-list">
                <div className="profile-event tone-personalized">
                  <span>Guest-shared</span>
                  <p>Birthday stay, DarkSide, live jazz, and atmosphere.</p>
                </div>
                <div className="profile-event tone-operational">
                  <span>Property match</span>
                  <p>Rosewood London and Scarfes Bar program.</p>
                </div>
                <div className="profile-event tone-sensitive">
                  <span>Blocked</span>
                  <p>Late-night movement, card/suite inference, and relationship assumptions.</p>
                </div>
              </div>
            </aside>
          </section>
        )}
      </main>

      <EmailModal
        guest={sarahGuest}
        open={emailOpen}
        onClose={() => setEmailOpen(false)}
        bookingAction={{
          label: `One-click book ${selectedOutreach.property}`,
          route: `Routes to ${selectedOutreach.property} reservations`,
          onBook: handleOneClickBook
        }}
        approvalAction={{
          label: "Approve and send",
          status: "Needs review · staff approval required",
          onApprove: approveAndSendEmail
        }}
      />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="portal-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Signal({ label, value, tone }: { label: string; value: string; tone?: "warn" }) {
  return (
    <div className={`portal-signal ${tone === "warn" ? "is-warn" : ""}`}>
      <span>{label}</span>
      <p>{value}</p>
    </div>
  );
}

function PanelHead({ eyebrow, title, icon: Icon }: { eyebrow: string; title: string; icon: typeof ClipboardList }) {
  return (
    <div className="portal-panel-head">
      <div>
        <div className="portal-kicker">{eyebrow}</div>
        <h2>{title}</h2>
      </div>
      <Icon size={18} />
    </div>
  );
}

function buildStaticEmailPreview(row: (typeof outreachRows)[number], note: string) {
  return {
    subject: row.id === SARAH_ID ? "A late summer in London, shaped around what stayed with you" : "A Rosewood stay shaped to what we know",
    body:
      row.id === SARAH_ID
        ? `Dear Ms. Smith, it was a pleasure to host your birthday stay at Rosewood Hong Kong. For London, we would shape the invitation around DarkSide, live jazz, and this staff memory: ${note}`
        : `A restrained, staff-approved note for ${row.name}, using the next clear travel signal and this relationship memory: ${note}`
  };
}

function roomAssignmentFor(state: DemoState, guestId: string, fallback: string) {
  const stay =
    state.stays.find((candidate) => candidate.guestId === guestId && candidate.status === "IN_HOUSE") ??
    state.stays.find((candidate) => candidate.guestId === guestId);
  const events = state.stayEvents.filter((candidate) => candidate.guestId === guestId && candidate.stayId === stay?.id && candidate.payload.roomNumber);
  const event = events.find((candidate) => candidate.payload.roomType) ?? events[0];
  const roomNumber = event?.payload.roomNumber ? String(event.payload.roomNumber) : "";
  const roomType = event?.payload.roomType ? String(event.payload.roomType) : event?.payload.roomTier ? titleCase(String(event.payload.roomTier)) : "";
  return roomNumber ? `Room ${roomNumber}${roomType ? ` · ${roomType}` : ""}` : fallback;
}

function titleCase(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
