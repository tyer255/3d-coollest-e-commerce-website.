import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BagDrawer } from './components/BagDrawer';
import { GalleryHud } from './components/GalleryHud';
import { ListView } from './components/ListView';
import { NavHeader } from './components/NavHeader';
import { PrintPage, SelectedPrintOptions } from './components/PrintPage';
import { ART_SHEET_URL, getDomCropStyle } from './data/prints';
import { PrintSlot } from './scene/cameraMath';
import {
  PillState,
  ScreenRect,
  SilkRoomScene,
} from './scene/SilkRoomScene';
import {
  BagLineItem,
  addBagItem,
  getBagCount,
  removeBagItem,
  updateBagQty,
} from './utils/bag';

type ActiveView = 'gallery' | 'list' | 'page';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<SilkRoomScene | null>(null);
  const heroImageRef = useRef<HTMLDivElement | null>(null);
  const pageScrollRef = useRef<HTMLElement | null>(null);

  const [introReady, setIntroReady] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('gallery');
  const [focusedSlot, setFocusedSlot] = useState<PrintSlot | null>(null);
  const [activePrintId, setActivePrintId] = useState<number>(0);
  const [heroImageHidden, setHeroImageHidden] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(true);
  const [cursorMode, setCursorMode] = useState<'grab' | 'grabbing' | 'pointer'>('grab');
  const [pill, setPill] = useState<PillState>({ visible: false, x: 0, y: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagLineItem[]>([]);
  const [revealingKey, setRevealingKey] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const lastPrintIndexRef = useRef<number | null>(null);
  const detailsTimerRef = useRef<number | null>(null);
  const bagRevealTimerRef = useRef<number | null>(null);
  const activeFlyerRef = useRef<HTMLDivElement | null>(null);
  const openPrintRef = useRef<(printId: number, sourceRect: ScreenRect) => void>(() => {});

  const clearFlyer = useCallback(() => {
    if (activeFlyerRef.current) {
      activeFlyerRef.current.remove();
      activeFlyerRef.current = null;
    }
  }, []);

  const openPrintWithFlyer = useCallback(
    (printId: number, sourceRect: ScreenRect) => {
      const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      lastPrintIndexRef.current = printId;
      setActivePrintId(printId);

      const wasAlreadyPage = activeView === 'page';
      setActiveView('page');
      setPill({ visible: false, x: 0, y: 0 });

      if (detailsTimerRef.current !== null) {
        window.clearTimeout(detailsTimerRef.current);
        detailsTimerRef.current = null;
      }
      clearFlyer();

      if (pageScrollRef.current) {
        pageScrollRef.current.scrollTo({
          top: 0,
          behavior: wasAlreadyPage && !isReduced ? 'smooth' : 'auto',
        });
      }

      if (isReduced) {
        setHeroImageHidden(false);
        setDetailsVisible(true);
        return;
      }

      setHeroImageHidden(true);
      setDetailsVisible(false);

      // Schedule details reveal 1000ms after click
      detailsTimerRef.current = window.setTimeout(() => {
        setDetailsVisible(true);
        detailsTimerRef.current = null;
      }, 1000);

      // Wait one frame for PrintPage layout before flying image
      window.requestAnimationFrame(() => {
        const targetEl = heroImageRef.current;
        if (!targetEl || sourceRect.width <= 1 || sourceRect.height <= 1) {
          setHeroImageHidden(false);
          return;
        }
        const dest = targetEl.getBoundingClientRect();
        if (dest.width <= 1 || dest.height <= 1) {
          setHeroImageHidden(false);
          return;
        }

        const flyer = document.createElement('div');
        flyer.className = 'print-flyer';
        const crop = getDomCropStyle(printId, sourceRect.width, sourceRect.height);
        flyer.style.left = `${sourceRect.left}px`;
        flyer.style.top = `${sourceRect.top}px`;
        flyer.style.width = `${sourceRect.width}px`;
        flyer.style.height = `${sourceRect.height}px`;
        flyer.style.backgroundImage = `url("${ART_SHEET_URL}")`;
        flyer.style.backgroundRepeat = 'no-repeat';
        flyer.style.backgroundSize = crop.backgroundSize;
        flyer.style.backgroundPosition = crop.backgroundPosition;
        document.body.appendChild(flyer);
        activeFlyerRef.current = flyer;

        const dx = dest.left - sourceRect.left;
        const dy = dest.top - sourceRect.top;
        const sx = dest.width / sourceRect.width;
        const sy = dest.height / sourceRect.height;

        if (typeof flyer.animate === 'function') {
          const anim = flyer.animate(
            [
              { transform: 'translate(0px, 0px) scale(1, 1)' },
              { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
            ],
            {
              duration: 300,
              easing: 'cubic-bezier(.25,.75,.25,1)',
              fill: 'forwards',
            },
          );
          anim.onfinish = () => {
            if (activeFlyerRef.current === flyer) {
              flyer.remove();
              activeFlyerRef.current = null;
            }
            setHeroImageHidden(false);
          };
          anim.oncancel = () => {
            if (activeFlyerRef.current === flyer) {
              flyer.remove();
              activeFlyerRef.current = null;
            }
            setHeroImageHidden(false);
          };
        } else {
          flyer.remove();
          activeFlyerRef.current = null;
          setHeroImageHidden(false);
        }
      });
    },
    [activeView, clearFlyer],
  );

  useEffect(() => {
    openPrintRef.current = openPrintWithFlyer;
  }, [openPrintWithFlyer]);

  // Mount Three.js Silk Room scene once
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    let artReady = false;
    let fontsReady = false;
    let triggered = false;

    const triggerIntro = () => {
      if (triggered) return;
      triggered = true;
      setIntroReady(true);
      sceneRef.current?.startIntro();
    };

    const checkReady = () => {
      if (artReady && fontsReady) {
        triggerIntro();
      }
    };

    const scene = new SilkRoomScene(mountEl, {
      onFocusChange: (slot) => {
        setFocusedSlot(slot);
        if (slot) {
          lastPrintIndexRef.current = slot.printIndex;
        }
      },
      onOpenPrint: (printIndex, rect) => {
        openPrintRef.current(printIndex, rect);
      },
      onPillChange: (nextPill) => {
        setPill(nextPill);
      },
      onCursorChange: (nextCursor) => {
        setCursorMode(nextCursor);
      },
      onArtLoaded: () => {
        artReady = true;
        checkReady();
      },
    });
    sceneRef.current = scene;

    const fontsPromise = document.fonts?.ready ?? Promise.resolve();
    fontsPromise.then(() => {
      scene.redrawLabels();
      fontsReady = true;
      checkReady();
    });

    const failsafeTimer = window.setTimeout(() => {
      scene.redrawLabels();
      triggerIntro();
    }, 4000);

    const reducedMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onReducedChange = () => setReducedMotion(reducedMql.matches);
    reducedMql.addEventListener('change', onReducedChange);

    return () => {
      window.clearTimeout(failsafeTimer);
      reducedMql.removeEventListener('change', onReducedChange);
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Pause 3D input when page, list, or drawer is open
  useEffect(() => {
    sceneRef.current?.setPaused(activeView !== 'gallery' || drawerOpen);
  }, [activeView, drawerOpen]);

  // Cleanup timers and flyer on unmount
  useEffect(() => {
    return () => {
      if (detailsTimerRef.current !== null) window.clearTimeout(detailsTimerRef.current);
      if (bagRevealTimerRef.current !== null) window.clearTimeout(bagRevealTimerRef.current);
      clearFlyer();
    };
  }, [clearFlyer]);

  const handleReturnToGallery = useCallback(() => {
    const wasOverlay = activeView !== 'gallery';
    setActiveView('gallery');
    setDrawerOpen(false);
    clearFlyer();
    setHeroImageHidden(false);

    if (wasOverlay && lastPrintIndexRef.current !== null) {
      sceneRef.current?.focusNearestPrint(lastPrintIndexRef.current);
    }
  }, [activeView, clearFlyer]);

  const handleOpenList = useCallback(() => {
    setActiveView('list');
    setPill({ visible: false, x: 0, y: 0 });
  }, []);

  const handleOpenFocusedFromPill = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene || !focusedSlot) return;
    const rect = scene.getSlotScreenRect(focusedSlot) ?? {
      left: window.innerWidth * 0.35,
      top: window.innerHeight * 0.15,
      width: window.innerWidth * 0.3,
      height: window.innerHeight * 0.55,
    };
    openPrintWithFlyer(focusedSlot.printIndex, rect);
  }, [focusedSlot, openPrintWithFlyer]);

  const handleAddToBag = useCallback(
    (printId: number, options: SelectedPrintOptions) => {
      const result = addBagItem(
        bagItems,
        {
          printId,
          size: options.size,
          paper: options.paper,
          signature: options.signature,
          frame: options.frame,
          qty: options.qty,
        },
        Date.now(),
      );
      setBagItems(result.items);
      setDrawerOpen(true);

      if (bagRevealTimerRef.current !== null) {
        window.clearTimeout(bagRevealTimerRef.current);
      }
      if (!reducedMotion && result.isNew) {
        setRevealingKey(result.addedKey);
        bagRevealTimerRef.current = window.setTimeout(() => {
          setRevealingKey(null);
          bagRevealTimerRef.current = null;
        }, 1250);
      } else {
        setRevealingKey(null);
      }
    },
    [bagItems, reducedMotion],
  );

  const handleUpdateBagQty = useCallback((key: string, delta: number) => {
    setBagItems((prev) => updateBagQty(prev, key, delta));
  }, []);

  const handleRemoveBagItem = useCallback((key: string) => {
    setBagItems((prev) => removeBagItem(prev, key));
  }, []);

  const handleToggleSaved = useCallback((printId: number) => {
    setSavedIds((prev) =>
      prev.includes(printId)
        ? prev.filter((id) => id !== printId)
        : [...prev, printId],
    );
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveView((v) => (v === 'list' ? 'gallery' : 'list'));
        return;
      }

      if (e.key === 'Escape') {
        if (drawerOpen) {
          setDrawerOpen(false);
        } else if (activeView !== 'gallery') {
          handleReturnToGallery();
        } else if (sceneRef.current?.isFocused()) {
          sceneRef.current.stepBack();
        }
        return;
      }

      if (activeView !== 'gallery' || drawerOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        sceneRef.current?.stepArrow(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        sceneRef.current?.stepArrow(-1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, drawerOpen, handleReturnToGallery]);

  const bagCount = getBagCount(bagItems);
  const isOverlayOpen = activeView !== 'gallery';

  return (
    <div
      className="satinade-root"
      data-view={activeView}
      data-focused={focusedSlot ? String(focusedSlot.printIndex) : 'none'}
      data-intro={introReady ? 'ready' : 'loading'}
    >
      <NavHeader
        isOverlayOpen={isOverlayOpen}
        bagCount={bagCount}
        savedCount={savedIds.length}
        introReady={introReady}
        onGoGallery={handleReturnToGallery}
        onGoList={handleOpenList}
        onOpenBag={() => setDrawerOpen(true)}
      />

      <main
        id="gallery"
        className={`gallery-stage cursor-${cursorMode}`}
        aria-label="The Silk Room 3D Gallery"
      >
        <div ref={canvasMountRef} className="canvas-mount" />
        <div
          id="veil"
          className={introReady ? 'is-clear' : ''}
          aria-hidden="true"
        />
      </main>

      <GalleryHud
        visible={!isOverlayOpen}
        activeView={activeView}
        isFocused={focusedSlot !== null}
        introReady={introReady}
        pill={pill}
        onPrev={() => sceneRef.current?.stepArrow(-1)}
        onNext={() => sceneRef.current?.stepArrow(1)}
        onSelectGallery={handleReturnToGallery}
        onSelectList={handleOpenList}
        onOpenFocusedFromPill={handleOpenFocusedFromPill}
      />

      <PrintPage
        open={activeView === 'page'}
        printId={activePrintId}
        imageHidden={heroImageHidden}
        detailsVisible={detailsVisible}
        isSaved={savedIds.includes(activePrintId)}
        heroImageRef={heroImageRef}
        scrollContainerRef={pageScrollRef}
        onAddToBag={handleAddToBag}
        onSelectCollectionPrint={openPrintWithFlyer}
        onToggleSaved={handleToggleSaved}
        onViewInRoom={handleReturnToGallery}
      />

      <ListView
        open={activeView === 'list'}
        onSelectPrint={openPrintWithFlyer}
      />

      <BagDrawer
        open={drawerOpen}
        items={bagItems}
        revealingKey={revealingKey}
        reducedMotion={reducedMotion}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateBagQty}
        onRemove={handleRemoveBagItem}
      />
    </div>
  );
}
