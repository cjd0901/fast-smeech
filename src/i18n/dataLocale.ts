import s19En from "../data/locales/s19-en.json";
import s19ZhTw from "../data/locales/s19-zh-tw.json";
import type { Champion, Item, Trait } from "../types/tft";
import type { Locale, SetLocaleOverlay } from "./types";

const OVERLAYS: Partial<Record<Locale, SetLocaleOverlay>> = {
  "zh-TW": s19ZhTw as SetLocaleOverlay,
  en: s19En as SetLocaleOverlay,
};

export interface ResolvedChampionText {
  name: string;
  subtitle: string;
  role: string;
  skillName: string;
  skillDesc: string;
  unlockCondition?: string;
}

export interface ResolvedTraitText {
  name: string;
  description: string;
}

export interface ResolvedItemText {
  name: string;
  effect: string;
}

export function getChampionText(
  champion: Champion,
  locale: Locale,
): ResolvedChampionText {
  const ov = OVERLAYS[locale]?.champions[champion.id];
  if (!ov) {
    return {
      name: champion.name,
      subtitle: champion.subtitle,
      role: champion.role,
      skillName: champion.skill.name,
      skillDesc: champion.skill.description,
      unlockCondition: champion.unlock?.condition,
    };
  }
  return {
    name: ov.name || champion.name,
    subtitle: ov.subtitle ?? champion.subtitle,
    role: ov.role || champion.role,
    skillName: ov.skillName || champion.skill.name,
    skillDesc: ov.skillDesc || champion.skill.description,
    unlockCondition: ov.unlockCondition ?? champion.unlock?.condition,
  };
}

export function getTraitText(trait: Trait, locale: Locale): ResolvedTraitText {
  const ov = OVERLAYS[locale]?.traits[trait.id];
  if (!ov) {
    return { name: trait.name, description: trait.description };
  }
  return {
    name: ov.name || trait.name,
    description: ov.description || trait.description,
  };
}

export function getItemText(item: Item, locale: Locale): ResolvedItemText {
  const ov = OVERLAYS[locale]?.items[item.id];
  if (!ov) {
    return { name: item.name, effect: item.effect };
  }
  return {
    name: ov.name || item.name,
    effect: ov.effect || item.effect,
  };
}

/** Return all official localized names for a champion (CN + TW + EN + enId) for cross-locale search/paste */
export function getAllChampionNames(champion: Champion): string[] {
  const names = [champion.name, champion.enId];
  const tw = s19ZhTw.champions[champion.id as keyof typeof s19ZhTw.champions];
  const en = s19En.champions[champion.id as keyof typeof s19En.champions];
  if (tw?.name) names.push(tw.name);
  if (en?.name) names.push(en.name);
  return names;
}

/** Return all official localized names for a trait (CN + TW + EN) */
export function getAllTraitNames(trait: Trait): string[] {
  const names = [trait.name];
  const tw = s19ZhTw.traits[trait.id as keyof typeof s19ZhTw.traits];
  const en = s19En.traits[trait.id as keyof typeof s19En.traits];
  if (tw?.name) names.push(tw.name);
  if (en?.name) names.push(en.name);
  return names;
}

/** Strip trailing emblem suffix in any locale (纹章 / 紋章 / Emblem) */
export function stripEmblemSuffix(name: string): string {
  return name.replace(/(纹章|紋章|\s*Emblem)$/i, "").trim();
}
