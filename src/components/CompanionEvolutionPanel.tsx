import { useMemo } from "react";
import { useI18n } from "../i18n/I18nProvider";
import {
  evolutionMotivationKey,
  evolutionStageFromLevel,
  majorEvolutionProgress01,
  nextEvolutionLevel,
  stageEndLevel,
  stageStartLevel,
} from "../lib/evolution";
import { expBarState, MAX_LEVEL, totalXpForMaxLevel } from "../lib/levelCurve";
import type { User } from "../types";

type Props = {
  user: User;
};

export function CompanionEvolutionPanel({ user }: Props) {
  const { t } = useI18n();
  const bar = useMemo(() => expBarState(user.avatar_exp), [user.avatar_exp]);
  const stage = evolutionStageFromLevel(bar.level);
  const nextEvo = nextEvolutionLevel(bar.level);
  const majorPct = majorEvolutionProgress01(bar.level);
  const motivateKey = evolutionMotivationKey(bar.level);
  const stageStart = stageStartLevel(stage);
  const stageEnd = stageEndLevel(stage);
  const nextLv = bar.level < MAX_LEVEL ? bar.level + 1 : MAX_LEVEL;
  const xpCap = totalXpForMaxLevel();

  return (
    <div className="evo-panel">
      <h3 className="evo-panel__title">{t("companion.evoPanelTitle")}</h3>
      <div className="evo-panel__head">
        <div>
          <div className="evo-panel__stage">{t(`evolution.stage.${stage}`)}</div>
          <div className="evo-panel__sub subtle">
            {t("evolution.stageBand", { from: stageStart, to: stageEnd })}
          </div>
        </div>
        <div className="evo-panel__lvblock">
          <span className="evo-panel__lv">{t("home.visualLevel", { n: bar.level })}</span>
          <span className="evo-panel__xp subtle">
            {t("evolution.totalXp", { n: bar.expTotal })} / {xpCap}
          </span>
        </div>
      </div>

      <div className="evo-panel__bar-block">
        <div className="evo-panel__bar-label">{t("evolution.barLevel")}</div>
        <div
          className="evo-panel__track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(bar.pctInLevel * 100)}
          aria-label={t("evolution.barLevel")}
        >
          <div className="evo-panel__fill evo-panel__fill--xp" style={{ width: `${bar.pctInLevel * 100}%` }} />
        </div>
        <p className="evo-panel__bar-meta subtle">
          {bar.level >= MAX_LEVEL
            ? t("home.maxLevel")
            : t("home.expToNext", { n: bar.expToNext, lv: nextLv })}
        </p>
      </div>

      <div className="evo-panel__bar-block">
        <div className="evo-panel__bar-label">{t("evolution.barEvolution")}</div>
        <div
          className="evo-panel__track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(majorPct * 100)}
          aria-label={t("evolution.barEvolution")}
        >
          <div className="evo-panel__fill evo-panel__fill--evo" style={{ width: `${majorPct * 100}%` }} />
        </div>
        <p className="evo-panel__bar-meta subtle">
          {nextEvo
            ? t("evolution.nextMilestone", { n: nextEvo })
            : t("evolution.nextMilestoneMax")}
        </p>
      </div>

      <p className="evo-panel__motivate">{t(motivateKey)}</p>
    </div>
  );
}
