import { CHAMPION_MAP, S19_CHAMPIONS, S19_TRAITS } from "../data/s19";
import { ITEM_MAP } from "../data/s19-items";
import { getChampionText } from "../i18n/dataLocale";
import { MESSAGES } from "../i18n/messages";
import type { Locale } from "../i18n/types";
import type { BoardUnit, Champion, TraitTierStyle } from "../types/tft";

export const BOARD_ROWS = 4;
export const BOARD_COLS = 7;
export const BOARD_SIZE = BOARD_ROWS * BOARD_COLS; // 28 hexes

export const MAX_ITEMS_PER_UNIT = 3;
export const MAX_COPIES_PER_CHAMPION = 1;

export const LEVEL_OPTIONS = [4, 5, 6, 7, 8, 9, 10] as const;
export const MIN_LEVEL = 4;
export const MAX_LEVEL = 10;

/** Set 19 special trait & champion identifiers (single source of truth) */
export const S19_IDS = {
  KDA_TRAIT: "DA_KDA19",
  COLLAB_TRAIT: "DA_Collab19",
  JAZZ_TRAIT: "DA_Jazz19",
  MOSHER_TRAIT: "DA_Mosher19",
  BARON: "DA_BaronNashor19",
  SONA: "DA_Sona19",
  SMEECH: "DA_Smeech19",
  AKALI_KDA: "DA_AkaliKDA19",
  AKALI_TD: "DA_Akali_TrueDamage19",
} as const;

export const TRAIT_STYLE_PRIORITY: Record<TraitTierStyle | "inactive", number> =
  {
    prismatic: 5,
    unique: 4,
    gold: 3,
    silver: 2,
    bronze: 1,
    inactive: 0,
  };

/** Authentic S19 team slot cost: Baron takes 2, Sona takes 0, others take 1 */
export function getChampionSlotCost(champion: Champion): number {
  if (champion.enId === S19_IDS.BARON) return 2;
  if (champion.enId === S19_IDS.SONA) return 0;
  return 1;
}

/** Minimum Tactician level required by a champion's unlock quest */
export function getChampionMinLevel(champion: Champion): number {
  return champion.unlock?.levelRequired ?? MIN_LEVEL;
}

/** Resolve all effective trait IDs for a champion, including dynamic match Collab */
export function getEffectiveTraitIds(
  champion: Champion,
  collabChampIds?: ReadonlySet<string>,
): string[] {
  if (
    collabChampIds?.has(champion.id) &&
    !champion.traitIds.includes(S19_IDS.COLLAB_TRAIT)
  ) {
    return [...champion.traitIds, S19_IDS.COLLAB_TRAIT];
  }
  return champion.traitIds;
}

/** Build a traitId -> Champion[] map incorporating dynamic match 【合奏】 champions */
export function buildChampionsByTrait(
  collabChampIds?: ReadonlySet<string>,
): Map<string, Champion[]> {
  const map = new Map<string, Champion[]>();
  for (const trait of S19_TRAITS) {
    map.set(trait.id, []);
  }
  for (const champ of S19_CHAMPIONS) {
    for (const tid of getEffectiveTraitIds(champ, collabChampIds)) {
      map.get(tid)?.push(champ);
    }
  }
  return map;
}

/** Check mutually exclusive S19 unlock pair (K/DA Akali vs True Damage Akali) */
export function findExclusiveConflict(
  champion: Champion,
  units: BoardUnit[],
  ignoreHex?: number,
): Champion | null {
  let oppositeEnId: string | null = null;
  if (champion.enId === S19_IDS.AKALI_KDA) oppositeEnId = S19_IDS.AKALI_TD;
  else if (champion.enId === S19_IDS.AKALI_TD) oppositeEnId = S19_IDS.AKALI_KDA;
  if (!oppositeEnId) return null;

  for (const unit of units) {
    if (ignoreHex !== undefined && unit.hexIndex === ignoreHex) continue;
    const existing = CHAMPION_MAP.get(unit.championId);
    if (existing && existing.enId === oppositeEnId) return existing;
  }
  return null;
}

/** Validate whether an item/emblem can be equipped onto a specific board unit */
export function canEquipItem(
  unit: BoardUnit,
  itemId: string,
  locale: Locale = "zh-CN",
): { ok: boolean; reason?: string } {
  const t = MESSAGES[locale];
  if (unit.itemIds.length >= MAX_ITEMS_PER_UNIT) {
    return { ok: false, reason: t.itemErrMax(MAX_ITEMS_PER_UNIT) };
  }
  const item = ITEM_MAP.get(itemId);
  const champ = CHAMPION_MAP.get(unit.championId);
  if (!item || !champ) return { ok: false, reason: t.itemErrInvalid };

  if (item.traitId) {
    if (champ.traitIds.includes(item.traitId)) {
      return {
        ok: false,
        reason: t.itemErrHasTrait(getChampionText(champ, locale).name),
      };
    }
    const alreadyHasSameEmblem = unit.itemIds.some(
      (id) => ITEM_MAP.get(id)?.traitId === item.traitId,
    );
    if (alreadyHasSameEmblem) {
      return { ok: false, reason: t.itemErrDupEmblem };
    }
  }
  return { ok: true };
}

/** Smart frontline/backline hex placement based on champion attack range */
export function findSmartHex(
  champion: Champion,
  occupiedHexes: ReadonlySet<number>,
): number | null {
  const range = champion.stats.range || 1;
  let rowOrder: number[];
  let colOrder: number[];

  if (range <= 1) {
    rowOrder = [0, 1, 2, 3];
    colOrder = [3, 2, 4, 1, 5, 0, 6];
  } else if (range === 2) {
    rowOrder = [1, 0, 2, 3];
    colOrder = [3, 2, 4, 1, 5, 0, 6];
  } else {
    rowOrder = [3, 2, 1, 0];
    colOrder = [0, 6, 1, 5, 2, 4, 3];
  }

  for (const row of rowOrder) {
    for (const col of colOrder) {
      const idx = row * BOARD_COLS + col;
      if (!occupiedHexes.has(idx)) return idx;
    }
  }
  return null;
}
