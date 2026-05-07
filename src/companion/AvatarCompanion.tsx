import { useId } from "react";
import type { CompanionId } from "../types";
import type { CompanionMetrics } from "./metrics";
import { lerpColor } from "./metrics";

type Size = "xs" | "sm" | "md" | "lg";

const SIZE_PX: Record<Size, number> = { xs: 56, sm: 112, md: 176, lg: 220 };

const SPARKLE_PTS: [number, number][] = [
  [14, 28],
  [86, 24],
  [10, 72],
  [90, 68],
  [48, 14],
  [76, 52],
  [26, 54],
  [92, 42],
];

function Sparkles({ count, baseOpacity }: { count: number; baseOpacity: number }) {
  const n = Math.max(0, Math.min(count, SPARKLE_PTS.length));
  return (
    <g opacity={Math.min(0.95, 0.25 + baseOpacity * 0.55)}>
      {SPARKLE_PTS.slice(0, n).map(([x, y], i) => (
        <path
          key={i}
          transform={`translate(${x} ${y}) scale(0.55)`}
          d="M0 -4L0.9 1.4L4 1.8L1.6 3.6L2.4 7L0 5.2L-2.4 7L-1.6 3.6L-4 1.8L-0.9 1.4Z"
          fill="#fff59d"
        />
      ))}
    </g>
  );
}

function Crown() {
  return (
    <path
      d="M50 6l6 14h10l-8 10 3 14-11-7-11 7 3-14-8-10h10z"
      fill="#ffd54f"
      stroke="#b8860b"
      strokeWidth="0.6"
    />
  );
}

function BlobBody({ m }: { m: CompanionMetrics }) {
  const body = lerpColor(m.bodyMix, "#4d6b62", "#3dd6c3");
  const cheek = lerpColor(m.bodyMix, "#3d5a52", "#2a9d8f");
  const armRx = 6 + (m.muscleBoost - 1) * 5;
  return (
    <>
      <ellipse cx="50" cy="88" rx="46" ry="14" fill="var(--accent)" opacity={m.auraOpacity * 0.45} />
      <ellipse cx="32" cy="72" rx={armRx} ry="18" fill={cheek} opacity={0.85} />
      <ellipse cx="68" cy="72" rx={armRx} ry="18" fill={cheek} opacity={0.85} />
      <ellipse cx="50" cy="68" rx="34" ry="38" fill={body} stroke="#1a2520" strokeWidth="1.2" />
      <ellipse cx="40" cy="64" rx="5" ry="6" fill="#0f1419" />
      <ellipse cx="60" cy="64" rx="5" ry="6" fill="#0f1419" />
      <ellipse cx="38" cy="62" rx="1.6" ry="2" fill="#fff" opacity={0.5} />
      <ellipse cx="58" cy="62" rx="1.6" ry="2" fill="#fff" opacity={0.5} />
      <path
        d="M38 78 Q50 88 62 78"
        fill="none"
        stroke="#0f1419"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </>
  );
}

