import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

// « A sur V »: the A of Action on the V of Vérité make a wax diamond (256 grid).
const A_LEGS = "M26 118 L128 16 L230 118 H187.6 L128 58.4 L68.4 118Z";
const A_BAR = "M102.4 84 H153.6 L171.6 102 H84.4Z";
const V = "M26 138 L128 240 L230 138 H187.6 L128 197.6 L68.4 138Z";

const C = {
  bg: "#0f0e1a",
  bgGlow: "#23203d",
  a: "#f26a3a",
  v: "#6b78f5",
  gold: "#e3b23c",
  ivory: "#f4ecdd",
};

void loadFont({ family: "DMSerif", url: staticFile("fonts/dm-serif-display-latin-400-normal.woff2") });
void loadFont({
  family: "DMSerif",
  url: staticFile("fonts/dm-serif-display-latin-400-italic.woff2"),
  style: "italic",
});
void loadFont({
  family: "Jakarta",
  url: staticFile("fonts/plus-jakarta-sans-latin-wght-normal.woff2"),
  weight: "100 900",
});

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Key moments, in frames at 30 fps. */
export const T = {
  aIn: 30,
  vIn: 40,
  snap: 66,
  spinStart: 78,
  spinEnd: 150,
  part: 162,
  ouIn: 166,
  close: 196,
  rise: 200,
  word: 222,
  tagline: 286,
  band: 300,
  sparkle: 360,
  out: 396,
  end: 420,
} as const;

const MARK = 520; // px
const unit = MARK / 256;

export const LogoReveal: React.FC = () => {
  const f = useCurrentFrame();

  const aY = interpolate(f, [T.aIn, T.snap], [-1500, 0], {
    ...clamp,
    easing: Easing.bezier(0.55, 0, 0.9, 0.4),
  });
  const vY = interpolate(f, [T.vIn, T.snap], [1500, 0], {
    ...clamp,
    easing: Easing.bezier(0.55, 0, 0.9, 0.4),
  });
  // The two halves part to let « ou » in, then close again.
  const gap = interpolate(f, [T.part, T.part + 14, T.close, T.close + 10], [0, 46, 46, 0], {
    ...clamp,
    easing: Easing.bezier(0.33, 1, 0.68, 1),
  });
  const shake =
    f >= T.snap && f < T.snap + 10 ? Math.sin(f * 2.7) * (T.snap + 10 - f) * 2.2 : 0;
  const spin = interpolate(f, [T.spinStart, T.spinEnd], [0, 720], {
    ...clamp,
    easing: Easing.bezier(0.15, 0.85, 0.25, 1),
  });
  const rise = interpolate(f, [T.rise, T.rise + 30], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  const fadeOut = interpolate(f, [T.out, T.end], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: C.bg, opacity: fadeOut, overflow: "hidden" }}>
      <Background frame={f} />
      <Shockwave frame={f} />
      <Burst frame={f} />

      {/* The mark */}
      <div
        style={{
          position: "absolute",
          left: 540 - MARK / 2,
          top: 860 - MARK / 2,
          width: MARK,
          height: MARK,
          translate: `${shake}px ${interpolate(rise, [0, 1], [0, -310])}px`,
          scale: interpolate(rise, [0, 1], [1, 0.58]),
          rotate: `${spin}deg`,
        }}
      >
        <svg viewBox="0 0 256 256" width={MARK} height={MARK} style={{ overflow: "visible" }}>
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={interpolate(f, [T.snap, T.snap + 20, T.sparkle, T.sparkle + 12, T.sparkle + 40], [10, 3, 3, 9, 3], clamp)} />
            </filter>
          </defs>
          {/* The glow only once the halves met (off screen, a blur box would show). */}
          <g opacity={f >= T.snap ? 0.55 : 0} filter={f >= T.snap ? "url(#glow)" : undefined}>
            <g transform={`translate(0 ${aY / unit - gap})`}>
              <path fill={C.a} d={A_LEGS} />
              <path fill={C.a} d={A_BAR} />
            </g>
            <path transform={`translate(0 ${vY / unit + gap})`} fill={C.v} d={V} />
          </g>
          <g transform={`translate(0 ${aY / unit - gap})`}>
            <path fill={C.a} d={A_LEGS} />
            <path fill={C.a} d={A_BAR} />
          </g>
          <path transform={`translate(0 ${vY / unit + gap})`} fill={C.v} d={V} />
        </svg>
        {/* « ou » between the A and the V */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            fontFamily: "DMSerif",
            fontStyle: "italic",
            fontSize: 92,
            color: C.gold,
            opacity: interpolate(f, [T.ouIn, T.ouIn + 8, T.close - 4, T.close + 4], [0, 1, 1, 0], clamp),
            scale: interpolate(f, [T.ouIn, T.ouIn + 12], [0.3, 1], {
              ...clamp,
              easing: Easing.bezier(0.34, 1.56, 0.64, 1),
            }),
            translate: "0 -6px",
          }}
        >
          ou
        </div>
      </div>

      <Wordmark frame={f} />
      <Tagline frame={f} />
      <KenteBand frame={f} />
      <Sounds />
    </AbsoluteFill>
  );
};

