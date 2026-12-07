import type { ItemCategory, TraitCategory } from "../types/tft";
import type { Locale } from "./types";

export interface Messages {
  docTitle: string;
  brandTitle: string;
  setName: string;
  navBuilder: string;
  navChampions: string;
  navTraits: string;
  searchPlaceholder: string;
  clearSearch: string;

  // Common filter & cost labels
  all: string;
  costUnit: (cost: number) => string;
  costUnitFull: (cost: number) => string;
  unlockFilterLabel: string;
  unlockFilterShort: string;
  unlockFilterTooltip: string;
  layoutFlat: string;
  layoutGrouped: string;
  sortCostAsc: string;
  sortCostDesc: string;
  reset: string;
  resetAll: string;
  clear: string;
  close: string;

  // Categories
  traitCategories: Record<TraitCategory, string>;
  traitCategoriesShort: Record<TraitCategory, string>;
  itemCategories: Record<ItemCategory, string>;

  // Gallery / Champion Grid
  showingUnits: (shown: number, total: number) => string;
  unitCount: (n: number) => string;
  traitCount: (n: number) => string;
  peopleCount: (n: number) => string;
  emptyChampsTitle: string;
  emptyChampsHintAll: string;
  emptyChampsHintDefault: string;
  showAllChamps: string;
  emptyTraitsTitle: string;
  emptyTraitsHint: string;

  // Sidebar
  traitFilterTitle: string;
  clearCount: (n: number) => string;
  matchAll: string;
  matchAny: string;
  matchAllShort: string;
  matchAnyShort: string;
  clearTraitsCount: (n: number) => string;
  selectedCount: (n: number) => string;
  expand: string;
  collapse: string;

  // Champion Card & Drawer
  onBoard: string;
  onBoardTip: string;
  unlockBadge: string;
  unlockLevelBadge: (lvl: number) => string;
  matchCollabShort: string;
  matchCollabTag: string;
  unlockQuestTitle: string;
  unlockNeedLevel: (lvl: number) => string;
  unlockAnyLevel: string;
  addToBoard: string;
  traitsSection: string;
  skillSection: (name: string) => string;
  baseStatsSection: string;
  statHp: string;
  statAd: string;
  statMana: string;
  statAs: string;
  statArmorMr: string;
  statRange: string;
  rangeHexes: (n: number) => string;
  relatedChamps: (n: number) => string;

  // Builder Toolbar & Board
  defaultCompName: string;
  compNamePlaceholder: string;
  levelLabel: string;
  popLabel: string;
  popFull: string;
  goldSuffix: string;
  smeechSolverBtn: string;
  smeechSolverBadge: (n: number) => string;
  saveBtn: string;
  libraryBtn: (n: number) => string;
  shareImportBtn: string;
  collapseBoard: string;
  expandBoard: string;
  rosterEmptyHint: string;
  hexTooltipOccupied: (name: string, star: number, cost: number) => string;
  hexTooltipEmpty: (row: number, col: number) => string;
  removeUnit: string;

  // Synergy Panel
  liveSynergies: string;
  activeSynergiesBadge: (n: number) => string;
  smeechReadyLabel: string;
  smeechProgressLabel: string;
  smeechNonUniqueProgress: (count: number, needLv9: boolean) => string;
  synergyEmptyTitle: string;
  synergyEmptyHint: string;
  emblemShortTag: (n: number) => string;

  // Board Side Panel
  sideTabRec: string;
  sideTabUnit: string;
  sideTabQuests: string;
  slotCostMeta: (cost: number, slots: number) => string;
  itemSlotsLabel: string;
  equipItemBtn: string;
  skillDetailBtn: string;
  sideUnitEmpty: string;
  sideRecEmptyHint: string;
  sideRecFullZeroHint: string;
  sideRecRemainingHint: (n: number) => string;
  sideRecFullTitle: (lvl: number) => string;
  sideRecFullDesc: string;
  sideQuestsEmpty: string;

  // Pool & Item Picker
  poolChampsTab: string;
  poolItemsTab: string;
  equipTargetSelected: (name: string) => string;
  equipTargetNone: string;
  itemSearchPlaceholder: string;

  // Saved Comps & Share Modal
  modalLibraryTab: (n: number) => string;
  modalShareTab: string;
  savedCompsHint: string;
  saveCurrentComp: string;
  savedCompsEmpty: string;
  compMetaLine: (level: number, count: number, date: string) => string;
  loadToBoard: string;
  deleteBtn: string;
  exportShareLabel: string;
  copyShareBtn: string;
  copiedShareBtn: string;
  shareEmptyPlaceholder: string;
  importShareLabel: string;
  importSharePlaceholder: string;
  importApplyBtn: string;
  shareErrPrefix: string;
  shareErrVersion: string;
  shareErrParse: string;
  unnamedComp: string;
  importedCompName: string;

  // Smeech Solver Modal
  smeechModalTitle: string;
  smeechRulePill: string;
  smeechModalSub: string;
  smeechStep1: string;
  smeechPickedCount: (n: number) => string;
  collabEmptyHint: string;
  collabPastePlaceholder: string;
  recognizeBtn: string;
  uploadFileBtn: string;
  collabNoMatch: (src: string) => string;
  collabMatched: (src: string, n: number, unmatched: string[]) => string;
  sourceText: string;
  sourceFile: (name: string) => string;
  searchChampShort: string;
  collabTagShort: string;
  collabDotShort: string;
  keepBoardLabel: (n: number) => string;
  allowUnlockLabel: string;
  emblemToggleLabel: string;
  smeechStep2: string;
  solutionsCount: (n: number) => string;
  sortEasiest: string;
  sortHighCap: string;
  sortMostTraits: string;
  sortMostCollab: string;
  smeechNoSolution1: string;
  smeechNoSolution2: string;
  nonUniqueTraitsBadge: (n: number) => string;
  totalCostBadge: (cost: number) => string;
  zeroFiveCost: string;
  fiveCostCount: (n: number) => string;
  collabUsedBadge: (n: number) => string;
  applyToBoardBtn: string;

