export type TraitCategory = "origin" | "class" | "unique";

export type TraitTierStyle =
  | "bronze"
  | "silver"
  | "gold"
  | "prismatic"
  | "unique";

export interface TraitTier {
  count: number;
  style: TraitTierStyle;
  effect: string;
}

export interface Trait {
  id: string;
  name: string;
  category: TraitCategory;
  icon: string;
  description: string;
  tiers: TraitTier[];
}

export interface ChampionSkill {
  name: string;
  description: string;
}

export interface ChampionStats {
  hp: string;
  ad: string;
  as: string;
  armor: string;
  mr: string;
  mana: string;
  range: number;
}

export interface ChampionUnlock {
  levelRequired: number | null;
  condition: string;
}

export interface Champion {
  id: string;
  enId: string;
  name: string;
  subtitle: string;
  cost: number;
  icon: string;
  traitIds: string[];
  role: string;
  skill: ChampionSkill;
  stats: ChampionStats;
  unlock?: ChampionUnlock;
}

export interface SetDataset {
  season: string;
  version: string;
  setName: string;
  champions: Champion[];
  traits: Trait[];
}

export type ItemCategory =
  | "standard"
  | "emblem"
  | "artifact"
  | "radiant"
  | "component";

export interface Item {
  id: string;
  name: string;
  category: ItemCategory;
  icon: string;
  effect: string;
  traitId: string | null;
  craftable: boolean;
  formula: string[];
}

export type StarLevel = 1 | 2 | 3;

export interface BoardUnit {
  hexIndex: number; // 0..27 (4 rows x 7 cols)
  championId: string;
  star: StarLevel;
  itemIds: string[]; // max 3
}

export interface SavedComp {
  id: string;
  name: string;
  targetLevel: number;
  units: BoardUnit[];
  updatedAt: number;
}

export interface ActiveSynergy {
  trait: Trait;
  count: number;
  activeTierIndex: number; // -1 if inactive
  activeStyle: TraitTierStyle | "inactive";
  nextTierCount: number | null;
  emblemBonus: number;
  isStarCounted?: boolean;
}

export interface RecommendedUnit {
  champion: Champion;
  score: number;
  reasons: string[];
}
