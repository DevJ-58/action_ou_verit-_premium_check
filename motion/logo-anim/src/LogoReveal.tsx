import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// « A sur V »: the A of Action on the V of Vérité make a wax diamond (256 grid).
const A_LEGS = "M26 118 L128 16 L230 118 H187.6 L128 58.4 L68.4 118Z";
const A_BAR = "M102.4 84 H153.6 L171.6 102 H84.4Z";
const V = "M26 138 L128 240 L230 138 H187.6 L128 197.6 L68.4 138Z";
const OUTLINE = "M128 16 L230 128 L128 240 L26 128Z";

// White background: the darker app tones keep their contrast.
const C = {
  bg: "#ffffff",
  warm: "#f7f1e6",
  a: "#e05a2b",
  v: "#4757e8",
  gold: "#c9971f",
  ink: "#1a1726",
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
const outExpo = Easing.bezier(0.16, 1, 0.3, 1);

/** Key moments, in frames at 30 fps. */
export const T = {
  draw: 4, // the gold outline draws itself
  fall: 26, // the A and the V start moving
  hit: 45, // they meet
  spin: 56, // the diamond spins like the bottle
  stop: 116, // …and stops
  part: 128, // the halves part, « ou » pops in
  travel: 160, // « ou » goes down into the name, the halves close
  words: 172, // « Action », « Vérité » rise from behind a line
  tagline: 214,
  band: 228,
  sparkle: 270,
  end: 360,
} as const;

const SIZE = 460; // mark, px
const CX = 540;
const CY = 640;
const u = SIZE / 256; // px per grid unit

export const LogoReveal: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Falling halves: accelerate in, stretch while falling, squash on impact, spring back.
  const fall = interpolate(f, [T.fall, T.hit], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.9, 0.5) });
  const land = spring({ frame: f - T.hit, fps, config: { damping: 9, stiffness: 220, mass: 0.7 } });
  const stretch = f < T.hit ? interpolate(fall, [0, 0.7, 1], [1, 1.28, 1.18]) : 0.78 + 0.22 * land;
  const widen = f < T.hit ? 1 / Math.sqrt(stretch) : 1.14 - 0.14 * land;
  const aDrop = interpolate(fall, [0, 1], [-1400, 0]);
  const vRise = interpolate(fall, [0, 1], [1400, 0]);

  // The spin: fast, then slowing like a bottle, a small swing when it stops.
  const spinP = interpolate(f, [T.spin, T.stop], [0, 1], { ...clamp, easing: Easing.bezier(0.12, 0.8, 0.2, 1) });
  const swing = f > T.stop ? Math.sin((f - T.stop) * 0.55) * 9 * Math.exp(-(f - T.stop) * 0.12) : 0;
  const rot = spinP * 1080 + swing; // three full turns: it lands upright
  const speed = Math.abs(
    interpolate(f + 1, [T.spin, T.stop], [0, 1], { ...clamp, easing: Easing.bezier(0.12, 0.8, 0.2, 1) }) - spinP,
  );

  // Parting for « ou », then closing as « ou » travels down into the name.
  const partS = spring({ frame: f - T.part, fps, config: { damping: 12, stiffness: 140 } });
  const closeS = spring({ frame: f - T.travel, fps, config: { damping: 15, stiffness: 120 } });
  const gap = 52 * partS * (1 - closeS);

  const shake = f >= T.hit && f < T.hit + 12 ? Math.sin(f * 3.1) * (T.hit + 12 - f) * 1.6 : 0;
  const breathe = f > T.band ? 1 + Math.sin((f - T.band) / 14) * 0.012 : 1;

  const half = (dy: number, flip: boolean, children: React.ReactNode) => (
    <g
      transform={
        flip
          ? `translate(0 ${dy / u + gap}) translate(128 138) scale(${widen} ${stretch}) translate(-128 -138)`
          : `translate(0 ${dy / u - gap}) translate(128 118) scale(${widen} ${stretch}) translate(-128 -118)`
      }
    >
      {children}
    </g>
  );
  const mark = (opacity: number, angle: number, key: string) => (
    <g key={key} opacity={opacity} transform={`rotate(${angle} 128 128)`}>
      {half(aDrop, false, (
        <>
          <path fill={C.a} d={A_LEGS} />
          <path fill={C.a} d={A_BAR} />
        </>
      ))}
      {half(vRise, true, <path fill={C.v} d={V} />)}
    </g>
  );

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{ background: `radial-gradient(circle at 50% 36%, ${C.bg} 38%, ${C.warm} 100%)` }}
      />
      <EchoRings frame={f} />
      <Confetti frame={f} />

      <div
        style={{
          position: "absolute",
          left: CX - SIZE / 2,
          top: CY - SIZE / 2,
          width: SIZE,
          height: SIZE,
          translate: `${shake}px 0px`,
          scale: breathe,
        }}
      >
        <svg viewBox="0 0 256 256" width={SIZE} height={SIZE} style={{ overflow: "visible" }}>
          {/* The gold outline draws the diamond the halves will fill. */}
          <path
            d={OUTLINE}
            fill="none"
            stroke={C.gold}
            strokeWidth={3}
            strokeDasharray={620}
            strokeDashoffset={interpolate(f, [T.draw, T.fall + 8], [620, 0], { ...clamp, easing: outExpo })}
            opacity={interpolate(f, [T.hit - 2, T.hit + 4], [1, 0], clamp)}
          />
          {/* Motion blur while spinning: ghosts trailing behind. */}
          {f > T.spin && f < T.stop
            ? [3, 2, 1].map((k) => mark(Math.min(0.28, speed * 6) / k, rot - k * speed * 1080 * 0.9, `g${k}`))
            : null}
          {mark(1, rot, "main")}
          <Shine frame={f} />
        </svg>
      </div>

      <Ou frame={f} />
      <Wordmark frame={f} />
      <Tagline frame={f} />
      <WaxBand frame={f} />
      <Sounds />
    </AbsoluteFill>
  );
};

