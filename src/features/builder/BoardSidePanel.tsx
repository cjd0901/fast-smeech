import { useEffect, useState } from "react";
import { COST_META } from "../../data/s19";
import { ITEM_MAP } from "../../data/s19-items";
import { MAX_ITEMS_PER_UNIT, getChampionSlotCost } from "../../domain/rules";
import { useI18n } from "../../i18n/I18nContext";
import { getChampionText, getItemText } from "../../i18n/dataLocale";
import type {
  BoardUnit,
  Champion,
  RecommendedUnit,
  StarLevel,
} from "../../types/tft";

type SideTab = "unit" | "rec" | "quests";

interface BoardSidePanelProps {
  selectedUnit: BoardUnit | null;
  selectedChamp: Champion | null;
  recommendations: RecommendedUnit[];
  boardUnlockQuests: Array<{ hexIndex: number; champion: Champion }>;
  usedSlots: number;
  targetLevel: number;
  boardCount: number;
  onChangeStar: (hexIndex: number, star: StarLevel) => void;
  onRemoveItem: (hexIndex: number, itemSlotIndex: number) => void;
  onRemoveUnit: (hexIndex: number) => void;
  onInspectChampion: (champion: Champion) => void;
  onOpenItemPicker: () => void;
  onAddChampion: (champion: Champion) => void;
  onSelectHex: (hexIndex: number) => void;
}

const STAR_OPTIONS: StarLevel[] = [1, 2, 3];

