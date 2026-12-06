import { useMemo, useState } from "react";
import {
  COST_TIERS,
  S19_CHAMPIONS,
  S19_TRAITS,
  TRAIT_MAP,
} from "../data/s19";
import {
  buildChampionsByTrait,
  getEffectiveTraitIds,
} from "../domain/rules";
import { useI18n } from "../i18n/I18nContext";
import {
  getAllChampionNames,
  getAllTraitNames,
  getChampionText,
  getTraitText,
} from "../i18n/dataLocale";
import type { TraitCategory } from "../types/tft";

export type LayoutMode = "flat" | "grouped";
export type SortOrder = "cost-asc" | "cost-desc";
export type TraitMatchMode = "all" | "any";

export function useChampionFilters(collabChampSet: ReadonlySet<string>) {
  const { locale } = useI18n();
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("flat");
  const [sortOrder, setSortOrder] = useState<SortOrder>("cost-asc");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCost, setSelectedCost] = useState<number | null>(null);
  const [onlyUnlockable, setOnlyUnlockable] = useState(false);
  const [selectedTraitIds, setSelectedTraitIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [matchMode, setMatchMode] = useState<TraitMatchMode>("all");

  const championsByTrait = useMemo(
    () => buildChampionsByTrait(collabChampSet),
    [collabChampSet],
  );

  const activeTraitCount = useMemo(
    () =>
      S19_TRAITS.filter((t) => (championsByTrait.get(t.id)?.length ?? 0) > 0)
        .length,
    [championsByTrait],
  );

  const unlockableTotalCount = useMemo(
    () => S19_CHAMPIONS.filter((c) => Boolean(c.unlock)).length,
    [],
  );

  const costCounts = useMemo(() => {
    const map = new Map<number, number>();
    for (const champ of S19_CHAMPIONS) {
      map.set(champ.cost, (map.get(champ.cost) ?? 0) + 1);
    }
    return map;
  }, []);

  const traitsByCategory = useMemo(() => {
    const groups: Record<TraitCategory, typeof S19_TRAITS> = {
      origin: [],
      class: [],
      unique: [],
    };
    for (const trait of S19_TRAITS) {
      if ((championsByTrait.get(trait.id)?.length ?? 0) === 0) continue;
      groups[trait.category].push(trait);
    }
    for (const key of ["origin", "class", "unique"] as const) {
      groups[key].sort(
        (a, b) =>
          (championsByTrait.get(b.id)?.length ?? 0) -
            (championsByTrait.get(a.id)?.length ?? 0) ||
          getTraitText(a, locale).name.localeCompare(
            getTraitText(b, locale).name,
            locale,
          ),
      );
    }
    return groups;
  }, [championsByTrait, locale]);

  const filteredChampions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = S19_CHAMPIONS.filter((champ) => {
      if (selectedCost !== null && champ.cost !== selectedCost) return false;
      if (onlyUnlockable && !champ.unlock) return false;

      const effectiveTraits = getEffectiveTraitIds(champ, collabChampSet);

      if (selectedTraitIds.size > 0) {
        if (matchMode === "all") {
          for (const tid of selectedTraitIds) {
            if (!effectiveTraits.includes(tid)) return false;
          }
        } else {
          let hit = false;
          for (const tid of selectedTraitIds) {
            if (effectiveTraits.includes(tid)) {
              hit = true;
              break;
            }
          }
          if (!hit) return false;
        }
      }

      if (q) {
        const locChamp = getChampionText(champ, locale);
        const matchName =
          getAllChampionNames(champ).some((n) => n.toLowerCase().includes(q)) ||
          locChamp.subtitle.toLowerCase().includes(q) ||
          locChamp.role.toLowerCase().includes(q) ||
          (locChamp.unlockCondition?.toLowerCase().includes(q) ?? false);
        const matchTrait = effectiveTraits.some((tid) => {
          const trait = TRAIT_MAP.get(tid);
          return (
            trait &&
            getAllTraitNames(trait).some((n) => n.toLowerCase().includes(q))
          );
        });
        if (!matchName && !matchTrait) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const costDiff =
        sortOrder === "cost-asc" ? a.cost - b.cost : b.cost - a.cost;
      return (
        costDiff ||
        getChampionText(a, locale).name.localeCompare(
          getChampionText(b, locale).name,
          locale,
        )
      );
    });
  }, [
    searchQuery,
    selectedCost,
    onlyUnlockable,
    selectedTraitIds,
    matchMode,
    sortOrder,
    collabChampSet,
    locale,
  ]);

  const groupedByCost = useMemo(() => {
    const tiers =
      sortOrder === "cost-asc" ? [...COST_TIERS] : [...COST_TIERS].reverse();
    return tiers
      .map((cost) => ({
        cost,
        champions: filteredChampions.filter((c) => c.cost === cost),
      }))
      .filter((g) => g.champions.length > 0);
  }, [filteredChampions, sortOrder]);

  const toggleTrait = (traitId: string) => {
    setSelectedTraitIds((prev) => {
      const next = new Set(prev);
      if (next.has(traitId)) next.delete(traitId);
      else next.add(traitId);
      return next;
    });
  };

  const selectOnlyTrait = (traitId: string) => {
    setSelectedTraitIds(new Set([traitId]));
  };

  const clearTraits = () => setSelectedTraitIds(new Set());

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedCost(null);
    setOnlyUnlockable(false);
    setSelectedTraitIds(new Set());
  };

  const toggleSortOrder = () => {
    setSortOrder((s) => (s === "cost-asc" ? "cost-desc" : "cost-asc"));
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCost !== null ||
    onlyUnlockable ||
    selectedTraitIds.size > 0;

  return {
    layoutMode,
    setLayoutMode,
    sortOrder,
    toggleSortOrder,
    searchQuery,
    setSearchQuery,
    selectedCost,
    setSelectedCost,
    onlyUnlockable,
    setOnlyUnlockable,
    selectedTraitIds,
    toggleTrait,
    selectOnlyTrait,
    clearTraits,
    matchMode,
    setMatchMode,
    clearAllFilters,
    hasActiveFilters,
    activeTraitCount,
    unlockableTotalCount,
    costCounts,
    championsByTrait,
    traitsByCategory,
    filteredChampions,
    groupedByCost,
  };
}

export type ChampionFiltersController = ReturnType<typeof useChampionFilters>;
