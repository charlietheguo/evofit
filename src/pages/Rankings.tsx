import { useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { CompanionAvatarChip } from "../components/CompanionAvatarChip";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { todayLocal } from "../lib/dates";
import { companionDisplayName } from "../companion/displayName";
import { adminHiddenFromGlobalRanking, isAdminUser } from "../lib/admin";
import { buildGlobalRankedList, buildRankedList, type RankedProfile } from "../lib/ranking";
import {
  checkinCountsForUsers,
  loadCheckins,
  loadUsers,
  listUsersByIds,
  purgeLocalUserAccount,
} from "../lib/storage";

function RankList({
  rows,
  selfId,
  showAdminRemove,
  onAdminRemove,
}: {
  rows: RankedProfile[];
  selfId: string;
  showAdminRemove?: boolean;
  onAdminRemove?: (userId: string, displayName: string) => void;
}) {
  const { t } = useI18n();

  if (rows.length === 0) {
    return (
      <p className="subtle" style={{ marginBottom: 0 }}>
        {t("rankings.empty")}
      </p>
    );
  }

  return (
    <ol className="rank-list">
      {rows.map((row) => (
        <li key={row.user.id} className="rank-row">
          <span className="rank-row__num">#{row.rank}</span>
          <CompanionAvatarChip
            user={row.user}
            label={`${row.user.display_name} · ${companionDisplayName(row.user, (id) => t(`companion.name.${id}`))}`}
          />
          <div className="rank-row__body">
            <div className="rank-row__title">
              {row.user.display_name}
              {row.user.id === selfId ? <span className="pill pill--you">{t("rankings.you")}</span> : null}
            </div>
            <div className="rank-row__stats">
              {t("rankings.streak")} <strong>{row.user.streak_count}</strong> · {t("rankings.checkins")}{" "}
              <strong>{row.total_checkins}</strong> · {t("rankings.exp")} <strong>{row.user.avatar_exp}</strong> · {t("rankings.level")}{" "}
              <strong>{row.user.avatar_level}</strong>
            </div>
            <div className="rank-row__today">
              {t("rankings.today")}{" "}
              <span className={row.checked_in_today ? "pill pill--on" : "pill pill--off"}>
                {row.checked_in_today ? t("rankings.checkedIn") : t("rankings.notYet")}
              </span>
            </div>
          </div>
          {showAdminRemove && row.user.id !== selfId && onAdminRemove ? (
            <button
              type="button"
              className="btn btn-ghost rank-row__remove"
              onClick={() => onAdminRemove(row.user.id, row.user.display_name)}
            >
              {t("rankings.adminRemove")}
            </button>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

export default function Rankings() {
  const { user, refresh } = useAuth();
  const { t } = useI18n();
  const today = todayLocal();
  const [tab, setTab] = useState<"friends" | "global">("friends");
  const [storageRev, setStorageRev] = useState(0);

  const checkinListVersion = loadCheckins().length;

  const { circleRows, globalRows } = useMemo(() => {
    if (!user) return { circleRows: [] as RankedProfile[], globalRows: [] as RankedProfile[] };

    const circleMembers = listUsersByIds([user.id, ...user.friend_ids]);
    const uniqueCircle = circleMembers.filter((u, i, arr) => arr.findIndex((x) => x.id === u.id) === i);

    const allMembers = Object.values(loadUsers());
    const globalPool =
      isAdminUser(user) ? allMembers : allMembers.filter((u) => !adminHiddenFromGlobalRanking(u));
    const circleIds = uniqueCircle.map((u) => u.id);
    const globalIds = globalPool.map((u) => u.id);
    const circleCounts = checkinCountsForUsers(circleIds);
    const globalCounts = checkinCountsForUsers(globalIds);

    return {
      circleRows: buildRankedList(uniqueCircle, today, circleCounts),
      globalRows: buildGlobalRankedList(globalPool, today, globalCounts, 50),
    };
  }, [user, today, checkinListVersion, storageRev]);

  if (!user) return <Navigate to="/" replace />;

  function handleAdminRemove(targetId: string, displayName: string) {
    if (!window.confirm(t("rankings.adminRemoveConfirm", { name: displayName }))) return;
    purgeLocalUserAccount(targetId);
    refresh();
    setStorageRev((n) => n + 1);
  }

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("rankings.title")}</h1>
          <p className="subtle">{t("rankings.subtitle")}</p>
        </div>
      </div>

      <div className="card">
        <p className="subtle" style={{ marginTop: 0 }}>
          {tab === "friends" ? t("rankings.rulesFriends") : t("rankings.rulesGlobal")}
        </p>
        <div className="tabs rankings-tabs" style={{ marginTop: 12, marginBottom: 4 }}>
          <button
            type="button"
            className={`tab${tab === "friends" ? " active" : ""}`}
            onClick={() => setTab("friends")}
          >
            {t("rankings.tabFriends")}
          </button>
          <button
            type="button"
            className={`tab${tab === "global" ? " active" : ""}`}
            onClick={() => setTab("global")}
          >
            {t("rankings.tabGlobal")}
          </button>
        </div>
        <RankList
          rows={tab === "friends" ? circleRows : globalRows}
          selfId={user.id}
          showAdminRemove={tab === "global" && isAdminUser(user)}
          onAdminRemove={handleAdminRemove}
        />
      </div>
    </AppShellWithNav>
  );
}
