import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// A calm walk through the brand image bank (design/brand), chapter by chapter.

const A_LEGS = "M26 118 L128 16 L230 118 H187.6 L128 58.4 L68.4 118Z";
const A_BAR = "M102.4 84 H153.6 L171.6 102 H84.4Z";
const V = "M26 138 L128 240 L230 138 H187.6 L128 197.6 L68.4 138Z";
const OUTLINE = "M128 16 L230 128 L128 240 L26 128Z";

const C = {
  bg: "#faf7f0",
  card: "#ffffff",
  ink: "#1a1726",
  muted: "#6b6474",
  a: "#e05a2b",
  v: "#4757e8",
  gold: "#c9971f",
  goldDeep: "#a8780f",
  night: "#0f0e1a",
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const soft = Easing.bezier(0.22, 1, 0.36, 1);
const img = (p: string) => staticFile(`brand/${p}`);

/** Chapters: start frame and length (30 fps). They overlap by FADE frames. */
const FADE = 12;
export const CHAPTERS = [
  { id: "intro", title: "", from: 0, len: 96 },
  { id: "logo", title: "Le logo", from: 90, len: 156 },
  { id: "couleurs-logo", title: "Cinq versions", from: 240, len: 126 },
  { id: "palette", title: "Couleurs", from: 360, len: 126 },
  { id: "typo", title: "Typographie", from: 480, len: 96 },
  { id: "motif", title: "Motif wax", from: 570, len: 96 },
  { id: "icones", title: "Icônes", from: 660, len: 126 },
  { id: "reseaux", title: "Réseaux sociaux", from: 780, len: 96 },
  { id: "situations", title: "En situation", from: 870, len: 96 },
  { id: "fin", title: "", from: 960, len: 90 },
] as const;
export const TOUR_FRAMES = 1050;

export const BrandTour: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: "Jakarta", color: C.ink }}>
      {CHAPTERS.map((ch, i) => (
        <Sequence key={ch.id} from={ch.from} durationInFrames={ch.len} layout="none">
          <Chapter len={ch.len} last={i === CHAPTERS.length - 1}>
            {scene(ch.id)}
          </Chapter>
        </Sequence>
      ))}
      <ChapterBar frame={f} />
      <TourSounds />
    </AbsoluteFill>
  );
};

function scene(id: (typeof CHAPTERS)[number]["id"]) {
  switch (id) {
    case "intro":
      return <Intro />;
    case "logo":
      return <Compositions />;
    case "couleurs-logo":
      return <SchemeCycle />;
    case "palette":
      return <Palette />;
    case "typo":
      return <Typo />;
    case "motif":
      return <Pattern />;
    case "icones":
      return <Icons />;
    case "reseaux":
      return <Social />;
    case "situations":
      return <Situations />;
    case "fin":
      return <Outro />;
  }
}

/** Each chapter fades and drifts in, then out, so they cross-fade. */
const Chapter: React.FC<{ len: number; last: boolean; children: React.ReactNode }> = ({ len, last, children }) => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, FADE], [0, 1], { ...clamp, easing: soft });
  const exit = last ? 1 : interpolate(f, [len - FADE, len], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: enter * exit, translate: `0 ${(1 - enter) * 24}px` }}>{children}</AbsoluteFill>
  );
};

/** Top: chapter number and name. Bottom: a gold line that fills as the tour goes. */
const ChapterBar: React.FC<{ frame: number }> = ({ frame }) => {
  const numbered = CHAPTERS.filter((c) => c.title);
  const current = [...numbered].reverse().find((c) => frame >= c.from + 4);
  const index = current ? numbered.indexOf(current) + 1 : 0;
  const visible = interpolate(frame, [90, 104, 960, 972], [0, 1, 1, 0], clamp);
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 56,
          left: 80,
          display: "flex",
          alignItems: "baseline",
          gap: 18,
          opacity: visible,
        }}
      >
        <span style={{ fontWeight: 800, fontSize: 22, letterSpacing: "0.18em", color: C.goldDeep }}>
          {String(index).padStart(2, "0")} / {String(numbered.length).padStart(2, "0")}
        </span>
        <span style={{ fontFamily: "DMSerif", fontSize: 40 }}>{current?.title ?? ""}</span>
      </div>
      <div style={{ position: "absolute", top: 60, right: 80, opacity: visible, display: "flex", alignItems: "center", gap: 14 }}>
        <Mark size={34} />
        <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: "0.16em", color: C.muted }}>IDENTITÉ VISUELLE</span>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, bottom: 54, height: 3, background: "#0000000f", opacity: visible }}>
        <div
          style={{
            height: "100%",
            background: C.gold,
            width: `${interpolate(frame, [90, 960], [0, 100], clamp)}%`,
          }}
        />
      </div>
    </>
  );
};

