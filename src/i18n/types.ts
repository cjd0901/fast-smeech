export type Locale = "zh-CN" | "zh-TW" | "en";

export const SUPPORTED_LOCALES: ReadonlyArray<{
  code: Locale;
  shortLabel: string;
  label: string;
  htmlLang: string;
}> = [
  { code: "zh-CN", shortLabel: "简", label: "简体中文", htmlLang: "zh-CN" },
  { code: "zh-TW", shortLabel: "繁", label: "繁體中文", htmlLang: "zh-TW" },
  { code: "en", shortLabel: "EN", label: "English", htmlLang: "en" },
];

export interface LocalizedChampionOverlay {
  name: string;
  subtitle: string;
  role: string;
  skillName: string;
  skillDesc: string;
  unlockCondition?: string;
}

export interface LocalizedTraitOverlay {
  name: string;
  description: string;
}

export interface LocalizedItemOverlay {
  name: string;
  effect: string;
}

export interface SetLocaleOverlay {
  champions: Record<string, LocalizedChampionOverlay>;
  traits: Record<string, LocalizedTraitOverlay>;
  items: Record<string, LocalizedItemOverlay>;
}
