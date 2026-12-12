import React from 'react';

interface NavHeaderProps {
  isOverlayOpen: boolean;
  bagCount: number;
  savedCount: number;
  introReady: boolean;
  onGoGallery: () => void;
  onGoList: () => void;
  onOpenBag: () => void;
}

export const NavHeader: React.FC<NavHeaderProps> = ({
  isOverlayOpen,
  bagCount,
  savedCount,
  introReady,
  onGoGallery,
  onGoList,
  onOpenBag,
}) => {
  const navFadeClass = introReady ? 'intro-fade intro-go' : 'intro-fade';

  return (
    <header
      className={`nav${isOverlayOpen ? ' nav--solid' : ''}`}
      data-testid="main-nav"
    >
      <button
        type="button"
        className={`nav-logo ${navFadeClass}`}
        style={{ '--intro-i': 5 } as React.CSSProperties}
        onClick={onGoGallery}
      >
        Satinade
      </button>

      <nav
        className={`nav-links ${navFadeClass}`}
        style={{ '--intro-i': 6 } as React.CSSProperties}
        aria-label="Primary navigation"
      >
        <button type="button" className="nav-link" onClick={onGoGallery}>
          Index
        </button>
        <button type="button" className="nav-link" onClick={onGoList}>
          Shop
        </button>
        <button type="button" className="nav-link" onClick={onGoList}>
          Info
        </button>
        <button type="button" className="nav-link" onClick={onGoList}>
          Auctions
        </button>
        <button type="button" className="nav-link" onClick={onGoList}>
          Help
        </button>
      </nav>

      <div
        className={`nav-right ${navFadeClass}`}
        style={{ '--intro-i': 7 } as React.CSSProperties}
      >
        <button
          type="button"
          className="nav-search"
          aria-label="Search prints"
          onClick={onGoList}
        >
          <svg
            className="nav-search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16.2" y2="16.2" />
          </svg>
          <span className="nav-search-placeholder">Search…</span>
          <kbd className="nav-kbd">⌘K</kbd>
        </button>

        <button
          type="button"
          className="nav-currency"
          aria-label="Currency USD"
        >
          <span>USD</span>
          <svg
            className="nav-chevron"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 4.5L6 7.5L9 4.5" />
          </svg>
        </button>

        <button
          type="button"
          className="nav-icon-btn nav-icon-account"
          aria-label="Account"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4.5 20c1.4-3.7 4.1-5.5 7.5-5.5s6.1 1.8 7.5 5.5" />
          </svg>
        </button>

        <button
          type="button"
          className="nav-icon-btn nav-icon-heart"
          aria-label={savedCount > 0 ? `Saved prints (${savedCount})` : 'Saved prints'}
          onClick={onGoList}
        >
          <svg
            viewBox="0 0 24 24"
            fill={savedCount > 0 ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 20.4l-1.2-1.1C6 15 3 12.2 3 8.8 3 6.1 5.1 4 7.8 4c1.6 0 3.1.8 4.2 2.1C13.1 4.8 14.6 4 16.2 4 18.9 4 21 6.1 21 8.8c0 3.4-3 6.2-7.8 10.5L12 20.4z" />
          </svg>
        </button>

        <button
          type="button"
          className="nav-icon-btn nav-icon-bag"
          aria-label={`Shopping bag${bagCount > 0 ? `, ${bagCount} items` : ''}`}
          onClick={onOpenBag}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 8h12l1 12H5L6 8z" />
            <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
          </svg>
          {bagCount > 0 && (
            <span className="nav-bag-badge" data-testid="bag-badge">
              {bagCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
