import { CHAMPION_MAP, S19_CHAMPIONS, S19_TRAITS, TRAIT_MAP } from "../data/s19";
import { ITEM_MAP } from "../data/s19-items";
import { getAllChampionNames } from "../i18n/dataLocale";
import type { BoardUnit, Champion, Trait } from "../types/tft";
import {
  S19_IDS,
  getChampionSlotCost,
  getEffectiveTraitIds,
} from "./rules";

export const SMEECH_TARGET_LEVEL = 9;
export const SMEECH_MIN_TRAITS = 9;

export type SmeechSortMode = "easiest" | "high-cap" | "most-traits" | "most-collab";

export interface SmeechSolverOptions {
  collabIds: string[];
  lockedUnits?: BoardUnit[];
  emblemTraitIds?: string[];
  allowUnlockables?: boolean;
  sortBy?: SmeechSortMode;
  maxResults?: number;
}

export interface SmeechSolutionTrait {
  trait: Trait;
  count: number;
}

export interface SmeechSolution {
  id: string;
  champions: Champion[];
  activeTraits: SmeechSolutionTrait[];
  activeTraitCount: number;
  totalCost: number;
  fiveCostCount: number;
  fourCostCount: number;
  collabUsedCount: number;
  emblemTraitIds: string[];
}

const NON_UNIQUE_TRAITS: Trait[] = S19_TRAITS.filter(
  (t) => t.category !== "unique" && t.tiers.length > 0,
);
const TRAIT_INDEX = new Map<string, number>(
  NON_UNIQUE_TRAITS.map((t, i) => [t.id, i]),
);
const MIN_REQ = NON_UNIQUE_TRAITS.map((t) => t.tiers[0].count);
const NUM_TRAITS = NON_UNIQUE_TRAITS.length;

interface CandidateEntry {
  champ: Champion;
  idxs: number[];
  isCollab: boolean;
}

interface SearchState {
  picks: CandidateEntry[];
  counts: Int8Array;
  costSum: number;
  fiveCosts: number;
  fourCosts: number;
  collabCount: number;
  score: number;
  key: string;
}

/**
 * Solve valid 9-population TFT Set 19 boards that activate >= 9 non-unique traits
 * to unlock 7-cost Smeech, respecting dynamic 【合奏】 champions, locked board stars,
 * and equipped Emblems.
 */
