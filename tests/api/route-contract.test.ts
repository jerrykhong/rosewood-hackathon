import { describe, expect, it } from "vitest";
import { POST as seedPost } from "@/app/api/demo/seed/route";
import { GET as stateGet } from "@/app/api/demo/state/route";
import { POST as blockDemoPost } from "@/app/api/guests/[id]/privacy/block-demo/route";
import { POST as recommendationEmailPost } from "@/app/api/guests/[id]/recommendation-email/route";
import { resetState } from "@/lib/server/store";

describe("API contract smoke tests", () => {
  it("seeds the required hero guest", async () => {
    const response = await seedPost();
    const payload = await response.json();

    expect(payload.ok).toBe(true);
    expect(payload.heroGuestId).toBe("guest_jazz_design");
    expect(payload.guestIds).toHaveLength(9);
    expect(payload.guestIds[0]).toBe("guest_first_timer");
  });

  it("returns dashboard state", async () => {
    resetState();
    const response = await stateGet();
    const payload = await response.json();

    expect(payload.state.heroGuestId).toBe("guest_jazz_design");
    expect(payload.aiMode).toBe("demo");
    expect(payload.state.stayEvents.length).toBeGreaterThanOrEqual(15);
    expect(payload.hero.guest.displayName).toBe("Elena Marquez");
    expect(payload.bundles).toHaveLength(9);
  });

  it("generates the recommendation email preview route", async () => {
    resetState();
    const request = new Request("http://localhost/api/guests/guest_jazz_design/recommendation-email", {
      method: "POST",
      body: JSON.stringify({ trigger: "email_timer_fire" })
    });
    const response = await recommendationEmailPost(request, { params: Promise.resolve({ id: "guest_jazz_design" }) });
    const payload = await response.json();

    expect(payload.ok).toBe(true);
    expect(payload.emailId).toContain("guest_jazz_design");
    expect(payload.privacyState).toBe("PASS_WITH_NOTES");
  });

  it("returns a BLOCK verdict for the privacy demo route", async () => {
    resetState();
    const response = await blockDemoPost(new Request("http://localhost/api/guests/guest_jazz_design/privacy/block-demo"), {
      params: Promise.resolve({ id: "guest_jazz_design" })
    });
    const payload = await response.json();

    expect(payload.ok).toBe(true);
    expect(payload.verdict).toBe("BLOCK");
    expect(payload.blockedInferences.join(" ")).toContain("key-card");
  });
});
