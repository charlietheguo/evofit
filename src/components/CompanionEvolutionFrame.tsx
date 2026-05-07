import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { evolutionVisualState } from "../lib/evolution";
import type { User } from "../types";

type EvolutionSubject = Pick<User, "avatar_level">;

type Props = {
  user: EvolutionSubject;
  children: ReactNode;
};

/** Wraps the companion SVG with stage-based glow, badges, and Lv.100 legendary chrome. */
export function CompanionEvolutionFrame({ user, children }: Props) {
  const { t } = useI18n();
  const v = evolutionVisualState(user.avatar_level);
  const [levelBump, setLevelBump] = useState(false);
  const ready = useRef(false);
  const prevLevel = useRef(user.avatar_level);

  useEffect(() => {
    if (!ready.current) {
      ready.current = true;
      prevLevel.current = user.avatar_level;
      return;
    }
    if (prevLevel.current === user.avatar_level) return;
    prevLevel.current = user.avatar_level;
    setLevelBump(true);
    const id = window.setTimeout(() => setLevelBump(false), 900);
    return () => window.clearTimeout(id);
  }, [user.avatar_level]);

  const cls = [
    "companion-evo",
    `companion-evo--s${v.stage}`,
    v.isLegendary ? "companion-evo--legendary" : "",
    levelBump ? "companion-evo--level-bump" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={cls}
      style={
        {
          "--evo-shine": String(v.shine01),
          "--evo-speed": String(v.motionSpeed),
        } as CSSProperties
      }
    >
      <div className="companion-evo__aurora" aria-hidden />
      <div className="companion-evo__ring" aria-hidden />
      <div className="companion-evo__badges" aria-hidden>
        {Array.from({ length: v.badgeCount }).map((_, i) => (
          <span key={i} className="companion-evo__badge-dot" />
        ))}
      </div>
      <div className="companion-evo__figure">{children}</div>
      {v.isLegendary ? (
        <>
          <div className="companion-evo__legend-burst" aria-hidden />
          <div className="companion-evo__legend-title" role="status">
            {t("evolution.legendaryTitle")}
          </div>
        </>
      ) : null}
    </div>
  );
}
