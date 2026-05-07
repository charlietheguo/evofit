import type { User } from "../types";

export type RankedProfile = {
  rank: number;
  user: User;
  total_checkins: number;
  checked_in_today: boolean;
};

export function buildRankedList(
  members: User[],
  today: string,
  checkinCountByUserId: Record<string, number>,
): RankedProfile[] {
  const sorted = [...members].sort((a, b) => {
    if (b.streak_count !== a.streak_count) return b.streak_count - a.streak_count;
    const ca = checkinCountByUserId[a.id] ?? 0;
    const cb = checkinCountByUserId[b.id] ?? 0;
    if (cb !== ca) return cb - ca;
    if (b.avatar_exp !== a.avatar_exp) return b.avatar_exp - a.avatar_exp;
    return new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime();
  });

  return sorted.map((user, i) => ({
    rank: i + 1,
    user,
    total_checkins: checkinCountByUserId[user.id] ?? 0,
    checked_in_today: user.last_checkin_date === today,
  }));
}
