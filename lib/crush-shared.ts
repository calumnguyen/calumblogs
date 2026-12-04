/** Shared by the crush gate (browser) and its checks (server). */
export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** The three questions, in order. */
export const CRUSH_STEPS = ["month", "city", "email"] as const;
export type CrushStep = (typeof CRUSH_STEPS)[number];

/** Wrong answers a visitor gets per day, and key emails the crush can be sent per day. */
export const CRUSH_DAILY_MISSES = 5;
export const CRUSH_DAILY_KEYS = 5;

/** Said, one at random, when an answer is wrong. Never says which part. */
export const CRUSH_REJECTIONS = [
  "You may not be my crush, but I bet I’d love you a ton anyway.",
  "Not quite. This door only opens for one person, but you’re still very lovable.",
  "Wrong answer, right energy. Someone out there is writing letters about you too.",
  "Hmm, that’s not it. Bold of you to try, and honestly? Respect.",
  "Not my crush, but you clearly have excellent taste in websites.",
] as const;

/** A rejection other than the one just shown. */
export function nextRejection(previous: string | null): string {
  const pool = CRUSH_REJECTIONS.filter((line) => line !== previous);
  return pool[Math.floor(Math.random() * pool.length)] ?? CRUSH_REJECTIONS[0];
}