export function solveSmeechComps(
  options: SmeechSolverOptions,
): SmeechSolution[] {
  const {
    collabIds,
    lockedUnits = [],
    emblemTraitIds = [],
    allowUnlockables = false,
    sortBy = "easiest",
    maxResults = 12,
  } = options;

  const collabSet = new Set(collabIds);

  const lockedByChamp = new Map<string, BoardUnit>();
  for (const unit of lockedUnits) {
    const prev = lockedByChamp.get(unit.championId);
    if (!prev || unit.star > prev.star) lockedByChamp.set(unit.championId, unit);
  }
  const lockedSet = new Set(lockedByChamp.keys());

  const pool: CandidateEntry[] = S19_CHAMPIONS.filter((c) => {
    if (lockedSet.has(c.id)) return true;
    if (c.cost > 5) return false;
    if (!allowUnlockables && c.unlock) return false;
    return true;
  })
    .map((champ) => {
      const idxs = getEffectiveTraitIds(champ, collabSet)
        .map((id) => TRAIT_INDEX.get(id))
        .filter((x): x is number => x !== undefined);
      return { champ, idxs, isCollab: collabSet.has(champ.id) };
    })
    .sort((a, b) => {
      const aOne = a.idxs.some((i) => MIN_REQ[i] === 1) ? 1 : 0;
      const bOne = b.idxs.some((i) => MIN_REQ[i] === 1) ? 1 : 0;
      const costDiff =
        sortBy === "high-cap"
          ? b.champ.cost - a.champ.cost
          : a.champ.cost - b.champ.cost;
      return b.idxs.length - a.idxs.length || bOne - aOne || costDiff;
    });

  const baseCounts = new Int8Array(NUM_TRAITS);
  for (const tid of emblemTraitIds) {
    const idx = TRAIT_INDEX.get(tid);
    if (idx !== undefined) baseCounts[idx] += 1;
  }

  const kdaIdx = TRAIT_INDEX.get(S19_IDS.KDA_TRAIT);
  const initialSelected: CandidateEntry[] = [];
  const initCounts = new Int8Array(baseCounts);
  let usedLockedSlots = 0;

  for (const unit of lockedByChamp.values()) {
    const champ = CHAMPION_MAP.get(unit.championId);
    const found = pool.find((p) => p.champ.id === unit.championId);
    if (!champ || !found) continue;

    const slotCost = getChampionSlotCost(champ);
    if (usedLockedSlots + slotCost > SMEECH_TARGET_LEVEL) continue;

    usedLockedSlots += slotCost;
    initialSelected.push(found);

    for (const idx of found.idxs) {
      initCounts[idx] += idx === kdaIdx ? unit.star : 1;
    }

    const unitTraitSet = new Set(getEffectiveTraitIds(champ, collabSet));
    for (const itemId of unit.itemIds) {
      const item = ITEM_MAP.get(itemId);
      if (!item?.traitId || unitTraitSet.has(item.traitId)) continue;
      unitTraitSet.add(item.traitId);
      const eIdx = TRAIT_INDEX.get(item.traitId);
      if (eIdx !== undefined) {
        initCounts[eIdx] += eIdx === kdaIdx ? unit.star : 1;
      }
    }
  }

  const remainingDepth = Math.max(0, SMEECH_TARGET_LEVEL - usedLockedSlots);
  const BEAM_WIDTH = sortBy === "high-cap" ? 260 : 200;

  const evaluateState = (
    counts: Int8Array,
    costSum: number,
    fiveCosts: number,
    fourCosts: number,
    stepsLeft: number,
    collabCount: number,
  ): number => {
    let active = 0;
    let nearOne = 0;
    let nearTwo = 0;
    for (let i = 0; i < NUM_TRAITS; i++) {
      const c = counts[i];
      if (c === 0) continue;
      const req = MIN_REQ[i];
      if (c >= req) active++;
      else if (req - c === 1) nearOne++;
      else if (req - c === 2 && stepsLeft >= 2) nearTwo++;
    }

    const nearBonus =
      stepsLeft === 0 ? 0 : nearOne * (stepsLeft >= 2 ? 18 : 22) + nearTwo * 5;
    let collabBonus = collabIds.length >= 3 ? collabCount * 3.2 : 0;

    if (sortBy === "easiest") {
      const cappedActive = stepsLeft === 0 ? Math.min(active, 9) : active;
      const extraActive = stepsLeft === 0 ? Math.max(0, active - 9) : 0;
      const costPenalty = costSum * 1.1 + fiveCosts * 12 + fourCosts * 2.5;
      return (
        cappedActive * 65 +
        extraActive * 6 +
        nearBonus +
        collabBonus -
        costPenalty
      );
    }

    if (sortBy === "high-cap") {
      const cappedActive = stepsLeft === 0 ? Math.min(active, 9) : active;
      const extraActive = stepsLeft === 0 ? Math.max(0, active - 9) : 0;
      const valueBonus = fiveCosts * 16 + fourCosts * 5.5 + costSum * 0.9;
      return (
        cappedActive * 72 +
        extraActive * 8 +
        nearBonus +
        collabBonus +
        valueBonus
      );
    }

    if (sortBy === "most-collab") collabBonus = collabCount * 14;
    const costPenalty = costSum * 0.55 + fiveCosts * 5 + fourCosts * 1.2;
    return active * 52 + nearBonus + collabBonus - costPenalty;
  };

  let beam: SearchState[] = [
    {
      picks: initialSelected,
      counts: initCounts,
      costSum: initialSelected.reduce((s, p) => s + p.champ.cost, 0),
      fiveCosts: initialSelected.filter((p) => p.champ.cost === 5).length,
      fourCosts: initialSelected.filter((p) => p.champ.cost === 4).length,
      collabCount: initialSelected.filter((p) => p.isCollab).length,
      score: 0,
      key: initialSelected
        .map((p) => p.champ.id)
        .sort()
        .join(","),
    },
  ];

  for (let step = 0; step < remainingDepth; step++) {
    const stepsLeftAfter = remainingDepth - 1 - step;
    const nextMap = new Map<string, SearchState>();

    for (const state of beam) {
      const pickedSet = new Set(state.picks.map((p) => p.champ.id));
      const hasKdaAkali = state.picks.some(
        (p) => p.champ.enId === S19_IDS.AKALI_KDA,
      );
      const hasTdAkali = state.picks.some(
        (p) => p.champ.enId === S19_IDS.AKALI_TD,
      );

      for (const cand of pool) {
        if (pickedSet.has(cand.champ.id)) continue;
        if (hasKdaAkali && cand.champ.enId === S19_IDS.AKALI_TD) continue;
        if (hasTdAkali && cand.champ.enId === S19_IDS.AKALI_KDA) continue;

        let useful = false;
        for (const idx of cand.idxs) {
          const cur = state.counts[idx];
          const req = MIN_REQ[idx];
          if (cur < req && (cur > 0 || req <= 1 + stepsLeftAfter)) {
            useful = true;
            break;
          }
        }
        if (!useful) continue;

        const nextPicks = [...state.picks, cand];
        const key = nextPicks
          .map((p) => p.champ.id)
          .sort()
          .join(",");
        if (nextMap.has(key)) continue;

        const nextCounts = new Int8Array(state.counts);
        for (const idx of cand.idxs) nextCounts[idx] += 1;

        const nextCost = state.costSum + cand.champ.cost;
        const nextFive = state.fiveCosts + (cand.champ.cost === 5 ? 1 : 0);
        const nextFour = state.fourCosts + (cand.champ.cost === 4 ? 1 : 0);
        const nextCollab = state.collabCount + (cand.isCollab ? 1 : 0);

        nextMap.set(key, {
          picks: nextPicks,
          counts: nextCounts,
          costSum: nextCost,
          fiveCosts: nextFive,
          fourCosts: nextFour,
          collabCount: nextCollab,
          score: evaluateState(
            nextCounts,
            nextCost,
            nextFive,
            nextFour,
            stepsLeftAfter,
            nextCollab,
          ),
          key,
        });
      }
    }

    beam = Array.from(nextMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, BEAM_WIDTH);
  }

  const valid: SmeechSolution[] = [];
  for (const state of beam) {
    const activeTraits: SmeechSolutionTrait[] = [];
    for (let i = 0; i < NUM_TRAITS; i++) {
      if (state.counts[i] >= MIN_REQ[i]) {
        activeTraits.push({
          trait: NON_UNIQUE_TRAITS[i],
          count: state.counts[i],
        });
      }
    }
    if (activeTraits.length < SMEECH_MIN_TRAITS) continue;

    activeTraits.sort((a, b) => {
      if (a.trait.id === S19_IDS.COLLAB_TRAIT) return -1;
      if (b.trait.id === S19_IDS.COLLAB_TRAIT) return 1;
      return (
        b.count - a.count || a.trait.name.localeCompare(b.trait.name, "zh-CN")
      );
    });

    const champions = state.picks
      .map((p) => p.champ)
      .sort((a, b) => {
        const costDiff =
          sortBy === "high-cap" ? b.cost - a.cost : a.cost - b.cost;
        return costDiff || a.name.localeCompare(b.name, "zh-CN");
      });

    valid.push({
      id: state.key,
      champions,
      activeTraits,
      activeTraitCount: activeTraits.length,
      totalCost: state.costSum,
      fiveCostCount: state.fiveCosts,
      fourCostCount: state.fourCosts,
      collabUsedCount: state.collabCount,
      emblemTraitIds: [...emblemTraitIds],
    });
  }

  valid.sort((a, b) => {
    if (sortBy === "easiest") {
      return (
        a.fiveCostCount - b.fiveCostCount ||
        a.totalCost - b.totalCost ||
        b.collabUsedCount - a.collabUsedCount ||
        b.activeTraitCount - a.activeTraitCount
      );
    }
    if (sortBy === "high-cap") {
      return (
        b.fiveCostCount - a.fiveCostCount ||
        b.totalCost - a.totalCost ||
        b.activeTraitCount - a.activeTraitCount ||
        b.fourCostCount - a.fourCostCount
      );
    }
    if (sortBy === "most-collab") {
      return (
        b.collabUsedCount - a.collabUsedCount ||
        b.activeTraitCount - a.activeTraitCount ||
        a.fiveCostCount - b.fiveCostCount ||
        a.totalCost - b.totalCost
      );
    }
    return (
      b.activeTraitCount - a.activeTraitCount ||
      a.fiveCostCount - b.fiveCostCount ||
      a.totalCost - b.totalCost
    );
  });

  const diverse: SmeechSolution[] = [];
  for (const sol of valid) {
    if (remainingDepth >= 4) {
      const idSet = new Set(sol.champions.map((c) => c.id));
      const tooClose = diverse.some((prev) => {
        let overlap = 0;
        for (const c of prev.champions) if (idSet.has(c.id)) overlap++;
        return overlap >= sol.champions.length - 1;
      });
      if (tooClose) continue;
    }
    diverse.push(sol);
    if (diverse.length >= maxResults) break;
  }

  return diverse;
}

