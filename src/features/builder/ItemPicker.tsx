import { useMemo, useState } from "react";
import { TRAIT_MAP } from "../../data/s19";
import { ITEM_CATEGORY_ORDER, S19_ITEMS } from "../../data/s19-items";
import { useI18n } from "../../i18n/I18nContext";
import {
  getAllTraitNames,
  getChampionText,
  getItemText,
  getTraitText,
} from "../../i18n/dataLocale";
import type { Champion, Item, ItemCategory } from "../../types/tft";

interface ItemPickerProps {
  selectedUnitChamp: Champion | null;
  onEquipItem: (item: Item) => void;
}

export function ItemPicker({
  selectedUnitChamp,
  onEquipItem,
}: ItemPickerProps) {
  const { locale, t } = useI18n();
  const [category, setCategory] = useState<ItemCategory>("standard");
  const [query, setQuery] = useState("");

  const categoryCounts = useMemo(() => {
    const map = new Map<ItemCategory, number>();
    for (const it of S19_ITEMS) {
      map.set(it.category, (map.get(it.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return S19_ITEMS.filter((item) => {
      if (!q && item.category !== category) return false;
      if (q) {
        const locItem = getItemText(item, locale);
        const trait = item.traitId ? TRAIT_MAP.get(item.traitId) : null;
        const matchTrait = trait
          ? getAllTraitNames(trait).some((n) => n.toLowerCase().includes(q))
          : false;
        return (
          item.name.toLowerCase().includes(q) ||
          locItem.name.toLowerCase().includes(q) ||
          locItem.effect.toLowerCase().includes(q) ||
          matchTrait
        );
      }
      return true;
    }).sort((a, b) =>
      getItemText(a, locale).name.localeCompare(
        getItemText(b, locale).name,
        locale,
      ),
    );
  }, [category, query, locale]);

  const selectedName = selectedUnitChamp
    ? getChampionText(selectedUnitChamp, locale).name
    : null;

  return (
    <section className="item-picker-panel" aria-label={t.poolItemsTab}>
      <div className="item-picker-toolbar">
        <div className="item-cat-tabs" role="tablist">
          {ITEM_CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat && !query}
              className={`item-cat-tab${category === cat && !query ? " is-active" : ""}`}
              onClick={() => {
                setCategory(cat);
                setQuery("");
              }}
            >
              <span>{t.itemCategories[cat]}</span>
              <span className="item-cat-count">
                {categoryCounts.get(cat) ?? 0}
              </span>
            </button>
          ))}
        </div>

        <div className="item-picker-right">
          <span className="equip-target-hint">
            {selectedName
              ? t.equipTargetSelected(selectedName)
              : t.equipTargetNone}
          </span>
          <input
            type="text"
            className="item-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.itemSearchPlaceholder}
            aria-label={t.itemSearchPlaceholder}
          />
        </div>
      </div>

      <div className="item-cards-grid">
        {filteredItems.map((item) => {
          const locItem = getItemText(item, locale);
          const emblemTrait = item.traitId ? TRAIT_MAP.get(item.traitId) : null;
          const locEmblemTrait = emblemTrait
            ? getTraitText(emblemTrait, locale)
            : null;
          return (
            <button
              key={item.id}
              type="button"
              className={`item-card cat-${item.category}`}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("application/x-tft-item", item.id);
                e.dataTransfer.effectAllowed = "copy";
              }}
              onClick={() => onEquipItem(item)}
              title={`${locItem.name}\n${locItem.effect}`}
            >
              <img
                src={item.icon}
                alt={locItem.name}
                className="item-card-icon"
                loading="lazy"
                draggable={false}
              />
              <div className="item-card-meta">
                <span className="item-card-name">{locItem.name}</span>
                {emblemTrait && locEmblemTrait ? (
                  <span className="item-emblem-badge">
                    <img
                      src={emblemTrait.icon}
                      alt={locEmblemTrait.name}
                      className="item-emblem-trait-icon"
                    />
                    +{locEmblemTrait.name}
                  </span>
                ) : (
                  <span className="item-card-snippet">
                    {locItem.effect.split("\n")[0]}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
