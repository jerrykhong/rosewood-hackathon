import type { DesignGuest } from "@/components/memory-console/types";

export function EmailModal({
  guest,
  open,
  onClose,
  bookingAction,
  approvalAction
}: {
  guest: DesignGuest;
  open: boolean;
  onClose: () => void;
  bookingAction?: {
    label: string;
    route: string;
    onBook: () => void;
  };
  approvalAction?: {
    label: string;
    status: string;
    onApprove: () => void;
  };
}) {
  if (!open) return null;
  const showLondonImage =
    guest.email.property.toLowerCase().includes("london") || guest.email.subject.toLowerCase().includes("london");

  return (
    <div className="email-overlay" role="dialog" aria-modal="true" aria-label={`${guest.name} recommendation email`} onClick={onClose}>
      <div className="email-card" onClick={(event) => event.stopPropagation()}>
        <div className="email-card-head">
          <div className="email-chrome">
            <span className="chrome-dot dot-red" />
            <span className="chrome-dot dot-amber" />
            <span className="chrome-dot dot-green" />
          </div>
          <div className="email-card-eyebrow">3–6 month recommendation · {guest.email.property}</div>
          <button className="email-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="email-card-body">
          <div className="email-meta">
            <div>
              <strong>From</strong> Manuel Reyes, Rosewood Private Client
            </div>
            <div>
              <strong>To</strong> {guest.name}
            </div>
            <div>
              <strong>Subject</strong> {guest.email.subject}
            </div>
          </div>
          <div className="email-divider" />
          {showLondonImage && (
            <img
              className="email-hero-image"
              src="/rosewood-living-profile/images/rosewood-london-entrance.webp"
              alt="Rosewood London entrance"
            />
          )}
          <p className="email-body">{guest.email.body}</p>
          {guest.email.itinerary.length > 0 && (
            <div className="email-itinerary">
              {guest.email.itinerary.map((item, index) => (
                <div key={item} className="email-itinerary-row">
                  <span className="iti-num">{index + 1}</span>
                  <span className="iti-text">{item}</span>
                </div>
              ))}
            </div>
          )}
          {bookingAction && (
            <div className="email-booking-cta">
              <span>Reserve this stay</span>
              <button onClick={bookingAction.onBook}>{bookingAction.label}</button>
              <small>{bookingAction.route}</small>
            </div>
          )}
          <div className="email-foot">
            <span className="email-status">{approvalAction?.status ?? "Needs review · staff approval required"}</span>
            <div className="email-actions">
              <button className="ghost-btn">Edit copy</button>
              <button className="ghost-btn primary" onClick={approvalAction?.onApprove}>
                {approvalAction?.label ?? "Approve email"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
