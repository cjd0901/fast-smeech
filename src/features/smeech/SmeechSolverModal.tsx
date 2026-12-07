import { useEffect, useMemo, useRef, useState } from "react";
import { COST_META, S19_CHAMPIONS } from "../../data/s19";
import { S19_ITEMS } from "../../data/s19-items";
import { S19_IDS } from "../../domain/rules";
import {
  SMEECH_TARGET_LEVEL,
  type SmeechSolution,
  type SmeechSortMode,
  getNonUniqueTrait,
  solveSmeechComps,
} from "../../domain/smeechSolver";
import { useI18n } from "../../i18n/I18nContext";
import {
  getAllChampionNames,
  getChampionText,
  getItemText,
  getTraitText,
  stripEmblemSuffix,
} from "../../i18n/dataLocale";
import type { BoardUnit } from "../../types/tft";

interface SmeechSolverModalProps {
  open: boolean;
  collabChampIds: string[];
  currentBoardUnits: BoardUnit[];
  onClose: () => void;
  onChangeCollabIds: (ids: string[]) => void;
  onApplySolution: (solution: SmeechSolution) => void;
}

const PICKER_COSTS = [1, 2, 3, 4, 5] as const;
const SOLUTIONS_PAGE_SIZE = 20;
const SOLUTIONS_MAX_POOL = 120;

