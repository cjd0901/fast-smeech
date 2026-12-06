import { useEffect, useMemo, useState } from "react";
import { CHAMPION_MAP } from "../data/s19";
import { S19_ITEMS } from "../data/s19-items";
import {
  loadSavedComps,
  persistSavedComps,
} from "../domain/compStorage";
import { getRecommendedChampions } from "../domain/recommendations";
import {
  MAX_COPIES_PER_CHAMPION,
  MAX_LEVEL,
  canEquipItem,
  findExclusiveConflict,
  findSmartHex,
  getChampionMinLevel,
  getChampionSlotCost,
} from "../domain/rules";
import {
  SMEECH_TARGET_LEVEL,
  type SmeechSolution,
} from "../domain/smeechSolver";
import {
  computeRequiredMinLevel,
  computeSynergies,
  computeTeamGold,
  computeUsedSlots,
} from "../domain/synergy";
import { useI18n } from "../i18n/I18nContext";
import { getChampionText, getItemText } from "../i18n/dataLocale";
import { MESSAGES } from "../i18n/messages";
import type {
  BoardUnit,
  Champion,
  Item,
  SavedComp,
  StarLevel,
} from "../types/tft";

const DEFAULT_COMP_NAMES = new Set([
  MESSAGES["zh-CN"].defaultCompName,
  MESSAGES["zh-TW"].defaultCompName,
  MESSAGES.en.defaultCompName,
]);

