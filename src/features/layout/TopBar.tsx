import { S19_CHAMPIONS } from "../../data/s19";
import { useI18n } from "../../i18n/I18nContext";
import { SUPPORTED_LOCALES } from "../../i18n/types";

export type ViewMode = "builder" | "champions" | "traits";

interface TopBarProps {
  viewMode: ViewMode;
  usedSlots: number;
  targetLevel: number;
  activeTraitCount: number;
  searchQuery: string;
  onChangeView: (mode: ViewMode) => void;
  onChangeSearch: (query: string) => void;
}

export function TopBar({
  viewMode,
  usedSlots,
  targetLevel,
  activeTraitCount,
  searchQuery,
  onChangeView,
  onChangeSearch,
}: TopBarProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <header className="top-bar">
      <div className="top-bar-inner">
        <div className="brand-block">
          <div className="brand-crest" aria-hidden="true">
            <span className="crest-diamond" />
          </div>
          <div className="brand-text">
            <div className="brand-title-row">
              <h1 className="brand-title">{t.brandTitle}</h1>
              <span className="season-badge">{t.setName}</span>
            </div>
          </div>
        </div>

        <div className="top-controls">
          <nav className="view-tabs" aria-label="Views">
            <button
              type="button"
              className={`view-tab${viewMode === "builder" ? " is-active" : ""}`}
              onClick={() => onChangeView("builder")}
            >
              <span className="tab-label">{t.navBuilder}</span>
              <span className="tab-badge">
                {usedSlots}/{targetLevel}
              </span>
            </button>
            <button
              type="button"
              className={`view-tab${viewMode === "champions" ? " is-active" : ""}`}
              onClick={() => onChangeView("champions")}
            >
              <span className="tab-label">{t.navChampions}</span>
              <span className="tab-badge">{S19_CHAMPIONS.length}</span>
            </button>
            <button
              type="button"
              className={`view-tab${viewMode === "traits" ? " is-active" : ""}`}
              onClick={() => onChangeView("traits")}
            >
              <span className="tab-label">{t.navTraits}</span>
              <span className="tab-badge">{activeTraitCount}</span>
            </button>
          </nav>

          <div className="search-box">
            <svg
              className="search-icon"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="9"
                cy="9"
                r="6"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M13.5 13.5L17 17"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <input
              type="text"
              className="search-input"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                onClick={() => onChangeSearch("")}
                aria-label={t.clearSearch}
              >
                ✕
              </button>
            )}
          </div>

          <div className="locale-switcher" role="group" aria-label="Language">
            {SUPPORTED_LOCALES.map((item) => (
              <button
                key={item.code}
                type="button"
                className={`locale-btn${locale === item.code ? " is-active" : ""}`}
                onClick={() => setLocale(item.code)}
                title={item.label}
                aria-pressed={locale === item.code}
              >
                {item.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