export function BoardSidePanel({
  selectedUnit,
  selectedChamp,
  recommendations,
  boardUnlockQuests,
  usedSlots,
  targetLevel,
  boardCount,
  onChangeStar,
  onRemoveItem,
  onRemoveUnit,
  onInspectChampion,
  onOpenItemPicker,
  onAddChampion,
  onSelectHex,
}: BoardSidePanelProps) {
  const { locale, t } = useI18n();
  const [tab, setTab] = useState<SideTab>("rec");

  useEffect(() => {
    if (selectedUnit && selectedChamp) {
      setTab("unit");
    } else if (tab === "unit") {
      setTab(
        boardUnlockQuests.length > 0 && usedSlots >= targetLevel
          ? "quests"
          : "rec",
      );
    }
  }, [selectedUnit?.hexIndex]);

  const selectedLoc = selectedChamp
    ? getChampionText(selectedChamp, locale)
    : null;

  return (
    <div className="board-side-panel">
      <div className="side-panel-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "rec"}
          className={`side-panel-tab${tab === "rec" ? " is-active" : ""}`}
          onClick={() => setTab("rec")}
        >
          {t.sideTabRec}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "unit"}
          className={`side-panel-tab${tab === "unit" ? " is-active" : ""}`}
          onClick={() => setTab("unit")}
        >
          {t.sideTabUnit}
          {selectedLoc && (
            <span className="side-tab-pill">{selectedLoc.name}</span>
          )}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "quests"}
          className={`side-panel-tab${tab === "quests" ? " is-active" : ""}${boardUnlockQuests.length > 0 ? " has-quests" : ""}`}
          onClick={() => setTab("quests")}
        >
          {t.sideTabQuests}
          <span className="side-tab-count">{boardUnlockQuests.length}</span>
        </button>
      </div>

      <div className="side-panel-body">
        {tab === "unit" ? (
          selectedUnit && selectedChamp && selectedLoc ? (
            <div className="side-unit-editor">
              <div className="side-unit-head">
                <img
                  src={selectedChamp.icon}
                  alt={selectedLoc.name}
                  className="unit-config-avatar"
                  style={{
                    borderColor:
                      (COST_META[selectedChamp.cost] ?? COST_META[1]).border,
                  }}
                />
                <div className="side-unit-title-col">
                  <div className="unit-config-name-row">
                    <strong>
                      {selectedLoc.name}
                      {selectedLoc.subtitle ? `·${selectedLoc.subtitle}` : ""}
                    </strong>
                    <span className="unit-config-meta">
                      {t.slotCostMeta(
                        selectedChamp.cost,
                        getChampionSlotCost(selectedChamp),
                      )}
                    </span>
                  </div>
                  <div className="unit-star-picker" role="group">
                    {STAR_OPTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`star-btn star-${s}${selectedUnit.star === s ? " is-active" : ""}`}
                        onClick={() => onChangeStar(selectedUnit.hexIndex, s)}
                      >
                        {"★".repeat(s)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="side-unit-items-row">
                <span className="unit-items-label">{t.itemSlotsLabel}</span>
                <div className="unit-item-slots">
                  {Array.from({ length: MAX_ITEMS_PER_UNIT }, (_, idx) => {
                    const itemId = selectedUnit.itemIds[idx];
                    const item = itemId ? ITEM_MAP.get(itemId) : undefined;
                    const locItem = item ? getItemText(item, locale) : null;
                    return item && locItem ? (
                      <button
                        key={idx}
                        type="button"
                        className="unit-item-slot is-filled"
                        onClick={() => onRemoveItem(selectedUnit.hexIndex, idx)}
                        title={`${locItem.name}\n${locItem.effect}`}
                      >
                        <img src={item.icon} alt={locItem.name} />
                        <span className="slot-x">✕</span>
                      </button>
                    ) : (
                      <button
                        key={idx}
                        type="button"
                        className="unit-item-slot is-empty"
                        onClick={onOpenItemPicker}
                        title={t.equipItemBtn}
                      >
                        +
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedChamp.unlock && selectedLoc.unlockCondition && (
                <div className="side-unit-unlock">
                  <span className="side-unlock-tag">
                    🔒{" "}
                    {selectedChamp.unlock.levelRequired
                      ? t.unlockNeedLevel(selectedChamp.unlock.levelRequired)
                      : t.unlockBadge}
                  </span>
                  <span>{selectedLoc.unlockCondition}</span>
                </div>
              )}

              <div className="side-unit-actions">
                <button
                  type="button"
                  className="btn-unit-action"
                  onClick={onOpenItemPicker}
                >
                  {t.equipItemBtn}
                </button>
                <button
                  type="button"
                  className="btn-unit-action"
                  onClick={() => onInspectChampion(selectedChamp)}
                >
                  {t.skillDetailBtn}
                </button>
                <button
                  type="button"
                  className="btn-unit-action is-danger"
                  onClick={() => onRemoveUnit(selectedUnit.hexIndex)}
                >
                  {t.removeUnit}
                </button>
              </div>
            </div>
          ) : (
            <div className="side-empty-msg">{t.sideUnitEmpty}</div>
          )
        ) : tab === "rec" ? (
          recommendations.length > 0 ? (
            <div className="side-rec-wrap">
              <div className="side-rec-hint">
                {boardCount === 0
                  ? t.sideRecEmptyHint
                  : usedSlots >= targetLevel
                    ? t.sideRecFullZeroHint
                    : t.sideRecRemainingHint(targetLevel - usedSlots)}
              </div>
              <div className="side-rec-grid">
                {recommendations.map((rec) => {
                  const meta = COST_META[rec.champion.cost] ?? COST_META[1];
                  const locChamp = getChampionText(rec.champion, locale);
                  return (
                    <button
                      key={rec.champion.id}
                      type="button"
                      className={`rec-card cost-${rec.champion.cost}`}
                      style={
                        {
                          "--cost-border": meta.border,
                          "--cost-color": meta.color,
                        } as React.CSSProperties
                      }
                      onClick={() => onAddChampion(rec.champion)}
                      title={`${locChamp.name} (${rec.reasons.join(" / ")})`}
                    >
                      <img
                        src={rec.champion.icon}
                        alt={locChamp.name}
                        className="rec-avatar"
                      />
                      <div className="rec-info">
                        <span className="rec-name">
                          {locChamp.name}
                          <span className="rec-cost">
                            {t.costUnit(rec.champion.cost)}
                          </span>
                        </span>
                        <span className="rec-reason">
                          {rec.reasons.join(" · ")}
                        </span>
                      </div>
                      <span className="rec-plus">+</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="side-empty-msg is-success">
              ✓ <strong>{t.sideRecFullTitle(targetLevel)}</strong>
              <p>{t.sideRecFullDesc}</p>
            </div>
          )
        ) : boardUnlockQuests.length > 0 ? (
          <div className="side-quests-list">
            {boardUnlockQuests.map(({ hexIndex, champion }) => {
              const meta = COST_META[champion.cost] ?? COST_META[1];
              const locChamp = getChampionText(champion, locale);
              const u = champion.unlock!;
              return (
                <button
                  key={champion.id}
                  type="button"
                  className={`unlock-quest-item${selectedUnit?.hexIndex === hexIndex ? " is-selected" : ""}`}
                  onClick={() => onSelectHex(hexIndex)}
                >
                  <img
                    src={champion.icon}
                    alt={locChamp.name}
                    className="unlock-quest-avatar"
                    style={{ borderColor: meta.border }}
                  />
                  <div className="unlock-quest-body">
                    <div className="unlock-quest-top">
                      <strong>
                        {locChamp.name}
                        {locChamp.subtitle ? `·${locChamp.subtitle}` : ""}
                      </strong>
                      <span className="unlock-lvl-tag">
                        {u.levelRequired
                          ? t.unlockNeedLevel(u.levelRequired)
                          : t.unlockAnyLevel}
                      </span>
                    </div>
                    <span className="unlock-quest-desc">
                      {locChamp.unlockCondition}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="side-empty-msg">{t.sideQuestsEmpty}</div>
        )}
      </div>
    </div>
  );
}
