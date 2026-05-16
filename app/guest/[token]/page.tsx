import { notFound } from "next/navigation";
import { getGuestBundleByToken } from "@/lib/server/demo-engine";
import { getState } from "@/lib/server/store";

export default async function GuestPreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let bundle;
  try {
    bundle = getGuestBundleByToken(getState(), token);
  } catch {
    notFound();
  }

  const preview = bundle.guestPreview;

  return (
    <main className="min-h-screen bg-[#f5efe4] px-5 py-8 text-[#1f1d1b]">
      <div className="mx-auto max-w-sm overflow-hidden rounded-[32px] border-[10px] border-[#1f1d1b] bg-white shadow-2xl">
        <div className="px-5 py-4">
          <div className="mb-8 flex items-center justify-between text-xs font-semibold text-[#665f54]">
            <span>Rosewood</span>
            <span>Preview</span>
          </div>
          <div className="mb-4 text-xs uppercase tracking-[0.18em] text-[#8b4c52]">Relationship Memory</div>
          <h1 className="text-2xl font-semibold tracking-normal">{bundle.guest.displayName}</h1>
          <p className="mt-2 text-sm leading-6 text-[#665f54]">
            Personalization is consent-aware and based on hospitality context you shared or approved.
          </p>

          <section className="mt-7 rounded-xl border border-[#ded2c0] bg-[#f7f2ea] p-4">
            {preview ? (
              <>
                <h2 className="text-lg font-semibold">{preview.subject}</h2>
                <p className="mt-3 text-base leading-7">{preview.body}</p>
                <p className="mt-4 text-xs leading-5 text-[#665f54]">{preview.source}</p>
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold">Your preview is not published yet.</h2>
                <p className="mt-3 text-sm leading-6 text-[#665f54]">
                  Staff-approved continuity moments appear here only after review.
                </p>
              </>
            )}
          </section>

          <section className="mt-5 rounded-xl border border-[#ded2c0] p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-semibold">Personalization</div>
                <div className="mt-1 text-xs text-[#665f54]">You can change relationship memory and outreach preferences at any time.</div>
              </div>
              <div className="rounded-full bg-[#4e6a57] px-3 py-1 text-xs font-semibold text-white">On</div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
