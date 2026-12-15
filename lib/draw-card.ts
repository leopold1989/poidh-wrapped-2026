import { CHAIN_LABEL, CHAIN_ORDER } from "./chains";
import { cardSafe, formatEth, shortAddress } from "./format";
import { chainLine } from "./summarize";
import type { Wrap } from "./types";

export type CardSize = "landscape" | "story";

export type CardFonts = { display: string; sans: string };

const SIZE: Record<CardSize, { width: number; height: number }> = {
  landscape: { width: 1200, height: 630 },
  story: { width: 1080, height: 1920 },
};

const INK = "#14110f";
const PAPER = "#f4efe4";
const LIME = "#d6ff3c";
const HOT = "#ff4d88";
const MUTED = "#c8bfb4";
const DIM = "#4a453f";

function quote(family: string): string {
  return `"${family.replace(/"/g, "")}"`;
}

function useFont(
  ctx: CanvasRenderingContext2D,
  fonts: CardFonts,
  kind: "display" | "sans",
  size: number,
  weight: 400 | 700,
) {
  const family = quote(kind === "display" ? fonts.display : fonts.sans);
  ctx.font = `${weight} ${size}px ${family}`;
}

function fillSpaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
): number {
  if (spacing === 0) {
    ctx.fillText(text, x, y);
    return ctx.measureText(text).width;
  }
  let cursor = x;
  for (const ch of text) {
    ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + spacing;
  }
  return cursor - x - spacing;
}

