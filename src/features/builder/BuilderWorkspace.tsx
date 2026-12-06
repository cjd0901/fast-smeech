import { useState } from "react";
import type { ChampionFiltersController } from "../../hooks/useChampionFilters";
import type { TeamBoardController } from "../../hooks/useTeamBoard";
import type { Champion } from "../../types/tft";
import { BoardSidePanel } from "./BoardSidePanel";
import { CompToolbar } from "./CompToolbar";
import { HexBoard } from "./HexBoard";
import { type BuilderDockTab, PoolPane } from "./PoolPane";
import { SynergyPanel } from "./SynergyPanel";

interface BuilderWorkspaceProps {
  board: TeamBoardController;
  filters: ChampionFiltersController;
  dockTab: BuilderDockTab;
  inspectedChampionId: string | null;
  onChangeDockTab: (tab: BuilderDockTab) => void;
  onInspectChampion: (champion: Champion) => void;
  onOpenSmeechModal: () => void;
  onOpenLibrary: () => void;
  onOpenShare: () => void;
}

export function BuilderWorkspace({
  board,
  filters,
  dockTab,
  inspectedChampionId,
  onChangeDockTab,
  onInspectChampion,
  onOpenSmeechModal,
  onOpenLibrary,
  onOpenShare,
}: BuilderWorkspaceProps) {
  const [compactBoard, setCompactBoard] = useState(false);

  return (
    <div className="builder-split-viewport">
      <div className="builder-left-rail">
        <SynergyPanel
          synergies={board.synergies}
          selectedTraitIds={filters.selectedTraitIds}
          targetLevel={board.targetLevel}
          onClickTrait={(tid) => {
            filters.toggleTrait(tid);
            onChangeDockTab("champions");
          }}
        />
      </div>

      <div className="builder-right-stage">
        <CompToolbar
          compName={board.compName}
          targetLevel={board.targetLevel}
          usedSlots={board.usedSlots}
          requiredMinLevel={board.requiredMinLevel}
          totalGold={board.totalGold}
          boardUnitCount={board.boardUnits.length}
          collabCount={board.collabChampIds.length}
          savedCompsCount={board.savedComps.length}
          compactBoard={compactBoard}
          onChangeCompName={board.setCompName}
          onChangeLevel={board.changeTargetLevel}
          onOpenSmeechModal={onOpenSmeechModal}
          onSaveComp={board.saveCurrentComp}
          onOpenLibrary={onOpenLibrary}
          onOpenShare={onOpenShare}
          onClearBoard={board.clearBoard}
          onToggleCompactBoard={() => setCompactBoard((v) => !v)}
        />

        <section
          className={`pinned-arena-row${compactBoard ? " is-compact" : ""}`}
        >
          <HexBoard
            units={board.boardUnits}
            selectedHex={board.selectedHex}
            compact={compactBoard}
            onSelectHex={board.setSelectedHex}
            onDropChampion={board.dropChampion}
            onMoveOrSwapHex={board.moveOrSwapHex}
            onDropItem={board.equipItemToHex}
            onRemoveUnit={board.removeUnit}
          />

          {!compactBoard && (
            <BoardSidePanel
              selectedUnit={board.selectedBoardUnit}
              selectedChamp={board.selectedBoardChamp}
              recommendations={board.recommendations}
              boardUnlockQuests={board.boardUnlockQuests}
              usedSlots={board.usedSlots}
              targetLevel={board.targetLevel}
              boardCount={board.boardUnits.length}
              onChangeStar={board.changeStar}
              onRemoveItem={board.removeItem}
              onRemoveUnit={board.removeUnit}
              onInspectChampion={onInspectChampion}
              onOpenItemPicker={() => onChangeDockTab("items")}
              onAddChampion={(c) => board.addChampionToBoard(c)}
              onSelectHex={board.setSelectedHex}
            />
          )}
        </section>

        <PoolPane
          dockTab={dockTab}
          filters={filters}
          collabChampSet={board.collabChampSet}
          boardCountByChamp={board.boardCountByChamp}
          inspectedChampionId={inspectedChampionId}
          selectedBoardChamp={board.selectedBoardChamp}
          targetLevel={board.targetLevel}
          onChangeDockTab={onChangeDockTab}
          onAddChampion={(c) => board.addChampionToBoard(c)}
          onInspectChampion={onInspectChampion}
          onClickEquipItem={board.clickEquipItem}
        />
      </div>
    </div>
  );
}
