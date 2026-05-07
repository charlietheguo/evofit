import { AvatarCompanion } from "../companion/AvatarCompanion";
import { companionMetricsFromUser } from "../companion/metrics";
import type { User } from "../types";

type Props = {
  user: User;
  /** Accessible label, e.g. display name */
  label: string;
};

/** Small static companion preview for lists (friends, rankings). */
export function CompanionAvatarChip({ user, label }: Props) {
  const metrics = companionMetricsFromUser(user);
  return (
    <div className="companion-chip" title={label} aria-label={label}>
      <AvatarCompanion
        companionId={user.companion_id}
        metrics={metrics}
        size="xs"
        animate={false}
      />
    </div>
  );
}
