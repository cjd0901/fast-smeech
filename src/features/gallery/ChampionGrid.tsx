import { COST_META, S19_CHAMPIONS, TRAIT_MAP } from "../../data/s19";
import type { ChampionFiltersController } from "../../hooks/useChampionFilters";
import { useI18n } from "../../i18n/I18nContext";
import { getTraitText } from "../../i18n/dataLocale";
import type { Champion } from "../../types/tft";
import { ChampionCard } from "./ChampionCard";

interface ChampionGridProps {
  filters: ChampionFiltersController;
  collabChampSet: ReadonlySet<string>;
  boardCountByChamp: ReadonlyMap<string, number>;
  inspectedChampionId: string | null;
  builderMode: boolean;
  compactCards?: boolean;
  targetLevel: number;
  onSelectChampion: (champion: Champion) => void;
  onInspectChampion: (champion: Champion) => void;
}

export function ChampionGrid({
  filters,
  collabChampSet,
  boardCountByChamp,
  inspectedChampionId,
  builderMode,
  compactCards = false,
  targetLevel,
  onSelectChampion,
  onInspectChampion,
}: ChampionGridProps) {
  const { locale, t } = useI18n();
  const {
    filteredChampions,
    groupedByCost,
    selectedTraitIds,
    matchMode,
    layoutMode,
    hasActiveFilters,
    toggleTrait,
    clearAllFilters,
  } = filters;

  return (
    <>
      {!compactCards && (
        <div className="result-strip">
          <div className="result-count">
            {t.showingUnits(filteredChampions.length, S19_CHAMPIONS.length)}
          </div>

          {selectedTraitIds.size > 0 && (
            <div className="active-trait-chips">
              {Array.from(selectedTraitIds).map((tid) => {
                const trait = TRAIT_MAP.get(tid);
                if (!trait) return null;
                const locTrait = getTraitText(trait, locale);
                return (
                  <button
                    key={tid}
                    type="button"
                    className="active-chip"
                    onClick={() => toggleTrait(tid)}
                  >
                    <img
                      src={trait.icon}
                      alt={locTrait.name}
                      className="active-chip-icon"
                    />
                    <span>{locTrait.name}</span>
                    <span className="active-chip-x">✕</span>
                  </button>
                );
              })}
            </div>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              className="btn-reset-all"
              onClick={clearAllFilters}
            >
              {t.resetAll}
            </button>
          )}
        </div>
      )}

      {filteredChampions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✦</div>
          <p className="empty-title">{t.emptyChampsTitle}</p>
          <p className="empty-hint">
            {selectedTraitIds.size > 1 && matchMode === "all"
              ? t.emptyChampsHintAll
              : t.emptyChampsHintDefault}
          </p>
          <button
            type="button"
            className="btn-empty-reset"
            onClick={clearAllFilters}
          >
            {t.showAllChamps}
          </button>
        </div>
      ) : layoutMode === "flat" || compactCards ? (
        <section
          className={`champions-grid${compactCards ? " is-builder-pool" : ""}`}
          aria-label={t.navChampions}
        >
          {filteredChampions.map((champ) => (
            <ChampionCard
              key={champ.id}
              champion={champ}
              selectedTraitIds={selectedTraitIds}
              collabChampSet={collabChampSet}
              isInspected={inspectedChampionId === champ.id}
              boardCount={boardCountByChamp.get(champ.id) ?? 0}
              builderMode={builderMode}
              targetLevel={targetLevel}
              onSelectChampion={onSelectChampion}
              onInspectChampion={onInspectChampion}
              onToggleTrait={toggleTrait}
            />
          ))}
        </section>
      ) : (
        <div className="grouped-sections">
          {groupedByCost.map(({ cost, champions }) => {
            const meta = COST_META[cost];
            return (
              <section key={cost} className="cost-group-section">
                <div className="cost-group-header">
                  <span
                    className={`cost-group-badge cost-tier-${cost}`}
                    style={
                      {
                        "--pill-color": meta.color,
                        "--pill-border": meta.border,
                      } as React.CSSProperties
                    }
                  >
                    <span className="cost-dot" />
                    {t.costUnitFull(cost)}
                  </span>
                  <span className="cost-group-line" />
                  <span className="cost-group-count">
                    {t.unitCount(champions.length)}
                  </span>
                </div>

                <div className="champions-grid">
                  {champions.map((champ) => (
                    <ChampionCard
                      key={champ.id}
                      champion={champ}
                      selectedTraitIds={selectedTraitIds}
                      collabChampSet={collabChampSet}
                      isInspected={inspectedChampionId === champ.id}
                      boardCount={boardCountByChamp.get(champ.id) ?? 0}
                      builderMode={builderMode}
                      targetLevel={targetLevel}
                      onSelectChampion={onSelectChampion}
                      onInspectChampion={onInspectChampion}
                      onToggleTrait={toggleTrait}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
