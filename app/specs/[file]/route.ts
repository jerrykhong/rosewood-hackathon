import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";

const allowed = new Set(["UNREASONABLE_CONTINUITY_STORYBOARD.html", "UNREASONABLE_CONTINUITY_SPEC.md"]);

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!allowed.has(file)) {
    notFound();
  }

  const body = await readFile(path.join(process.cwd(), "specs", file));
  return new Response(body, {
    headers: {
      "Content-Type": file.endsWith(".html") ? "text/html; charset=utf-8" : "text/markdown; charset=utf-8"
    }
  });
}