const Mark: React.FC<{ size: number; a?: string; v?: string }> = ({ size, a = C.a, v = C.v }) => (
  <svg viewBox="0 0 256 256" width={size} height={size}>
    <path fill={a} d={A_LEGS} />
    <path fill={a} d={A_BAR} />
    <path fill={v} d={V} />
  </svg>
);

const Centered: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", ...style }}>{children}</AbsoluteFill>
);

// ---------- scenes ----------

const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const halves = spring({ frame: f - 14, fps, config: { damping: 18, stiffness: 90 } });
  return (
    <Centered style={{ flexDirection: "column", gap: 36 }}>
      <svg viewBox="0 0 256 256" width={300} height={300} style={{ overflow: "visible" }}>
        <path
          d={OUTLINE}
          fill="none"
          stroke={C.gold}
          strokeWidth={2.5}
          strokeDasharray={620}
          strokeDashoffset={interpolate(f, [0, 30], [620, 0], { ...clamp, easing: soft })}
          opacity={interpolate(f, [34, 48], [1, 0], clamp)}
        />
        <g transform={`translate(0 ${(1 - halves) * -60})`} opacity={halves}>
          <path fill={C.a} d={A_LEGS} />
          <path fill={C.a} d={A_BAR} />
        </g>
        <path transform={`translate(0 ${(1 - halves) * 60})`} opacity={halves} fill={C.v} d={V} />
      </svg>
      <div
        style={{
          fontFamily: "DMSerif",
          fontSize: 76,
          opacity: interpolate(f, [40, 60], [0, 1], clamp),
          translate: `0 ${interpolate(f, [40, 60], [16, 0], { ...clamp, easing: soft })}px`,
        }}
      >
        Action <i style={{ color: C.goldDeep }}>ou</i> Vérité
      </div>
      <div
        style={{
          fontWeight: 800,
          fontSize: 24,
          letterSpacing: "0.24em",
          color: C.muted,
          opacity: interpolate(f, [52, 70], [0, 1], clamp),
        }}
      >
        IDENTITÉ VISUELLE
      </div>
    </Centered>
  );
};

const COMPOSITIONS = ["symbole", "horizontal", "empile", "trois-lignes", "signature", "nom-seul"] as const;
const COMPOSITION_NAMES = ["Symbole", "Horizontal", "Empilé", "Trois lignes", "Signature", "Nom seul"];

const Compositions: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Centered>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 480px)", gap: 28, marginTop: 30 }}>
        {COMPOSITIONS.map((name, i) => {
          const s = spring({ frame: f - 10 - i * 9, fps, config: { damping: 16, stiffness: 120 } });
          return (
            <div
              key={name}
              style={{
                height: 300,
                background: C.card,
                borderRadius: 24,
                boxShadow: "0 1px 0 #0000000a, 0 12px 30px #1a172610",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 18,
                opacity: s,
                scale: interpolate(s, [0, 1], [0.92, 1]),
              }}
            >
              <Img src={img(`01-logo/${name}-couleur.png`)} style={{ maxWidth: 380, maxHeight: 190, objectFit: "contain" }} />
              <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: "0.16em", color: C.muted }}>
                {COMPOSITION_NAMES[i]!.toUpperCase()}
              </div>
            </div>
          );
        })}
      </div>
    </Centered>
  );
};

