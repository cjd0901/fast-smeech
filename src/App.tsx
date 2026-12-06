import { useState } from "react";
import { BuilderWorkspace } from "./features/builder/BuilderWorkspace";
import type { BuilderDockTab } from "./features/builder/PoolPane";
import { SavedCompsModal } from "./features/builder/SavedCompsModal";
import { ChampionDrawer } from "./features/gallery/ChampionDrawer";
import { GalleryWorkspace } from "./features/gallery/GalleryWorkspace";
import { TopBar, type ViewMode } from "./features/layout/TopBar";
import { SmeechSolverModal } from "./features/smeech/SmeechSolverModal";
import { useChampionFilters } from "./hooks/useChampionFilters";
import { useTeamBoard } from "./hooks/useTeamBoard";
import { useToast } from "./hooks/useToast";
import { useI18n } from "./i18n/I18nContext";
import { getChampionText } from "./i18n/dataLocale";
import type { Champion } from "./types/tft";
import "./styles/index.css";

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>("builder");
  const [dockTab, setDockTab] = useState<BuilderDockTab>("champions");
  const [inspectedChampion, setInspectedChampion] = useState<Champion | null>(
    null,
  );
  const [modalMode, setModalMode] = useState<"library" | "share" | null>(null);
  const [smeechModalOpen, setSmeechModalOpen] = useState(false);

  const { locale, t } = useI18n();
  const { toastMsg, showToast } = useToast();
  const board = useTeamBoard(showToast);
  const filters = useChampionFilters(board.collabChampSet);

  const handleJumpToTraitFilter = (traitId: string) => {
    filters.selectOnlyTrait(traitId);
    if (viewMode === "traits") {
      setViewMode("champions");
    } else if (viewMode === "builder") {
      setDockTab("champions");
    }
  };

  return (
    <div className="app-shell">
      <div className="ambient-glow" aria-hidden="true" />

      <TopBar
        viewMode={viewMode}
        usedSlots={board.usedSlots}
        targetLevel={board.targetLevel}
        activeTraitCount={filters.activeTraitCount}
        searchQuery={filters.searchQuery}
        onChangeView={setViewMode}
        onChangeSearch={filters.setSearchQuery}
      />

      {viewMode === "builder" ? (
        <BuilderWorkspace
          board={board}
          filters={filters}
          dockTab={dockTab}
          inspectedChampionId={inspectedChampion?.id ?? null}
          onChangeDockTab={setDockTab}
          onInspectChampion={setInspectedChampion}
          onOpenSmeechModal={() => setSmeechModalOpen(true)}
          onOpenLibrary={() => setModalMode("library")}
          onOpenShare={() => setModalMode("share")}
        />
      ) : (
        <GalleryWorkspace
          mode={viewMode}
          filters={filters}
          collabChampSet={board.collabChampSet}
          boardCountByChamp={board.boardCountByChamp}
          inspectedChampionId={inspectedChampion?.id ?? null}
          targetLevel={board.targetLevel}
          onInspectChampion={setInspectedChampion}
          onJumpToTraitFilter={handleJumpToTraitFilter}
        />
      )}

      <ChampionDrawer
        champion={inspectedChampion}
        collabChampSet={board.collabChampSet}
        championsByTrait={filters.championsByTrait}
        onClose={() => setInspectedChampion(null)}
        onSelectChampion={setInspectedChampion}
        onFilterByTrait={handleJumpToTraitFilter}
        onAddToBoard={(champ) => {
          if (board.addChampionToBoard(champ)) {
            showToast(t.toastAddedChamp(getChampionText(champ, locale).name));
          }
        }}
      />

      <SavedCompsModal
        mode={modalMode}
        savedComps={board.savedComps}
        currentName={board.compName}
        currentLevel={board.targetLevel}
        currentUnits={board.boardUnits}
        onClose={() => setModalMode(null)}
        onSwitchMode={setModalMode}
        onLoadComp={(comp) => {
          board.loadComp(comp);
          setViewMode("builder");
        }}
        onDeleteComp={board.deleteComp}
        onSaveCurrent={board.saveCurrentComp}
      />

      <SmeechSolverModal
        open={smeechModalOpen}
        collabChampIds={board.collabChampIds}
        currentBoardUnits={board.boardUnits}
        onClose={() => setSmeechModalOpen(false)}
        onChangeCollabIds={board.setCollabChampIds}
        onApplySolution={(solution) => {
          board.applySmeechSolution(solution);
          setSmeechModalOpen(false);
        }}
      />

      {toastMsg && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default App;
