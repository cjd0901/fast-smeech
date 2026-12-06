import { useState } from "react";
import { useI18n } from "../../i18n/I18nContext";
import { getTraitText } from "../../i18n/dataLocale";
import type { Champion, Trait, TraitCategory } from "../../types/tft";

interface TraitSidebarProps {
  traits: Trait[];
  championsByTrait: ReadonlyMap<string, Champion[]>;
  selectedTraitIds: ReadonlySet<string>;
  matchMode: "all" | "any";
  onToggleTrait: (traitId: string) => void;
  onClearTraits: () => void;
  onChangeMatchMode: (mode: "all" | "any") => void;
}

const CATEGORY_ORDER: TraitCategory[] = ["origin", "class", "unique"];

export function TraitSidebar({
  traits,
  championsByTrait,
  selectedTraitIds,
  matchMode,
  onToggleTrait,
  onClearTraits,
  onChangeMatchMode,
}: TraitSidebarProps) {
  const { locale, t } = useI18n();
  const [showUnique, setShowUnique] = useState(false);

  const grouped = CATEGORY_ORDER.map((category) => {
    const items = traits
      .filter((tr) => {
        if (tr.category !== category) return false;
        return (championsByTrait.get(tr.id)?.length ?? 0) > 0;
      })
      .sort((a, b) => {
        const diff =
          (championsByTrait.get(b.id)?.length ?? 0) -
          (championsByTrait.get(a.id)?.length ?? 0);
        return (
          diff ||
          getTraitText(a, locale).name.localeCompare(
            getTraitText(b, locale).name,
            locale,
          )
        );
      });
    return { category, items };
  });

  return (
    <aside className="trait-sidebar" aria-label={t.traitFilterTitle}>
      <div className="sidebar-header">
        <div className="sidebar-title-row">
          <h2 className="sidebar-title">{t.traitFilterTitle}</h2>
          {selectedTraitIds.size > 0 && (
            <button
              type="button"
              className="btn-text-clear"
              onClick={onClearTraits}
            >
              {t.clearCount(selectedTraitIds.size)}
            </button>
          )}
        </div>

        {selectedTraitIds.size > 1 && (
          <div className="match-mode-toggle" role="group">
            <button
              type="button"
              className={`match-mode-btn${matchMode === "all" ? " is-active" : ""}`}
              onClick={() => onChangeMatchMode("all")}
            >
              {t.matchAll}
            </button>
            <button
              type="button"
              className={`match-mode-btn${matchMode === "any" ? " is-active" : ""}`}
              onClick={() => onChangeMatchMode("any")}
            >
              {t.matchAny}
            </button>
          </div>
        )}
      </div>

      <div className="sidebar-scroll">
        {grouped.map(({ category, items }) => {
          const isUnique = category === "unique";
          const isExpanded = !isUnique || showUnique;
          const activeInGroup = items.filter((tr) =>
            selectedTraitIds.has(tr.id),
          ).length;

          return (
            <section key={category} className="trait-group">
              <button
                type="button"
                className={`trait-group-header${isUnique ? " is-collapsible" : ""}`}
                onClick={isUnique ? () => setShowUnique((v) => !v) : undefined}
                disabled={!isUnique}
              >
                <span className="trait-group-label">
                  {t.traitCategories[category]}
                  <span className="trait-group-count">{items.length}</span>
                  {activeInGroup > 0 && (
                    <span className="trait-group-active-dot">
                      {t.selectedCount(activeInGroup)}
                    </span>
                  )}
                </span>
                {isUnique && (
                  <span className="collapse-chevron">
                    {isExpanded ? t.collapse : t.expand}
                  </span>
                )}
              </button>

              {isExpanded && (
                <div className="trait-pill-list">
                  {items.map((trait) => {
                    const count = championsByTrait.get(trait.id)?.length ?? 0;
                    const active = selectedTraitIds.has(trait.id);
                    const tierText = trait.tiers.map((ti) => ti.count).join("/");
                    const locTrait = getTraitText(trait, locale);

                    return (
                      <button
                        key={trait.id}
                        type="button"
                        className={`trait-filter-item cat-${trait.category}${active ? " is-active" : ""}`}
                        onClick={() => onToggleTrait(trait.id)}
                        title={`${locTrait.name}${tierText ? ` (${tierText})` : ""}\n${locTrait.description}`}
                      >
                        <span className="hex-emblem">
                          <img
                            src={trait.icon}
                            alt={locTrait.name}
                            className="hex-emblem-icon"
                            loading="lazy"
                          />
                        </span>
                        <span className="trait-filter-meta">
                          <span className="trait-filter-name">
                            {locTrait.name}
                          </span>
                          {tierText && !isUnique && (
                            <span className="trait-filter-tiers">
                              {tierText}
                            </span>
                          )}
                        </span>
                        <span className="trait-filter-count">{count}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </aside>
  );
}
