import { countActiveNonUniqueSynergies } from "../../domain/synergy";
import { useI18n } from "../../i18n/I18nContext";
import { getTraitText } from "../../i18n/dataLocale";
import type { ActiveSynergy } from "../../types/tft";

interface SynergyPanelProps {
  synergies: ActiveSynergy[];
  selectedTraitIds: ReadonlySet<string>;
  targetLevel: number;
  onClickTrait: (traitId: string) => void;
}

export function SynergyPanel({
  synergies,
  selectedTraitIds,
  targetLevel,
  onClickTrait,
}: SynergyPanelProps) {
  const { locale, t } = useI18n();
  const activeCount = synergies.filter((s) => s.activeTierIndex >= 0).length;
  const nonUniqueActive = countActiveNonUniqueSynergies(synergies);
  const smeechReady = targetLevel >= 9 && nonUniqueActive >= 9;

  return (
    <aside className="synergy-panel" aria-label={t.liveSynergies}>
      <div className="synergy-panel-header">
        <h2 className="synergy-panel-title">{t.liveSynergies}</h2>
        <span className="synergy-active-badge">
          {t.activeSynergiesBadge(activeCount)}
        </span>
      </div>

      {synergies.length > 0 && (
        <div
          className={`smeech-progress-bar${smeechReady ? " is-ready" : ""}`}
          title={t.smeechRulePill}
        >
          <span>{smeechReady ? t.smeechReadyLabel : t.smeechProgressLabel}</span>
          <strong>
            {t.smeechNonUniqueProgress(
              nonUniqueActive,
              nonUniqueActive >= 9 && targetLevel < 9,
            )}
          </strong>
        </div>
      )}

      {synergies.length === 0 ? (
        <div className="synergy-empty">
          <div className="synergy-empty-hex">✦</div>
          <p className="synergy-empty-title">{t.synergyEmptyTitle}</p>
          <p className="synergy-empty-hint">{t.synergyEmptyHint}</p>
        </div>
      ) : (
        <div className="synergy-list">
          {synergies.map((syn) => {
            const isFiltered = selectedTraitIds.has(syn.trait.id);
            const activeTier =
              syn.activeTierIndex >= 0
                ? syn.trait.tiers[syn.activeTierIndex]
                : null;
            const locTrait = getTraitText(syn.trait, locale);

            return (
              <button
                key={syn.trait.id}
                type="button"
                className={`synergy-row style-${syn.activeStyle}${isFiltered ? " is-filtered" : ""}`}
                onClick={() => onClickTrait(syn.trait.id)}
                title={`${locTrait.name}\n${locTrait.description}`}
              >
                <span className={`syn-hex style-${syn.activeStyle}`}>
                  <img
                    src={syn.trait.icon}
                    alt={locTrait.name}
                    className="syn-hex-icon"
                  />
                </span>

                <span className="syn-count-box">
                  {syn.count}
                  {syn.isStarCounted && <span className="syn-star-mark">★</span>}
                </span>

                <span className="syn-info">
                  <span className="syn-name-line">
                    <span className="syn-name">{locTrait.name}</span>
                    {syn.emblemBonus > 0 && (
                      <span className="syn-emblem-tag">
                        {t.emblemShortTag(syn.emblemBonus)}
                      </span>
                    )}
                  </span>

                  <span className="syn-ladder">
                    {syn.trait.tiers.map((tier, idx) => {
                      const reached = idx === syn.activeTierIndex;
                      const passed = idx < syn.activeTierIndex;
                      return (
                        <span
                          key={tier.count}
                          className={`syn-step${reached ? " is-current" : passed ? " is-passed" : ""}`}
                        >
                          {idx > 0 && <span className="syn-sep">/</span>}
                          <span>{tier.count}</span>
                        </span>
                      );
                    })}
                  </span>
                </span>

                {activeTier && (
                  <span
                    className={`syn-tier-dot style-${syn.activeStyle}`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
}