const SCHEMES = [
  { id: "couleur", bg: "#ffffff", label: "Couleur sur clair" },
  { id: "nuit", bg: C.night, label: "Couleur sur nuit" },
  { id: "noir", bg: "#ffffff", label: "Noir" },
  { id: "blanc", bg: C.night, label: "Blanc" },
  { id: "or", bg: C.night, label: "Or" },
] as const;
export const SCHEME_STEP = 24;

const SchemeCycle: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Centered style={{ flexDirection: "column", gap: 34 }}>
      <div style={{ position: "relative", width: 1300, height: 520, borderRadius: 32, overflow: "hidden", boxShadow: "0 18px 40px #1a172618" }}>
        {SCHEMES.map((s, i) => {
          // Each version wipes in from the left over the previous one.
          const t = interpolate(f, [8 + i * SCHEME_STEP, 8 + i * SCHEME_STEP + 14], [0, 100], { ...clamp, easing: soft });
          return (
            <div
              key={s.id}
              style={{
                position: "absolute",
                inset: 0,
                background: s.bg,
                clipPath: i === 0 ? undefined : `inset(0 ${100 - t}% 0 0)`,
                display: "grid",
                placeItems: "center",
              }}
            >
              <Img src={img(`01-logo/signature-${s.id}.png`)} style={{ width: 1000 }} />
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 14 }}>
        {SCHEMES.map((s, i) => {
          const on = f >= 8 + i * SCHEME_STEP && (i === SCHEMES.length - 1 || f < 8 + (i + 1) * SCHEME_STEP);
          return (
            <div
              key={s.id}
              style={{
                padding: "10px 20px",
                borderRadius: 999,
                fontWeight: 700,
                fontSize: 18,
                background: on ? C.ink : "transparent",
                color: on ? "#fff" : C.muted,
                border: `1.5px solid ${on ? C.ink : "#0000001a"}`,
              }}
            >
              {s.label}
            </div>
          );
        })}
      </div>
    </Centered>
  );
};

const PALETTE = [
  { name: "Orange Action", hex: "#E05A2B" },
  { name: "Bleu Vérité", hex: "#4757E8" },
  { name: "Or", hex: "#E3B23C" },
  { name: "Or profond", hex: "#A8780F" },
  { name: "Nuit", hex: "#0F0E1A" },
  { name: "Ivoire", hex: "#F4ECDD" },
  { name: "Encre", hex: "#1A1726" },
];
export const PALETTE_STEP = 7;

const Palette: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Centered>
      <div style={{ display: "flex", gap: 20, alignItems: "flex-end", marginTop: 40 }}>
        {PALETTE.map((p, i) => {
          const t = interpolate(f, [10 + i * PALETTE_STEP, 10 + i * PALETTE_STEP + 20], [0, 1], { ...clamp, easing: soft });
          return (
            <div key={p.hex} style={{ width: 200, opacity: t, translate: `0 ${(1 - t) * 60}px` }}>
              <div
                style={{
                  height: 380 - (i % 2) * 40,
                  background: p.hex,
                  borderRadius: 22,
                  boxShadow: p.hex === "#F4ECDD" ? "inset 0 0 0 1.5px #0000001a" : undefined,
                }}
              />
              <div style={{ fontWeight: 800, fontSize: 20, marginTop: 16 }}>{p.name}</div>
              <div style={{ fontFamily: "monospace", fontSize: 18, color: C.muted, marginTop: 4 }}>{p.hex}</div>
            </div>
          );
        })}
      </div>
    </Centered>
  );
};