/** A light sweep across the logo, for the last word. */
const Shine: React.FC<{ frame: number }> = ({ frame }) => {
  const p = interpolate(frame, [T.sparkle, T.sparkle + 22], [-1, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
  if (frame < T.sparkle || frame > T.sparkle + 24) return null;
  return (
    <>
      <defs>
        <clipPath id="markClip">
          <path d={A_LEGS} />
          <path d={A_BAR} />
          <path d={V} />
        </clipPath>
        <linearGradient id="shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g clipPath="url(#markClip)">
        <rect x={-60 + p * 200} y={-40} width={70} height={340} fill="url(#shine)" transform="rotate(20 128 128)" />
      </g>
    </>
  );
};

/** On impact, diamonds ripple out from the mark. */
const EchoRings: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < T.hit || frame > T.hit + 40) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {[0, 5, 10].map((delay, i) => {
        const p = interpolate(frame, [T.hit + delay, T.hit + delay + 28], [0, 1], { ...clamp, easing: outExpo });
        const s = 1 + p * (1.3 + i * 0.35);
        return (
          <path
            key={i}
            d={OUTLINE}
            transform={`translate(${CX} ${CY}) scale(${u * s}) translate(-128 -128)`}
            fill="none"
            stroke={[C.gold, C.a, C.v][i]}
            strokeWidth={2.4 / s}
            opacity={(1 - p) * (frame >= T.hit + delay ? 0.9 : 0)}
          />
        );
      })}
    </svg>
  );
};

/** Wax confetti thrown up by the impact, falling back with gravity. */
const Confetti: React.FC<{ frame: number }> = ({ frame }) => {
  const t = (frame - T.hit) / 30;
  if (t < 0 || t > 1.8) return null;
  const colors = [C.a, C.v, C.gold];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {Array.from({ length: 28 }, (_, i) => {
        const angle = -Math.PI / 2 + ((i / 27) - 0.5) * Math.PI * 1.7;
        const v = 900 + ((i * 37) % 5) * 160;
        const r0 = 170; // from the edge of the diamond, not its centre
        const x = CX + Math.cos(angle) * (r0 + v * t);
        const y = CY + Math.sin(angle) * (r0 + v * t) + 0.5 * 2400 * t * t;
        const s = 9 + (i % 3) * 5;
        return (
          <path
            key={i}
            d={`M0 ${-s} L${s} 0 L0 ${s} L${-s} 0Z`}
            transform={`translate(${x} ${y}) rotate(${t * 540 * (i % 2 ? 1 : -1)})`}
            fill={colors[i % 3]}
            opacity={interpolate(t, [0, 0.1, 1.3, 1.8], [0, 1, 1, 0], clamp)}
          />
        );
      })}
    </svg>
  );
};

/** « ou » pops between the halves, then travels down into the name. */
const Ou: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - T.part - 4, fps, config: { damping: 8, stiffness: 180 } });
  const go = spring({ frame: frame - T.travel, fps, config: { damping: 16, stiffness: 90 } });
  if (frame < T.part) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: 1080,
        top: interpolate(go, [0, 1], [CY - 70, 1086]),
        textAlign: "center",
        fontFamily: "DMSerif",
        fontStyle: "italic",
        fontSize: interpolate(go, [0, 1], [104, 112]),
        lineHeight: "120px",
        color: C.gold,
        scale: pop,
      }}
    >
      ou
    </div>
  );
};

