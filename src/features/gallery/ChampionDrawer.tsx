import { useEffect } from "react";
import { COST_META, TRAIT_MAP } from "../../data/s19";
import { S19_IDS, getEffectiveTraitIds } from "../../domain/rules";
import { useI18n } from "../../i18n/I18nContext";
import { getChampionText, getTraitText } from "../../i18n/dataLocale";
import type { Champion, Trait } from "../../types/tft";

interface ChampionDrawerProps {
  champion: Champion | null;
  collabChampSet: ReadonlySet<string>;
  championsByTrait: ReadonlyMap<string, Champion[]>;
  onClose: () => void;
  onSelectChampion: (champion: Champion) => void;
  onFilterByTrait: (traitId: string) => void;
  onAddToBoard?: (champion: Champion) => void;
}

export function ChampionDrawer({
  champion,
  collabChampSet,
  championsByTrait,
  onClose,
  onSelectChampion,
  onFilterByTrait,
  onAddToBoard,
}: ChampionDrawerProps) {
  const { locale, t } = useI18n();

  useEffect(() => {
    if (!champion) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [champion, onClose]);

  if (!champion) return null;

  const locChamp = getChampionText(champion, locale);
  const costMeta = COST_META[champion.cost] ?? COST_META[1];
  const effectiveTraitIds = getEffectiveTraitIds(champion, collabChampSet);
  const traits = effectiveTraitIds
    .map((id) => TRAIT_MAP.get(id))
    .filter((tr): tr is Trait => Boolean(tr));

  const relatedMap = new Map<string, Champion>();
  for (const tid of effectiveTraitIds) {
    for (const c of championsByTrait.get(tid) ?? []) {
      if (c.id !== champion.id) relatedMap.set(c.id, c);
    }
  }
  const relatedChamps = Array.from(relatedMap.values()).sort(
    (a, b) =>
      a.cost - b.cost ||
      getChampionText(a, locale).name.localeCompare(
        getChampionText(b, locale).name,
        locale,
      ),
  );

  return (
    <div className="drawer-backdrop" onClick={onClose} role="presentation">
      <aside
        className={`champ-drawer cost-${champion.cost}`}
        role="dialog"
        aria-modal="true"
        style={
          {
            "--cost-color": costMeta.color,
            "--cost-border": costMeta.border,
            "--cost-glow": costMeta.glow,
          } as React.CSSProperties
        }
        onClick={(e) => e.stopPropagation()}
        aria-label={locChamp.name}
      >
        <button
          type="button"
          className="drawer-close-btn"
          onClick={onClose}
          aria-label={t.close}
        >
          ✕
        </button>

        <div className="drawer-hero">
          <div className="drawer-avatar-ring">
            <img
              src={champion.icon}
              alt={locChamp.name}
              className="drawer-avatar"
            />
          </div>
          <div className="drawer-hero-info">
            <div className="drawer-name-row">
              <h2 className="drawer-name">{locChamp.name}</h2>
              {locChamp.subtitle && (
                <span className="drawer-subtitle">{locChamp.subtitle}</span>
              )}
            </div>
            <div className="drawer-badges">
              <span className="drawer-cost-pill">
                <span className="coin-dot" />
                {t.costUnitFull(champion.cost)}
              </span>
              {locChamp.role && (
                <span className="drawer-role-pill">{locChamp.role}</span>
              )}
            </div>
            {onAddToBoard && (
              <button
                type="button"
                className="btn-drawer-add"
                onClick={() => onAddToBoard(champion)}
              >
                {t.addToBoard}
              </button>
            )}
          </div>
        </div>

        <div className="drawer-body">
          {champion.unlock && locChamp.unlockCondition && (
            <section className="drawer-section">
              <div className="drawer-unlock-box">
                <div className="drawer-unlock-head">
                  <span className="drawer-unlock-title">
                    {t.unlockQuestTitle}
                  </span>
                  <span className="drawer-unlock-lvl">
                    {champion.unlock.levelRequired
                      ? t.unlockNeedLevel(champion.unlock.levelRequired)
                      : t.unlockAnyLevel}
                  </span>
                </div>
                <p className="drawer-unlock-cond">{locChamp.unlockCondition}</p>
              </div>
            </section>
          )}

          <section className="drawer-section">
            <h3 className="drawer-section-title">{t.traitsSection}</h3>
            <div className="drawer-traits-stack">
              {traits.map((trait) => {
                const locTrait = getTraitText(trait, locale);
                return (
                  <div key={trait.id} className="drawer-trait-box">
                    <div className="drawer-trait-top">
                      <button
                        type="button"
                        className="drawer-trait-link"
                        onClick={() => {
                          onFilterByTrait(trait.id);
                          onClose();
                        }}
                      >
                        <span className="hex-emblem">
                          <img
                            src={trait.icon}
                            alt={locTrait.name}
                            className="hex-emblem-icon"
                          />
                        </span>
                        <span className="drawer-trait-name">
                          {locTrait.name}
                          {trait.id === S19_IDS.COLLAB_TRAIT &&
                            collabChampSet.has(champion.id) &&
                            !champion.traitIds.includes(
                              S19_IDS.COLLAB_TRAIT,
                            ) && (
                              <span className="collab-mini-tag">
                                {t.matchCollabTag}
                              </span>
                            )}
                        </span>
                      </button>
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
                    {locTrait.description && (
                      <p className="drawer-trait-desc">
                        {locTrait.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {locChamp.skillName && (
            <section className="drawer-section">
              <h3 className="drawer-section-title">
                {t.skillSection(locChamp.skillName)}
              </h3>
              <p className="drawer-skill-desc">{locChamp.skillDesc}</p>
            </section>
          )}

          <section className="drawer-section">
            <h3 className="drawer-section-title">{t.baseStatsSection}</h3>
            <div className="drawer-stats-grid">
              <div className="stat-cell">
                <span className="stat-label">{t.statHp}</span>
                <span className="stat-value">{champion.stats.hp || "-"}</span>
              </div>
              <div className="stat-cell">
                <span className="stat-label">{t.statAd}</span>
                <span className="stat-value">{champion.stats.ad || "-"}</span>
              </div>
              <div className="stat-cell">
                <span className="stat-label">{t.statMana}</span>
                <span className="stat-value">{champion.stats.mana}</span>
              </div>
              <div className="stat-cell">
                <span className="stat-label">{t.statAs}</span>
                <span className="stat-value">{champion.stats.as || "-"}</span>
              </div>
              <div className="stat-cell">
                <span className="stat-label">{t.statArmorMr}</span>
                <span className="stat-value">
                  {champion.stats.armor} / {champion.stats.mr}
                </span>
              </div>
              <div className="stat-cell">
                <span className="stat-label">{t.statRange}</span>
                <span className="stat-value">
                  {t.rangeHexes(champion.stats.range)}
                </span>
              </div>
            </div>
          </section>

          {relatedChamps.length > 0 && (
            <section className="drawer-section">
              <h3 className="drawer-section-title">
                {t.relatedChamps(relatedChamps.length)}
              </h3>
              <div className="drawer-related-grid">
                {relatedChamps.map((rel) => {
                  const relCost = COST_META[rel.cost] ?? COST_META[1];
                  const relLoc = getChampionText(rel, locale);
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      className={`trait-mini-champ cost-${rel.cost}`}
                      style={
                        {
                          "--cost-border": relCost.border,
                          "--cost-color": relCost.color,
                        } as React.CSSProperties
                      }
                      onClick={() => onSelectChampion(rel)}
                      title={`${relLoc.name} (${t.costUnit(rel.cost)})`}
                    >
                      <span className="trait-mini-avatar-wrap">
                        <img
                          src={rel.icon}
                          alt={relLoc.name}
                          className="trait-mini-avatar"
                          loading="lazy"
                        />
                        <span className="trait-mini-cost">{rel.cost}</span>
                      </span>
                      <span className="trait-mini-label">{relLoc.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