function ellipsis(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut}…`;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length > 0 ? lines : [""];
}

function nameSize(name: string, story: boolean): number {
  if (story) {
    if (name.length > 22) return 64;
    if (name.length > 14) return 80;
    return 96;
  }
  if (name.length > 22) return 40;
  if (name.length > 16) return 52;
  return 68;
}

function fitDisplay(
  ctx: CanvasRenderingContext2D,
  fonts: CardFonts,
  text: string,
  start: number,
  maxWidth: number,
): number {
  let size = start;
  while (size > 28) {
    useFont(ctx, fonts, "display", size, 400);
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  useFont(ctx, fonts, "display", 28, 400);
  return 28;
}

export function readFonts(): CardFonts {
  const style = getComputedStyle(document.body);
  const pick = (variable: string, fallback: string) => {
    const raw = style.getPropertyValue(variable).split(",")[0]?.trim() ?? "";
    return raw.replace(/^["']|["']$/g, "") || fallback;
  };
  return {
    display: pick("--font-display", "Archivo Black"),
    sans: pick("--font-sans", "Outfit"),
  };
}

function paintChains(
  ctx: CanvasRenderingContext2D,
  wrap: Wrap,
  fonts: CardFonts,
  x: number,
  y: number,
  ink: string,
) {
  let cursor = x;
  useFont(ctx, fonts, "sans", 20, 400);
  for (const key of CHAIN_ORDER) {
    const chain = wrap.chains[key];
    const active = chain.created + chain.funded + chain.claims > 0;
    ctx.fillStyle = active ? LIME : DIM;
    ctx.fillRect(cursor, y + 4, 12, 12);
    ctx.fillStyle = active ? ink : MUTED;
    const label = CHAIN_LABEL[key];
    ctx.fillText(label, cursor + 20, y);
    cursor += 20 + ctx.measureText(label).width + 18;
  }
}

function cardCopy(wrap: Wrap) {
  const short = shortAddress(wrap.address);
  const safeName = cardSafe(wrap.displayName, short);
  const showAddress = safeName.toLowerCase() !== short.toLowerCase();
  const subtitle = wrap.empty
    ? wrap.comments > 0
      ? "No bounties or claims in 2026"
      : "No poidh activity in 2026"
    : chainLine(wrap);
  const underName = showAddress ? short : wrap.empty ? "No bounties or claims in 2026" : subtitle;
  const highlight = wrap.biggestWin
    ? `Best win ${formatEth(wrap.biggestWin.wei)} ETH`
    : wrap.biggestIn
      ? `Most put in ${formatEth(wrap.biggestIn.wei)} ETH`
      : wrap.busiestMonth
        ? `${wrap.busiestMonth.label} was the busiest month`
        : "A quiet year on poidh";
  return {
    short,
    safeName,
    ethIn: formatEth(wrap.ethInWei),
    ethOut: formatEth(wrap.ethEarnedWei),
    subtitle,
    underName,
    highlight: cardSafe(highlight, "A quiet year on poidh"),
  };
}

function paintLandscape(ctx: CanvasRenderingContext2D, wrap: Wrap, fonts: CardFonts) {
  const width = SIZE.landscape.width;
  const height = SIZE.landscape.height;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = HOT;
  ctx.fillRect(0, 0, width, 12);
  ctx.fillStyle = LIME;
  ctx.fillRect(810, 12, 390, height - 12);

  const copy = cardCopy(wrap);
  ctx.textBaseline = "top";

  ctx.fillStyle = PAPER;
  useFont(ctx, fonts, "sans", 20, 700);
  fillSpaced(ctx, "POIDH WRAPPED", 44, 44, 2);

  ctx.fillStyle = LIME;
  useFont(ctx, fonts, "display", 24, 400);
  const yearWidth = ctx.measureText("2026").width;
  ctx.fillText("2026", 810 - 36 - yearWidth, 42);

  const size = nameSize(copy.safeName, false);
  ctx.fillStyle = PAPER;
  useFont(ctx, fonts, "display", size, 400);
  ctx.fillText(ellipsis(ctx, copy.safeName, 720), 44, 108);

  ctx.fillStyle = MUTED;
  useFont(ctx, fonts, "sans", 22, 400);
  ctx.fillText(ellipsis(ctx, copy.underName, 720), 44, 108 + size + 12);

  const stats = [
    [String(wrap.created), "CREATED"],
    [String(wrap.funded), "FUNDED"],
    [String(wrap.claims), "CLAIMS"],
    [String(wrap.won), "WON"],
  ] as const;
  const statY = 430;
  stats.forEach(([value, label], index) => {
    const x = 44 + index * 185;
    ctx.fillStyle = PAPER;
    useFont(ctx, fonts, "display", 48, 400);
    ctx.fillText(value, x, statY);
    ctx.fillStyle = MUTED;
    useFont(ctx, fonts, "sans", 16, 400);
    fillSpaced(ctx, label, x, statY + 56, 1);
  });
  paintChains(ctx, wrap, fonts, 44, 560, PAPER);

  const rx = 846;
  const inner = 318;
  ctx.fillStyle = INK;
  useFont(ctx, fonts, "sans", 20, 700);
  fillSpaced(ctx, wrap.empty ? "QUIET YEAR" : "ETH THIS YEAR", rx, 48, 1);

  const amounts: Array<[string, string, number]> = [
    ["ETH PUT IN", copy.ethIn, 250],
    ["ETH EARNED", copy.ethOut, 400],
  ];
  for (const [label, value, y] of amounts) {
    ctx.fillStyle = INK;
    useFont(ctx, fonts, "sans", 18, 700);
    fillSpaced(ctx, label, rx, y, 1);
    const fitted = fitDisplay(ctx, fonts, value, 58, inner);
    useFont(ctx, fonts, "display", fitted, 400);
    ctx.fillText(value, rx, y + 28);
  }

  ctx.fillStyle = INK;
  useFont(ctx, fonts, "sans", 18, 400);
  ctx.fillText("pics or it didn't happen", rx, height - 54);
}

function paintStory(ctx: CanvasRenderingContext2D, wrap: Wrap, fonts: CardFonts) {
  const { width, height } = SIZE.story;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = HOT;
  ctx.fillRect(0, 0, width, 18);

  const copy = cardCopy(wrap);
  const size = nameSize(copy.safeName, true);
  const headerBottom = 18 + 56 + 36 + 48 + size + 16 + 36 + 64;
  ctx.fillStyle = LIME;
  ctx.fillRect(0, 18, width, headerBottom - 18);
  ctx.textBaseline = "top";

  ctx.fillStyle = INK;
  useFont(ctx, fonts, "sans", 24, 700);
  fillSpaced(ctx, "POIDH WRAPPED", 64, 74, 2);
  useFont(ctx, fonts, "display", 28, 400);
  const yearWidth = ctx.measureText("2026").width;
  ctx.fillText("2026", width - 64 - yearWidth, 70);

  useFont(ctx, fonts, "display", size, 400);
  ctx.fillText(ellipsis(ctx, copy.safeName, width - 128), 64, 74 + 36 + 48);
  useFont(ctx, fonts, "sans", 28, 400);
  ctx.fillText(ellipsis(ctx, copy.subtitle, width - 128), 64, 74 + 36 + 48 + size + 16);

  const contentX = 64;
  const contentW = width - 128;
  let y = headerBottom + 56;

  const eth = [
    ["ETH PUT IN", copy.ethIn],
    ["ETH EARNED", copy.ethOut],
  ] as const;
  eth.forEach(([label, value], index) => {
    const x = contentX + index * (contentW / 2);
    ctx.fillStyle = MUTED;
    useFont(ctx, fonts, "sans", 20, 400);
    fillSpaced(ctx, label, x, y, 1);
    ctx.fillStyle = LIME;
    const fitted = fitDisplay(ctx, fonts, value, 64, contentW / 2 - 24);
    useFont(ctx, fonts, "display", fitted, 400);
    ctx.fillText(value, x, y + 32);
  });
  y += 120;

  const stats = [
    [String(wrap.created), "BOUNTIES CREATED"],
    [String(wrap.funded), "BOUNTIES FUNDED"],
    [String(wrap.claims), "CLAIMS SUBMITTED"],
    [String(wrap.won), "CLAIMS WON"],
  ] as const;
  stats.forEach(([value, label], index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = contentX + column * (contentW / 2);
    const sy = y + row * 150;
    ctx.fillStyle = PAPER;
    useFont(ctx, fonts, "display", 76, 400);
    ctx.fillText(value, x, sy);
    ctx.fillStyle = MUTED;
    useFont(ctx, fonts, "sans", 20, 400);
    fillSpaced(ctx, label, x, sy + 86, 1);
  });
  y += 320;

  const chainsY = height - 120;
  ctx.fillStyle = LIME;
  let highlightSize = 64;
  useFont(ctx, fonts, "display", highlightSize, 400);
  let lines = wrapLines(ctx, copy.highlight, contentW);
  while (lines.length > 3 && highlightSize > 40) {
    highlightSize -= 4;
    useFont(ctx, fonts, "display", highlightSize, 400);
    lines = wrapLines(ctx, copy.highlight, contentW);
  }
  const lineHeight = highlightSize + 8;
  const extra = wrap.busiestMonth ? 48 : 0;
  const blockHeight = lines.length * lineHeight + extra;
  const regionBottom = chainsY - 24;
  let textY = y + Math.max(0, (regionBottom - y - blockHeight) / 2);
  for (const line of lines) {
    ctx.fillText(line, contentX, textY);
    textY += lineHeight;
  }
  if (wrap.busiestMonth) {
    ctx.fillStyle = PAPER;
    useFont(ctx, fonts, "sans", 30, 400);
    const busy = `${wrap.busiestMonth.label} was busiest, ${wrap.busiestMonth.count} moves`;
    ctx.fillText(ellipsis(ctx, busy, contentW), contentX, textY + 8);
  }

  paintChains(ctx, wrap, fonts, contentX, chainsY, PAPER);
  ctx.fillStyle = MUTED;
  useFont(ctx, fonts, "sans", 22, 400);
  ctx.fillText("pics or it didn't happen", contentX, chainsY + 40);
}

export function paintCard(
  canvas: HTMLCanvasElement,
  wrap: Wrap,
  size: CardSize,
  fonts: CardFonts,
) {
  const { width, height } = SIZE[size];
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  if (size === "landscape") paintLandscape(ctx, wrap, fonts);
  else paintStory(ctx, wrap, fonts);
}

export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("png"))), "image/png");
  });
}

export function cardPixelSize(size: CardSize): { width: number; height: number } {
  return SIZE[size];
}