const Typo: React.FC = () => {
  const f = useCurrentFrame();
  const t = (d: number) => interpolate(f, [d, d + 18], [0, 1], { ...clamp, easing: soft });
  return (
    <Centered style={{ flexDirection: "row", gap: 180 }}>
      <div style={{ opacity: t(8), translate: `0 ${(1 - t(8)) * 30}px` }}>
        <div style={{ fontFamily: "DMSerif", fontSize: 260, lineHeight: 1 }}>Aa</div>
        <div style={{ fontFamily: "DMSerif", fontSize: 46 }}>DM Serif Display</div>
        <div style={{ fontFamily: "DMSerif", fontStyle: "italic", fontSize: 34, color: C.goldDeep }}>le nom, les titres, le « ou »</div>
      </div>
      <div style={{ opacity: t(22), translate: `0 ${(1 - t(22)) * 30}px` }}>
        <div style={{ fontWeight: 800, fontSize: 260, lineHeight: 1 }}>Aa</div>
        <div style={{ fontWeight: 800, fontSize: 46 }}>Plus Jakarta Sans</div>
        <div style={{ fontWeight: 600, fontSize: 30, color: C.muted }}>les textes, les boutons, l’interface</div>
      </div>
    </Centered>
  );
};

const Pattern: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Centered>
      {/* The pattern drifts slowly inside a panel, the brand mark at its centre. */}
      <div
        style={{
          position: "relative",
          width: 1500,
          height: 760,
          marginTop: 30,
          borderRadius: 32,
          overflow: "hidden",
          boxShadow: "0 18px 40px #1a172622",
        }}
      >
        <Img
          src={img("02-identite/motif-wax-nuit.png")}
          style={{
            position: "absolute",
            width: 1900,
            left: interpolate(f, [0, 96], [-60, -300]),
            top: -60,
            scale: interpolate(f, [0, 96], [1.12, 1.02]),
          }}
        />
        <Centered>
          <div
            style={{
              background: C.night,
              borderRadius: "50%",
              width: 340,
              height: 340,
              display: "grid",
              placeItems: "center",
              boxShadow: `0 0 0 8px ${C.gold}`,
            }}
          >
            <Mark size={210} a="#f26a3a" v="#6b78f5" />
          </div>
        </Centered>
      </div>
    </Centered>
  );
};

const ICONS = ["nuit", "ivoire", "terre", "kente", "indigo", "blanc"];
export const ICON_STEP = 8;

const Icons: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Centered>
      <div style={{ display: "flex", gap: 34, marginTop: 30 }}>
        {ICONS.map((n, i) => {
          const s = spring({ frame: f - 10 - i * ICON_STEP, fps, config: { damping: 14, stiffness: 110 } });
          return (
            <div key={n} style={{ textAlign: "center" }}>
              <Img
                src={img(`03-icones/icone-app-${n}.png`)}
                style={{
                  width: 230,
                  height: 230,
                  borderRadius: 54,
                  boxShadow: "0 14px 30px #1a172620",
                  rotate: `${(1 - s) * -14}deg`,
                  scale: interpolate(s, [0, 1], [0.6, 1]),
                  opacity: s,
                }}
              />
              <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: "0.16em", color: C.muted, marginTop: 18, opacity: s }}>
                {n.toUpperCase()}
              </div>
            </div>
          );
        })}
      </div>
    </Centered>
  );
};

const Social: React.FC = () => {
  const f = useCurrentFrame();
  const items = [
    { src: "04-reseaux/post-action.png", w: 380, h: 380 },
    { src: "04-reseaux/story-nuit.png", w: 300, h: 533 },
    { src: "04-reseaux/post-invitation.png", w: 380, h: 380 },
    { src: "04-reseaux/story-blanc.png", w: 300, h: 533 },
    { src: "04-reseaux/post-verite.png", w: 380, h: 380 },
  ];
  // The row glides slowly left, like scrolling a feed.
  return (
    <Centered>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 34,
          translate: `${interpolate(f, [0, 96], [160, -160])}px 30px`,
        }}
      >
        {items.map((it, i) => {
          const t = interpolate(f, [6 + i * 6, 24 + i * 6], [0, 1], { ...clamp, easing: soft });
          return (
            <Img
              key={it.src}
              src={img(it.src)}
              style={{
                width: it.w,
                height: it.h,
                borderRadius: 26,
                boxShadow: "0 16px 36px #1a172624",
                opacity: t,
                translate: `0 ${(1 - t) * 50}px`,
              }}
            />
          );
        })}
      </div>
    </Centered>
  );
};

