import { LEVEL_OPTIONS } from "../../domain/rules";
import { useI18n } from "../../i18n/I18nContext";

interface CompToolbarProps {
  compName: string;
  targetLevel: number;
  usedSlots: number;
  requiredMinLevel: number;
  totalGold: number;
  boardUnitCount: number;
  collabCount: number;
  savedCompsCount: number;
  compactBoard: boolean;
  onChangeCompName: (name: string) => void;
  onChangeLevel: (level: number) => void;
  onOpenSmeechModal: () => void;
  onSaveComp: () => void;
  onOpenLibrary: () => void;
  onOpenShare: () => void;
  onClearBoard: () => void;
  onToggleCompactBoard: () => void;
}

export function CompToolbar({
  compName,
  targetLevel,
  usedSlots,
  requiredMinLevel,
  totalGold,
  boardUnitCount,
  collabCount,
  savedCompsCount,
  compactBoard,
  onChangeCompName,
  onChangeLevel,
  onOpenSmeechModal,
  onSaveComp,
  onOpenLibrary,
  onOpenShare,
  onClearBoard,
  onToggleCompactBoard,
}: CompToolbarProps) {
  const { t } = useI18n();

  return (
    <div className="comp-toolbar is-slim">
      <div className="comp-toolbar-left">
        <input
          type="text"
          className="comp-name-input"
          value={compName}
          onChange={(e) => onChangeCompName(e.target.value)}
          placeholder={t.compNamePlaceholder}
          aria-label={t.compNamePlaceholder}
        />

        <div className="level-selector" role="group" aria-label={t.levelLabel}>
          <span className="level-label">{t.levelLabel}</span>
          {LEVEL_OPTIONS.map((lvl) => {
            const blocked = lvl < requiredMinLevel;
            return (
              <button
                key={lvl}
                type="button"
                className={`level-btn${targetLevel === lvl ? " is-active" : ""}${blocked ? " is-locked" : ""}`}
                onClick={() => onChangeLevel(lvl)}
                title={
                  blocked ? t.toastLowerLevelMin(requiredMinLevel) : `${t.levelLabel} ${lvl}`
                }
              >
                {lvl}
              </button>
            );
          })}
        </div>

        <div className="comp-metrics">
          <span
            className={`metric-pill${usedSlots >= targetLevel ? " is-full" : ""}`}
          >
            {t.popLabel} <strong>{usedSlots}</strong> / {targetLevel}
            {usedSlots >= targetLevel && (
              <span className="metric-full-tag">{t.popFull}</span>
            )}
          </span>
          <span className="metric-pill is-gold">
            <strong>{totalGold}</strong> {t.goldSuffix}
          </span>
        </div>
      </div>

      <div className="comp-toolbar-actions">
        <button
          type="button"
          className="btn-smeech-solver"
          onClick={onOpenSmeechModal}
          title={t.smeechModalSub}
        >
          {t.smeechSolverBtn}
          {collabCount > 0 && (
            <span className="smeech-btn-badge">
              {t.smeechSolverBadge(collabCount)}
            </span>
          )}
        </button>
        <button type="button" className="btn-toolbar" onClick={onSaveComp}>
          {t.saveBtn}
        </button>
        <button type="button" className="btn-toolbar" onClick={onOpenLibrary}>
          {t.libraryBtn(savedCompsCount)}
        </button>
        <button type="button" className="btn-toolbar" onClick={onOpenShare}>
          {t.shareImportBtn}
        </button>
        <button
          type="button"
          className="btn-toolbar is-danger"
          onClick={onClearBoard}
          disabled={boardUnitCount === 0}
        >
          {t.clear}
        </button>
        <button
          type="button"
          className={`btn-toolbar btn-collapse-board${compactBoard ? " is-active" : ""}`}
          onClick={onToggleCompactBoard}
        >
          {compactBoard ? t.expandBoard : t.collapseBoard}
        </button>
      </div>
    </div>
  );
}
