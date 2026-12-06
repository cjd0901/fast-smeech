import rawItems from "./s19-items.json";
import type { Item, ItemCategory } from "../types/tft";

export const S19_ITEMS: Item[] = rawItems as Item[];

export const ITEM_MAP: ReadonlyMap<string, Item> = new Map(
  S19_ITEMS.map((item) => [item.id, item]),
);

export const ITEM_CATEGORY_LABELS: Record<ItemCategory, string> = {
  standard: "常用成装",
  emblem: "转职纹章",
  artifact: "奥恩神器",
  radiant: "光明装备",
  component: "基础散件",
};

export const ITEM_CATEGORY_ORDER: ItemCategory[] = [
  "standard",
  "emblem",
  "artifact",
  "radiant",
  "component",
];
