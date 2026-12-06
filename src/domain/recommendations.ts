import { S19_CHAMPIONS, TRAIT_MAP } from "../data/s19";
import { getTraitText } from "../i18n/dataLocale";
import { MESSAGES, type Messages } from "../i18n/messages";
import type { Locale } from "../i18n/types";
import type { BoardUnit, RecommendedUnit, StarLevel } from "../types/tft";
import {
  TRAIT_STYLE_PRIORITY,
  findExclusiveConflict,
  getChampionMinLevel,
  getChampionSlotCost,
  getEffectiveTraitIds,
} from "./rules";
import { computeSynergies, computeUsedSlots } from "./synergy";

/**
 * Recommend the best next champions given current board synergies & level cap.
 */
export function getRecommendedChampions(
  units: BoardUnit[],
  targetLevel: number,
  limit = 6,
  collabChampIds?: ReadonlySet<string>,
  locale: Locale = "zh-CN",
): RecommendedUnit[] {
  const t: Messages = MESSAGES[locale];
  const existingChampIds = new Set(units.map((u) => u.championId));
  const usedSlots = computeUsedSlots(units);
  const remainingSlots = Math.max(0, targetLevel - usedSlots);

  if (units.length === 0) {
    return S19_CHAMPIONS.filter(
      (c) =>
        (c.cost === 4 || c.cost === 5) &&
        c.traitIds.some((tid) => TRAIT_MAP.get(tid)?.category === "origin"),
    )
      .slice(0, limit)
      .map((champion) => ({
        champion,
        score: 10,
        reasons: [t.recStarterReason],
      }));
  }

  const currentSynergies = computeSynergies(units, collabChampIds);
  const currentMap = new Map(currentSynergies.map((s) => [s.trait.id, s]));
  const candidates: RecommendedUnit[] = [];

  for (const champ of S19_CHAMPIONS) {
    if (existingChampIds.has(champ.id)) continue;
    if (findExclusiveConflict(champ, units)) continue;
    if (getChampionMinLevel(champ) > targetLevel) continue;

    const slotCost = getChampionSlotCost(champ);
    if (slotCost > remainingSlots) continue;

    const simStar: StarLevel = 2;
    const simUnits: BoardUnit[] = [
      ...units,
      { hexIndex: -1, championId: champ.id, star: simStar, itemIds: [] },
    ];
    const nextSynergies = computeSynergies(simUnits, collabChampIds);
    const nextMap = new Map(nextSynergies.map((s) => [s.trait.id, s]));

    let score = 0;
    const reasons: string[] = [];
    let sharedTraits = 0;

    for (const tid of getEffectiveTraitIds(champ, collabChampIds)) {
      const prev = currentMap.get(tid);
      const next = nextMap.get(tid);
      if (!next) continue;

      const traitName = getTraitText(next.trait, locale).name;

      if (prev) {
        sharedTraits += 1;
        if (next.activeTierIndex > prev.activeTierIndex) {
          const tier = next.trait.tiers[next.activeTierIndex];
          score += 36 + TRAIT_STYLE_PRIORITY[tier.style] * 14;
          reasons.push(t.recActivateReason(tier.count, traitName));
        } else if (next.nextTierCount !== null) {
          const dist = next.nextTierCount - next.count;
          score += dist === 1 ? 16 : 9;
          reasons.push(t.recProgressReason(next.count - prev.count, traitName));
        } else {
          score += 2;
        }
      } else if (next.activeTierIndex >= 0 && next.trait.category === "unique") {
        score += slotCost === 0 ? 22 : 10;
        reasons.push(t.recUniqueReason(traitName));
      }
    }

    if (sharedTraits >= 2) {
      score += 18 * (sharedTraits - 1);
    }

    if (slotCost === 0 && targetLevel >= 10) {
      score += 12;
      if (!reasons.includes(t.recLv10ZeroSlot)) reasons.push(t.recLv10ZeroSlot);
    }

    if (score > 0) {
      if (targetLevel >= 8) {
        if (champ.cost === 4 || champ.cost === 5) score += 6;
        else if (champ.cost === 7) score += 5;
        else if (champ.cost === 1) score -= 2;
      } else if (targetLevel <= 7) {
        if (champ.cost === 2 || champ.cost === 3) score += 5;
        else if (champ.cost >= 5) score -= 4;
      }
      candidates.push({
        champion: champ,
        score,
        reasons: reasons.slice(0, 2),
      });
    }
  }

  candidates.sort(
    (a, b) =>
      b.score - a.score ||
      b.champion.cost - a.champion.cost ||
      a.champion.name.localeCompare(b.champion.name, "zh-CN"),
  );

  return candidates.slice(0, limit);
}
