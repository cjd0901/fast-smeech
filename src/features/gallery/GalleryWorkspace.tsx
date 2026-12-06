import {
  COST_META,
  COST_TIERS,
  S19_CHAMPIONS,
  S19_TRAITS,
} from "../../data/s19";
import type { ChampionFiltersController } from "../../hooks/useChampionFilters";
import { useI18n } from "../../i18n/I18nContext";
import type { Champion } from "../../types/tft";
import { ChampionGrid } from "./ChampionGrid";
import { TraitGrid } from "./TraitGrid";
import { TraitSidebar } from "./TraitSidebar";

interface GalleryWorkspaceProps {
  mode: "champions" | "traits";
  filters: ChampionFiltersController;
  collabChampSet: ReadonlySet<string>;
  boardCountByChamp: ReadonlyMap<string, number>;
  inspectedChampionId: string | null;
  targetLevel: number;
  onInspectChampion: (champion: Champion) => void;
  onJumpToTraitFilter: (traitId: string) => void;
}

export function GalleryWorkspace({
  mode,
  filters,
  collabChampSet,
  boardCountByChamp,
  inspectedChampionId,
  targetLevel,
  onInspectChampion,
  onJumpToTraitFilter,
}: GalleryWorkspaceProps) {
  const { t } = useI18n();
  const isChampions = mode === "champions";

  return (
    <div className="gallery-viewport">
      <div className="gallery-toolbar-wrap">
        <div className="gallery-filter-card">
          <div className="cost-filter-group" role="group">
            <button
              type="button"
              className={`cost-pill cost-all${filters.selectedCost === null ? " is-active" : ""}`}
              onClick={() => filters.setSelectedCost(null)}
            >
              <span>{t.all}</span>
              <span className="cost-pill-count">{S19_CHAMPIONS.length}</span>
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
                  onClick={() => filters.setSelectedCost(active ? null : cost)}
                >
                  <span className="cost-dot" />
                  <span>{t.costUnit(cost)}</span>
                  <span className="cost-pill-count">
                    {filters.costCounts.get(cost) ?? 0}
                  </span>
                </button>
              );
            })}

            {isChampions && (
              <button
                type="button"
                className={`cost-pill unlock-filter-pill${filters.onlyUnlockable ? " is-active" : ""}`}
                onClick={() => filters.setOnlyUnlockable((v) => !v)}
                title={t.unlockFilterTooltip}
              >
                <span>{t.unlockFilterLabel}</span>
                <span className="cost-pill-count">
                  {filters.unlockableTotalCount}
                </span>
              </button>
            )}
          </div>

          {isChampions && (
            <div className="grid-options">
              <div className="segmented-ctrl" role="group">
                <button
                  type="button"
                  className={`seg-btn${filters.layoutMode === "flat" ? " is-active" : ""}`}
                  onClick={() => filters.setLayoutMode("flat")}
                >
                  {t.layoutFlat}
                </button>
                <button
                  type="button"
                  className={`seg-btn${filters.layoutMode === "grouped" ? " is-active" : ""}`}
                  onClick={() => filters.setLayoutMode("grouped")}
                >
                  {t.layoutGrouped}
                </button>
              </div>

              <button
                type="button"
                className="sort-btn"
                onClick={filters.toggleSortOrder}
              >
                {filters.sortOrder === "cost-asc"
                  ? t.sortCostAsc
                  : t.sortCostDesc}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={`workspace${!isChampions ? " is-full-width" : ""}`}>
        {isChampions && (
          <TraitSidebar
            traits={S19_TRAITS}
            championsByTrait={filters.championsByTrait}
            selectedTraitIds={filters.selectedTraitIds}
            matchMode={filters.matchMode}
            onToggleTrait={filters.toggleTrait}
            onClearTraits={filters.clearTraits}
            onChangeMatchMode={filters.setMatchMode}
          />
        )}

        <main className="main-canvas">
          {isChampions ? (
            <ChampionGrid
              filters={filters}
              collabChampSet={collabChampSet}
              boardCountByChamp={boardCountByChamp}
              inspectedChampionId={inspectedChampionId}
              builderMode={false}
              targetLevel={targetLevel}
              onSelectChampion={onInspectChampion}
              onInspectChampion={onInspectChampion}
            />
          ) : (
            <TraitGrid
              traits={S19_TRAITS}
              championsByTrait={filters.championsByTrait}
              searchQuery={filters.searchQuery}
              selectedCost={filters.selectedCost}
              onSelectChampion={onInspectChampion}
              onFilterByTrait={onJumpToTraitFilter}
            />
          )}
        </main>
      </div>
    </div>
  );
}
