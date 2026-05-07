import { useState } from "react";
import { Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { CompanionAvatarChip } from "../components/CompanionAvatarChip";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { companionDisplayName } from "../companion/displayName";
import { buildWeeklyDisciplineSignals } from "../lib/discipline";
import { addDaysLocal, startOfWeekMonday, todayLocal } from "../lib/dates";
import type { AddFriendErrorCode } from "../lib/storage";
import {
  actionLogsForUser,
  addFriendByDisplayName,
  checkinsForUser,
  listUsersByIds,
  removeFriend,
} from "../lib/storage";

const FRIEND_ERR: Record<AddFriendErrorCode, string> = {
  empty: "friends.error.empty",
  session: "friends.error.session",
  not_found: "friends.error.notFound",
  self: "friends.error.self",
  duplicate: "friends.error.duplicate",
};

export default function Friends() {
  const { user, saveUser } = useAuth();
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shareInfo, setShareInfo] = useState<string | null>(null);
  const today = todayLocal();

  if (!user) return <Navigate to="/" replace />;

  const me = user;
  const friends = listUsersByIds(me.friend_ids);
  const weekStart = startOfWeekMonday(today);
  const lastWeekStart = addDaysLocal(weekStart, -7);
  const lastWeekEnd = addDaysLocal(weekStart, -1);
  const thisWeekActions = actionLogsForUser(me.id).filter((a) => a.date >= weekStart && a.date <= today).length;
  const lastWeekActions = actionLogsForUser(me.id).filter(
    (a) => a.date >= lastWeekStart && a.date <= lastWeekEnd,
  ).length;
  const thisWeekCheckins = checkinsForUser(me.id).filter((c) => c.date >= weekStart && c.date <= today);
  const lastWeekCheckins = checkinsForUser(me.id).filter(
    (c) => c.date >= lastWeekStart && c.date <= lastWeekEnd,
  );
  const avgThis =
    thisWeekCheckins.length > 0
      ? thisWeekCheckins.reduce((sum, c) => sum + c.discipline_score, 0) / thisWeekCheckins.length
      : 0;
  const avgLast =
    lastWeekCheckins.length > 0
      ? lastWeekCheckins.reduce((sum, c) => sum + c.discipline_score, 0) / lastWeekCheckins.length
      : 0;
  const socialStats = buildWeeklyDisciplineSignals({
    thisWeekActions,
    lastWeekActions,
    thisWeekScore: avgThis,
    lastWeekScore: avgLast,
  });

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = addFriendByDisplayName(me.id, name);
    if (!res.ok) {
      setError(t(FRIEND_ERR[res.code]));
      return;
    }
    saveUser(res.user);
    setName("");
  }

  function onRemove(friendId: string) {
    const next = removeFriend(me.id, friendId);
    if (next) saveUser(next);
  }

  async function onShareProgress() {
    const companionStage = Math.ceil(Math.max(1, me.avatar_level) / 10);
    const text = t("friends.shareText", {
      level: me.avatar_level,
      stage: companionStage,
      score: socialStats.consistencyScore,
    });
    try {
      if (navigator.share) {
        await navigator.share({
          title: t("friends.shareTitle"),
          text,
        });
        setShareInfo(t("friends.shareDone"));
        return;
      }
      await navigator.clipboard.writeText(text);
      setShareInfo(t("friends.shareCopied"));
    } catch {
      setShareInfo(t("friends.shareFailed"));
    }
  }

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("friends.title")}</h1>
          <p className="subtle">{t("friends.subtitle")}</p>
        </div>
      </div>

      <div className="card">
        <button type="button" className="btn btn-ghost" onClick={onShareProgress}>
          {t("friends.shareBtn")}
        </button>
        <p className="subtle" style={{ marginBottom: 0 }}>
          {t("friends.sharePrivacy")}
        </p>
        {shareInfo ? (
          <p className="subtle" style={{ marginBottom: 0 }}>
            {shareInfo}
          </p>
        ) : null}
      </div>

      <div className="card">
        <h2>{t("friends.addTitle")}</h2>
        <p className="subtle" style={{ marginTop: 0 }}>
          {t("friends.addHint")}
        </p>
        {error ? <div className="banner-error" style={{ marginBottom: 10 }}>{error}</div> : null}
        <form onSubmit={onAdd}>
          <div className="field" style={{ marginBottom: 10 }}>
            <label htmlFor="friend-name">{t("friends.displayName")}</label>
            <input
              id="friend-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("friends.placeholder")}
              autoComplete="off"
            />
          </div>
          <button type="submit" className="btn btn-primary">
            {t("friends.addBtn")}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>{t("friends.listTitle", { n: friends.length })}</h2>
        {friends.length === 0 ? (
          <p className="subtle" style={{ marginBottom: 0 }}>
            {t("friends.empty")}
          </p>
        ) : (
          <ul className="friend-list">
            {friends.map((f) => {
              const checkedIn = f.last_checkin_date === today;
              return (
                <li key={f.id} className="friend-row">
                  <CompanionAvatarChip
                    user={f}
                    label={`${f.display_name} · ${companionDisplayName(f, (id) => t(`companion.name.${id}`))}`}
                  />
                  <div className="friend-row__body">
                    <div className="friend-row__name">{f.display_name}</div>
                    <div className="friend-row__meta">
                      {t("friends.streak")} {f.streak_count}d · {t("friends.level")} {f.avatar_level} ·{" "}
                      <span className={checkedIn ? "pill pill--on" : "pill pill--off"}>
                        {checkedIn ? t("friends.checkedToday") : t("friends.notCheckedToday")}
                      </span>
                    </div>
                  </div>
                  <button type="button" className="btn-text-danger" onClick={() => onRemove(f.id)}>
                    {t("friends.remove")}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AppShellWithNav>
  );
}
