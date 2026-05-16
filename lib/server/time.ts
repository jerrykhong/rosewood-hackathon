let counter = 0;

export function nowIso(): string {
  counter += 1;
  return new Date(Date.UTC(2026, 4, 15, 16, 0, counter)).toISOString();
}

export function fixedIso(hour: number, minute = 0): string {
  return new Date(Date.UTC(2026, 4, 15, hour, minute, 0)).toISOString();
}
