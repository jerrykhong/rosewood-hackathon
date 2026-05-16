import { NextResponse } from "next/server";

export function jsonOk<T>(payload: T) {
  return NextResponse.json(payload);
}

export function jsonError(error: unknown, status = 400) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function routeParams<T extends Record<string, string>>(params: T | Promise<T>): Promise<T> {
  return Promise.resolve(params);
}