export function SmeechSolverModal({
  open,
  collabChampIds,
  currentBoardUnits,
  onClose,
  onChangeCollabIds,
  onApplySolution,
}: SmeechSolverModalProps) {
  const { locale, t } = useI18n();
  const [pickerCost, setPickerCost] = useState<number | null>(null);
  const [pickerSearch, setPickerSearch] = useState("");
  const [keepBoardUnits, setKeepBoardUnits] = useState(false);
  const [allowUnlockables, setAllowUnlockables] = useState(false);
  const [emblemTraitIds, setEmblemTraitIds] = useState<string[]>([]);
  const [showEmblems, setShowEmblems] = useState(false);
  const [sortBy, setSortBy] = useState<SmeechSortMode>("easiest");
  const [page, setPage] = useState(0);
  const resultsScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const smeechChamp = useMemo(
    () => S19_CHAMPIONS.find((c) => c.enId === S19_IDS.SMEECH) ?? null,
    [],
  );

  const eligibleCollabChamps = useMemo(
    () => S19_CHAMPIONS.filter((c) => c.cost <= 5),
    [],
  );

  const nonUniqueEmblems = useMemo(
    () =>
      S19_ITEMS.filter(
        (it) =>
          it.category === "emblem" &&
          it.traitId &&
          getNonUniqueTrait(it.traitId) !== null,
      ),
    [],
  );

  const collabSet = useMemo(() => new Set(collabChampIds), [collabChampIds]);

  const filteredPickerChamps = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return eligibleCollabChamps.filter((c) => {
      if (pickerCost !== null && c.cost !== pickerCost) return false;
      if (q) {
        return getAllChampionNames(c).some((n) => n.toLowerCase().includes(q));
      }
      return true;
    });
  }, [eligibleCollabChamps, pickerCost, pickerSearch]);

  const lockedUnits = useMemo(() => {
    if (!keepBoardUnits) return [];
    return currentBoardUnits;
  }, [keepBoardUnits, currentBoardUnits]);

  const allSolutions = useMemo(() => {
    if (!open) return [];
    return solveSmeechComps({
      collabIds: collabChampIds,
      lockedUnits,
      emblemTraitIds,
      allowUnlockables,
      sortBy,
      maxResults: SOLUTIONS_MAX_POOL,
    });
  }, [
    open,
    collabChampIds,
    lockedUnits,
    emblemTraitIds,
    allowUnlockables,
    sortBy,
  ]);

  useEffect(() => {
    setPage(0);
    if (resultsScrollRef.current) {
      resultsScrollRef.current.scrollTop = 0;
    }
  }, [allSolutions]);

  const totalPages = Math.ceil(allSolutions.length / SOLUTIONS_PAGE_SIZE);
  const currentPage = totalPages > 0 ? page % totalPages : 0;
  const pageOffset = currentPage * SOLUTIONS_PAGE_SIZE;
  const solutions = useMemo(
    () =>
      allSolutions.slice(pageOffset, pageOffset + SOLUTIONS_PAGE_SIZE),
    [allSolutions, pageOffset],
  );
  const canRefresh = allSolutions.length > SOLUTIONS_PAGE_SIZE;

  const handleRefreshBatch = () => {
    if (!canRefresh) return;
    setPage((prev) => (prev + 1) % totalPages);
    if (resultsScrollRef.current) {
      resultsScrollRef.current.scrollTop = 0;
    }
  };

  if (!open) return null;

  const toggleCollabChamp = (id: string) => {
    if (collabSet.has(id)) {
      onChangeCollabIds(collabChampIds.filter((x) => x !== id));
    } else {
      onChangeCollabIds([...collabChampIds, id]);
    }
  };

  const toggleEmblemTrait = (traitId: string) => {
    setEmblemTraitIds((prev) =>
      prev.includes(traitId)
        ? prev.filter((x) => x !== traitId)
        : prev.length < 3
          ? [...prev, traitId]
          : prev,
    );
  };

  const selectedCollabChamps = collabChampIds
    .map((id) => S19_CHAMPIONS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const canKeepBoard =
    currentBoardUnits.length > 0 &&
    currentBoardUnits.length < SMEECH_TARGET_LEVEL;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="smeech-modal"
        role="dialog"
        aria-modal="true"
        aria-label={t.smeechModalTitle}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="smeech-modal-header">
          <div className="smeech-title-group">
            {smeechChamp && (
              <img
                src={smeechChamp.icon}
                alt={getChampionText(smeechChamp, locale).name}
                className="smeech-hero-avatar"
              />
            )}
            <div>
              <h2 className="smeech-modal-title">
                {t.smeechModalTitle}
                <span className="smeech-rule-pill">{t.smeechRulePill}</span>
              </h2>
              <p className="smeech-modal-sub">{t.smeechModalSub}</p>
            </div>
          </div>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label={t.close}
          >
            ✕
          </button>
        </header>

        <div className="smeech-modal-body">
          <section className="smeech-left-pane">
            <div className="smeech-section-head">
              <h3>
                {t.smeechStep1}
                <span className="smeech-count-pill">
                  {t.smeechPickedCount(selectedCollabChamps.length)}
                </span>
              </h3>
              {selectedCollabChamps.length > 0 && (
                <button
                  type="button"
                  className="btn-text-clear"
                  onClick={() => onChangeCollabIds([])}
                >
                  {t.clear}
                </button>
              )}
            </div>

            <div className="collab-selected-bar">
              {selectedCollabChamps.length === 0 ? (
                <span className="collab-empty-hint">{t.collabEmptyHint}</span>
              ) : (
                selectedCollabChamps.map((c) => {
                  const meta = COST_META[c.cost] ?? COST_META[1];
                  const locChamp = getChampionText(c, locale);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className="collab-picked-chip"
                      style={{ borderColor: meta.border }}
                      onClick={() => toggleCollabChamp(c.id)}
                    >
                      <img src={c.icon} alt={locChamp.name} />
                      <span>{locChamp.name}</span>
                      <span className="chip-x">✕</span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="collab-picker-controls">
              <div className="collab-cost-tabs">
                <button
                  type="button"
                  className={`collab-cost-btn${pickerCost === null ? " is-active" : ""}`}
                  onClick={() => setPickerCost(null)}
                >
                  {t.all}
                </button>
                {PICKER_COSTS.map((cost) => (
                  <button
                    key={cost}
                    type="button"
                    className={`collab-cost-btn${pickerCost === cost ? " is-active" : ""}`}
                    onClick={() =>
                      setPickerCost(pickerCost === cost ? null : cost)
                    }
                  >
                    {t.costUnit(cost)}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="collab-search-input"
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                placeholder={t.searchChampShort}
                aria-label={t.searchChampShort}
              />
            </div>

            <div className="collab-picker-grid">
              {filteredPickerChamps.map((champ) => {
                const selected = collabSet.has(champ.id);
                const meta = COST_META[champ.cost] ?? COST_META[1];
                const locChamp = getChampionText(champ, locale);
                return (
                  <button
                    key={champ.id}
                    type="button"
                    className={`collab-pick-tile${selected ? " is-selected" : ""}`}
                    style={
                      {
                        "--cost-border": meta.border,
                      } as React.CSSProperties
                    }
                    onClick={() => toggleCollabChamp(champ.id)}
                    title={`${locChamp.name} (${t.costUnit(champ.cost)})`}
                  >
                    <span className="collab-tile-img-wrap">
                      <img
                        src={champ.icon}
                        alt={locChamp.name}
                        loading="lazy"
                      />
                      {selected && (
                        <span className="collab-check">{t.collabTagShort}</span>
                      )}
                    </span>
                    <span className="collab-tile-name">{locChamp.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="smeech-options-bar">
              <label
                className={`smeech-checkbox${!canKeepBoard ? " is-disabled" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={keepBoardUnits && canKeepBoard}
                  disabled={!canKeepBoard}
                  onChange={(e) => setKeepBoardUnits(e.target.checked)}
                />
                <span>{t.keepBoardLabel(currentBoardUnits.length)}</span>
              </label>

              <label className="smeech-checkbox">
                <input
                  type="checkbox"
                  checked={allowUnlockables}
                  onChange={(e) => setAllowUnlockables(e.target.checked)}
                />
                <span>{t.allowUnlockLabel}</span>
              </label>

              <button
                type="button"
                className={`btn-emblem-toggle${showEmblems || emblemTraitIds.length > 0 ? " is-active" : ""}`}
                onClick={() => setShowEmblems((v) => !v)}
              >
                {t.emblemToggleLabel}{" "}
                {emblemTraitIds.length > 0
                  ? `(${emblemTraitIds.length})`
                  : "▾"}
              </button>
            </div>

            {showEmblems && (
              <div className="smeech-emblem-picker">
                {nonUniqueEmblems.map((item) => {
                  if (!item.traitId) return null;
                  const active = emblemTraitIds.includes(item.traitId);
                  const locItem = getItemText(item, locale);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`smeech-emblem-chip${active ? " is-active" : ""}`}
                      onClick={() => toggleEmblemTrait(item.traitId!)}
                      title={locItem.name}
                    >
                      <img src={item.icon} alt={locItem.name} />
                      <span>{stripEmblemSuffix(locItem.name)}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="smeech-right-pane">
            <div className="smeech-results-head">
              <div className="smeech-results-title-row">
                <h3>
                  {t.smeechStep2}
                  <span className="smeech-count-pill is-gold">
                    {t.solutionsCount(allSolutions.length)}
                  </span>
                </h3>
                {canRefresh && (
                  <button
                    type="button"
                    className="btn-smeech-refresh"
                    onClick={handleRefreshBatch}
                    title={t.refreshSolutionsTip}
                  >
                    {t.refreshSolutionsBtn(currentPage + 1, totalPages)}
                  </button>
                )}
              </div>

              <div className="segmented-ctrl" role="group">
                <button
                  type="button"
                  className={`seg-btn${sortBy === "easiest" ? " is-active" : ""}`}
                  onClick={() => setSortBy("easiest")}
                >
                  {t.sortEasiest}
                </button>
                <button
                  type="button"
                  className={`seg-btn${sortBy === "high-cap" ? " is-active" : ""}`}
                  onClick={() => setSortBy("high-cap")}
                >
                  {t.sortHighCap}
                </button>
                <button
                  type="button"
                  className={`seg-btn${sortBy === "most-traits" ? " is-active" : ""}`}
                  onClick={() => setSortBy("most-traits")}
                >
                  {t.sortMostTraits}
                </button>
                <button
                  type="button"
                  className={`seg-btn${sortBy === "most-collab" ? " is-active" : ""}`}
                  onClick={() => setSortBy("most-collab")}
                >
                  {t.sortMostCollab}
                </button>
                <button
                  type="button"
                  className={`seg-btn${sortBy === "most-jazz" ? " is-active" : ""}`}
                  onClick={() => setSortBy("most-jazz")}
                >
                  {t.sortMostJazz}
                </button>
                <button
                  type="button"
                  className={`seg-btn${sortBy === "most-mosher" ? " is-active" : ""}`}
                  onClick={() => setSortBy("most-mosher")}
                >
                  {t.sortMostMosher}
                </button>
              </div>
            </div>

            <div className="smeech-results-scroll" ref={resultsScrollRef}>
              {solutions.length === 0 ? (
                <div className="modal-empty">
                  {t.smeechNoSolution1}
                  <br />
                  {t.smeechNoSolution2}
                </div>
              ) : (
                <>
                  {solutions.map((sol, idx) => (
                    <article key={sol.id} className="smeech-sol-card">
                      <div className="smeech-sol-top">
                        <div className="smeech-sol-badges">
                          <span className="sol-rank">
                            #{pageOffset + idx + 1}
                          </span>
                        <span className="sol-trait-badge">
                          {t.nonUniqueTraitsBadge(sol.activeTraitCount)}
                        </span>
                        <span className="sol-meta-pill">
                          {t.totalCostBadge(sol.totalCost)}
                        </span>
                        <span
                          className={`sol-meta-pill${sol.fiveCostCount === 0 ? " is-cheap" : " is-five-cost"}`}
                        >
                          {sol.fiveCostCount === 0
                            ? t.zeroFiveCost
                            : t.fiveCostCount(sol.fiveCostCount)}
                        </span>
                        {sol.collabUsedCount > 0 && (
                          <span className="sol-collab-pill">
                            {t.collabUsedBadge(sol.collabUsedCount)}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        className="btn-gold-primary"
                        onClick={() => onApplySolution(sol)}
                      >
                        {t.applyToBoardBtn}
                      </button>
                    </div>

                    <div className="smeech-sol-champs">
                      {sol.champions.map((champ) => {
                        const meta = COST_META[champ.cost] ?? COST_META[1];
                        const locChamp = getChampionText(champ, locale);
                        const isCollab = collabSet.has(champ.id);
                        return (
                          <div
                            key={champ.id}
                            className="sol-champ-item"
                            title={`${locChamp.name} (${t.costUnit(champ.cost)})${isCollab ? ` · ${t.matchCollabTag}` : ""}`}
                          >
                            <div
                              className="sol-champ-avatar-wrap"
                              style={{ borderColor: meta.border }}
                            >
                              <img src={champ.icon} alt={locChamp.name} />
                              <span
                                className="sol-champ-cost"
                                style={{ color: meta.color }}
                              >
                                {champ.cost}
                              </span>
                              {isCollab && (
                                <span className="sol-collab-dot">
                                  {t.collabDotShort}
                                </span>
                              )}
                            </div>
                            <span className="sol-champ-name">
                              {locChamp.name}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                      <div className="smeech-sol-traits">
                        {sol.activeTraits.map(({ trait, count }) => {
                          const locTrait = getTraitText(trait, locale);
                          const isHighlight =
                            trait.id === S19_IDS.COLLAB_TRAIT ||
                            (sortBy === "most-jazz" &&
                              trait.id === S19_IDS.JAZZ_TRAIT) ||
                            (sortBy === "most-mosher" &&
                              trait.id === S19_IDS.MOSHER_TRAIT);
                          return (
                            <span
                              key={trait.id}
                              className={`sol-trait-chip${isHighlight ? " is-collab" : ""}`}
                            >
                              <img src={trait.icon} alt={locTrait.name} />
                              <span>
                                {count} {locTrait.name}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </article>
                  ))}
                  {canRefresh && (
                    <button
                      type="button"
                      className="btn-smeech-refresh-footer"
                      onClick={handleRefreshBatch}
                    >
                      {t.refreshSolutionsBtn(currentPage + 1, totalPages)}
                    </button>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