/** « Action » and « Vérité » rise from behind a line, letter by letter. */
const Wordmark: React.FC<{ frame: number }> = ({ frame }) => {
  const word = (text: string, start: number, top: number) => (
    <div
      style={{
        position: "absolute",
        top,
        width: "100%",
        height: 190,
        overflow: "hidden",
        display: "flex",
        justifyContent: "center",
        fontFamily: "DMSerif",
        fontSize: 176,
        lineHeight: "190px",
        color: C.ink,
      }}
    >
      {[...text].map((ch, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            translate: `0 ${interpolate(frame, [start + i * 2, start + i * 2 + 16], [190, 0], {
              ...clamp,
              easing: outExpo,
            })}px`,
          }}
        >
          {ch}
        </span>
      ))}
    </div>
  );
  return (
    <>
      {word("Action", T.words, 900)}
      {word("Vérité", T.words + 10, 1196)}
    </>
  );
};

const Tagline: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      position: "absolute",
      top: 1452,
      width: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 18,
      fontFamily: "Jakarta",
    }}
  >
    <div
      style={{
        width: interpolate(frame, [T.tagline, T.tagline + 20], [0, 220], { ...clamp, easing: outExpo }),
        height: 3,
        background: C.gold,
      }}
    />
    <div
      style={{
        fontWeight: 800,
        fontSize: 40,
        letterSpacing: "0.22em",
        color: C.ink,
        opacity: interpolate(frame, [T.tagline + 6, T.tagline + 22], [0, 1], clamp),
      }}
    >
      LE JEU DE SOIRÉE
    </div>
    <div
      style={{
        fontWeight: 600,
        fontSize: 34,
        color: C.gold,
        opacity: interpolate(frame, [T.tagline + 14, T.tagline + 30], [0, 1], clamp),
      }}
    >
      à table ou à distance
    </div>
  </div>
);

/** A row of wax diamonds builds itself at the bottom, one by one. */
const WaxBand: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const colors = [C.a, C.gold, C.v];
  const n = 13;
  const step = 1080 / (n - 1);
  return (
    <svg width={1080} height={120} style={{ position: "absolute", top: 1700 }}>
      {Array.from({ length: n }, (_, i) => {
        const order = Math.abs(i - (n - 1) / 2);
        const s = spring({ frame: frame - T.band - order * 2.5, fps, config: { damping: 10, stiffness: 200 } });
        return (
          <path
            key={i}
            d="M0 -34 L34 0 L0 34 L-34 0Z"
            transform={`translate(${i * step} 60) scale(${s}) rotate(${(1 - s) * 90})`}
            fill={colors[i % 3]}
          />
        );
      })}
    </svg>
  );
};

/**
 * Real recordings found on Openverse (credits in README.md), peak-normalised in public/sfx/. Each starts so that its
 * attack lands on the frame it belongs to.
 */
const Sounds: React.FC = () => {
  const at = (frame: number, file: string, volume = 1, leadSec = 0) => (
    <Sequence key={`${file}-${frame}`} from={Math.round(frame - leadSec * 30)} layout="none">
      <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
    </Sequence>
  );
  return (
    <>
      {at(T.draw + 20, "riser.wav", 0.4, 0.82)}
      {at(T.hit - 6, "whoosh-a.wav", 0.6, 0.07)}
      {at(T.hit - 4, "whoosh-v.wav", 0.6, 0.05)}
      {at(T.hit, "boom.wav", 0.6, 0.01)}
      {at(T.hit + 1, "twinkle.wav", 0.18, 0.18)}
      {at(T.spin, "bottle-spin.wav", 0.85, 0.31)}
      {at(T.stop, "ding.wav", 0.45)}
      {at(T.part + 4, "pop.wav", 0.8)}
      {at(T.travel, "swoosh-soft.wav", 0.7, 0.09)}
      {at(T.words, "swoosh-bright.wav", 0.5, 0.31)}
      {at(T.tagline + 6, "swoosh-soft.wav", 0.45, 0.09)}
      {at(T.band, "pop.wav", 0.7)}
      {at(T.band + 8, "pop.wav", 0.6)}
      {at(T.band + 15, "pop.wav", 0.5)}
      {at(T.sparkle, "twinkle.wav", 0.3, 0.18)}
    </>
  );
};