function FoxBody({ m }: { m: CompanionMetrics }) {
  const fur = lerpColor(m.bodyMix, "#a84a28", "#e8a060");
  const light = lerpColor(m.bodyMix, "#d4783a", "#ffd4a8");
  const tailW = 10 + (m.muscleBoost - 1) * 4;
  return (
    <>
      <ellipse cx="52" cy="90" rx="40" ry="12" fill="var(--accent)" opacity={m.auraOpacity * 0.4} />
      <path d="M78 55 Q95 40 92 72 Q88 88 70 82" fill={fur} stroke="#5c2e18" strokeWidth="1" />
      <ellipse cx="70" cy="68" rx={tailW} ry="26" fill={fur} opacity={0.95} transform="rotate(-12 70 68)" />
      <path d="M28 38 L38 22 L48 40 Z" fill={fur} stroke="#5c2e18" strokeWidth="0.8" />
      <path d="M52 36 L62 20 L72 38 Z" fill={fur} stroke="#5c2e18" strokeWidth="0.8" />
      <ellipse cx="50" cy="58" rx="30" ry="28" fill={fur} stroke="#5c2e18" strokeWidth="1.1" />
      <ellipse cx="50" cy="62" rx="16" ry="14" fill={light} opacity={0.92} />
      <ellipse cx="42" cy="56" rx="4" ry="5" fill="#0f1419" />
      <ellipse cx="58" cy="56" rx="4" ry="5" fill="#0f1419" />
      <ellipse cx="50" cy="64" rx="3" ry="2" fill="#0f1419" opacity={0.35} />
      <path d="M44 70 Q50 74 56 70" fill="none" stroke="#5c2e18" strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
}

function RobotBody({ m }: { m: CompanionMetrics }) {
  const plate = lerpColor(m.bodyMix, "#3d4a5c", "#8ab4f8");
  const glow = 0.35 + m.auraOpacity * 0.5;
  const chestH = 22 + (m.muscleBoost - 1) * 8;
  return (
    <>
      <ellipse cx="50" cy="92" rx="38" ry="11" fill="var(--accent)" opacity={m.auraOpacity * 0.35} />
      <rect x="34" y="22" width="32" height="28" rx="6" fill={plate} stroke="#1e2832" strokeWidth="1.4" />
      <circle cx="50" cy="14" r="3" fill="#7dd3fc" opacity={glow} />
      <line x1="50" y1="22" x2="50" y2="11" stroke="#9aa8b8" strokeWidth="2" />
      <rect x="40" y="32" width="20" height="10" rx="2" fill="#0f1419" opacity={0.85} />
      <rect x="42" y="34" width="6" height="6" rx="1" fill="#3dd6c3" opacity={0.9 + m.auraOpacity * 0.08} />
      <rect x="52" y="34" width="6" height="6" rx="1" fill="#3dd6c3" opacity={0.9 + m.auraOpacity * 0.08} />
      <rect x="38" y="52" width="24" height={chestH} rx="5" fill={plate} stroke="#1e2832" strokeWidth="1.2" />
      <rect x="44" y="58" width="12" height="8" rx="2" fill="#1a2530" opacity={0.9} />
      <rect x="46" y="60" width="8" height="4" rx="1" fill="#3dd6c3" opacity={glow} />
      <rect x="26" y="56" width="10" height="22" rx="3" fill={plate} stroke="#1e2832" />
      <rect x="64" y="56" width="10" height="22" rx="3" fill={plate} stroke="#1e2832" />
    </>
  );
}

function BunnyBody({ m }: { m: CompanionMetrics }) {
  const fur = lerpColor(m.bodyMix, "#8d7b6e", "#c4b5a8");
  const earIn = lerpColor(m.bodyMix, "#6d5c52", "#a8988c");
  return (
    <>
      <ellipse cx="50" cy="90" rx="34" ry="11" fill="var(--accent)" opacity={m.auraOpacity * 0.38} />
      <ellipse cx="34" cy="34" rx="9" ry="22" fill={earIn} stroke="#3e322c" strokeWidth="0.9" />
      <ellipse cx="66" cy="34" rx="9" ry="22" fill={earIn} stroke="#3e322c" strokeWidth="0.9" />
      <ellipse cx="34" cy="38" rx="5" ry="14" fill="#f5c6cb" opacity={0.85} />
      <ellipse cx="66" cy="38" rx="5" ry="14" fill="#f5c6cb" opacity={0.85} />
      <ellipse cx="50" cy="66" rx="30" ry="26" fill={fur} stroke="#3e322c" strokeWidth="1.1" />
      <ellipse cx="42" cy="62" rx="4" ry="5" fill="#0f1419" />
      <ellipse cx="58" cy="62" rx="4" ry="5" fill="#0f1419" />
      <ellipse cx="50" cy="70" rx="4" ry="3" fill="#e57373" />
      <path d="M40 76 Q50 82 60 76" fill="none" stroke="#3e322c" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse
        cx="50"
        cy="78"
        rx={10 + (m.muscleBoost - 1) * 3}
        ry="8"
        fill={fur}
        opacity={0.35}
      />
    </>
  );
}

function AurumBody({ m, gid }: { m: CompanionMetrics; gid: string }) {
  const glow = 0.4 + m.auraOpacity * 0.45;
  return (
    <>
      <ellipse cx="50" cy="90" rx="44" ry="15" fill={`url(#${gid}-aurum-aura)`} opacity={glow} />
      <ellipse cx="50" cy="66" rx="32" ry="34" fill={`url(#${gid}-aurum-body)`} stroke="#5d4037" strokeWidth="1.2" />
      <ellipse cx="40" cy="60" rx="5" ry="6" fill="#1a237e" />
      <ellipse cx="60" cy="60" rx="5" ry="6" fill="#1a237e" />
      <ellipse cx="40" cy="58" rx="1.8" ry="2.2" fill="#fffde7" opacity={0.7} />
      <ellipse cx="60" cy="58" rx="1.8" ry="2.2" fill="#fffde7" opacity={0.7} />
      <path d="M38 74 Q50 82 62 74" fill="none" stroke="#5d4037" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M22 58 Q14 48 20 40 M78 58 Q86 48 80 40"
        fill="none"
        stroke="#ffd54f"
        strokeWidth="2"
        strokeLinecap="round"
        opacity={0.85}
      />
    </>
  );
}

function NovaBody({ m, gid }: { m: CompanionMetrics; gid: string }) {
  const glow = 0.35 + m.auraOpacity * 0.5;
  return (
    <>
      <circle cx="50" cy="66" r="38" fill={`url(#${gid}-nova-halo)`} opacity={glow * 0.55} />
      <ellipse cx="50" cy="90" rx="40" ry="12" fill="var(--accent)" opacity={m.auraOpacity * 0.35} />
      <circle cx="50" cy="64" r="26" fill="#1a1030" stroke="#4a148c" strokeWidth="1.2" />
      <path
        d="M50 44 L53 56 L66 56 L55 64 L60 76 L50 68 L40 76 L45 64 L34 56 L47 56 Z"
        fill={`url(#${gid}-nova-core)`}
        stroke="#fff59d"
        strokeWidth="0.8"
      />
      {[0, 45, 90, 135].map((deg) => (
        <line
          key={deg}
          x1="50"
          y1="64"
          x2="50"
          y2="38"
          stroke="#fff59d"
          strokeWidth="1.5"
          opacity={0.45}
          transform={`rotate(${deg} 50 64)`}
        />
      ))}
    </>
  );
}

function ZephyrBody({ m, gid }: { m: CompanionMetrics; gid: string }) {
  const w = 14 + (m.muscleBoost - 1) * 4;
  return (
    <>
      <ellipse cx="50" cy="90" rx="42" ry="13" fill={`url(#${gid}-zephyr-floor)`} opacity={0.45 + m.auraOpacity * 0.35} />
      <path
        d="M20 52 Q8 40 14 30 Q28 44 24 62"
        fill="none"
        stroke={`url(#${gid}-zephyr-stroke)`}
        strokeWidth="5"
        strokeLinecap="round"
        opacity={0.75}
      />
      <path
        d="M80 52 Q92 40 86 30 Q72 44 76 62"
        fill="none"
        stroke={`url(#${gid}-zephyr-stroke)`}
        strokeWidth="5"
        strokeLinecap="round"
        opacity={0.75}
      />
      <ellipse cx="50" cy="60" rx={w} ry="20" fill="#e0f7fa" opacity={0.35} stroke="#4dd0e1" strokeWidth="1" />
      <circle cx="50" cy="56" r="12" fill="#b2ebf2" stroke="#00838f" strokeWidth="1.1" />
      <ellipse cx="46" cy="54" rx="2.5" ry="3" fill="#0f1419" />
      <ellipse cx="54" cy="54" rx="2.5" ry="3" fill="#0f1419" />
      <path d="M46 60 Q50 63 54 60" fill="none" stroke="#006064" strokeWidth="1.2" strokeLinecap="round" />
    </>
  );
}

function PrismBody({ m, gid }: { m: CompanionMetrics; gid: string }) {
  const s = 1 + (m.muscleBoost - 1) * 0.06;
  return (
    <>
      <ellipse cx="50" cy="92" rx="40" ry="12" fill="var(--accent)" opacity={m.auraOpacity * 0.42} />
      <g transform={`translate(50 64) scale(${s}) translate(-50 -64)`}>
        <polygon
          points="50,28 72,48 64,78 36,78 28,48"
          fill={`url(#${gid}-prism-fill)`}
          stroke={`url(#${gid}-prism-edge)`}
          strokeWidth="2"
        />
        <polygon points="50,40 60,54 54,68 46,68 40,54" fill="#fff" opacity={0.22} />
      </g>
      <ellipse cx="44" cy="56" rx="2" ry="2.5" fill="#0f1419" />
      <ellipse cx="56" cy="56" rx="2" ry="2.5" fill="#0f1419" />
    </>
  );
}

function SpriteBody({ m }: { m: CompanionMetrics }) {
  const gown = lerpColor(m.bodyMix, "#5a4a7a", "#c4a7e8");
  const wingScale = 0.9 + (m.muscleBoost - 1) * 0.06;
  return (
    <>
      <ellipse cx="50" cy="90" rx="36" ry="12" fill="var(--accent)" opacity={m.auraOpacity * 0.5} />
      <g transform={`translate(50 44) scale(${wingScale}) translate(-50 -44)`}>
        <path
          d="M22 52 Q8 36 18 26 Q30 42 28 60"
          fill={gown}
          opacity={0.52}
          stroke="#8b7ab8"
          strokeWidth="0.8"
        />
        <path
          d="M78 52 Q92 36 82 26 Q70 42 72 60"
          fill={gown}
          opacity={0.52}
          stroke="#8b7ab8"
          strokeWidth="0.8"
        />
      </g>
      <ellipse cx="50" cy="64" rx="14" ry="18" fill={gown} stroke="#6b5a94" strokeWidth="1" />
      <circle cx="50" cy="44" r="16" fill={lerpColor(m.bodyMix, "#f0e6ff", "#ffffff")} stroke="#6b5a94" />
      <ellipse cx="44" cy="42" rx="3.5" ry="4.5" fill="#0f1419" />
      <ellipse cx="56" cy="42" rx="3.5" ry="4.5" fill="#0f1419" />
      <path d="M46 52 Q50 56 54 52" fill="none" stroke="#6b5a94" strokeWidth="1.3" strokeLinecap="round" />
    </>
  );
}

type Props = {
  companionId: CompanionId;
  metrics: CompanionMetrics;
  celebrate?: boolean;
  /** When false, idle motion is off (e.g. list thumbnails). Default true. */
  animate?: boolean;
  size?: Size;
  className?: string;
};

function CompanionDefs({ gid }: { gid: string }) {
  return (
    <defs>
      <linearGradient id={`${gid}-aurum-body`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff8e1" />
        <stop offset="45%" stopColor="#ffcc80" />
        <stop offset="100%" stopColor="#ff8f00" />
      </linearGradient>
      <radialGradient id={`${gid}-aurum-aura`}>
        <stop offset="0%" stopColor="#ffe082" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#ff8f00" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${gid}-nova-halo`}>
        <stop offset="0%" stopColor="#b388ff" stopOpacity="0.55" />
        <stop offset="70%" stopColor="#311b92" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${gid}-nova-core`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fffde7" />
        <stop offset="100%" stopColor="#ffc107" />
      </linearGradient>
      <linearGradient id={`${gid}-zephyr-stroke`} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#4dd0e1" />
        <stop offset="100%" stopColor="#e0f7fa" />
      </linearGradient>
      <radialGradient id={`${gid}-zephyr-floor`}>
        <stop offset="0%" stopColor="#80deea" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#006064" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${gid}-prism-fill`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e1bee7" />
        <stop offset="50%" stopColor="#7e57c2" />
        <stop offset="100%" stopColor="#311b92" />
      </linearGradient>
      <linearGradient id={`${gid}-prism-edge`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#80cbc4" />
        <stop offset="33%" stopColor="#fff59d" />
        <stop offset="66%" stopColor="#f48fb1" />
        <stop offset="100%" stopColor="#90caf9" />
      </linearGradient>
    </defs>
  );
}

export function AvatarCompanion({
  companionId,
  metrics,
  celebrate,
  animate = true,
  size = "md",
  className,
}: Props) {
  const px = SIZE_PX[size];
  const gid = useId().replace(/:/g, "");
  const needsDefs =
    companionId === "aurum" ||
    companionId === "nova" ||
    companionId === "zephyr" ||
    companionId === "prism";

  const g = (
    <g transform={`translate(50 78) scale(${metrics.scale * 0.58}) translate(-50 -78)`}>
      <g
        className={
          animate === false ? undefined : `companion-motion companion-motion--${companionId}`
        }
      >
        {companionId === "blob" ? <BlobBody m={metrics} /> : null}
        {companionId === "fox" ? <FoxBody m={metrics} /> : null}
        {companionId === "robot" ? <RobotBody m={metrics} /> : null}
        {companionId === "sprite" ? <SpriteBody m={metrics} /> : null}
        {companionId === "bunny" ? <BunnyBody m={metrics} /> : null}
        {companionId === "aurum" ? <AurumBody m={metrics} gid={gid} /> : null}
        {companionId === "nova" ? <NovaBody m={metrics} gid={gid} /> : null}
        {companionId === "zephyr" ? <ZephyrBody m={metrics} gid={gid} /> : null}
        {companionId === "prism" ? <PrismBody m={metrics} gid={gid} /> : null}
        {metrics.showCrown ? <Crown /> : null}
      </g>
    </g>
  );

  const rootClass = ["companion-svg", celebrate ? "companion-svg--celebrate" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="companion-svg-wrap" style={{ width: px, height: px * 1.05 }}>
      <svg
        className={rootClass}
        viewBox="0 0 100 108"
        width="100%"
        height="100%"
        role="img"
        aria-hidden
      >
        {needsDefs ? <CompanionDefs gid={gid} /> : null}
        <Sparkles count={metrics.sparkleCount} baseOpacity={metrics.auraOpacity} />
        {g}
      </svg>
    </div>
  );
}
