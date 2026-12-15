import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { CHAIN_LABEL, CHAIN_ORDER } from "./chains";
import { cardSafe, formatEth, shortAddress } from "./format";
import { chainLine } from "./summarize";
import type { Wrap } from "./types";

export type CardSize = "landscape" | "story";

const SIZE: Record<CardSize, { width: number; height: number }> = {
  landscape: { width: 1200, height: 630 },
  story: { width: 1080, height: 1920 },
};

const INK = "#14110f";
const PAPER = "#f4efe4";
const LIME = "#d6ff3c";
const HOT = "#ff4d88";
const MUTED = "#c8bfb4";

let fontsPromise: Promise<
  Array<{ name: string; data: Buffer; weight: 400 | 700; style: "normal" }>
> | null = null;

function loadFonts() {
  if (!fontsPromise) {
    const dir = path.join(process.cwd(), "assets", "fonts");
    fontsPromise = Promise.all([
      readFile(path.join(dir, "ArchivoBlack-Regular.ttf")),
      readFile(path.join(dir, "Outfit-Regular.ttf")),
      readFile(path.join(dir, "Outfit-Bold.ttf")),
    ]).then(([archivo, outfit, outfitBold]) => [
      { name: "Archivo", data: archivo, weight: 400, style: "normal" },
      { name: "Outfit", data: outfit, weight: 400, style: "normal" },
      { name: "Outfit", data: outfitBold, weight: 700, style: "normal" },
    ]);
  }
  return fontsPromise;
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

function ethSize(value: string, base: number): number {
  if (value.length > 10) return base - 18;
  if (value.length > 8) return base - 8;
  return base;
}

export async function renderAppCard(): Promise<ImageResponse> {
  const fonts = await loadFonts();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: LIME,
          color: INK,
          fontFamily: "Outfit",
        }}
      >
        <div style={{ height: 16, width: "100%", background: HOT, display: "flex" }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            padding: "42px 56px 48px",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 24, letterSpacing: 3, fontWeight: 700 }}>
              POIDH WRAPPED
            </div>
            <div style={{ display: "flex", fontFamily: "Archivo", fontSize: 32 }}>2026</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontFamily: "Archivo",
                fontSize: 108,
                lineHeight: 0.86,
                letterSpacing: -2,
              }}
            >
              Your year
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: "Archivo",
                fontSize: 108,
                lineHeight: 0.86,
                letterSpacing: -2,
              }}
            >
              on poidh.
            </div>
            <div style={{ display: "flex", fontSize: 30, marginTop: 22, maxWidth: 820 }}>
              Bounties, claims, and ETH for any wallet. Ethereum, Arbitrum, and Base.
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 700 }}>
            <div style={{ display: "flex" }}>Built for poidh bounty #1592</div>
            <div style={{ display: "flex" }}>poidh.xyz/base/bounty/1592</div>
          </div>
        </div>
      </div>
    ),
    { ...SIZE.landscape, fonts },
  );
}

