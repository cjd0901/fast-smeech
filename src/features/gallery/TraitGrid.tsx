import { COST_META } from "../../data/s19";
import { useI18n } from "../../i18n/I18nContext";
import {
  getAllChampionNames,
  getAllTraitNames,
  getChampionText,
  getTraitText,
} from "../../i18n/dataLocale";
import type { Champion, Trait, TraitCategory } from "../../types/tft";

interface TraitGridProps {
  traits: Trait[];
  championsByTrait: ReadonlyMap<string, Champion[]>;
  searchQuery: string;
  selectedCost: number | null;
  onSelectChampion: (champion: Champion) => void;
  onFilterByTrait: (traitId: string) => void;
}

const CATEGORY_ORDER: TraitCategory[] = ["origin", "class", "unique"];

export function TraitGrid({
  traits,
  championsByTrait,
  searchQuery,
  selectedCost,
  onSelectChampion,
  onFilterByTrait,
}: TraitGridProps) {
  const { locale, t } = useI18n();
  const q = searchQuery.trim().toLowerCase();

  const sections = CATEGORY_ORDER.map((category) => {
    const items = traits
      .filter((trait) => {
        if (trait.category !== category) return false;
        const champs = championsByTrait.get(trait.id) ?? [];
        if (champs.length === 0) return false;

        if (selectedCost !== null) {
          if (!champs.some((c) => c.cost === selectedCost)) return false;
        }
        if (q) {
          const locTrait = getTraitText(trait, locale);
          const matchTrait =
            getAllTraitNames(trait).some((n) => n.toLowerCase().includes(q)) ||
            locTrait.description.toLowerCase().includes(q);
          const matchChamp = champs.some((c) =>
            getAllChampionNames(c).some((n) => n.toLowerCase().includes(q)),
          );
          if (!matchTrait && !matchChamp) return false;
        }
        return true;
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
  }).filter((s) => s.items.length > 0);

  if (sections.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">✦</div>
        <p className="empty-title">{t.emptyTraitsTitle}</p>
        <p className="empty-hint">{t.emptyTraitsHint}</p>
      </div>
    );
  }

  return (
    <div className="trait-grid-sections">
      {sections.map(({ category, items }) => (
        <section key={category} className="trait-grid-section">
          <div className="section-heading">
            <h2 className="section-title">
              <span className={`section-accent cat-${category}`} />
              {t.traitCategories[category]}
            </h2>
            <span className="section-count">{t.traitCount(items.length)}</span>
          </div>

          <div className="trait-cards-grid">
            {items.map((trait) => {
              const champs = championsByTrait.get(trait.id) ?? [];
              const locTrait = getTraitText(trait, locale);
              const firstLineDesc = locTrait.description.split("\n")[0] || "";

              return (
                <article
                  key={trait.id}
                  className={`trait-overview-card cat-${trait.category}`}
                >
                  <header className="trait-card-header">
                    <button
                      type="button"
                      className="trait-card-title-btn"
                      onClick={() => onFilterByTrait(trait.id)}
                      title={locTrait.name}
                    >
                      <span className="hex-emblem hex-lg">
                        <img
                          src={trait.icon}
                          alt={locTrait.name}
                          className="hex-emblem-icon"
                          loading="lazy"
                        />
                      </span>
                      <div className="trait-card-heading-text">
                        <h3 className="trait-card-name">{locTrait.name}</h3>
                        <div className="trait-tier-pills">
                          {trait.tiers.map((tier) => (
                            <span
                              key={tier.count}
                              className={`tier-pill style-${tier.style}`}
                            >
                              {tier.count}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>

                    <span className="trait-champ-total">
                      {t.peopleCount(champs.length)}
                    </span>
                  </header>

                  {firstLineDesc && (
                    <p className="trait-card-desc" title={locTrait.description}>
                      {firstLineDesc}
                    </p>
                  )}

                  <div className="trait-card-champs">
                    {champs.map((champ) => {
                      const costMeta = COST_META[champ.cost] ?? COST_META[1];
                      const locChamp = getChampionText(champ, locale);
                      const dimmed =
                        selectedCost !== null && champ.cost !== selectedCost;

                      return (
                        <button
                          key={champ.id}
                          type="button"
                          className={`trait-mini-champ cost-${champ.cost}${dimmed ? " is-dimmed" : ""}`}
                          style={
                            {
                              "--cost-border": costMeta.border,
                              "--cost-color": costMeta.color,
                            } as React.CSSProperties
                          }
                          onClick={() => onSelectChampion(champ)}
                          title={`${locChamp.name} (${t.costUnit(champ.cost)})${champ.unlock && locChamp.unlockCondition ? `\n${t.unlockQuestTitle}${champ.unlock.levelRequired ? ` (${t.unlockNeedLevel(champ.unlock.levelRequired)})` : ""}: ${locChamp.unlockCondition}` : ""}`}
                        >
                          <span className="trait-mini-avatar-wrap">
                            <img
                              src={champ.icon}
                              alt={locChamp.name}
                              className="trait-mini-avatar"
                              loading="lazy"
                            />
                            {champ.unlock && (
                              <span
                                className="trait-mini-lock"
                                aria-label={t.unlockBadge}
                              >
                                🔒
                              </span>
                            )}
                            <span className="trait-mini-cost">
                              {champ.cost}
                            </span>
                          </span>
                          <span className="trait-mini-label">
                            {locChamp.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
