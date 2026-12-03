import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { PageFlip, type FlipOrientation } from 'page-flip/dist/js/page-flip.module.js';
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from 'lucide-react';
import { BROCHURE_PAGES, PAGE_ASPECT_RATIO } from '../data/brochurePages';

export interface FlipbookHandle {
  flipNext: () => void;
  flipPrev: () => void;
  goToPage: (pageIndex: number) => void;
  resetZoom: () => void;
  cycleZoom: () => void;
}

interface FlipbookViewerProps {
  currentPage: number;
  zoom: number;
  onPageChange: (pageIndex: number) => void;
  onOrientationChange: (orientation: FlipOrientation) => void;
  onZoomChange: (zoom: number) => void;
}

interface StageMetrics {
  pageWidth: number;
  pageHeight: number;
  portrait: boolean;
}

const ZOOM_LEVELS = [1, 1.6, 2.2] as const;

export const FlipbookViewer = React.forwardRef<FlipbookHandle, FlipbookViewerProps>(
  function FlipbookViewer(
    { currentPage, zoom, onPageChange, onOrientationChange, onZoomChange },
    ref
  ) {
    const stageRef = useRef<HTMLDivElement | null>(null);
    const bookHostRef = useRef<HTMLDivElement | null>(null);
    const pageFlipRef = useRef<PageFlip | null>(null);
    const currentPageRef = useRef<number>(currentPage);
    const orientationRef = useRef<FlipOrientation>('landscape');
    const lastWheelFlipRef = useRef<number>(0);

    const [metrics, setMetrics] = useState<StageMetrics | null>(null);
    const [orientation, setOrientation] = useState<FlipOrientation>('landscape');
    const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const panDragRef = useRef<{
      active: boolean;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
    }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

    useEffect(() => {
      currentPageRef.current = currentPage;
    }, [currentPage]);

    // Preload all 14 full-colour pages for instantaneous flipping
    useEffect(() => {
      BROCHURE_PAGES.forEach((p) => {
        const img = new Image();
        img.src = p.imageSrc;
      });
    }, []);

    const computeMetrics = useCallback((): StageMetrics | null => {
      const stage = stageRef.current;
      if (!stage) return null;

      const stageW = stage.clientWidth;
      const stageH = stage.clientHeight;
      if (stageW <= 0 || stageH <= 0) return null;

      const isNarrow = stageW < 768;
      const horizMargin = isNarrow ? 24 : 120;
      const vertMargin = isNarrow ? 16 : 28;

      const availW = Math.max(220, stageW - horizMargin);
      const availH = Math.max(260, stageH - vertMargin);

      const portrait = availW < availH * PAGE_ASPECT_RATIO * 1.55 || stageW < 700;

      const maxPageW = portrait ? availW : availW / 2;
      const ph = Math.floor(Math.min(availH, maxPageW / PAGE_ASPECT_RATIO));
      const pw = Math.floor(ph * PAGE_ASPECT_RATIO);

      return {
        pageWidth: Math.max(160, pw),
        pageHeight: Math.max(220, ph),
        portrait,
      };
    }, []);

    // Measure stage on mount and resize
    useEffect(() => {
      const updateSize = () => {
        const next = computeMetrics();
        if (!next) return;
        setMetrics((prev) => {
          if (
            prev &&
            prev.pageWidth === next.pageWidth &&
            prev.pageHeight === next.pageHeight &&
            prev.portrait === next.portrait
          ) {
            return prev;
          }
          return next;
        });
      };

      updateSize();
      const observer = new ResizeObserver(() => updateSize());
      if (stageRef.current) {
        observer.observe(stageRef.current);
      }
      window.addEventListener('resize', updateSize);
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', updateSize);
      };
    }, [computeMetrics]);

    // Initialize or re-initialize PageFlip when portrait/landscape mode changes
    const portraitMode = metrics?.portrait ?? null;

    useEffect(() => {
      const host = bookHostRef.current;
      if (!host || !metrics) return;

      // Clear any previous PageFlip instance safely
      if (pageFlipRef.current) {
        try {
          pageFlipRef.current.destroy();
        } catch {
          // Ignore cleanup errors if element already detached
        }
        pageFlipRef.current = null;
      }
      host.innerHTML = '';

      const bookEl = document.createElement('div');
      const totalWidth = metrics.portrait ? metrics.pageWidth : metrics.pageWidth * 2;
      bookEl.style.width = `${totalWidth}px`;
      bookEl.style.height = `${metrics.pageHeight}px`;
      host.appendChild(bookEl);

      // Build HTML page elements
      const pageNodes: HTMLElement[] = BROCHURE_PAGES.map((page) => {
        const pageDiv = document.createElement('div');
        pageDiv.className = 'flip-page';
        if (page.isHardCover) {
          pageDiv.setAttribute('data-density', 'hard');
        }

        const img = document.createElement('img');
        img.src = page.imageSrc;
        img.alt = `DSB Interior 2BHK Dream Art – Page ${page.pageNumber}: ${page.title}`;
        img.loading = 'eager';
        img.decoding = 'async';
        img.draggable = false;
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => {
          pageDiv.innerHTML = `
            <div style="width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:24px;text-align:center;background:#14271F;color:#F7F2E9;">
              <span style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#C6AD8C;">DSB Interior · Page ${page.pageNumber}</span>
              <h2 style="margin-top:8px;font-family:Georgia,serif;font-size:24px;">${page.title}</h2>
              <p style="margin-top:6px;font-size:13px;color:#DFD0B8;">${page.subtitle}</p>
            </div>
          `;
        };

        pageDiv.appendChild(img);
        return pageDiv;
      });

      const initialPage = Math.max(
        0,
        Math.min(BROCHURE_PAGES.length - 1, currentPageRef.current)
      );

      const pf = new PageFlip(bookEl, {
        width: metrics.pageWidth,
        height: metrics.pageHeight,
        size: 'stretch',
        minWidth: metrics.portrait ? metrics.pageWidth : 150,
        maxWidth: 1600,
        minHeight: 200,
        maxHeight: 2200,
        showCover: true,
        usePortrait: metrics.portrait,
        startPage: initialPage,
        drawShadow: true,
        maxShadowOpacity: 0.55,
        flippingTime: 850,
        useMouseEvents: true,
        mobileScrollSupport: false,
        swipeDistance: 24,
        showPageCorners: true,
        autoSize: false,
        disableFlipByClick: false,
      });

      pf.on('flip', (e) => {
        const idx = typeof e.data === 'number' ? e.data : pf.getCurrentPageIndex();
        currentPageRef.current = idx;
        onPageChange(idx);
      });

      pf.on('changeOrientation', (e) => {
        const nextOrient = (
          e.data === 'portrait' ? 'portrait' : 'landscape'
        ) as FlipOrientation;
        orientationRef.current = nextOrient;
        setOrientation(nextOrient);
        onOrientationChange(nextOrient);
      });

      pf.on('init', (e) => {
        if (typeof e.data === 'object' && e.data && 'mode' in e.data) {
          const initOrient = e.data.mode;
          orientationRef.current = initOrient;
          setOrientation(initOrient);
          onOrientationChange(initOrient);
        }
      });

      pf.loadFromHTML(pageNodes);
      pageFlipRef.current = pf;

      const initialOrient: FlipOrientation = metrics.portrait ? 'portrait' : 'landscape';
      orientationRef.current = initialOrient;
      setOrientation(initialOrient);
      onOrientationChange(initialOrient);

      return () => {
        try {
          pf.destroy();
        } catch {
          // Safe teardown
        }
        if (pageFlipRef.current === pf) {
          pageFlipRef.current = null;
        }
      };
      // Re-create only when portrait/landscape threshold crosses
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [portraitMode]);

    // Smoothly update PageFlip container size when resizing within the same orientation
    useEffect(() => {
      const host = bookHostRef.current;
      const pf = pageFlipRef.current;
      if (!host || !pf || !metrics) return;

      const bookEl = host.firstElementChild as HTMLElement | null;
      if (!bookEl) return;

      const totalWidth = metrics.portrait ? metrics.pageWidth : metrics.pageWidth * 2;
      bookEl.style.width = `${totalWidth}px`;
      bookEl.style.height = `${metrics.pageHeight}px`;
      const nextMinWidth = metrics.portrait ? metrics.pageWidth : 150;
      bookEl.style.minWidth = `${metrics.portrait ? nextMinWidth : nextMinWidth * 2}px`;

      try {
        pf.update();
      } catch {
        // Ignore transient update errors during unmount
      }
    }, [metrics]);

    // Reset pan when returning to 1x zoom
    useEffect(() => {
      if (zoom <= 1) {
        setPan({ x: 0, y: 0 });
      }
    }, [zoom]);

    const flipNext = useCallback(() => {
      const pf = pageFlipRef.current;
      if (!pf) return;
      if (currentPageRef.current >= BROCHURE_PAGES.length - 1) return;
      try {
        pf.flipNext('top');
      } catch {
        pf.turnToNextPage();
      }
    }, []);

    const flipPrev = useCallback(() => {
      const pf = pageFlipRef.current;
      if (!pf) return;
      if (currentPageRef.current <= 0) return;
      try {
        pf.flipPrev('top');
      } catch {
        pf.turnToPrevPage();
      }
    }, []);

    const goToPage = useCallback((pageIndex: number) => {
      const pf = pageFlipRef.current;
      if (!pf) return;
      const clamped = Math.max(0, Math.min(BROCHURE_PAGES.length - 1, pageIndex));
      try {
        pf.flip(clamped, 'top');
      } catch {
        pf.turnToPage(clamped);
      }
    }, []);

    const resetZoom = useCallback(() => {
      onZoomChange(1);
      setPan({ x: 0, y: 0 });
    }, [onZoomChange]);

    const cycleZoom = useCallback(() => {
      const idx = ZOOM_LEVELS.findIndex((z) => Math.abs(z - zoom) < 0.05);
      const next = ZOOM_LEVELS[(idx + 1) % ZOOM_LEVELS.length];
      onZoomChange(next);
    }, [zoom, onZoomChange]);

    useImperativeHandle(
      ref,
      () => ({
        flipNext,
        flipPrev,
        goToPage,
        resetZoom,
        cycleZoom,
      }),
      [flipNext, flipPrev, goToPage, resetZoom, cycleZoom]
    );

    // Mouse wheel scroll-to-turn when zoom === 1, or wheel-to-pan when zoomed
    const handleWheel = useCallback(
      (e: React.WheelEvent<HTMLDivElement>) => {
        if (zoom > 1) {
          e.preventDefault();
          const maxPanX = 360 * zoom;
          const maxPanY = 360 * zoom;
          setPan((prev) => ({
            x: Math.max(-maxPanX, Math.min(maxPanX, prev.x - e.deltaX / zoom)),
            y: Math.max(-maxPanY, Math.min(maxPanY, prev.y - e.deltaY / zoom)),
          }));
          return;
        }

        const dominantDelta =
          Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (Math.abs(dominantDelta) < 12) return;

        const now = Date.now();
        if (now - lastWheelFlipRef.current < 420) return;
        lastWheelFlipRef.current = now;

        if (dominantDelta > 0) {
          flipNext();
        } else {
          flipPrev();
        }
      },
      [zoom, flipNext, flipPrev]
    );

    // Pan overlay mouse/touch handlers when zoomed in
    const handlePanPointerDown = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        if (zoom <= 1) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        panDragRef.current = {
          active: true,
          startX: e.clientX,
          startY: e.clientY,
          origX: pan.x,
          origY: pan.y,
        };
        setIsPanning(true);
      },
      [zoom, pan]
    );

    const handlePanPointerMove = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        if (!panDragRef.current.active || zoom <= 1) return;
        const dx = (e.clientX - panDragRef.current.startX) / zoom;
        const dy = (e.clientY - panDragRef.current.startY) / zoom;
        const maxPan = 360 * zoom;
        setPan({
          x: Math.max(-maxPan, Math.min(maxPan, panDragRef.current.origX + dx)),
          y: Math.max(-maxPan, Math.min(maxPan, panDragRef.current.origY + dy)),
        });
      },
      [zoom]
    );

    const handlePanPointerUp = useCallback(() => {
      panDragRef.current.active = false;
      setIsPanning(false);
    }, []);

    // Center cover (page 0) and back cover (page 13) smoothly in landscape spread mode
    const isLandscape = orientation === 'landscape' && !(metrics?.portrait ?? false);
    let spreadOffsetPct = 0;
    if (isLandscape) {
      if (currentPage === 0) {
        spreadOffsetPct = -25;
      } else if (currentPage >= BROCHURE_PAGES.length - 1) {
        spreadOffsetPct = 25;
      }
    }

    const canPrev = currentPage > 0;
    const canNext = currentPage < BROCHURE_PAGES.length - 1;

    return (
      <div
        ref={stageRef}
        onWheel={handleWheel}
        onDoubleClick={cycleZoom}
        className="relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden select-none touch-none"
      >
        {/* Subtle desktop left margin arrow */}
        <button
          type="button"
          onClick={flipPrev}
          disabled={!canPrev}
          aria-label="Previous page"
          className="hidden md:flex items-center justify-center absolute left-4 lg:left-7 z-20 w-11 h-11 rounded-sm border border-[#C6AD8C]/30 bg-[#0E1A15]/70 text-[#F7F2E9] backdrop-blur-sm transition-all duration-150 hover:bg-[#C6AD8C] hover:text-[#14271F] hover:border-[#C6AD8C] disabled:opacity-20 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6AD8C]"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Zoom & pan transform layer */}
        <div
          style={{
            transform: `scale(${zoom}) translate3d(${pan.x}px, ${pan.y}px, 0)`,
            transition: isPanning
              ? 'none'
              : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="relative flex items-center justify-center will-change-transform"
        >
          {/* Centered book shell */}
          <div
            ref={bookHostRef}
            style={{
              transform: `translateX(${spreadOffsetPct}%)`,
            }}
            className="book-shell relative"
          />
        </div>

        {/* Interactive pan shield when zoomed > 1 */}
        {zoom > 1 && (
          <div
            onPointerDown={handlePanPointerDown}
            onPointerMove={handlePanPointerMove}
            onPointerUp={handlePanPointerUp}
            onPointerCancel={handlePanPointerUp}
            className={`absolute inset-0 z-10 ${
              isPanning ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            aria-label="Drag to pan zoomed brochure page"
          />
        )}

        {/* Zoom controls floating bar when zoomed in */}
        {zoom > 1 && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 px-2 py-1 rounded-sm border border-[#C6AD8C]/40 bg-[#0E1A15]/90 backdrop-blur-md text-xs text-[#F7F2E9] shadow-lg">
            <button
              type="button"
              onClick={() => {
                const idx = ZOOM_LEVELS.findIndex((z) => Math.abs(z - zoom) < 0.05);
                onZoomChange(ZOOM_LEVELS[Math.max(0, idx - 1)]);
              }}
              aria-label="Zoom out"
              className="p-1.5 hover:text-[#C6AD8C] transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 tabular-nums font-medium text-[#DFD0B8] whitespace-nowrap">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => {
                const idx = ZOOM_LEVELS.findIndex((z) => Math.abs(z - zoom) < 0.05);
                onZoomChange(ZOOM_LEVELS[Math.min(ZOOM_LEVELS.length - 1, idx + 1)]);
              }}
              aria-label="Zoom in"
              className="p-1.5 hover:text-[#C6AD8C] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <span className="w-px h-3.5 bg-[#C6AD8C]/25 mx-0.5" aria-hidden="true" />
            <button
              type="button"
              onClick={resetZoom}
              className="flex items-center gap-1 px-2 py-1 text-[11px] uppercase tracking-wider text-[#C6AD8C] hover:text-[#F7F2E9] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
        )}

        {/* Subtle desktop right margin arrow */}
        <button
          type="button"
          onClick={flipNext}
          disabled={!canNext}
          aria-label="Next page"
          className="hidden md:flex items-center justify-center absolute right-4 lg:right-7 z-20 w-11 h-11 rounded-sm border border-[#C6AD8C]/30 bg-[#0E1A15]/70 text-[#F7F2E9] backdrop-blur-sm transition-all duration-150 hover:bg-[#C6AD8C] hover:text-[#14271F] hover:border-[#C6AD8C] disabled:opacity-20 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6AD8C]"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    );
  }
);
