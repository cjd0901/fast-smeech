import { CHAMPION_MAP } from "../data/s19";
import { ITEM_MAP } from "../data/s19-items";
import { MESSAGES } from "../i18n/messages";
import type { Locale } from "../i18n/types";
import type { BoardUnit, SavedComp, StarLevel } from "../types/tft";
import {
  BOARD_SIZE,
  MAX_ITEMS_PER_UNIT,
  MAX_LEVEL,
  MIN_LEVEL,
  findExclusiveConflict,
  getChampionSlotCost,
} from "./rules";
import { computeRequiredMinLevel } from "./synergy";

const SHARE_PREFIX = "S19:";
const STORAGE_KEY = "fast-smeech:s19-saved-comps:v1";

interface CompactSharePayload {
  v: 1;
  n: string;
  l: number;
  u: Array<[number, string, StarLevel, string[]]>;
}

function utf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToUtf8(b64: string): string {
  const normalized = b64.replace(/-/g, "+").replace(/_/g, "/");
  const pad =
    normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeCompCode(
  name: string,
  targetLevel: number,
  units: BoardUnit[],
  locale: Locale = "zh-CN",
): string {
  const payload: CompactSharePayload = {
    v: 1,
    n: name.trim() || MESSAGES[locale].unnamedComp,
    l: targetLevel,
    u: units.map((u) => [u.hexIndex, u.championId, u.star, u.itemIds]),
  };
  return SHARE_PREFIX + utf8ToBase64Url(JSON.stringify(payload));
}

export function decodeCompCode(
  rawCode: string,
  locale: Locale = "zh-CN",
):
  | { ok: true; name: string; targetLevel: number; units: BoardUnit[] }
  | { ok: false; error: string } {
  const t = MESSAGES[locale];
  try {
    const trimmed = rawCode.trim();
    if (!trimmed.startsWith(SHARE_PREFIX)) {
      return { ok: false, error: t.shareErrPrefix };
    }

    const decoded = JSON.parse(
      base64UrlToUtf8(trimmed.slice(SHARE_PREFIX.length)),
    ) as Partial<CompactSharePayload>;

    if (!decoded || decoded.v !== 1 || !Array.isArray(decoded.u)) {
      return { ok: false, error: t.shareErrVersion };
    }

    const usedHexes = new Set<number>();
    const seenChamps = new Set<string>();
    const units: BoardUnit[] = [];

    for (const entry of decoded.u) {
      if (!Array.isArray(entry) || entry.length < 3) continue;
      const [hexIndex, championId, starRaw, itemsRaw] = entry;
      if (
        typeof hexIndex !== "number" ||
        hexIndex < 0 ||
        hexIndex >= BOARD_SIZE ||
        usedHexes.has(hexIndex)
      ) {
        continue;
      }

      const champ =
        typeof championId === "string"
          ? CHAMPION_MAP.get(championId)
          : undefined;
      if (!champ || seenChamps.has(champ.id)) continue;
      if (findExclusiveConflict(champ, units)) continue;

      const star: StarLevel = starRaw === 3 ? 3 : starRaw === 2 ? 2 : 1;
      const itemIds = Array.isArray(itemsRaw)
        ? itemsRaw
            .filter(
              (id): id is string =>
                typeof id === "string" && ITEM_MAP.has(id),
            )
            .slice(0, MAX_ITEMS_PER_UNIT)
        : [];

      usedHexes.add(hexIndex);
      seenChamps.add(champ.id);
      units.push({ hexIndex, championId, star, itemIds });
    }

    const requiredMinLevel = computeRequiredMinLevel(units);
    const rawLevel =
      typeof decoded.l === "number" &&
      decoded.l >= MIN_LEVEL &&
      decoded.l <= MAX_LEVEL
        ? Math.round(decoded.l)
        : 8;
    const levelNum = Math.min(MAX_LEVEL, Math.max(rawLevel, requiredMinLevel));

    const cappedUnits: BoardUnit[] = [];
    let runningSlots = 0;
    for (const unit of units) {
      const champ = CHAMPION_MAP.get(unit.championId);
      const cost = champ ? getChampionSlotCost(champ) : 1;
      if (runningSlots + cost <= levelNum) {
        cappedUnits.push(unit);
        runningSlots += cost;
      }
    }

    return {
      ok: true,
      name:
        typeof decoded.n === "string" && decoded.n.trim()
          ? decoded.n.trim()
          : t.importedCompName,
      targetLevel: levelNum,
      units: cappedUnits,
    };
  } catch {
    return { ok: false, error: t.shareErrParse };
  }
}

export function loadSavedComps(): SavedComp[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is SavedComp =>
        c &&
        typeof c.id === "string" &&
        typeof c.name === "string" &&
        Array.isArray(c.units),
    );
  } catch {
    return [];
  }
}

export function persistSavedComps(comps: SavedComp[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comps));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