const Situations: React.FC = () => {
  const f = useCurrentFrame();
  const shots = ["05-situations/carte-de-defi.png", "05-situations/affiche-soiree.png", "05-situations/autocollants.png"];
  return (
    <AbsoluteFill>
      {shots.map((s, i) => {
        const start = i * 30;
        const o = interpolate(f, [start, start + 10, start + 32, start + 42], [0, 1, 1, i === shots.length - 1 ? 1 : 0], clamp);
        return (
          <Centered key={s} style={{ opacity: o }}>
            <Img
              src={img(s)}
              style={{
                height: 760,
                borderRadius: 30,
                boxShadow: "0 20px 50px #1a172628",
                // Slow « Ken Burns » push-in.
                scale: interpolate(f, [start, start + 42], [1, 1.06]),
                marginTop: 30,
              }}
            />
          </Centered>
        );
      })}
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [6, 30], [0, 1], { ...clamp, easing: soft });
  return (
    <Centered style={{ flexDirection: "column", gap: 30 }}>
      <Img src={img("01-logo/signature-couleur.png")} style={{ width: 1100, opacity: t, scale: interpolate(t, [0, 1], [0.96, 1]) }} />
      <div style={{ fontWeight: 600, fontSize: 26, color: C.muted, opacity: interpolate(f, [26, 46], [0, 1], clamp) }}>
        Banque d’images · design/brand
      </div>
    </Centered>
  );
};

// ---------- sounds: soft, warm, never harsh ----------

/** Frames where something lands, for the sound and the mix check. */
export const TOUR_CUES = {
  introSwish: 0,
  logoFormed: 30,
  chapters: CHAPTERS.slice(1).map((c) => c.from),
  compositionPops: COMPOSITIONS.map((_, i) => 90 + 10 + i * 9),
  schemeClicks: SCHEMES.slice(1).map((_, i) => 240 + 8 + (i + 1) * SCHEME_STEP),
  paletteTaps: PALETTE.map((_, i) => 360 + 10 + i * PALETTE_STEP),
  iconPops: ICONS.map((_, i) => 660 + 10 + i * ICON_STEP),
  outro: 966,
};

const TourSounds: React.FC = () => {
  const at = (frame: number, file: string, volume: number) => (
    <Sequence key={`${file}-${frame}`} from={Math.max(0, Math.round(frame - (SOFT_LEADS[file] ?? 0) * 30))} layout="none">
      <Audio src={staticFile(`sfx-soft/${file}`)} volume={volume} />
    </Sequence>
  );
  return (
    <>
      {at(18, "swish-gentle.wav", 0.7)}
      {at(TOUR_CUES.logoFormed, "drop-long.wav", 0.75)}
      {TOUR_CUES.chapters.map((fr) => at(fr, "swish-soft.wav", 0.55))}
      {TOUR_CUES.compositionPops.map((fr) => at(fr, "pop.wav", 0.5))}
      {TOUR_CUES.schemeClicks.map((fr) => at(fr, "wood-knock.wav", 0.75))}
      {TOUR_CUES.paletteTaps.map((fr) => at(fr, "drop-short.wav", 0.85))}
      {TOUR_CUES.iconPops.map((fr) => at(fr, "pop.wav", 0.5))}
      {at(796, "swish-slow.wav", 0.5)}
      {at(TOUR_CUES.outro, "drop-long.wav", 0.7)}
      {at(TOUR_CUES.outro + 4, "swish-slow.wav", 0.45)}
    </>
  );
};

/**
 * Soft, warm recordings (Openverse, CC0; credits in public/sfx-soft/credits.json), treble softened
 * and quietened. Seconds from the start of each file to its attack, measured with real-sfx.
 */
const SOFT_LEADS: Record<string, number> = {
  "swish-gentle.wav": 0.83,
  "swish-soft.wav": 0.86,
  "swish-slow.wav": 0.92,
  "pop.wav": 0.04,
  "wood-knock.wav": 0.01,
  "drop-short.wav": 0.03,
  "drop-long.wav": 0.11,
};
