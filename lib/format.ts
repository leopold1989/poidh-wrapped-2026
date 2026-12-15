export function parseWei(value: unknown): bigint {
  if (typeof value === "bigint") return value >= 0n ? value : 0n;
  if (typeof value === "string" && /^\d+$/.test(value)) return BigInt(value);
  return 0n;
}

export function formatEth(wei: bigint): string {
  const negative = wei < 0n;
  const abs = negative ? -wei : wei;
  const digits = abs !== 0n && abs < 10n ** 16n ? 6 : 4;
  const scale = 10n ** BigInt(digits);
  const base = 10n ** 18n;
  const rounded = (abs * scale + base / 2n) / base;
  const whole = rounded / scale;
  const frac = (rounded % scale)
    .toString()
    .padStart(digits, "0")
    .replace(/0+$/, "");
  const text = frac ? `${whole.toString()}.${frac}` : whole.toString();
  return negative ? `-${text}` : text;
}

export function shortAddress(address: string): string {
  if (address.length < 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function cardSafe(value: string, fallback: string): string {
  const clean = value
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return clean || fallback;
}