  // Toasts & Domain feedback
  toastMaxCopies: (name: string, max: number) => string;
  toastExclusiveAkali: (nameA: string, nameB: string) => string;
  toastUnlockLevel: (name: string, minLvl: number, zeroSlot: boolean) => string;
  toastPopCapFull: (lvl: number) => string;
  toastPopCapNeed: (name: string, need: number, rem: number) => string;
  toastBoardFull: string;
  toastLowerLevelSlots: (used: number, nextLvl: number) => string;
  toastLowerLevelLock: (name: string, minLvl: number) => string;
  toastLowerLevelMin: (minLvl: number) => string;
  toastDropItemOnHero: string;
  toastEquipFail: string;
  toastEquippedOn: (champName: string, itemName: string) => string;
  toastNeedHeroForItem: string;
  toastSelectHeroForItem: string;
  toastClearedBoard: string;
  toastSaveEmpty: string;
  toastSavedComp: (name: string) => string;
  toastLoadedComp: (name: string) => string;
  toastAddedChamp: (name: string) => string;
  toastAppliedSmeech: (traitCount: number) => string;
  smeechCompName: (traitCount: number) => string;
  recStarterReason: string;
  recActivateReason: (count: number, traitName: string) => string;
  recProgressReason: (delta: number, traitName: string) => string;
  recUniqueReason: (traitName: string) => string;
  recLv10ZeroSlot: string;
  itemErrMax: (max: number) => string;
  itemErrInvalid: string;
  itemErrHasTrait: (champName: string) => string;
  itemErrDupEmblem: string;
}