export function useTeamBoard(showToast: (msg: string) => void) {
  const { locale, t } = useI18n();
  const [compName, setCompName] = useState(t.defaultCompName);
  const [targetLevel, setTargetLevel] = useState<number>(8);
  const [boardUnits, setBoardUnits] = useState<BoardUnit[]>([]);
  const [selectedHex, setSelectedHex] = useState<number | null>(null);
  const [collabChampIds, setCollabChampIds] = useState<string[]>([]);
  const [savedComps, setSavedComps] = useState<SavedComp[]>(() =>
    loadSavedComps(),
  );

  // Sync default untouched comp name when switching language
  useEffect(() => {
    setCompName((prev) => (DEFAULT_COMP_NAMES.has(prev) ? t.defaultCompName : prev));
  }, [t.defaultCompName]);

  const collabChampSet = useMemo(
    () => new Set(collabChampIds),
    [collabChampIds],
  );

  const boardCountByChamp = useMemo(() => {
    const map = new Map<string, number>();
    for (const unit of boardUnits) {
      map.set(unit.championId, (map.get(unit.championId) ?? 0) + 1);
    }
    return map;
  }, [boardUnits]);

  const boardUnlockQuests = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ hexIndex: number; champion: Champion }> = [];
    for (const unit of boardUnits) {
      if (seen.has(unit.championId)) continue;
      const champ = CHAMPION_MAP.get(unit.championId);
      if (champ?.unlock) {
        seen.add(champ.id);
        list.push({ hexIndex: unit.hexIndex, champion: champ });
      }
    }
    return list.sort(
      (a, b) =>
        (a.champion.unlock?.levelRequired ?? 0) -
          (b.champion.unlock?.levelRequired ?? 0) ||
        a.champion.cost - b.champion.cost,
    );
  }, [boardUnits]);

  const synergies = useMemo(
    () => computeSynergies(boardUnits, collabChampSet),
    [boardUnits, collabChampSet],
  );
  const usedSlots = useMemo(() => computeUsedSlots(boardUnits), [boardUnits]);
  const requiredMinLevel = useMemo(
    () => computeRequiredMinLevel(boardUnits),
    [boardUnits],
  );
  const totalGold = useMemo(() => computeTeamGold(boardUnits), [boardUnits]);
  const recommendations = useMemo(
    () =>
      getRecommendedChampions(
        boardUnits,
        targetLevel,
        6,
        collabChampSet,
        locale,
      ),
    [boardUnits, targetLevel, collabChampSet, locale],
  );

  const selectedBoardUnit = useMemo(
    () =>
      selectedHex !== null
        ? boardUnits.find((u) => u.hexIndex === selectedHex) ?? null
        : null,
    [boardUnits, selectedHex],
  );
  const selectedBoardChamp = selectedBoardUnit
    ? CHAMPION_MAP.get(selectedBoardUnit.championId) ?? null
    : null;

  const addChampionToBoard = (champ: Champion, targetHex?: number): boolean => {
    const locChamp = getChampionText(champ, locale);
    const existingSameUnits = boardUnits.filter(
      (u) => u.championId === champ.id && u.hexIndex !== targetHex,
    );
    if (existingSameUnits.length >= MAX_COPIES_PER_CHAMPION) {
      setSelectedHex(existingSameUnits[0].hexIndex);
      showToast(t.toastMaxCopies(locChamp.name, MAX_COPIES_PER_CHAMPION));
      return false;
    }

    const conflict = findExclusiveConflict(champ, boardUnits, targetHex);
    if (conflict) {
      const locConf = getChampionText(conflict, locale);
      const labelA = `${locChamp.name}${locChamp.subtitle ? ` (${locChamp.subtitle})` : ""}`;
      const labelB = `${locConf.name}${locConf.subtitle ? ` (${locConf.subtitle})` : ""}`;
      showToast(t.toastExclusiveAkali(labelA, labelB));
      return false;
    }

    const minLevel = getChampionMinLevel(champ);
    if (targetLevel < minLevel) {
      showToast(
        t.toastUnlockLevel(
          locChamp.name,
          minLevel,
          getChampionSlotCost(champ) === 0,
        ),
      );
      return false;
    }

    const occupied = new Set(boardUnits.map((u) => u.hexIndex));
    const existingAtTarget =
      targetHex !== undefined
        ? boardUnits.find((u) => u.hexIndex === targetHex)
        : undefined;

    const incomingSlotCost = getChampionSlotCost(champ);
    const replacedSlotCost = existingAtTarget
      ? (() => {
          const oldChamp = CHAMPION_MAP.get(existingAtTarget.championId);
          return oldChamp ? getChampionSlotCost(oldChamp) : 1;
        })()
      : 0;
    const nextUsedSlots = usedSlots - replacedSlotCost + incomingSlotCost;

    if (nextUsedSlots > targetLevel) {
      const remaining = Math.max(
        0,
        targetLevel - (usedSlots - replacedSlotCost),
      );
      if (remaining === 0) {
        showToast(t.toastPopCapFull(targetLevel));
      } else {
        showToast(t.toastPopCapNeed(locChamp.name, incomingSlotCost, remaining));
      }
      return false;
    }

    const destHex =
      targetHex !== undefined ? targetHex : findSmartHex(champ, occupied);
    if (destHex === null) {
      showToast(t.toastBoardFull);
      return false;
    }

    setBoardUnits((prev) => {
      const existingAtHex = prev.find((u) => u.hexIndex === destHex);
      if (existingAtHex) {
        return prev.map((u) =>
          u.hexIndex === destHex
            ? { hexIndex: destHex, championId: champ.id, star: 2, itemIds: [] }
            : u,
        );
      }
      return [
        ...prev,
        { hexIndex: destHex, championId: champ.id, star: 2, itemIds: [] },
      ];
    });
    return true;
  };

  const changeTargetLevel = (nextLevel: number) => {
    if (nextLevel < usedSlots) {
      showToast(t.toastLowerLevelSlots(usedSlots, nextLevel));
      return;
    }
    if (nextLevel < requiredMinLevel) {
      const blocker = boardUnits
        .map((u) => CHAMPION_MAP.get(u.championId))
        .find((c) => c && getChampionMinLevel(c) > nextLevel);
      showToast(
        blocker
          ? t.toastLowerLevelLock(
              getChampionText(blocker, locale).name,
              getChampionMinLevel(blocker),
            )
          : t.toastLowerLevelMin(requiredMinLevel),
      );
      return;
    }
    setTargetLevel(nextLevel);
  };

  const dropChampion = (championId: string, targetHex: number) => {
    const champ = CHAMPION_MAP.get(championId);
    if (!champ) return;
    addChampionToBoard(champ, targetHex);
  };

  const moveOrSwapHex = (fromHex: number, toHex: number) => {
    setBoardUnits((prev) => {
      const source = prev.find((u) => u.hexIndex === fromHex);
      if (!source) return prev;
      const target = prev.find((u) => u.hexIndex === toHex);

      return prev.map((u) => {
        if (u.hexIndex === fromHex) return { ...u, hexIndex: toHex };
        if (target && u.hexIndex === toHex) return { ...u, hexIndex: fromHex };
        return u;
      });
    });
    setSelectedHex(toHex);
  };

  const removeUnit = (hexIndex: number) => {
    setBoardUnits((prev) => prev.filter((u) => u.hexIndex !== hexIndex));
    if (selectedHex === hexIndex) setSelectedHex(null);
  };

  const changeStar = (hexIndex: number, star: StarLevel) => {
    setBoardUnits((prev) =>
      prev.map((u) => (u.hexIndex === hexIndex ? { ...u, star } : u)),
    );
  };

  const equipItemToHex = (itemId: string, hexIndex: number) => {
    const unit = boardUnits.find((u) => u.hexIndex === hexIndex);
    if (!unit) {
      showToast(t.toastDropItemOnHero);
      return;
    }
    const check = canEquipItem(unit, itemId, locale);
    if (!check.ok) {
      showToast(check.reason ?? t.toastEquipFail);
      return;
    }
    setBoardUnits((prev) =>
      prev.map((u) =>
        u.hexIndex === hexIndex
          ? { ...u, itemIds: [...u.itemIds, itemId] }
          : u,
      ),
    );
    setSelectedHex(hexIndex);
  };

  const clickEquipItem = (item: Item) => {
    if (selectedHex !== null) {
      equipItemToHex(item.id, selectedHex);
      return;
    }
    const fallbackUnit = boardUnits.find(
      (u) => canEquipItem(u, item.id, locale).ok,
    );
    if (fallbackUnit) {
      equipItemToHex(item.id, fallbackUnit.hexIndex);
      const champ = CHAMPION_MAP.get(fallbackUnit.championId);
      if (champ) {
        showToast(
          t.toastEquippedOn(
            getChampionText(champ, locale).name,
            getItemText(item, locale).name,
          ),
        );
      }
    } else if (boardUnits.length === 0) {
      showToast(t.toastNeedHeroForItem);
    } else {
      showToast(t.toastSelectHeroForItem);
    }
  };

  const removeItem = (hexIndex: number, itemSlotIndex: number) => {
    setBoardUnits((prev) =>
      prev.map((u) =>
        u.hexIndex === hexIndex
          ? {
              ...u,
              itemIds: u.itemIds.filter((_, idx) => idx !== itemSlotIndex),
            }
          : u,
      ),
    );
  };

  const applySmeechSolution = (solution: SmeechSolution) => {
    const existingByChamp = new Map(boardUnits.map((u) => [u.championId, u]));
    const occupied = new Set<number>();
    const nextUnits: BoardUnit[] = [];

    for (const champ of solution.champions) {
      const prev = existingByChamp.get(champ.id);
      if (prev && !occupied.has(prev.hexIndex)) {
        occupied.add(prev.hexIndex);
        nextUnits.push({ ...prev, itemIds: [...prev.itemIds] });
      }
    }

    for (const champ of solution.champions) {
      if (nextUnits.some((u) => u.championId === champ.id)) continue;
      const hex = findSmartHex(champ, occupied);
      if (hex === null) break;
      occupied.add(hex);
      nextUnits.push({
        hexIndex: hex,
        championId: champ.id,
        star: 1,
        itemIds: [],
      });
    }

    for (const tid of solution.emblemTraitIds) {
      const emblemItem = S19_ITEMS.find(
        (it) => it.category === "emblem" && it.traitId === tid,
      );
      if (!emblemItem) continue;
      const recipient = nextUnits.find(
        (u) => canEquipItem(u, emblemItem.id, locale).ok,
      );
      if (recipient) recipient.itemIds.push(emblemItem.id);
    }

    setTargetLevel(SMEECH_TARGET_LEVEL);
    setBoardUnits(nextUnits);
    setSelectedHex(null);
    if (
      DEFAULT_COMP_NAMES.has(compName) ||
      compName.startsWith("史密奇解锁") ||
      compName.startsWith("斯米奇解鎖") ||
      compName.startsWith("Smeech Unlock")
    ) {
      setCompName(t.smeechCompName(solution.activeTraitCount));
    }
    showToast(t.toastAppliedSmeech(solution.activeTraitCount));
  };

  const clearBoard = () => {
    setBoardUnits([]);
    setSelectedHex(null);
    showToast(t.toastClearedBoard);
  };

  const saveCurrentComp = () => {
    if (boardUnits.length === 0) {
      showToast(t.toastSaveEmpty);
      return;
    }
    const cleanName = compName.trim() || t.unnamedComp;
    const now = Date.now();
    setSavedComps((prev) => {
      const existingIdx = prev.findIndex((c) => c.name === cleanName);
      const next =
        existingIdx >= 0
          ? prev.map((c, idx) =>
              idx === existingIdx
                ? { ...c, targetLevel, units: boardUnits, updatedAt: now }
                : c,
            )
          : [
              {
                id: `comp-${now}`,
                name: cleanName,
                targetLevel,
                units: boardUnits,
                updatedAt: now,
              },
              ...prev,
            ];
      persistSavedComps(next);
      return next;
    });
    showToast(t.toastSavedComp(cleanName));
  };

  const loadComp = (comp: {
    name: string;
    targetLevel: number;
    units: BoardUnit[];
  }) => {
    const neededMinLevel = computeRequiredMinLevel(comp.units);
    const safeLevel = Math.min(
      MAX_LEVEL,
      Math.max(comp.targetLevel, neededMinLevel),
    );
    setCompName(comp.name);
    setTargetLevel(safeLevel);
    setBoardUnits(comp.units);
    setSelectedHex(null);
    showToast(t.toastLoadedComp(comp.name));
  };

  const deleteComp = (id: string) => {
    setSavedComps((prev) => {
      const next = prev.filter((c) => c.id !== id);
      persistSavedComps(next);
      return next;
    });
  };

  return {
    compName,
    setCompName,
    targetLevel,
    boardUnits,
    selectedHex,
    setSelectedHex,
    collabChampIds,
    collabChampSet,
    setCollabChampIds,
    savedComps,
    boardCountByChamp,
    boardUnlockQuests,
    synergies,
    usedSlots,
    requiredMinLevel,
    totalGold,
    recommendations,
    selectedBoardUnit,
    selectedBoardChamp,
    addChampionToBoard,
    changeTargetLevel,
    dropChampion,
    moveOrSwapHex,
    removeUnit,
    changeStar,
    equipItemToHex,
    clickEquipItem,
    removeItem,
    applySmeechSolution,
    clearBoard,
    saveCurrentComp,
    loadComp,
    deleteComp,
  };
}

export type TeamBoardController = ReturnType<typeof useTeamBoard>;
