import { createDemoWav } from "@/lib/server/audio";

export async function GET() {
  return new Response(new Uint8Array(createDemoWav()), {
    headers: {
      "Content-Type": "audio/wav",
      "Cache-Control": "public, max-age=3600"
    }
  });
}
