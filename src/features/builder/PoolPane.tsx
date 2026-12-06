import { useState } from "react";
import { COST_META, COST_TIERS } from "../../data/s19";
import { S19_ITEMS } from "../../data/s19-items";
import type { ChampionFiltersController } from "../../hooks/useChampionFilters";
import { useI18n } from "../../i18n/I18nContext";
import { getTraitText } from "../../i18n/dataLocale";
import type { Champion, Item, TraitCategory } from "../../types/tft";
import { ChampionGrid } from "../gallery/ChampionGrid";
import { ItemPicker } from "./ItemPicker";

export type BuilderDockTab = "champions" | "items";

interface PoolPaneProps {
  dockTab: BuilderDockTab;
  filters: ChampionFiltersController;
  collabChampSet: ReadonlySet<string>;
  boardCountByChamp: ReadonlyMap<string, number>;
  inspectedChampionId: string | null;
  selectedBoardChamp: Champion | null;
  targetLevel: number;
  onChangeDockTab: (tab: BuilderDockTab) => void;
  onAddChampion: (champion: Champion) => void;
  onInspectChampion: (champion: Champion) => void;
  onClickEquipItem: (item: Item) => void;
}

const TRAIT_CAT_KEYS: readonly TraitCategory[] = ["origin", "class", "unique"];

export function PoolPane({
  dockTab,
  filters,
  collabChampSet,
  boardCountByChamp,
  inspectedChampionId,
  selectedBoardChamp,
  targetLevel,
  onChangeDockTab,
  onAddChampion,
  onInspectChampion,
  onClickEquipItem,
}: PoolPaneProps) {
  const { locale, t } = useI18n();
  const [poolTraitTab, setPoolTraitTab] = useState<TraitCategory>("origin");

  return (
    <section className="builder-pool-pane" aria-label={t.poolChampsTab}>
      <div className="pool-pane-header">
        <div className="pool-header-row">
          <div className="dock-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={dockTab === "champions"}
              className={`dock-tab${dockTab === "champions" ? " is-active" : ""}`}
              onClick={() => onChangeDockTab("champions")}
            >
              <span>{t.poolChampsTab}</span>
              <span className="tab-badge">
                {filters.filteredChampions.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={dockTab === "items"}
              className={`dock-tab${dockTab === "items" ? " is-active" : ""}`}
              onClick={() => onChangeDockTab("items")}
            >
              <span>{t.poolItemsTab}</span>
              <span className="tab-badge">{S19_ITEMS.length}</span>
            </button>
          </div>

          {dockTab === "champions" && (
            <div className="pool-inline-filters">
              <div className="cost-filter-group is-compact">
                <button
                  type="button"
                  className={`cost-pill cost-all${filters.selectedCost === null ? " is-active" : ""}`}
                  onClick={() => filters.setSelectedCost(null)}
                >
                  {t.all}
                </button>
                {COST_TIERS.map((cost) => {
                  const meta = COST_META[cost];
                  const active = filters.selectedCost === cost;
                  return (
                    <button
                      key={cost}
                      type="button"
                      className={`cost-pill cost-tier-${cost}${active ? " is-active" : ""}`}
                      style={
                        {
                          "--pill-color": meta.color,
                          "--pill-border": meta.border,
                        } as React.CSSProperties
                      }
                      onClick={() =>
                        filters.setSelectedCost(active ? null : cost)
                      }
                    >
                      <span className="cost-dot" />
                      {t.costUnit(cost)}
                    </button>
                  );
                })}

                <button
                  type="button"
                  className={`cost-pill unlock-filter-pill${filters.onlyUnlockable ? " is-active" : ""}`}
                  onClick={() => filters.setOnlyUnlockable((v) => !v)}
                  title={t.unlockFilterTooltip}
                >
                  {t.unlockFilterShort}
                </button>
              </div>

              <button
                type="button"
                className="sort-btn"
                onClick={filters.toggleSortOrder}
              >
                {filters.sortOrder === "cost-asc" ? "1→7" : "7→1"}
              </button>

              {filters.hasActiveFilters && (
                <button
                  type="button"
                  className="btn-reset-all"
                  onClick={filters.clearAllFilters}
                >
                  {t.reset}
                </button>
              )}
            </div>
          )}
        </div>

        {dockTab === "champions" && (
          <div className="pool-trait-bar">
            <div className="pool-trait-cats" role="tablist">
              {TRAIT_CAT_KEYS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pool-cat-btn${poolTraitTab === cat ? " is-active" : ""}`}
                  onClick={() => setPoolTraitTab(cat)}
                >
                  {t.traitCategoriesShort[cat]}
                </button>
              ))}
            </div>

            <div className="pool-trait-scroll">
              {filters.traitsByCategory[poolTraitTab].map((trait) => {
                const active = filters.selectedTraitIds.has(trait.id);
                const locTrait = getTraitText(trait, locale);
                return (
                  <button
                    key={trait.id}
                    type="button"
                    className={`pool-trait-chip${active ? " is-active" : ""}`}
                    onClick={() => filters.toggleTrait(trait.id)}
                    title={locTrait.description}
                  >
                    <img
                      src={trait.icon}
                      alt={locTrait.name}
                      className="pool-trait-icon"
                    />
                    <span>{locTrait.name}</span>
                  </button>
                );
              })}
            </div>

            {filters.selectedTraitIds.size > 1 && (
              <button
                type="button"
                className="pool-match-btn"
                onClick={() =>
                  filters.setMatchMode((m) => (m === "all" ? "any" : "all"))
                }
              >
                {filters.matchMode === "all"
                  ? t.matchAllShort
                  : t.matchAnyShort}
              </button>
            )}

            {filters.selectedTraitIds.size > 0 && (
              <button
                type="button"
                className="btn-text-clear"
                onClick={filters.clearTraits}
              >
                {t.clearTraitsCount(filters.selectedTraitIds.size)}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="pool-pane-scroll">
        {dockTab === "champions" ? (
          <ChampionGrid
            filters={filters}
            collabChampSet={collabChampSet}
            boardCountByChamp={boardCountByChamp}
            inspectedChampionId={inspectedChampionId}
            builderMode
            compactCards
            targetLevel={targetLevel}
            onSelectChampion={onAddChampion}
            onInspectChampion={onInspectChampion}
          />
        ) : (
          <ItemPicker
            selectedUnitChamp={selectedBoardChamp}
            onEquipItem={onClickEquipItem}
          />
        )}
      </div>
    </section>
  );
}