/** A night sky of small wax diamonds; they ripple when the A meets the V. */
const Background: React.FC<{ frame: number }> = ({ frame }) => {
  const cells = [];
  const step = 120;
  for (let y = 0; y <= 1920 + step; y += step) {
    for (let x = (y / step) % 2 ? step / 2 : 0; x <= 1080 + step; x += step) {
      const d = Math.hypot(x - 540, y - 860);
      const wave = interpolate(frame - T.snap - d / 28, [0, 6, 22], [0, 1, 0], clamp);
      cells.push(
        <path
          key={`${x}-${y}`}
          d={`M${x} ${y - 10} L${x + 10} ${y} L${x} ${y + 10} L${x - 10} ${y}Z`}
          fill={C.gold}
          opacity={0.05 + wave * 0.45}
        />,
      );
    }
  }
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 45%, ${C.bgGlow} 0%, ${C.bg} 62%)`,
        opacity: interpolate(frame, [0, 30], [0, 1], clamp),
      }}
    >
      <svg width={1080} height={1920}>{cells}</svg>
    </AbsoluteFill>
  );
};

const Shockwave: React.FC<{ frame: number }> = ({ frame }) => {
  const p = interpolate(frame, [T.snap, T.snap + 28], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  if (frame < T.snap || frame > T.snap + 30) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <circle
        cx={540}
        cy={860}
        r={60 + p * 760}
        fill="none"
        stroke={C.gold}
        strokeWidth={14 * (1 - p) + 1}
        opacity={1 - p}
      />
      <circle cx={540} cy={860} r={340 * p} fill={C.ivory} opacity={0.35 * (1 - p) ** 2} />
    </svg>
  );
};

/** Small diamonds thrown out by the impact. */
const Burst: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < T.snap || frame > T.snap + 50) return null;
  const p = interpolate(frame, [T.snap, T.snap + 50], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const colors = [C.a, C.v, C.gold];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2 + 0.2;
        const dist = 320 + (i % 3) * 90;
        const x = 540 + Math.cos(angle) * dist * p;
        const y = 860 + Math.sin(angle) * dist * p;
        const s = 16 * (1 - p) + 4;
        return (
          <path
            key={i}
            d={`M${x} ${y - s} L${x + s} ${y} L${x} ${y + s} L${x - s} ${y}Z`}
            fill={colors[i % 3]}
            opacity={1 - p}
          />
        );
      })}
    </svg>
  );
};

/** « Action » / « ou » / « Vérité », letter by letter. */
const Wordmark: React.FC<{ frame: number }> = ({ frame }) => {
  const line = (text: string, start: number, style: React.CSSProperties) => (
    <div style={{ display: "flex", justifyContent: "center", ...style }}>
      {[...text].map((ch, i) => {
        const t = start + i * 2;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: interpolate(frame, [t, t + 6], [0, 1], clamp),
              translate: `0 ${interpolate(frame, [t, t + 10], [40, 0], {
                ...clamp,
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              })}px`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
  return (
    <div
      style={{
        position: "absolute",
        top: 930,
        width: "100%",
        textAlign: "center",
        fontFamily: "DMSerif",
        color: C.ivory,
        lineHeight: 0.95,
      }}
    >
      {line("Action", T.word, { fontSize: 168 })}
      {line("ou", T.word + 16, { fontSize: 110, fontStyle: "italic", color: C.gold })}
      {line("Vérité", T.word + 26, { fontSize: 168 })}
    </div>
  );
};

const Tagline: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      position: "absolute",
      top: 1480,
      width: "100%",
      textAlign: "center",
      fontFamily: "Jakarta",
      fontWeight: 800,
      fontSize: 38,
      letterSpacing: "0.2em",
      color: C.gold,
      opacity: interpolate(frame, [T.tagline, T.tagline + 18], [0, 1], clamp),
      translate: `0 ${interpolate(frame, [T.tagline, T.tagline + 18], [24, 0], {
        ...clamp,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })}px`,
    }}
  >
    LE JEU DE SOIRÉE
    <div style={{ fontWeight: 600, fontSize: 32, color: C.ivory, opacity: 0.8, marginTop: 14 }}>
      à table ou à distance
    </div>
  </div>
);

/** The kente band of the app, sliding in at the bottom. */
const KenteBand: React.FC<{ frame: number }> = ({ frame }) => {
  const x = interpolate(frame, [T.band, T.band + 26], [-1200, 0], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const blocks = [C.gold, C.v, C.a, C.gold, C.v, C.gold, C.a, C.v];
  return (
    <svg width={1080} height={70} style={{ position: "absolute", top: 1760, translate: `${x}px 0` }}>
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i}>
          <rect x={i * 46} y={0} width={46} height={70} fill={blocks[i % blocks.length]} />
          <rect x={i * 46 + 12} y={14} width={22} height={10} fill={C.bg} />
          <rect x={i * 46 + 12} y={46} width={22} height={10} fill={C.bg} />
        </g>
      ))}
    </svg>
  );
};

const Sounds: React.FC = () => {
  const sfx = (from: number, file: string, volume = 1) => (
    <Sequence key={`${file}-${from}`} from={from} layout="none">
      <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
    </Sequence>
  );
  return (
    <>
      {sfx(0, "drone.wav", 0.7)}
      {sfx(T.aIn - 4, "whoosh-down.wav", 0.9)}
      {sfx(T.vIn - 4, "whoosh-up.wav", 0.9)}
      {sfx(T.snap, "impact.wav", 1)}
      {sfx(T.snap + 2, "shimmer.wav", 0.6)}
      {sfx(T.spinStart, "spin.wav", 0.8)}
      {sfx(T.spinEnd - 4, "bell.wav", 0.75)}
      {sfx(T.ouIn + 2, "pop.wav", 0.8)}
      {sfx(T.rise, "whoosh-soft.wav", 0.7)}
      {sfx(T.word, "pop.wav", 0.6)}
      {sfx(T.word + 16, "pop.wav", 0.6)}
      {sfx(T.word + 26, "pop.wav", 0.6)}
      {sfx(T.tagline, "shimmer.wav", 0.35)}
      {sfx(T.band, "whoosh-soft.wav", 0.6)}
      {sfx(T.sparkle, "shimmer.wav", 0.5)}
    </>
  );
};
