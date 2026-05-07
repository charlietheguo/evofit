export type BetaFeedback = {
  id: string;
  userId: string;
  displayName: string;
  message: string;
  createdAt: string;
};

const FEEDBACK_KEY = "evofit_beta_feedback";

export function readFeedback(): BetaFeedback[] {
  try {
    const raw = localStorage.getItem(FEEDBACK_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as BetaFeedback[];
  } catch {
    return [];
  }
}

export function appendFeedback(item: BetaFeedback) {
  const list = readFeedback();
  list.push(item);
  localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list.slice(-500)));
}

export function clearFeedback() {
  localStorage.removeItem(FEEDBACK_KEY);
}

export function removeFeedbackForUser(userId: string) {
  const list = readFeedback().filter((f) => f.userId !== userId);
  localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list.slice(-500)));
}