function ChainDots({ wrap }: { wrap: Wrap }) {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      {CHAIN_ORDER.map((key) => {
        const chain = wrap.chains[key];
        const active = chain.created + chain.funded + chain.claims > 0;
        return (
          <div key={key} style={{ display: "flex", alignItems: "center", marginRight: 18 }}>
            <div
              style={{
                width: 12,
                height: 12,
                background: active ? LIME : "#4a453f",
                marginRight: 8,
                display: "flex",
              }}
            />
            <div style={{ display: "flex", fontSize: 20, color: active ? PAPER : MUTED }}>
              {CHAIN_LABEL[key]}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export async function renderWalletCard(wrap: Wrap, size: CardSize): Promise<ImageResponse> {
  const fonts = await loadFonts();
  const { width, height } = SIZE[size];
  const short = shortAddress(wrap.address);
  const safeName = cardSafe(wrap.displayName, short);
  const showAddress = safeName.toLowerCase() !== short.toLowerCase();
  const ethIn = formatEth(wrap.ethInWei);
  const ethOut = formatEth(wrap.ethEarnedWei);
  const subtitle = wrap.empty
    ? wrap.comments > 0
      ? "No bounties or claims in 2026"
      : "No poidh activity in 2026"
    : chainLine(wrap);
  const highlight = wrap.biggestWin
    ? `Best win ${formatEth(wrap.biggestWin.wei)} ETH`
    : wrap.biggestIn
      ? `Most put in ${formatEth(wrap.biggestIn.wei)} ETH`
      : wrap.busiestMonth
        ? `${wrap.busiestMonth.label} was the busiest month`
        : "A quiet year on poidh";

  const element =
    size === "landscape" ? (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: INK,
          color: PAPER,
          fontFamily: "Outfit",
        }}
      >
        <div style={{ height: 12, width: "100%", background: HOT, display: "flex" }} />
        <div style={{ display: "flex", flex: 1 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              padding: "32px 36px 28px 44px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ display: "flex", letterSpacing: 2, fontSize: 20, fontWeight: 700 }}>
                POIDH WRAPPED
              </div>
              <div style={{ display: "flex", fontFamily: "Archivo", fontSize: 24, color: LIME }}>
                2026
              </div>
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: "Archivo",
                fontSize: nameSize(safeName, false),
                lineHeight: 0.95,
                marginTop: 26,
                letterSpacing: -1,
              }}
            >
              {safeName}
            </div>
            <div style={{ display: "flex", color: MUTED, fontSize: 22, marginTop: 10 }}>
              {showAddress ? short : wrap.empty ? "No bounties or claims in 2026" : subtitle}
            </div>
            <div style={{ display: "flex", marginTop: "auto", paddingTop: 24 }}>
              <Stat value={String(wrap.created)} label="CREATED" />
              <Stat value={String(wrap.funded)} label="FUNDED" />
              <Stat value={String(wrap.claims)} label="CLAIMS" />
              <Stat value={String(wrap.won)} label="WON" />
            </div>
            <div style={{ display: "flex", marginTop: 18 }}>
              <ChainDots wrap={wrap} />
            </div>
          </div>
          <div
            style={{
              width: 390,
              background: LIME,
              color: INK,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "36px 36px 32px",
            }}
          >
            <div style={{ display: "flex", fontSize: 20, fontWeight: 700, letterSpacing: 1 }}>
              {wrap.empty ? "QUIET YEAR" : "ETH THIS YEAR"}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 18, letterSpacing: 1, fontWeight: 700 }}>
                ETH PUT IN
              </div>
              <div
                style={{
                  display: "flex",
                  fontFamily: "Archivo",
                  fontSize: ethSize(ethIn, 58),
                  lineHeight: 1,
                  marginTop: 8,
                }}
              >
                {ethIn}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 18,
                  letterSpacing: 1,
                  fontWeight: 700,
                  marginTop: 28,
                }}
              >
                ETH EARNED
              </div>
              <div
                style={{
                  display: "flex",
                  fontFamily: "Archivo",
                  fontSize: ethSize(ethOut, 58),
                  lineHeight: 1,
                  marginTop: 8,
                }}
              >
                {ethOut}
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 18 }}>{"pics or it didn't happen"}</div>
          </div>
        </div>
      </div>
    ) : (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: INK,
          color: PAPER,
          fontFamily: "Outfit",
        }}
      >
        <div style={{ height: 18, width: "100%", background: HOT, display: "flex" }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            background: LIME,
            color: INK,
            padding: "56px 64px 64px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
            <div style={{ display: "flex", letterSpacing: 2, fontSize: 24 }}>POIDH WRAPPED</div>
            <div style={{ display: "flex", fontFamily: "Archivo", fontSize: 28 }}>2026</div>
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Archivo",
              fontSize: nameSize(safeName, true),
              lineHeight: 0.92,
              marginTop: 48,
              letterSpacing: -2,
            }}
          >
            {safeName}
          </div>
          <div style={{ display: "flex", fontSize: 28, marginTop: 16 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", padding: "56px 64px", flex: 1 }}>
          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", flexDirection: "column", width: "50%" }}>
              <div style={{ display: "flex", color: MUTED, fontSize: 20, letterSpacing: 1 }}>
                ETH PUT IN
              </div>
              <div
                style={{
                  display: "flex",
                  fontFamily: "Archivo",
                  fontSize: ethSize(ethIn, 64),
                  color: LIME,
                  marginTop: 8,
                }}
              >
                {ethIn}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", width: "50%" }}>
              <div style={{ display: "flex", color: MUTED, fontSize: 20, letterSpacing: 1 }}>
                ETH EARNED
              </div>
              <div
                style={{
                  display: "flex",
                  fontFamily: "Archivo",
                  fontSize: ethSize(ethOut, 64),
                  color: LIME,
                  marginTop: 8,
                }}
              >
                {ethOut}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 36 }}>
            <StoryStat value={String(wrap.created)} label="BOUNTIES CREATED" />
            <StoryStat value={String(wrap.funded)} label="BOUNTIES FUNDED" />
            <StoryStat value={String(wrap.claims)} label="CLAIMS SUBMITTED" />
            <StoryStat value={String(wrap.won)} label="CLAIMS WON" />
          </div>
          <div
            style={{
              display: "flex",
              flex: 1,
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                fontFamily: "Archivo",
                fontSize: 68,
                lineHeight: 0.95,
                color: LIME,
              }}
            >
              {cardSafe(highlight, "A quiet year on poidh")}
            </div>
            {wrap.busiestMonth ? (
              <div style={{ display: "flex", fontSize: 30, marginTop: 22 }}>
                {`${wrap.busiestMonth.label} was busiest, ${wrap.busiestMonth.count} moves`}
              </div>
            ) : null}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <ChainDots wrap={wrap} />
            <div style={{ display: "flex", color: MUTED, fontSize: 22, marginTop: 22 }}>
              {"pics or it didn't happen"}
            </div>
          </div>
        </div>
      </div>
    );

  return new ImageResponse(element, { width, height, fonts });
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: 150 }}>
      <div style={{ display: "flex", fontFamily: "Archivo", fontSize: 48, lineHeight: 1 }}>{value}</div>
      <div style={{ display: "flex", color: MUTED, fontSize: 16, letterSpacing: 1, marginTop: 8 }}>
        {label}
      </div>
    </div>
  );
}

function StoryStat({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "50%", marginBottom: 36 }}>
      <div style={{ display: "flex", fontFamily: "Archivo", fontSize: 84, lineHeight: 0.9 }}>{value}</div>
      <div style={{ display: "flex", color: MUTED, fontSize: 20, letterSpacing: 1, marginTop: 10 }}>
        {label}
      </div>
    </div>
  );
}