/** Parse pasted text or JSON/CSV file contents into matched S19 champions */
export function parseCollabChampionsText(raw: string): {
  matched: Champion[];
  unmatched: string[];
} {
  const trimmed = raw.trim();
  if (!trimmed) return { matched: [], unmatched: [] };

  let tokens: string[] = [];
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        tokens = parsed.map((x) => String(x).trim()).filter(Boolean);
      } else if (parsed && Array.isArray(parsed.collab)) {
        tokens = parsed.collab
          .map((x: unknown) => String(x).trim())
          .filter(Boolean);
      } else if (parsed && Array.isArray(parsed.champions)) {
        tokens = parsed.champions
          .map((x: unknown) => String(x).trim())
          .filter(Boolean);
      }
    } catch {
      // Fallback to text splitting
    }
  }

  if (tokens.length === 0) {
    tokens = trimmed
      .split(/[\s,，、;；|/\r\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const eligible = S19_CHAMPIONS.filter((c) => c.cost <= 5);
  const matchedMap = new Map<string, Champion>();
  const unmatched: string[] = [];

  for (const tok of tokens) {
    const low = tok.toLowerCase();
    // Exact match across CN / TW / EN official names or ID
    let found = eligible.find(
      (c) =>
        c.id === tok ||
        getAllChampionNames(c).some((n) => n.toLowerCase() === low),
    );
    if (!found) {
      found = eligible.find((c) =>
        getAllChampionNames(c).some((n) => n.toLowerCase().includes(low)),
      );
    }
    if (found) matchedMap.set(found.id, found);
    else unmatched.push(tok);
  }

  return {
    matched: Array.from(matchedMap.values()),
    unmatched,
  };
}

export function getNonUniqueTrait(traitId: string): Trait | null {
  const trait = TRAIT_MAP.get(traitId);
  if (!trait || trait.category === "unique") return null;
  return trait;
}
