import { useMemo } from "react";
import { Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { CompanionAvatarChip } from "../components/CompanionAvatarChip";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { todayLocal } from "../lib/dates";
import { buildRankedList, type RankedProfile } from "../lib/ranking";
import { checkinCountsForUsers, loadCheckins, loadUsers, listUsersByIds } from "../lib/storage";

function RankBlock({
  title,
  rows,
  selfId,
}: {
  title: string;
  rows: RankedProfile[];
  selfId: string;
}) {
  const { t } = useI18n();

  return (
    <div className="card">
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className="subtle" style={{ marginBottom: 0 }}>
          {t("rankings.empty")}
        </p>
      ) : (
        <ol className="rank-list">
          {rows.map((row) => (
            <li key={row.user.id} className="rank-row">
              <span className="rank-row__num">#{row.rank}</span>
              <CompanionAvatarChip user={row.user} label={row.user.display_name} />
              <div className="rank-row__body">
                <div className="rank-row__title">
                  {row.user.display_name}
                  {row.user.id === selfId ? (
                    <span className="pill pill--you">{t("rankings.you")}</span>
                  ) : null}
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
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function Rankings() {
  const { user } = useAuth();
  const { t } = useI18n();
  const today = todayLocal();

  const checkinListVersion = loadCheckins().length;

  const { circleRows, globalRows } = useMemo(() => {
    if (!user) return { circleRows: [] as RankedProfile[], globalRows: [] as RankedProfile[] };

    const circleMembers = listUsersByIds([user.id, ...user.friend_ids]);
    const uniqueCircle = circleMembers.filter(
      (u, i, arr) => arr.findIndex((x) => x.id === u.id) === i,
    );

    const allMembers = Object.values(loadUsers());
    const circleIds = uniqueCircle.map((u) => u.id);
    const globalIds = allMembers.map((u) => u.id);
    const circleCounts = checkinCountsForUsers(circleIds);
    const globalCounts = checkinCountsForUsers(globalIds);

    return {
      circleRows: buildRankedList(uniqueCircle, today, circleCounts),
      globalRows: buildRankedList(allMembers, today, globalCounts),
    };
  }, [user, today, checkinListVersion]);

  if (!user) return <Navigate to="/" replace />;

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
          {t("rankings.rules")}
        </p>
      </div>

      <RankBlock title={t("rankings.blockFriends")} rows={circleRows} selfId={user.id} />

      <RankBlock title={t("rankings.blockAll")} rows={globalRows} selfId={user.id} />
    </AppShellWithNav>
  );
}
