/** 2026-01-01T00:00:00Z */
export const YEAR_START = 1_767_225_600;
/** 2027-01-01T00:00:00Z, exclusive */
export const YEAR_END = 1_798_761_600;

export function toUnix(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    if (value <= 0) return null;
    return value > 1e12 ? Math.floor(value / 1000) : Math.floor(value);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d+$/.test(trimmed)) {
      const n = Number(trimmed);
      if (!Number.isFinite(n) || n <= 0) return null;
      return n > 1e12 ? Math.floor(n / 1000) : n;
    }
    const ms = Date.parse(trimmed);
    if (!Number.isNaN(ms)) return Math.floor(ms / 1000);
  }
  return null;
}

export function inYear(unix: number): boolean {
  return unix >= YEAR_START && unix < YEAR_END;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  timeZone: "UTC",
});

export function formatDate(unix: number): string {
  return dateFormat.format(new Date(unix * 1000));
}

export function formatMonth(unix: number): string {
  return monthFormat.format(new Date(unix * 1000));
}

export function monthIndex(unix: number): number {
  return new Date(unix * 1000).getUTCMonth();
}
