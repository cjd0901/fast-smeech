import rawData from "./s19.json";
import type { Champion, SetDataset, Trait, TraitCategory } from "../types/tft";

export const S19_DATA: SetDataset = rawData as SetDataset;

export const S19_CHAMPIONS: Champion[] = S19_DATA.champions;
export const S19_TRAITS: Trait[] = S19_DATA.traits;

export const TRAIT_MAP: ReadonlyMap<string, Trait> = new Map(
  S19_TRAITS.map((t) => [t.id, t]),
);

export const CHAMPION_MAP: ReadonlyMap<string, Champion> = new Map(
  S19_CHAMPIONS.map((c) => [c.id, c]),
);

export const CHAMPIONS_BY_TRAIT: ReadonlyMap<string, Champion[]> = (() => {
  const map = new Map<string, Champion[]>();
  for (const trait of S19_TRAITS) {
    map.set(trait.id, []);
  }
  for (const champ of S19_CHAMPIONS) {
    for (const tid of champ.traitIds) {
      const list = map.get(tid);
      if (list) list.push(champ);
    }
  }
  return map;
})();

export const COST_TIERS = [1, 2, 3, 4, 5, 7] as const;

export const COST_META: Record<
  number,
  { label: string; color: string; bg: string; border: string; glow: string }
> = {
  1: {
    label: "1费",
    color: "#a7b5c8",
    bg: "rgba(124, 139, 160, 0.16)",
    border: "#6f7e94",
    glow: "rgba(148, 163, 184, 0.35)",
  },
  2: {
    label: "2费",
    color: "#38d984",
    bg: "rgba(37, 184, 100, 0.16)",
    border: "#25b864",
    glow: "rgba(37, 184, 100, 0.4)",
  },
  3: {
    label: "3费",
    color: "#52a8ff",
    bg: "rgba(47, 140, 255, 0.16)",
    border: "#2f8cff",
    glow: "rgba(47, 140, 255, 0.42)",
  },
  4: {
    label: "4费",
    color: "#d977ff",
    bg: "rgba(196, 77, 255, 0.16)",
    border: "#c44dff",
    glow: "rgba(196, 77, 255, 0.45)",
  },
  5: {
    label: "5费",
    color: "#ffbe45",
    bg: "rgba(245, 166, 35, 0.18)",
    border: "#f5a623",
    glow: "rgba(245, 166, 35, 0.5)",
  },
  7: {
    label: "7费",
    color: "#8bf3ff",
    bg: "linear-gradient(135deg, rgba(94,234,212,0.22), rgba(192,132,252,0.24), rgba(244,114,182,0.22))",
    border: "#7ceeff",
    glow: "rgba(147, 197, 253, 0.55)",
  },
};

export const TRAIT_CATEGORY_LABELS: Record<TraitCategory, string> = {
  origin: "乐队 / 特质",
  class: "职业",
  unique: "专属羁绊",
};
