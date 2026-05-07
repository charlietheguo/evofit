import { useI18n } from "../i18n/I18nProvider";
import type { CompanionId } from "../types";
import { AvatarCompanion } from "./AvatarCompanion";
import {
  COMPANION_PREVIEW_METRICS,
  COMPANION_PREVIEW_METRICS_PRO,
} from "./metrics";
import { PRO_COMPANION_IDS, STARTER_COMPANION_IDS, companionSelectableIds } from "./catalog";

type TileProps = {
  id: CompanionId;
  selected: boolean;
  onPick: (id: CompanionId) => void;
  disabled?: boolean;
  proBadge?: boolean;
};

function CompanionTile({ id, selected, onPick, disabled, proBadge }: TileProps) {
  const { t } = useI18n();
  const metrics = proBadge ? COMPANION_PREVIEW_METRICS_PRO : COMPANION_PREVIEW_METRICS;
  return (
    <button
      type="button"
      disabled={disabled}
      className={`companion-picker__tile${selected ? " is-selected" : ""}${proBadge ? " companion-picker__tile--pro" : ""}`}
      onClick={() => onPick(id)}
      aria-pressed={selected}
    >
      {proBadge ? <span className="companion-picker__badge">{t("companion.proBadge")}</span> : null}
      <AvatarCompanion companionId={id} metrics={metrics} size="sm" />
      <span className="companion-picker__label">{t(`companion.name.${id}`)}</span>
    </button>
  );
}

/** Shown on the register screen — pick one starter (free: 6 options). */
export function RegisterCompanionGrid({
  value,
  onChange,
}: {
  value: CompanionId | null;
  onChange: (id: CompanionId) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="field">
      <div className="field-label-row">
        <span>{t("companion.registerPick")}</span>
      </div>
      <div className="companion-picker companion-picker--register" role="group" aria-label={t("companion.registerAria")}>
        {STARTER_COMPANION_IDS.map((id) => (
          <CompanionTile
            key={id}
            id={id}
            selected={value === id}
            onPick={onChange}
          />
        ))}
      </div>
    </div>
  );
}

/** Pro users: switch among all starters + premium forms. */
export function ProCompanionLibrary({
  value,
  onChange,
}: {
  value: CompanionId;
  onChange: (id: CompanionId) => void;
}) {
  const { t } = useI18n();
  return (
    <div role="group" aria-label={t("companion.proLibraryAria")}>
      <p className="companion-section-label">{t("companion.sectionStarter")}</p>
      <div className="companion-picker companion-picker--pro">
        {STARTER_COMPANION_IDS.map((id) => (
          <CompanionTile key={id} id={id} selected={value === id} onPick={onChange} />
        ))}
      </div>
      <p className="companion-section-label" style={{ marginTop: 14 }}>
        {t("companion.sectionPro")}
      </p>
      <div className="companion-picker companion-picker--pro">
        {PRO_COMPANION_IDS.map((id) => (
          <CompanionTile key={id} id={id} selected={value === id} onPick={onChange} proBadge />
        ))}
      </div>
    </div>
  );
}

/** @deprecated single grid — kept for any external use; prefer RegisterCompanionGrid / ProCompanionLibrary */
export function CompanionPicker({
  value,
  onChange,
  disabled,
}: {
  value: CompanionId;
  onChange: (id: CompanionId) => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const ids = companionSelectableIds();
  return (
    <div className="companion-picker" role="group" aria-label={t("companion.pickerAria")}>
      {ids.map((id) => {
        const selected = id === value;
        const proBadge = (PRO_COMPANION_IDS as readonly string[]).includes(id);
        return (
          <CompanionTile
            key={id}
            id={id}
            selected={selected}
            onPick={onChange}
            disabled={disabled}
            proBadge={proBadge}
          />
        );
      })}
    </div>
  );
}
