import { useState } from "react";
import { CHAMPION_MAP, COST_META } from "../../data/s19";
import { ITEM_MAP } from "../../data/s19-items";
import { BOARD_COLS, BOARD_ROWS } from "../../domain/rules";
import { useI18n } from "../../i18n/I18nContext";
import { getChampionText, getItemText } from "../../i18n/dataLocale";
import type { BoardUnit } from "../../types/tft";

interface HexBoardProps {
  units: BoardUnit[];
  selectedHex: number | null;
  compact?: boolean;
  onSelectHex: (hexIndex: number | null) => void;
  onDropChampion: (championId: string, targetHex: number) => void;
  onMoveOrSwapHex: (fromHex: number, toHex: number) => void;
  onDropItem: (itemId: string, targetHex: number) => void;
  onRemoveUnit: (hexIndex: number) => void;
}

export function HexBoard({
  units,
  selectedHex,
  compact = false,
  onSelectHex,
  onDropChampion,
  onMoveOrSwapHex,
  onDropItem,
  onRemoveUnit,
}: HexBoardProps) {
  const { locale, t } = useI18n();
  const [dragOverHex, setDragOverHex] = useState<number | null>(null);

  const unitByHex = new Map<number, BoardUnit>(
    units.map((u) => [u.hexIndex, u]),
  );

  const handleDragOver = (e: React.DragEvent, hexIndex: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverHex !== hexIndex) setDragOverHex(hexIndex);
  };

  const handleDrop = (e: React.DragEvent, targetHex: number) => {
    e.preventDefault();
    setDragOverHex(null);

    const itemId = e.dataTransfer.getData("application/x-tft-item");
    if (itemId) {
      onDropItem(itemId, targetHex);
      return;
    }

    const fromHexRaw = e.dataTransfer.getData("application/x-tft-hex");
    if (fromHexRaw !== "") {
      const fromHex = Number(fromHexRaw);
      if (!Number.isNaN(fromHex) && fromHex !== targetHex) {
        onMoveOrSwapHex(fromHex, targetHex);
      }
      return;
    }

    const champId = e.dataTransfer.getData("application/x-tft-champ");
    if (champId) {
      onDropChampion(champId, targetHex);
    }
  };

  if (compact) {
    return (
      <div className="roster-strip-shell" aria-label={t.navBuilder}>
        {units.length === 0 ? (
          <div className="roster-strip-empty">{t.rosterEmptyHint}</div>
        ) : (
          <div className="roster-strip-list">
            {units.map((unit) => {
              const champ = CHAMPION_MAP.get(unit.championId);
              if (!champ) return null;
              const locChamp = getChampionText(champ, locale);
              const costMeta = COST_META[champ.cost] ?? COST_META[1];
              const isSelected = selectedHex === unit.hexIndex;

              return (
                <div
                  key={unit.hexIndex}
                  role="button"
                  tabIndex={0}
                  className={`roster-chip cost-${champ.cost}${isSelected ? " is-selected" : ""}`}
                  style={
                    {
                      "--cost-border": costMeta.border,
                      "--cost-color": costMeta.color,
                    } as React.CSSProperties
                  }
                  onClick={() =>
                    onSelectHex(isSelected ? null : unit.hexIndex)
                  }
                  onContextMenu={(e) => {
                    e.preventDefault();
                    onRemoveUnit(unit.hexIndex);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "copy";
                  }}
                  onDrop={(e) => handleDrop(e, unit.hexIndex)}
                  title={t.hexTooltipOccupied(
                    locChamp.name,
                    unit.star,
                    champ.cost,
                  )}
                >
                  <div className="roster-chip-avatar-wrap">
                    <img
                      src={champ.icon}
                      alt={locChamp.name}
                      className="roster-chip-avatar"
                    />
                    <span className={`roster-chip-stars star-${unit.star}`}>
                      {"★".repeat(unit.star)}
                    </span>
                    <button
                      type="button"
                      className="roster-chip-remove"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveUnit(unit.hexIndex);
                      }}
                      aria-label={`${t.removeUnit} ${locChamp.name}`}
                    >
                      ✕
                    </button>
                  </div>
                  <div className="roster-chip-meta">
                    <span className="roster-chip-name">{locChamp.name}</span>
                    {unit.itemIds.length > 0 && (
                      <div className="roster-chip-items">
                        {unit.itemIds.map((iid, idx) => {
                          const it = ITEM_MAP.get(iid);
                          if (!it) return null;
                          const locItem = getItemText(it, locale);
                          return (
                            <img
                              key={`${iid}-${idx}`}
                              src={it.icon}
                              alt={locItem.name}
                              title={locItem.name}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="hex-board-shell is-compact-board">
      <div className="hex-grid" role="grid" aria-label="4x7 Hex Board">
        {Array.from({ length: BOARD_ROWS }, (_, row) => (
          <div
            key={row}
            className={`hex-row${row % 2 === 1 ? " is-offset" : ""}`}
            role="row"
          >
            {Array.from({ length: BOARD_COLS }, (_, col) => {
              const hexIndex = row * BOARD_COLS + col;
              const unit = unitByHex.get(hexIndex);
              const champ = unit ? CHAMPION_MAP.get(unit.championId) : undefined;
              const locChamp = champ ? getChampionText(champ, locale) : null;
              const costMeta = champ
                ? COST_META[champ.cost] ?? COST_META[1]
                : null;
              const isSelected = selectedHex === hexIndex;
              const isDragOver = dragOverHex === hexIndex;

              return (
                <div
                  key={hexIndex}
                  role="gridcell"
                  className={`hex-cell${unit ? " is-occupied" : ""}${isSelected ? " is-selected" : ""}${isDragOver ? " is-drag-over" : ""}${champ ? ` cost-${champ.cost}` : ""}`}
                  style={
                    costMeta
                      ? ({
                          "--hex-cost-border": costMeta.border,
                          "--hex-cost-color": costMeta.color,
                          "--hex-cost-glow": costMeta.glow,
                        } as React.CSSProperties)
                      : undefined
                  }
                  draggable={Boolean(unit)}
                  onDragStart={(e) => {
                    if (!unit) return;
                    e.dataTransfer.setData(
                      "application/x-tft-hex",
                      String(hexIndex),
                    );
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragOver={(e) => handleDragOver(e, hexIndex)}
                  onDragLeave={() => {
                    if (dragOverHex === hexIndex) setDragOverHex(null);
                  }}
                  onDrop={(e) => handleDrop(e, hexIndex)}
                  onClick={() => {
                    if (unit) {
                      onSelectHex(isSelected ? null : hexIndex);
                    } else {
                      onSelectHex(null);
                    }
                  }}
                  onContextMenu={(e) => {
                    if (!unit) return;
                    e.preventDefault();
                    onRemoveUnit(hexIndex);
                  }}
                  title={
                    champ && unit && locChamp
                      ? t.hexTooltipOccupied(
                          locChamp.name,
                          unit.star,
                          champ.cost,
                        )
                      : t.hexTooltipEmpty(row + 1, col + 1)
                  }
                >
                  <div className="hex-frame">
                    <div className="hex-inner">
                      {champ && locChamp ? (
                        <img
                          src={champ.icon}
                          alt={locChamp.name}
                          className="hex-portrait"
                          draggable={false}
                        />
                      ) : (
                        <span className="hex-empty-dot" aria-hidden="true" />
                      )}
                    </div>
                  </div>

                  {unit && champ && locChamp && (
                    <>
                      <div className={`hex-stars star-${unit.star}`}>
                        {"★".repeat(unit.star)}
                      </div>

                      <button
                        type="button"
                        className="hex-remove-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveUnit(hexIndex);
                        }}
                        title={t.removeUnit}
                        aria-label={`${t.removeUnit} ${locChamp.name}`}
                      >
                        ✕
                      </button>

                      {unit.itemIds.length > 0 && (
                        <div className="hex-items-row">
                          {unit.itemIds.map((itemId, idx) => {
                            const item = ITEM_MAP.get(itemId);
                            if (!item) return null;
                            const locItem = getItemText(item, locale);
                            return (
                              <img
                                key={`${itemId}-${idx}`}
                                src={item.icon}
                                alt={locItem.name}
                                title={locItem.name}
                                className="hex-item-icon"
                                draggable={false}
                              />
                            );
                          })}
                        </div>
                      )}

                      <span className="hex-name-tag">{locChamp.name}</span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
