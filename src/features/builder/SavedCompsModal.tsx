import { useEffect, useState } from "react";
import { CHAMPION_MAP, COST_META } from "../../data/s19";
import { decodeCompCode, encodeCompCode } from "../../domain/compStorage";
import { computeSynergies } from "../../domain/synergy";
import { useI18n } from "../../i18n/I18nContext";
import { getChampionText, getTraitText } from "../../i18n/dataLocale";
import type { BoardUnit, SavedComp } from "../../types/tft";

interface SavedCompsModalProps {
  mode: "library" | "share" | null;
  savedComps: SavedComp[];
  currentName: string;
  currentLevel: number;
  currentUnits: BoardUnit[];
  onClose: () => void;
  onSwitchMode: (mode: "library" | "share") => void;
  onLoadComp: (comp: {
    name: string;
    targetLevel: number;
    units: BoardUnit[];
  }) => void;
  onDeleteComp: (id: string) => void;
  onSaveCurrent: () => void;
}

export function SavedCompsModal({
  mode,
  savedComps,
  currentName,
  currentLevel,
  currentUnits,
  onClose,
  onSwitchMode,
  onLoadComp,
  onDeleteComp,
  onSaveCurrent,
}: SavedCompsModalProps) {
  const { locale, t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");

  useEffect(() => {
    if (!mode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, onClose]);

  if (!mode) return null;

  const shareCode = encodeCompCode(
    currentName,
    currentLevel,
    currentUnits,
    locale,
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const el = document.getElementById(
        "share-code-textarea",
      ) as HTMLTextAreaElement | null;
      el?.select();
      document.execCommand("copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleImport = () => {
    const res = decodeCompCode(importText, locale);
    if (!res.ok) {
      setImportError(res.error);
      return;
    }
    setImportError("");
    setImportText("");
    onLoadComp({
      name: res.name,
      targetLevel: res.targetLevel,
      units: res.units,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="comp-modal"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-tabs">
            <button
              type="button"
              className={`modal-tab${mode === "library" ? " is-active" : ""}`}
              onClick={() => onSwitchMode("library")}
            >
              {t.modalLibraryTab(savedComps.length)}
            </button>
            <button
              type="button"
              className={`modal-tab${mode === "share" ? " is-active" : ""}`}
              onClick={() => onSwitchMode("share")}
            >
              {t.modalShareTab}
            </button>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label={t.close}
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          {mode === "library" ? (
            <div className="saved-comps-wrap">
              <div className="saved-comps-top">
                <span className="modal-hint">{t.savedCompsHint}</span>
                <button
                  type="button"
                  className="btn-gold-primary"
                  onClick={onSaveCurrent}
                  disabled={currentUnits.length === 0}
                >
                  {t.saveCurrentComp}
                </button>
              </div>

              {savedComps.length === 0 ? (
                <div className="modal-empty">{t.savedCompsEmpty}</div>
              ) : (
                <div className="saved-comp-list">
                  {savedComps.map((comp) => {
                    const activeSyns = computeSynergies(comp.units)
                      .filter((s) => s.activeTierIndex >= 0)
                      .slice(0, 4);

                    return (
                      <div key={comp.id} className="saved-comp-card">
                        <div className="saved-comp-head">
                          <div>
                            <h3 className="saved-comp-name">{comp.name}</h3>
                            <span className="saved-comp-meta">
                              {t.compMetaLine(
                                comp.targetLevel,
                                comp.units.length,
                                new Date(comp.updatedAt).toLocaleDateString(
                                  locale,
                                ),
                              )}
                            </span>
                          </div>
                          <div className="saved-comp-actions">
                            <button
                              type="button"
                              className="btn-unit-action"
                              onClick={() => {
                                onLoadComp(comp);
                                onClose();
                              }}
                            >
                              {t.loadToBoard}
                            </button>
                            <button
                              type="button"
                              className="btn-unit-action is-danger"
                              onClick={() => onDeleteComp(comp.id)}
                            >
                              {t.deleteBtn}
                            </button>
                          </div>
                        </div>

                        <div className="saved-comp-units">
                          {comp.units.map((u) => {
                            const c = CHAMPION_MAP.get(u.championId);
                            if (!c) return null;
                            const locChamp = getChampionText(c, locale);
                            const meta = COST_META[c.cost] ?? COST_META[1];
                            return (
                              <img
                                key={`${u.hexIndex}-${u.championId}`}
                                src={c.icon}
                                alt={locChamp.name}
                                title={`${locChamp.name} (${u.star}★)`}
                                className="saved-unit-thumb"
                                style={{ borderColor: meta.border }}
                              />
                            );
                          })}
                        </div>

                        {activeSyns.length > 0 && (
                          <div className="saved-comp-syns">
                            {activeSyns.map((s) => (
                              <span
                                key={s.trait.id}
                                className={`tier-pill style-${s.activeStyle}`}
                              >
                                {s.count} {getTraitText(s.trait, locale).name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="share-panel">
              <div className="share-block">
                <div className="share-label-row">
                  <label htmlFor="share-code-textarea" className="share-label">
                    {t.exportShareLabel}
                  </label>
                  <button
                    type="button"
                    className="btn-gold-primary"
                    onClick={handleCopy}
                    disabled={currentUnits.length === 0}
                  >
                    {copied ? t.copiedShareBtn : t.copyShareBtn}
                  </button>
                </div>
                <textarea
                  id="share-code-textarea"
                  className="share-textarea"
                  readOnly
                  value={
                    currentUnits.length > 0
                      ? shareCode
                      : t.shareEmptyPlaceholder
                  }
                  rows={4}
                />
              </div>

              <div className="share-block">
                <label htmlFor="import-code-textarea" className="share-label">
                  {t.importShareLabel}
                </label>
                <textarea
                  id="import-code-textarea"
                  className="share-textarea"
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    if (importError) setImportError("");
                  }}
                  placeholder={t.importSharePlaceholder}
                  rows={4}
                />
                {importError && <p className="import-error">{importError}</p>}
                <div className="import-footer">
                  <button
                    type="button"
                    className="btn-gold-primary"
                    onClick={handleImport}
                    disabled={!importText.trim()}
                  >
                    {t.importApplyBtn}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