export const MESSAGES: Record<Locale, Messages> = {
  "zh-CN": {
    docTitle: "Fast Smeech",
    brandTitle: "云顶之弈 S19",
    setName: "棱彩音乐盛典",
    navBuilder: "阵容构筑",
    navChampions: "英雄图鉴",
    navTraits: "羁绊总览",
    searchPlaceholder: "搜索英雄 / 羁绊 / 解锁任务...",
    clearSearch: "清空搜索",

    all: "全部",
    costUnit: (c) => `${c}费`,
    costUnitFull: (c) => `${c} 费弈子`,
    unlockFilterLabel: "🔒 需解锁",
    unlockFilterShort: "🔒 解锁",
    unlockFilterTooltip: "仅筛选 S19 需要对局任务解锁的 32 张弈子",
    layoutFlat: "全景网格",
    layoutGrouped: "按费分组",
    sortCostAsc: "费用 ↑ 1→7",
    sortCostDesc: "费用 ↓ 7→1",
    reset: "重置",
    resetAll: "重置全部筛选",
    clear: "清空",
    close: "关闭",

    traitCategories: {
      origin: "乐队 / 特质",
      class: "职业",
      unique: "专属羁绊",
    },
    traitCategoriesShort: {
      origin: "特质",
      class: "职业",
      unique: "专属",
    },
    itemCategories: {
      standard: "常用成装",
      emblem: "转职纹章",
      artifact: "奥恩神器",
      radiant: "光明装备",
      component: "基础散件",
    },

    showingUnits: (s, t) => `已显示 ${s} / ${t} 位弈子`,
    unitCount: (n) => `${n} 位`,
    traitCount: (n) => `${n} 个羁绊`,
    peopleCount: (n) => `${n}人`,
    emptyChampsTitle: "没有符合当前条件的英雄",
    emptyChampsHintAll:
      "当前为「同时满足」模式，可尝试切换为「满足其一」或减少羁绊条件",
    emptyChampsHintDefault: "请尝试调整费用、羁绊或搜索关键词",
    showAllChamps: "显示全部 S19 英雄",
    emptyTraitsTitle: "没有找到匹配的羁绊",
    emptyTraitsHint: "试试清空搜索词或切换费用筛选条件",

    traitFilterTitle: "羁绊筛选",
    clearCount: (n) => `清空 (${n})`,
    matchAll: "同时满足",
    matchAny: "满足其一",
    matchAllShort: "交集",
    matchAnyShort: "并集",
    clearTraitsCount: (n) => `清羁绊 (${n})`,
    selectedCount: (n) => `已选 ${n}`,
    expand: "展开",
    collapse: "收起",

    onBoard: "已上阵",
    onBoardTip: "已上阵棋盘（同英雄上限 1 个）",
    unlockBadge: "解锁",
    unlockLevelBadge: (l) => `${l}级`,
    matchCollabShort: "当局",
    matchCollabTag: "当局合奏",
    unlockQuestTitle: "🔒 解锁任务",
    unlockNeedLevel: (l) => `需 ${l} 级解锁`,
    unlockAnyLevel: "无等级门槛",
    addToBoard: "+ 加入阵容棋盘",
    traitsSection: "所属羁绊",
    skillSection: (n) => `技能 · ${n}`,
    baseStatsSection: "基础属性",
    statHp: "生命值",
    statAd: "攻击力",
    statMana: "法力值",
    statAs: "攻速",
    statArmorMr: "护甲 / 魔抗",
    statRange: "攻击距离",
    rangeHexes: (n) => `${n} 格`,
    relatedChamps: (n) => `同羁绊弈子 (${n})`,

    defaultCompName: "我的 S19 阵容",
    compNamePlaceholder: "输入阵容名称...",
    levelLabel: "等级",
    popLabel: "人口",
    popFull: "已满",
    goldSuffix: "金",
    smeechSolverBtn: "⚡ 史密奇解锁器",
    smeechSolverBadge: (n) => `合奏${n}`,
    saveBtn: "保存",
    libraryBtn: (n) => `阵容库 (${n})`,
    shareImportBtn: "分享/导入",
    collapseBoard: "收起棋盘 ▴",
    expandBoard: "展开棋盘 ▾",
    rosterEmptyHint: "暂无上阵弈子 — 点击下方英雄或点击「⚡ 史密奇解锁器」开始搭配",
    hexTooltipOccupied: (n, s, c) =>
      `${n}（${s}★ · ${c}费）\n左键选中配置星级/装备，右键下阵，拖拽可换位`,
    hexTooltipEmpty: (r, c) => `第 ${r} 排 · 第 ${c} 列（拖拽英雄到此上阵）`,
    removeUnit: "下阵",

    liveSynergies: "实时羁绊",
    activeSynergiesBadge: (n) => `${n} 已激活`,
    smeechReadyLabel: "✓ 可解锁史密奇",
    smeechProgressLabel: "⚡ 史密奇进度",
    smeechNonUniqueProgress: (c, needLv9) =>
      `${c} / 9 非单人${needLv9 ? " (需9级)" : ""}`,
    synergyEmptyTitle: "暂无上阵弈子",
    synergyEmptyHint: "点击下方英雄卡片，或拖拽英雄到 4×7 棋盘格子即可自动计算羁绊",
    emblemShortTag: (n) => `+${n}纹`,

    sideTabRec: "✦ 推荐补牌",
    sideTabUnit: "弈子配装",
    sideTabQuests: "🔒 解锁",
    slotCostMeta: (c, s) => `${c}费 · 占 ${s} 人口`,
    itemSlotsLabel: "装备栏 (最多3件)",
    equipItemBtn: "穿戴装备",
    skillDetailBtn: "技能详情",
    sideUnitEmpty: "点击左侧棋盘上的任意弈子，可调整星级、穿戴装备/转职纹章或查看技能。",
    sideRecEmptyHint: "点选一位热门核心主C开始搭配",
    sideRecFullZeroHint: "当前已满人口，可免费外挂 0 人口弈子",
    sideRecRemainingHint: (n) => `剩余 ${n} 人口 · 按羁绊收益排序`,
    sideRecFullTitle: (l) => `已达 ${l} 人口上限`,
    sideRecFullDesc: "可点击上方「等级」提升人口上限、点击棋子配装调星，或右键棋子下阵替换。",
    sideQuestsEmpty: "当前棋盘上的弈子均为常规卡池英雄，无需额外对局解锁任务。",

    poolChampsTab: "英雄池",
    poolItemsTab: "装备与纹章",
    equipTargetSelected: (n) => `当前装备目标：${n}（点击装备或拖至棋盘）`,
    equipTargetNone: "先点击棋盘上的弈子，或直接把装备拖到棋子上",
    itemSearchPlaceholder: "搜索装备 / 纹章...",

    modalLibraryTab: (n) => `我的阵容库 (${n})`,
    modalShareTab: "分享码导出 / 导入",
    savedCompsHint: "阵容自动保存在本地存储中，随时一键载入修改。",
    saveCurrentComp: "保存当前阵容",
    savedCompsEmpty: "还没有保存过阵容。在棋盘上搭配好英雄后点击「保存当前阵容」即可收藏。",
    compMetaLine: (l, c, d) => `${l} 人口 · ${c} 弈子 · ${d}`,
    loadToBoard: "载入棋盘",
    deleteBtn: "删除",
    exportShareLabel: "导出当前阵容分享码",
    copyShareBtn: "一键复制分享码",
    copiedShareBtn: "✓ 已复制分享码",
    shareEmptyPlaceholder: "棋盘上暂无弈子，上阵英雄后将自动生成 S19 阵容分享码。",
    importShareLabel: "导入他人的 S19 分享码",
    importSharePlaceholder: "粘贴以 S19: 开头的阵容分享码...",
    importApplyBtn: "解析并载入棋盘",
    shareErrPrefix: "分享码格式不正确（应以 S19: 开头）",
    shareErrVersion: "分享码版本不受支持或内容已损坏",
    shareErrParse: "无法解析该分享码，请检查是否复制完整",
    unnamedComp: "未命名 S19 阵容",
    importedCompName: "导入的 S19 阵容",

    smeechModalTitle: "⚡ 史密奇解锁阵容求解器",
    smeechRulePill: "9级 · ≥9 非单人羁绊",
    smeechModalSub: "点选或上传当局的【合奏】英雄，自动计算最容易在 9 级成型并解锁史密奇的阵容方案",
    smeechStep1: "1. 当局【合奏】英雄",
    smeechPickedCount: (n) => `已选 ${n}`,
    collabEmptyHint: "未选择合奏英雄（也可直接按无合奏方案求解，建议选出当局 3~6 位合奏英雄以大幅降费）",
    collabPastePlaceholder: "输入/粘贴合奏英雄名（空格或逗号分隔）...",
    recognizeBtn: "识别",
    uploadFileBtn: "上传文件",
    collabNoMatch: (src) => `${src}未识别到有效英雄名，请检查格式`,
    collabMatched: (src, n, u) =>
      `${src}成功识别 ${n} 位合奏英雄${u.length > 0 ? `（未匹配：${u.slice(0, 3).join("、")}）` : ""}`,
    sourceText: "文本",
    sourceFile: (n) => `文件「${n}」`,
    searchChampShort: "搜英雄...",
    collabTagShort: "合奏",
    collabDotShort: "合",
    keepBoardLabel: (n) => `保留棋盘已有弈子 (${n})`,
    allowUnlockLabel: "允许含解锁卡",
    emblemToggleLabel: "转职纹章",
    smeechStep2: "2. 可解锁史密奇的阵容",
    solutionsCount: (n) => `${n} 套方案`,
    sortEasiest: "最易成型",
    sortHighCap: "高上限",
    sortMostTraits: "最多羁绊",
    sortMostCollab: "优先合奏",
    smeechNoSolution1: "当前限定条件下未找到 ≥ 9 非单人羁绊的 9 人口组合。",
    smeechNoSolution2: "建议取消「保留棋盘已有弈子」、增加合奏英雄或勾选已有转职纹章重试。",
    nonUniqueTraitsBadge: (n) => `${n} 非单人羁绊`,
    totalCostBadge: (c) => `总费 ${c} 金`,
    zeroFiveCost: "0 五费",
    fiveCostCount: (n) => `5费 ×${n}`,
    collabUsedBadge: (n) => `合奏 ×${n}`,
    applyToBoardBtn: "一键上阵",

    toastMaxCopies: (n, m) => `「${n}」已在棋盘上（同英雄最多部署 ${m} 个）`,
    toastExclusiveAkali: (a, b) => `「${a}」与棋盘上的「${b}」单局互斥，无法同时解锁上阵`,
    toastUnlockLevel: (n, l, z) =>
      `「${n}」需 ${l} 级解锁${z ? "（登场后不占人口）" : ""}，请先将等级调至 ${l} 级`,
    toastPopCapFull: (l) => `已达 ${l} 人口上限，请先下阵弈子或提升等级`,
    toastPopCapNeed: (n, need, rem) =>
      `「${n}」需占 ${need} 人口，当前仅剩 ${rem} 人口空位`,
    toastBoardFull: "棋盘已满（28格），请先移下部分弈子",
    toastLowerLevelSlots: (u, l) =>
      `当前已上阵 ${u} 人口，请先移下多余弈子再降至 ${l} 级`,
    toastLowerLevelLock: (n, l) =>
      `棋盘上的「${n}」需 ${l} 级解锁，请先下阵再降级`,
    toastLowerLevelMin: (l) => `当前阵容至少需要 ${l} 级`,
    toastDropItemOnHero: "请将装备拖放到有英雄的格子上",
    toastEquipFail: "无法穿戴该装备",
    toastEquippedOn: (c, i) => `已为「${c}」穿戴「${i}」`,
    toastNeedHeroForItem: "请先上阵至少 1 位英雄，再穿戴装备或纹章",
    toastSelectHeroForItem: "请先点击选中棋盘上的目标弈子，或拖拽装备到对应格子",
    toastClearedBoard: "已清空棋盘",
    toastSaveEmpty: "棋盘为空，先上阵英雄再保存吧",
    toastSavedComp: (n) => `已保存阵容「${n}」`,
    toastLoadedComp: (n) => `已载入阵容「${n}」`,
    toastAddedChamp: (n) => `已将「${n}」加入棋盘`,
    toastAppliedSmeech: (n) =>
      `已一键上阵史密奇解锁阵容（9级 · ${n} 个非单人羁绊）`,
    smeechCompName: (n) => `史密奇解锁 · ${n}羁绊`,
    recStarterReason: "热门核心主C",
    recActivateReason: (c, t) => `激活 ${c} ${t}`,
    recProgressReason: (d, t) => `+${d} ${t}`,
    recUniqueReason: (t) => `专属·${t}`,
    recLv10ZeroSlot: "10级0人口",
    itemErrMax: (m) => `每个弈子最多携带 ${m} 件装备`,
    itemErrInvalid: "无效装备或弈子",
    itemErrHasTrait: (n) => `${n}已自带该羁绊`,
    itemErrDupEmblem: "不能重复佩戴同一羁绊纹章",
  },

  "zh-TW": {
    docTitle: "Fast Smeech",
    brandTitle: "聯盟戰棋 S19",
    setName: "稜鏡巡演",
    navBuilder: "陣容構築",
    navChampions: "英雄圖鑑",
    navTraits: "特性總覽",
    searchPlaceholder: "搜尋英雄 / 特性 / 解鎖任務...",
    clearSearch: "清除搜尋",

    all: "全部",
    costUnit: (c) => `${c}費`,
    costUnitFull: (c) => `${c} 費英雄`,
    unlockFilterLabel: "🔒 需解鎖",
    unlockFilterShort: "🔒 解鎖",
    unlockFilterTooltip: "僅篩選 S19 需完成對局任務解鎖的 32 位英雄",
    layoutFlat: "全景網格",
    layoutGrouped: "依費用分組",
    sortCostAsc: "費用 ↑ 1→7",
    sortCostDesc: "費用 ↓ 7→1",
    reset: "重設",
    resetAll: "重設全部篩選",
    clear: "清除",
    close: "關閉",

    traitCategories: {
      origin: "樂團 / 出身",
      class: "職業",
      unique: "唯一特性",
    },
    traitCategoriesShort: {
      origin: "出身",
      class: "職業",
      unique: "唯一",
    },
    itemCategories: {
      standard: "合成裝備",
      emblem: "轉職紋章",
      artifact: "神器裝備",
      radiant: "聖光裝備",
      component: "基礎組件",
    },

    showingUnits: (s, t) => `已顯示 ${s} / ${t} 位英雄`,
    unitCount: (n) => `${n} 位`,
    traitCount: (n) => `${n} 項特性`,
    peopleCount: (n) => `${n}位`,
    emptyChampsTitle: "找不到符合目前條件的英雄",
    emptyChampsHintAll: "目前為「同時符合」模式，可改為「符合其一」或減少特性篩選",
    emptyChampsHintDefault: "請嘗試調整費用、特性或搜尋關鍵字",
    showAllChamps: "顯示全部 S19 英雄",
    emptyTraitsTitle: "找不到符合的特性",
    emptyTraitsHint: "請清除搜尋字詞或切換費用篩選條件",

    traitFilterTitle: "特性篩選",
    clearCount: (n) => `清除 (${n})`,
    matchAll: "同時符合",
    matchAny: "符合其一",
    matchAllShort: "交集",
    matchAnyShort: "聯集",
    clearTraitsCount: (n) => `清特性 (${n})`,
    selectedCount: (n) => `已選 ${n}`,
    expand: "展開",
    collapse: "收合",

    onBoard: "已上場",
    onBoardTip: "已部署於棋盤（同英雄上限 1 位）",
    unlockBadge: "解鎖",
    unlockLevelBadge: (l) => `${l}等`,
    matchCollabShort: "本局",
    matchCollabTag: "本局合作",
    unlockQuestTitle: "🔒 解鎖條件",
    unlockNeedLevel: (l) => `需達 ${l} 等解鎖`,
    unlockAnyLevel: "無等級限制",
    addToBoard: "+ 加入陣容棋盤",
    traitsSection: "擁有特性",
    skillSection: (n) => `技能 · ${n}`,
    baseStatsSection: "基礎數值",
    statHp: "生命",
    statAd: "物攻",
    statMana: "魔力",
    statAs: "攻速",
    statArmorMr: "物防 / 魔防",
    statRange: "攻擊距離",
    rangeHexes: (n) => `${n} 格`,
    relatedChamps: (n) => `同特性英雄 (${n})`,

    defaultCompName: "我的 S19 陣容",
    compNamePlaceholder: "輸入陣容名稱...",
    levelLabel: "等級",
    popLabel: "人口",
    popFull: "已滿",
    goldSuffix: "金",
    smeechSolverBtn: "⚡ 斯米奇解鎖器",
    smeechSolverBadge: (n) => `合作${n}`,
    saveBtn: "儲存",
    libraryBtn: (n) => `陣容庫 (${n})`,
    shareImportBtn: "分享/匯入",
    collapseBoard: "收合棋盤 ▴",
    expandBoard: "展開棋盤 ▾",
    rosterEmptyHint: "尚未部署英雄 — 點擊下方英雄或點「⚡ 斯米奇解鎖器」開始構築",
    hexTooltipOccupied: (n, s, c) =>
      `${n}（${s}★ · ${c}費）\n左鍵選取調整星等/裝備，右鍵下場，拖曳可換位`,
    hexTooltipEmpty: (r, c) => `第 ${r} 排 · 第 ${c} 列（拖曳英雄至此上場）`,
    removeUnit: "下場",

    liveSynergies: "即時特性",
    activeSynergiesBadge: (n) => `${n} 已啟動`,
    smeechReadyLabel: "✓ 可解鎖斯米奇",
    smeechProgressLabel: "⚡ 斯米奇進度",
    smeechNonUniqueProgress: (c, needLv9) =>
      `${c} / 9 非唯一${needLv9 ? " (需9等)" : ""}`,
    synergyEmptyTitle: "尚未部署英雄",
    synergyEmptyHint: "點擊下方英雄卡片，或拖曳英雄到 4×7 棋盤格即可即時計算特性",
    emblemShortTag: (n) => `+${n}紋`,

    sideTabRec: "✦ 推薦補牌",
    sideTabUnit: "英雄配裝",
    sideTabQuests: "🔒 解鎖",
    slotCostMeta: (c, s) => `${c}費 · 佔 ${s} 人口`,
    itemSlotsLabel: "裝備欄 (最多3件)",
    equipItemBtn: "裝備道具",
    skillDetailBtn: "技能詳情",
    sideUnitEmpty: "點擊左側棋盤上的任意英雄，可調整星等、裝備道具/紋章或檢視技能。",
    sideRecEmptyHint: "點選一位熱門核心主C開始搭配",
    sideRecFullZeroHint: "目前已滿人口，可免費外掛 0 人口英雄",
    sideRecRemainingHint: (n) => `剩餘 ${n} 人口 · 依特性收益排序`,
    sideRecFullTitle: (l) => `已達 ${l} 人口上限`,
    sideRecFullDesc: "可點擊上方「等級」提高人口上限、點擊棋子配裝調星，或右鍵下場替換。",
    sideQuestsEmpty: "目前棋盤上的英雄皆為常規卡池英雄，無需額外解鎖任務。",

    poolChampsTab: "英雄池",
    poolItemsTab: "裝備與紋章",
    equipTargetSelected: (n) => `目前裝備目標：${n}（點擊裝備或拖曳至棋盤）`,
    equipTargetNone: "先點擊棋盤上的英雄，或直接將裝備拖曳至英雄格上",
    itemSearchPlaceholder: "搜尋裝備 / 紋章...",

    modalLibraryTab: (n) => `我的陣容庫 (${n})`,
    modalShareTab: "分享碼匯出 / 匯入",
    savedCompsHint: "陣容自動儲存於本機瀏覽器中，隨時可一鍵載入修改。",
    saveCurrentComp: "儲存目前陣容",
    savedCompsEmpty: "尚未儲存任何陣容。在棋盤上配好英雄後點擊「儲存目前陣容」即可收藏。",
    compMetaLine: (l, c, d) => `${l} 人口 · ${c} 英雄 · ${d}`,
    loadToBoard: "載入棋盤",
    deleteBtn: "刪除",
    exportShareLabel: "匯出目前陣容分享碼",
    copyShareBtn: "一鍵複製分享碼",
    copiedShareBtn: "✓ 已複製分享碼",
    shareEmptyPlaceholder: "棋盤上尚無英雄，部署後將自動產生 S19 陣容分享碼。",
    importShareLabel: "匯入他人的 S19 分享碼",
    importSharePlaceholder: "貼上以 S19: 開頭的陣容分享碼...",
    importApplyBtn: "解析並載入棋盤",
    shareErrPrefix: "分享碼格式不正確（應以 S19: 開頭）",
    shareErrVersion: "分享碼版本不受支援或內容已損毀",
    shareErrParse: "無法解析此分享碼，請確認是否複製完整",
    unnamedComp: "未命名 S19 陣容",
    importedCompName: "匯入的 S19 陣容",

    smeechModalTitle: "⚡ 斯米奇解鎖陣容求解器",
    smeechRulePill: "9等 · ≥9 非唯一特性",
    smeechModalSub: "點選或上傳本局的【合作】英雄，自動計算最容易在 9 等成型並解鎖斯米奇的陣容方案",
    smeechStep1: "1. 本局【合作】英雄",
    smeechPickedCount: (n) => `已選 ${n}`,
    collabEmptyHint: "未選擇合作英雄（亦可直接以無合作方案求解，建議選出本局 3~6 位合作英雄以大幅降費）",
    collabPastePlaceholder: "輸入/貼上合作英雄名稱（空白或逗號分隔）...",
    recognizeBtn: "辨識",
    uploadFileBtn: "上傳檔案",
    collabNoMatch: (src) => `${src}未辨識到有效英雄名稱，請檢查格式`,
    collabMatched: (src, n, u) =>
      `${src}成功辨識 ${n} 位合作英雄${u.length > 0 ? `（未符合：${u.slice(0, 3).join("、")}）` : ""}`,
    sourceText: "文字",
    sourceFile: (n) => `檔案「${n}」`,
    searchChampShort: "搜英雄...",
    collabTagShort: "合作",
    collabDotShort: "合",
    keepBoardLabel: (n) => `保留棋盤現有英雄 (${n})`,
    allowUnlockLabel: "允許含解鎖英雄",
    emblemToggleLabel: "轉職紋章",
    smeechStep2: "2. 可解鎖斯米奇的陣容",
    solutionsCount: (n) => `${n} 套方案`,
    sortEasiest: "最易成型",
    sortHighCap: "高上限",
    sortMostTraits: "最多特性",
    sortMostCollab: "優先合作",
    smeechNoSolution1: "目前限定條件下找不到 ≥ 9 項非唯一特性的 9 人口組合。",
    smeechNoSolution2: "建議取消「保留棋盤現有英雄」、增加合作英雄或勾選現有紋章再試。",
    nonUniqueTraitsBadge: (n) => `${n} 非唯一特性`,
    totalCostBadge: (c) => `總費 ${c} 金`,
    zeroFiveCost: "0 五費",
    fiveCostCount: (n) => `5費 ×${n}`,
    collabUsedBadge: (n) => `合作 ×${n}`,
    applyToBoardBtn: "一鍵上場",

    toastMaxCopies: (n, m) => `「${n}」已在棋盤上（同英雄最多部署 ${m} 位）`,
    toastExclusiveAkali: (a, b) => `「${a}」與棋盤上的「${b}」單局互斥，無法同時解鎖上場`,
    toastUnlockLevel: (n, l, z) =>
      `「${n}」需達 ${l} 等解鎖${z ? "（上場不佔人口）" : ""}，請先將等級調至 ${l} 等`,
    toastPopCapFull: (l) => `已達 ${l} 人口上限，請先下場英雄或提升等級`,
    toastPopCapNeed: (n, need, rem) =>
      `「${n}」需佔 ${need} 人口，目前僅剩 ${rem} 人口空位`,
    toastBoardFull: "棋盤已滿（28格），請先移下部分英雄",
    toastLowerLevelSlots: (u, l) =>
      `目前已上場 ${u} 人口，請先移下多餘英雄再降至 ${l} 等`,
    toastLowerLevelLock: (n, l) =>
      `棋盤上的「${n}」需達 ${l} 等解鎖，請先下場再降等`,
    toastLowerLevelMin: (l) => `目前陣容至少需要 ${l} 等`,
    toastDropItemOnHero: "請將裝備拖曳至已有英雄的格子上",
    toastEquipFail: "無法裝備此道具",
    toastEquippedOn: (c, i) => `已為「${c}」裝備「${i}」`,
    toastNeedHeroForItem: "請先上場至少 1 位英雄，再裝備道具或紋章",
    toastSelectHeroForItem: "請先點選棋盤上的目標英雄，或將裝備拖曳至對應格子",
    toastClearedBoard: "已清空棋盤",
    toastSaveEmpty: "棋盤為空，請先上場英雄再儲存",
    toastSavedComp: (n) => `已儲存陣容「${n}」`,
    toastLoadedComp: (n) => `已載入陣容「${n}」`,
    toastAddedChamp: (n) => `已將「${n}」加入棋盤`,
    toastAppliedSmeech: (n) =>
      `已一鍵上場斯米奇解鎖陣容（9等 · ${n} 項非唯一特性）`,
    smeechCompName: (n) => `斯米奇解鎖 · ${n}特性`,
    recStarterReason: "熱門核心主C",
    recActivateReason: (c, t) => `啟動 ${c} ${t}`,
    recProgressReason: (d, t) => `+${d} ${t}`,
    recUniqueReason: (t) => `唯一·${t}`,
    recLv10ZeroSlot: "10等0人口",
    itemErrMax: (m) => `每位英雄最多攜帶 ${m} 件裝備`,
    itemErrInvalid: "無效的裝備或英雄",
    itemErrHasTrait: (n) => `${n}已擁有該特性`,
    itemErrDupEmblem: "無法重複裝備相同特性紋章",
  },

  en: {
    docTitle: "Fast Smeech",
    brandTitle: "TFT Set 19",
    setName: "Prismatic Tour",
    navBuilder: "Team Builder",
    navChampions: "Champions",
    navTraits: "Traits",
    searchPlaceholder: "Search champion / trait...",
    clearSearch: "Clear search",

    all: "All",
    costUnit: (c) => `${c}-Cost`,
    costUnitFull: (c) => `${c}-Cost Champion`,
    unlockFilterLabel: "🔒 Unlockable",
    unlockFilterShort: "🔒 Unlock",
    unlockFilterTooltip: "Show only the 32 unlockable Set 19 champions",
    layoutFlat: "Grid",
    layoutGrouped: "By Cost",
    sortCostAsc: "Cost ↑ 1→7",
    sortCostDesc: "Cost ↓ 7→1",
    reset: "Reset",
    resetAll: "Reset All Filters",
    clear: "Clear",
    close: "Close",

    traitCategories: {
      origin: "Origins / Bands",
      class: "Classes",
      unique: "Unique Traits",
    },
    traitCategoriesShort: {
      origin: "Origins",
      class: "Classes",
      unique: "Unique",
    },
    itemCategories: {
      standard: "Craftable",
      emblem: "Emblems",
      artifact: "Artifacts",
      radiant: "Radiant",
      component: "Components",
    },

    showingUnits: (s, t) => `Showing ${s} / ${t} Champions`,
    unitCount: (n) => `${n} units`,
    traitCount: (n) => `${n} traits`,
    peopleCount: (n) => `${n}`,
    emptyChampsTitle: "No matching champions",
    emptyChampsHintAll:
      'Currently in "Match All" mode — try switching to "Match Any" or removing a trait filter',
    emptyChampsHintDefault: "Try adjusting cost, trait, or search filters",
    showAllChamps: "Show All Set 19 Champions",
    emptyTraitsTitle: "No matching traits",
    emptyTraitsHint: "Try clearing search text or cost filters",

    traitFilterTitle: "Trait Filters",
    clearCount: (n) => `Clear (${n})`,
    matchAll: "Match All",
    matchAny: "Match Any",
    matchAllShort: "AND",
    matchAnyShort: "OR",
    clearTraitsCount: (n) => `Clear (${n})`,
    selectedCount: (n) => `${n} active`,
    expand: "Expand",
    collapse: "Collapse",

    onBoard: "On Board",
    onBoardTip: "Deployed on board (max 1 copy per champion)",
    unlockBadge: "Unlock",
    unlockLevelBadge: (l) => `Lv.${l}`,
    matchCollabShort: "Match",
    matchCollabTag: "Match Collab",
    unlockQuestTitle: "🔒 Unlock Condition",
    unlockNeedLevel: (l) => `Requires Level ${l}`,
    unlockAnyLevel: "Any Level",
    addToBoard: "+ Add to Board",
    traitsSection: "Traits",
    skillSection: (n) => `Ability · ${n}`,
    baseStatsSection: "Base Stats",
    statHp: "Health",
    statAd: "Attack",
    statMana: "Mana",
    statAs: "Atk Speed",
    statArmorMr: "Armor / MR",
    statRange: "Range",
    rangeHexes: (n) => `${n} Hex`,
    relatedChamps: (n) => `Shared-Trait Champions (${n})`,

    defaultCompName: "My Set 19 Comp",
    compNamePlaceholder: "Comp name...",
    levelLabel: "Lv",
    popLabel: "Team",
    popFull: "Full",
    goldSuffix: "g",
    smeechSolverBtn: "⚡ Smeech Solver",
    smeechSolverBadge: (n) => `Collab ${n}`,
    saveBtn: "Save",
    libraryBtn: (n) => `Saved (${n})`,
    shareImportBtn: "Share / Import",
    collapseBoard: "Collapse ▴",
    expandBoard: "Expand ▾",
    rosterEmptyHint:
      'No units on board — click champions below or open "⚡ Smeech Solver" to start',
    hexTooltipOccupied: (n, s, c) =>
      `${n} (${s}★ · ${c}-Cost)\nLeft-click to edit star/items, right-click to remove, drag to reposition`,
    hexTooltipEmpty: (r, c) => `Row ${r} · Col ${c} (Drag a champion here)`,
    removeUnit: "Remove",

    liveSynergies: "Active Traits",
    activeSynergiesBadge: (n) => `${n} Active`,
    smeechReadyLabel: "✓ Smeech Ready",
    smeechProgressLabel: "⚡ Smeech Quest",
    smeechNonUniqueProgress: (c, needLv9) =>
      `${c} / 9 Non-Unique${needLv9 ? " (Lv.9)" : ""}`,
    synergyEmptyTitle: "No units deployed",
    synergyEmptyHint:
      "Click champions below or drag them onto the 4×7 hex board to calculate live traits",
    emblemShortTag: (n) => `+${n} Emb`,

    sideTabRec: "✦ Suggest",
    sideTabUnit: "Unit",
    sideTabQuests: "🔒 Unlocks",
    slotCostMeta: (c, s) => `${c}-Cost · ${s} slot${s === 1 ? "" : "s"}`,
    itemSlotsLabel: "Items (max 3)",
    equipItemBtn: "Equip Item",
    skillDetailBtn: "Details",
    sideUnitEmpty:
      "Click any champion on the board to adjust star level, equip items/emblems, or inspect abilities.",
    sideRecEmptyHint: "Pick a core carry to start building",
    sideRecFullZeroHint: "Team cap reached — 0-slot champions can still be added",
    sideRecRemainingHint: (n) => `${n} slot${n === 1 ? "" : "s"} left · Best trait synergy`,
    sideRecFullTitle: (l) => `Level ${l} Team Cap Reached`,
    sideRecFullDesc:
      "Raise your Level above, click a unit to equip items/stars, or right-click a hex to swap units.",
    sideQuestsEmpty:
      "All champions currently on your board are standard pool units with no unlock quests.",

    poolChampsTab: "Champions",
    poolItemsTab: "Items & Emblems",
    equipTargetSelected: (n) => `Equip target: ${n} (click item or drag to hex)`,
    equipTargetNone: "Select a board unit first, or drag any item directly onto a hex",
    itemSearchPlaceholder: "Search items / emblems...",

    modalLibraryTab: (n) => `Saved Comps (${n})`,
    modalShareTab: "Export / Import Code",
    savedCompsHint: "Comps are stored locally in your browser for instant loading.",
    saveCurrentComp: "Save Current Comp",
    savedCompsEmpty:
      'No saved comps yet. Build a board and click "Save Current Comp" to bookmark it.',
    compMetaLine: (l, c, d) => `Lv.${l} · ${c} units · ${d}`,
    loadToBoard: "Load",
    deleteBtn: "Delete",
    exportShareLabel: "Export Current Comp Code",
    copyShareBtn: "Copy Code",
    copiedShareBtn: "✓ Copied",
    shareEmptyPlaceholder: "Deploy champions on the board to generate an S19 share code.",
    importShareLabel: "Import an S19 Share Code",
    importSharePlaceholder: "Paste an S19: comp share code...",
    importApplyBtn: "Import to Board",
    shareErrPrefix: 'Invalid share code format (must start with "S19:")',
    shareErrVersion: "Unsupported or corrupted share code",
    shareErrParse: "Could not parse share code — please check you copied the full text",
    unnamedComp: "Untitled Set 19 Comp",
    importedCompName: "Imported Set 19 Comp",

    smeechModalTitle: "⚡ Smeech Unlock Comp Solver",
    smeechRulePill: "Lv.9 · ≥9 Non-Unique Traits",
    smeechModalSub:
      "Select or upload your match's Collab champions to compute optimal Level 9 Smeech unlock boards",
    smeechStep1: "1. Match Collab Champions",
    smeechPickedCount: (n) => `${n} selected`,
    collabEmptyHint:
      "No Collab champions selected yet (you can still solve without Collab, or pick 3–6 match Collab units for cheaper boards)",
    collabPastePlaceholder: "Paste Collab champion names (space or comma separated)...",
    recognizeBtn: "Parse",
    uploadFileBtn: "Upload File",
    collabNoMatch: (src) => `No valid champion names found in ${src}`,
    collabMatched: (src, n, u) =>
      `Matched ${n} Collab champions from ${src}${u.length > 0 ? ` (unmatched: ${u.slice(0, 3).join(", ")})` : ""}`,
    sourceText: "text",
    sourceFile: (n) => `file "${n}"`,
    searchChampShort: "Filter...",
    collabTagShort: "Collab",
    collabDotShort: "C",
    keepBoardLabel: (n) => `Keep board units (${n})`,
    allowUnlockLabel: "Allow unlockables",
    emblemToggleLabel: "Emblems",
    smeechStep2: "2. Smeech Unlock Solutions",
    solutionsCount: (n) => `${n} plans`,
    sortEasiest: "Cheapest",
    sortHighCap: "High Cap",
    sortMostTraits: "Most Traits",
    sortMostCollab: "Most Collab",
    smeechNoSolution1:
      "No 9-slot board reaching ≥ 9 non-unique traits was found under the current constraints.",
    smeechNoSolution2:
      'Try unchecking "Keep board units", selecting match Collab champions, or adding an Emblem.',
    nonUniqueTraitsBadge: (n) => `${n} Non-Unique`,
    totalCostBadge: (c) => `${c}g Total`,
    zeroFiveCost: "0 Five-Cost",
    fiveCostCount: (n) => `5-Cost ×${n}`,
    collabUsedBadge: (n) => `Collab ×${n}`,
    applyToBoardBtn: "Apply Board",

    toastMaxCopies: (n, m) => `${n} is already on the board (max ${m} per champion)`,
    toastExclusiveAkali: (a, b) =>
      `${a} and ${b} are mutually exclusive unlocks in a single match`,
    toastUnlockLevel: (n, l, z) =>
      `${n} unlocks at Level ${l}${z ? " (0 team slots)" : ""} — raise your level to ${l} first`,
    toastPopCapFull: (l) =>
      `Level ${l} team cap reached — remove a unit or level up first`,
    toastPopCapNeed: (n, need, rem) =>
      `${n} requires ${need} team slots, only ${rem} left`,
    toastBoardFull: "Board is full (28 hexes) — remove a unit first",
    toastLowerLevelSlots: (u, l) =>
      `${u} team slots are in use — remove extra units before lowering to Lv.${l}`,
    toastLowerLevelLock: (n, l) =>
      `${n} on board requires Level ${l} — remove it before lowering level`,
    toastLowerLevelMin: (l) => `Current board requires at least Level ${l}`,
    toastDropItemOnHero: "Drop items onto a hex occupied by a champion",
    toastEquipFail: "Cannot equip this item",
    toastEquippedOn: (c, i) => `Equipped ${i} on ${c}`,
    toastNeedHeroForItem: "Deploy at least 1 champion before equipping items",
    toastSelectHeroForItem: "Select a board unit first, or drag an item onto a hex",
    toastClearedBoard: "Board cleared",
    toastSaveEmpty: "Board is empty — deploy champions before saving",
    toastSavedComp: (n) => `Saved comp "${n}"`,
    toastLoadedComp: (n) => `Loaded comp "${n}"`,
    toastAddedChamp: (n) => `Added ${n} to board`,
    toastAppliedSmeech: (n) =>
      `Deployed Smeech unlock board (Lv.9 · ${n} non-unique traits)`,
    smeechCompName: (n) => `Smeech Unlock · ${n} Traits`,
    recStarterReason: "Core Carry",
    recActivateReason: (c, t) => `Activates ${c} ${t}`,
    recProgressReason: (d, t) => `+${d} ${t}`,
    recUniqueReason: (t) => `Unique · ${t}`,
    recLv10ZeroSlot: "Lv.10 · 0 Slot",
    itemErrMax: (m) => `Each champion can hold at most ${m} items`,
    itemErrInvalid: "Invalid item or champion",
    itemErrHasTrait: (n) => `${n} already has this trait`,
    itemErrDupEmblem: "Cannot equip duplicate trait emblems",
  },
};
