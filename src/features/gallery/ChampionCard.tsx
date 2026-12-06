import { COST_META, TRAIT_MAP } from "../../data/s19";
import { S19_IDS, getEffectiveTraitIds } from "../../domain/rules";
import { useI18n } from "../../i18n/I18nContext";
import { getChampionText, getTraitText } from "../../i18n/dataLocale";
import type { Champion, Trait } from "../../types/tft";

interface ChampionCardProps {
  champion: Champion;
  selectedTraitIds: ReadonlySet<string>;
  collabChampSet?: ReadonlySet<string>;
  isInspected: boolean;
  boardCount?: number;
  builderMode?: boolean;
  targetLevel?: number;
  onSelectChampion: (champion: Champion) => void;
  onInspectChampion?: (champion: Champion) => void;
  onToggleTrait: (traitId: string) => void;
}

export function ChampionCard({
  champion,
  selectedTraitIds,
  collabChampSet,
  isInspected,
  boardCount = 0,
  builderMode = false,
  targetLevel = 10,
  onSelectChampion,
  onInspectChampion,
  onToggleTrait,
}: ChampionCardProps) {
  const { locale, t } = useI18n();
  const costMeta = COST_META[champion.cost] ?? COST_META[1];
  const locChamp = getChampionText(champion, locale);

  const traits = getEffectiveTraitIds(champion, collabChampSet)
    .map((id) => TRAIT_MAP.get(id))
    .filter((tr): tr is Trait => Boolean(tr));

  const isDynamicCollabChamp = Boolean(
    collabChampSet?.has(champion.id) &&
      !champion.traitIds.includes(S19_IDS.COLLAB_TRAIT),
  );

  const isPrismatic = champion.cost === 7;
  const onBoard = boardCount > 0;
  const unlock = champion.unlock;
  const unlockCond = locChamp.unlockCondition;
  const isLevelGated =
    builderMode &&
    Boolean(unlock?.levelRequired && targetLevel < unlock.levelRequired);

  return (
    <article
      className={`champ-card cost-${champion.cost}${isPrismatic ? " is-prismatic" : ""}${isInspected ? " is-inspected" : ""}${onBoard ? " is-on-board" : ""}${unlock ? " is-unlockable" : ""}${isLevelGated ? " is-level-gated" : ""}`}
      style={
        {
          "--cost-color": costMeta.color,
          "--cost-border": costMeta.border,
          "--cost-glow": costMeta.glow,
        } as React.CSSProperties
      }
      draggable={builderMode && !onBoard && !isLevelGated}
      onDragStart={(e) => {
        if (!builderMode || onBoard || isLevelGated) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.setData("application/x-tft-champ", champion.id);
        e.dataTransfer.effectAllowed = "copy";
      }}
      onClick={() => onSelectChampion(champion)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelectChampion(champion);
        }
      }}
      aria-label={`${locChamp.name} ${t.costUnit(champion.cost)}`}
    >
      <div className="champ-portrait-wrap">
        <img
          src={champion.icon}
          alt={locChamp.name}
          className="champ-portrait"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <div className="champ-portrait-scrim" />

        {builderMode && onInspectChampion && (
          <button
            type="button"
            className="champ-info-btn"
            onClick={(e) => {
              e.stopPropagation();
              onInspectChampion(champion);
            }}
            title={locChamp.name}
            aria-label={locChamp.name}
          >
            i
          </button>
        )}

        <div className="champ-top-left-badges">
          {onBoard && (
            <span className="champ-onboard-badge" title={t.onBoardTip}>
              {t.onBoard}
            </span>
          )}
          {unlock && !onBoard && (
            <span
              className={`champ-unlock-badge${isLevelGated ? " is-blocked" : ""}`}
              title={`${t.unlockQuestTitle}${unlock.levelRequired ? ` (${t.unlockNeedLevel(unlock.levelRequired)})` : ""}: ${unlockCond}`}
            >
              🔒{" "}
              {unlock.levelRequired
                ? t.unlockLevelBadge(unlock.levelRequired)
                : t.unlockBadge}
            </span>
          )}
        </div>

        <span className="champ-cost-badge" title={t.costUnitFull(champion.cost)}>
          <span className="coin-dot" />
          {champion.cost}
        </span>

        <div className="champ-name-overlay">
          <span className="champ-name">{locChamp.name}</span>
          {locChamp.subtitle && (
            <span className="champ-subtitle">{locChamp.subtitle}</span>
          )}
        </div>
      </div>

      <div className="champ-traits">
        {traits.map((trait) => {
          const active = selectedTraitIds.has(trait.id);
          const locTrait = getTraitText(trait, locale);
          const isDynamicCollab =
            isDynamicCollabChamp && trait.id === S19_IDS.COLLAB_TRAIT;
          return (
            <button
              key={trait.id}
              type="button"
              className={`champ-trait-pill cat-${trait.category}${active ? " is-active" : ""}${isDynamicCollab ? " is-dynamic-collab" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleTrait(trait.id);
              }}
              title={
                isDynamicCollab
                  ? `${t.matchCollabTag} · ${locTrait.name}`
                  : locTrait.name
              }
            >
              <span className="mini-trait-icon-wrap">
                <img
                  src={trait.icon}
                  alt={locTrait.name}
                  className="mini-trait-icon"
                  loading="lazy"
                />
              </span>
              <span className="mini-trait-name">{locTrait.name}</span>
              {isDynamicCollab && (
                <span className="collab-mini-tag">{t.matchCollabShort}</span>
              )}
            </button>
          );
        })}

        {unlock && unlockCond && (
          <div
            className={`champ-unlock-footer${isLevelGated ? " is-blocked" : ""}`}
            title={`${t.unlockQuestTitle}${unlock.levelRequired ? ` · ${t.unlockNeedLevel(unlock.levelRequired)}` : ""}\n${unlockCond}`}
          >
            <span className="unlock-footer-text">{unlockCond}</span>
          </div>
        )}
      </div>
    </article>
  );
}
