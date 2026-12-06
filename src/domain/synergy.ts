import { CHAMPION_MAP, TRAIT_MAP } from "../data/s19";
import { ITEM_MAP } from "../data/s19-items";
import type {
  ActiveSynergy,
  BoardUnit,
  StarLevel,
  TraitTierStyle,
} from "../types/tft";
import {
  S19_IDS,
  TRAIT_STYLE_PRIORITY,
  getChampionMinLevel,
  getChampionSlotCost,
  getEffectiveTraitIds,
} from "./rules";

const STAR_GOLD_MULT: Record<StarLevel, number> = { 1: 1, 2: 3, 3: 9 };

export function computeUsedSlots(units: BoardUnit[]): number {
  let total = 0;
  for (const unit of units) {
    const champ = CHAMPION_MAP.get(unit.championId);
    if (champ) total += getChampionSlotCost(champ);
  }
  return total;
}

export function computeRequiredMinLevel(units: BoardUnit[]): number {
  let minLevel = computeUsedSlots(units);
  for (const unit of units) {
    const champ = CHAMPION_MAP.get(unit.championId);
    if (champ) {
      minLevel = Math.max(minLevel, getChampionMinLevel(champ));
    }
  }
  return minLevel;
}

export function computeTeamGold(units: BoardUnit[]): number {
  let total = 0;
  for (const unit of units) {
    const champ = CHAMPION_MAP.get(unit.championId);
    if (champ) total += champ.cost * STAR_GOLD_MULT[unit.star];
  }
  return total;
}

/**
 * Compute live active & inactive synergies.
 * Supports: unique-champion deduplication, K/DA star-level counting,
 * dynamic match 【合奏】 champions, and equipped Emblems.
 */
export function computeSynergies(
  units: BoardUnit[],
  collabChampIds?: ReadonlySet<string>,
): ActiveSynergy[] {
  const bestUnitByChamp = new Map<string, BoardUnit>();
  for (const unit of units) {
    const existing = bestUnitByChamp.get(unit.championId);
    if (!existing || unit.star > existing.star) {
      bestUnitByChamp.set(unit.championId, unit);
    }
  }

  const traitCounts = new Map<string, number>();
  const emblemBonuses = new Map<string, number>();

  // 1) Innate traits (+ dynamic match Collab trait) from unique champions
  for (const unit of bestUnitByChamp.values()) {
    const champ = CHAMPION_MAP.get(unit.championId);
    if (!champ) continue;
    for (const tid of getEffectiveTraitIds(champ, collabChampIds)) {
      const inc = tid === S19_IDS.KDA_TRAIT ? unit.star : 1;
      traitCounts.set(tid, (traitCounts.get(tid) ?? 0) + inc);
    }
  }

  // 2) Equipped Emblems (ignoring traits already held by the unit)
  for (const unit of units) {
    const champ = CHAMPION_MAP.get(unit.championId);
    if (!champ) continue;
    const unitTraitSet = new Set(getEffectiveTraitIds(champ, collabChampIds));
    for (const itemId of unit.itemIds) {
      const item = ITEM_MAP.get(itemId);
      if (!item?.traitId || unitTraitSet.has(item.traitId)) continue;
      unitTraitSet.add(item.traitId);
      const inc = item.traitId === S19_IDS.KDA_TRAIT ? unit.star : 1;
      traitCounts.set(item.traitId, (traitCounts.get(item.traitId) ?? 0) + inc);
      emblemBonuses.set(
        item.traitId,
        (emblemBonuses.get(item.traitId) ?? 0) + inc,
      );
    }
  }

  const result: ActiveSynergy[] = [];
  for (const [tid, count] of traitCounts.entries()) {
    const trait = TRAIT_MAP.get(tid);
    if (!trait || trait.tiers.length === 0) continue;

    let activeTierIndex = -1;
    for (let i = 0; i < trait.tiers.length; i++) {
      if (count >= trait.tiers[i].count) {
        activeTierIndex = i;
      }
    }

    const activeStyle: TraitTierStyle | "inactive" =
      activeTierIndex >= 0 ? trait.tiers[activeTierIndex].style : "inactive";
    const nextTierCount =
      activeTierIndex + 1 < trait.tiers.length
        ? trait.tiers[activeTierIndex + 1].count
        : null;

    result.push({
      trait,
      count,
      activeTierIndex,
      activeStyle,
      nextTierCount,
      emblemBonus: emblemBonuses.get(tid) ?? 0,
      isStarCounted: tid === S19_IDS.KDA_TRAIT,
    });
  }

  return result.sort((a, b) => {
    const activeDiff =
      (b.activeTierIndex >= 0 ? 1 : 0) - (a.activeTierIndex >= 0 ? 1 : 0);
    if (activeDiff !== 0) return activeDiff;

    const styleDiff =
      TRAIT_STYLE_PRIORITY[b.activeStyle] - TRAIT_STYLE_PRIORITY[a.activeStyle];
    if (styleDiff !== 0) return styleDiff;

    if (b.count !== a.count) return b.count - a.count;
    return a.trait.name.localeCompare(b.trait.name, "zh-CN");
  });
}

export function countActiveNonUniqueSynergies(
  synergies: ActiveSynergy[],
): number {
  return synergies.filter(
    (s) => s.activeTierIndex >= 0 && s.trait.category !== "unique",
  ).length;
}
