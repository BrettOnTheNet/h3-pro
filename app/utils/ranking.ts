// utils/ranking.ts
// Utility functions for computing experience levels and ranks.
//
// The fitness app awards experience points (XP) for various
// activities. Levels are earned every 1000 XP by default, but
// this module centralises that logic so you can adjust the
// thresholds later. You can also define rank tiers (e.g. Bronze,
// Silver, Gold) based on total XP earned. These functions are pure
// and can be imported into any screen or context.

/**
 * Given a total experience value, returns the numeric level.
 * Each level currently requires 1000 XP. You can change the
 * threshold in this function if your levelling curve changes.
 *
 * @param exp Total experience points accumulated by the user.
 */
export function getLevel(exp: number): number {
  if (exp < 0 || isNaN(exp)) return 0;
  return Math.floor(exp / 1000);
}

/**
 * Returns the XP required to reach the next level. If the user
 * is already at the maximum level (undefined in this stub), this
 * simply returns 0. For now we assume unlimited levels.
 *
 * @param exp Total experience points accumulated by the user.
 */
export function getExpToNextLevel(exp: number): number {
  const level = getLevel(exp);
  const nextLevelExp = (level + 1) * 1000;
  return Math.max(nextLevelExp - exp, 0);
}

/**
 * Defines rank tiers based on total XP. You can adjust the
 * thresholds or names to gamify the experience. For example:
 * 0‑4999 => "Bronze", 5000‑14999 => "Silver", 15000+ => "Gold".
 *
 * @param exp Total experience points accumulated by the user.
 */
export function getRankTier(exp: number): string {
  if (exp < 5000) return 'Bronze';
  if (exp < 15000) return 'Silver';
  if (exp < 30000) return 'Gold';
  return 'Platinum';
}

/**
 * Given a sorted leaderboard and the current user's ID or name,
 * returns the 1‑based rank position. If the user is not found,
 * undefined is returned. This helper is useful for computing your
 * position on the leaderboard within the analytics page.
 *
 * @param leaderboard Array of objects with an `exp` property.
 * @param userKey Unique identifier (e.g. user id or name).
 */
export function getLeaderboardRank(
  leaderboard: { id: string; name: string; exp: number }[],
  userKey: string,
): number | undefined {
  const sorted = [...leaderboard].sort((a, b) => b.exp - a.exp);
  const index = sorted.findIndex((entry) => entry.id === userKey || entry.name === userKey);
  return index >= 0 ? index + 1 : undefined;
}
