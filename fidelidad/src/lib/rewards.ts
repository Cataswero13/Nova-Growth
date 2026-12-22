import { MAX_MID_REWARDS, type MidReward } from "@/lib/types";

/** Regalos intermedios válidos para una tarjeta de `required` sellos, ordenados por sello. */
export function cleanMidRewards(mids: MidReward[] | null | undefined, required: number): MidReward[] {
  const seen = new Set<number>();
  return (mids ?? [])
    .filter((m) => Number.isInteger(m.at) && m.at >= 1 && m.at < required && m.text?.trim())
    .filter((m) => (seen.has(m.at) ? false : (seen.add(m.at), true)))
    .sort((a, b) => a.at - b.at)
    .slice(0, MAX_MID_REWARDS);
}

/** El siguiente regalo que viene (intermedio o final) y cuántos sellos faltan para él. */
export function nextReward(count: number, required: number, mids: MidReward[], finalText: string) {
  const mid = mids.find((m) => m.at > count);
  const at = mid ? mid.at : required;
  return { at, text: mid ? mid.text : finalText, missing: Math.max(0, at - count), isFinal: !mid };
}

/** Regalos intermedios alcanzados y todavía sin canjear. */
export function pendingMidRewards(count: number, mids: MidReward[], redeemed: number[] | null | undefined) {
  return mids.filter((m) => m.at <= count && !(redeemed ?? []).includes(m.at));
}
