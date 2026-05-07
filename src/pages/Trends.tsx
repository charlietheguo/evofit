import { useMemo } from "react";
import { Link, Navigate } from "react-router-dom";
import { AppShellWithNav } from "../components/AppShellWithNav";
import { ProUpgradePrompt } from "../components/ProUpgradePrompt";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import { isPro } from "../lib/plan";
import { buildTrends, type TrendPoint } from "../lib/trends";
import { checkinsForUser } from "../lib/storage";

const VB_W = 320;
const VB_H = 128;
const PAD_L = 36;
const PAD_R = 8;
const PAD_T = 16;
const PAD_B = 38;

/** Y-axis tick values for domain [0, maxVal] (chart scales to data max). */
function yTickValues(maxVal: number): number[] {
  const hi = Math.max(1, Math.ceil(maxVal));
  if (hi <= 6) {
    return Array.from({ length: hi + 1 }, (_, i) => i);
  }
  const mid = Math.round(hi / 2);
  const ticks = [0, mid, hi].filter((v, i, a) => a.indexOf(v) === i);
  return ticks.sort((a, b) => a - b);
}

function formatAxisDate(iso: string, locale: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  const loc = locale === "zh" ? "zh-CN" : "en-US";
  return dt.toLocaleDateString(loc, { month: "short", day: "numeric" });
}

function TrendLineChart({ label, points }: { label: string; points: TrendPoint[] }) {
  const { t, locale } = useI18n();
  if (!points.length) {
    return (
      <div className="trend-block">
        <div className="trend-block__label">{label}</div>
        <p className="subtle" style={{ margin: 0 }}>
          {t("trends.empty")}
        </p>
      </div>
    );
  }

  const maxVal = Math.max(...points.map((p) => p.value), 1);
  const plotW = VB_W - PAD_L - PAD_R;
  const plotH = VB_H - PAD_T - PAD_B;
  const n = points.length;
  const yTicks = yTickValues(maxVal);

  const yForValue = (v: number) => PAD_T + plotH - (v / maxVal) * plotH;

  const coords = points.map((p, i) => {
    const x =
      n <= 1 ? PAD_L + plotW / 2 : PAD_L + (i / (n - 1)) * plotW;
    const yNorm = p.value / maxVal;
    const y = PAD_T + plotH - yNorm * plotH;
    return { x, y, ...p };
  });

  const lineD =
    coords.length >= 2
      ? `M ${coords.map((c) => `${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" L ")}`
      : "";

  const labelEvery = n > 8 ? 2 : 1;

  const ariaPoints = points.map((p) => `${p.date}: ${p.value}`).join("; ");

  return (
    <div className="trend-block">
      <div className="trend-block__label">{label}</div>
      <div className="trend-line-wrap">
        <svg
          className="trend-line"
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`${label}: ${ariaPoints}`}
        >
          <title>{`${label} — ${ariaPoints}`}</title>
          {yTicks.map((tick) => {
            const gy = yForValue(tick);
            return (
              <line
                key={`grid-${tick}`}
                x1={PAD_L}
                y1={gy}
                x2={PAD_L + plotW}
                y2={gy}
                className="trend-line__grid"
              />
            );
          })}
          {yTicks.map((tick) => {
            const gy = yForValue(tick);
            return (
              <text
                key={`y-${tick}`}
                x={PAD_L - 6}
                y={gy}
                className="trend-line__ylabel"
                textAnchor="end"
                dominantBaseline="middle"
              >
                {tick}
              </text>
            );
          })}
          {/* baseline */}
          <line
            x1={PAD_L}
            y1={PAD_T + plotH}
            x2={PAD_L + plotW}
            y2={PAD_T + plotH}
            className="trend-line__baseline"
          />
          {lineD ? (
            <path d={lineD} className="trend-line__stroke" fill="none" vectorEffect="non-scaling-stroke" />
          ) : null}
          {coords.map((c, i) => (
            <g key={`pt-${i}-${c.date}`}>
              <circle cx={c.x} cy={c.y} r={4} className="trend-line__dot" />
              <title>{`${c.date}: ${c.value}`}</title>
            </g>
          ))}
          {coords.map((c, i) => {
            if (i % labelEvery !== 0 && i !== n - 1) return null;
            const text = formatAxisDate(c.date, locale);
            const rotate = n > 7 ? -34 : 0;
            const anchor = n > 7 ? "end" : "middle";
            const tx = c.x;
            const ty = VB_H - 6;
            return (
              <text
                key={`lbl-${i}-${c.date}`}
                x={tx}
                y={ty}
                className="trend-line__xlabel"
                textAnchor={anchor as "start" | "middle" | "end"}
                transform={rotate ? `rotate(${rotate} ${tx} ${ty})` : undefined}
              >
                {text}
              </text>
            );
          })}
        </svg>
      </div>
      <p className="subtle" style={{ margin: "8px 0 0", fontSize: "0.78rem" }}>
        {t("trends.sparkHint", { n: points.length })}
      </p>
    </div>
  );
}

export default function Trends() {
  const { user } = useAuth();
  const { t } = useI18n();

  const trends = useMemo(() => {
    if (!user) return buildTrends([], 14);
    return buildTrends(checkinsForUser(user.id), 14);
  }, [user]);

  if (!user) return <Navigate to="/" replace />;

  const pro = isPro(user);

  return (
    <AppShellWithNav>
      <div className="header-row">
        <div>
          <h1>{t("trends.title")}</h1>
          <p className="subtle">{t("trends.subtitle")}</p>
        </div>
      </div>

      {!pro ? (
        <div className="card">
          <ProUpgradePrompt
            title={t("trends.paywallTitle")}
            featureName={t("trends.paywallFeature")}
            description={t("trends.paywallDesc")}
          />
        </div>
      ) : (
        <>
          <div className="card chart-placeholder">
            <h2 style={{ color: "var(--text)" }}>{t("trends.discipline")}</h2>
            <TrendLineChart label={t("trends.labelScore")} points={trends?.discipline_scores ?? []} />
          </div>
          <div className="card chart-placeholder">
            <h2 style={{ color: "var(--text)" }}>{t("trends.workout")}</h2>
            <TrendLineChart label={t("trends.labelTraining")} points={trends?.workout_score_proxy ?? []} />
          </div>
          <div className="card chart-placeholder">
            <h2 style={{ color: "var(--text)" }}>{t("trends.nutrition")}</h2>
            <TrendLineChart label={t("trends.labelNutrition")} points={trends?.nutrition_score_proxy ?? []} />
          </div>
          <div className="card chart-placeholder">
            <h2 style={{ color: "var(--text)" }}>{t("trends.sleep")}</h2>
            <TrendLineChart label={t("trends.labelSleep")} points={trends?.sleep_score_proxy ?? []} />
          </div>
          <div className="card chart-placeholder">
            <h2 style={{ color: "var(--text)" }}>{t("trends.streak")}</h2>
            <TrendLineChart label={t("trends.labelStreak")} points={trends?.streak_progress ?? []} />
          </div>
        </>
      )}

      <Link to="/account" className="btn btn-ghost" style={{ marginTop: 12, textAlign: "center", textDecoration: "none" }}>
        {t("trends.linkAccount")}
      </Link>
    </AppShellWithNav>
  );
}
