import { useCallback, useEffect, useRef, useState } from 'react';
import type { FlipOrientation } from 'page-flip/dist/js/page-flip.module.js';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Maximize2,
  Minimize2,
  ZoomIn,
} from 'lucide-react';
import { FlipbookViewer, type FlipbookHandle } from './components/FlipbookViewer';
import { ContentsDrawer } from './components/ContentsDrawer';
import {
  BROCHURE_PAGES,
  PDF_BROCHURE_URL,
  PDF_DOWNLOAD_FILENAME,
} from './data/brochurePages';

function getInitialPageFromHash(): number {
  const match = /^#p(\d+)$/i.exec(window.location.hash || '');
  if (!match) return 0;
  const parsed = parseInt(match[1], 10);
  if (Number.isNaN(parsed)) return 0;
  return Math.max(0, Math.min(BROCHURE_PAGES.length - 1, parsed - 1));
}

export default function App() {
  const flipbookRef = useRef<FlipbookHandle | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(getInitialPageFromHash);
  const [orientation, setOrientation] = useState<FlipOrientation>('landscape');
  const [zoom, setZoom] = useState<number>(1);
  const [contentsOpen, setContentsOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [canFullscreen, setCanFullscreen] = useState<boolean>(false);

  const totalPages = BROCHURE_PAGES.length;

  useEffect(() => {
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    setCanFullscreen(Boolean(docEl.requestFullscreen || docEl.webkitRequestFullscreen));

    const handleFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element };
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element;
      webkitExitFullscreen?: () => Promise<void>;
    };
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };

    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      if (doc.exitFullscreen) {
        doc.exitFullscreen().catch(() => {});
      } else if (doc.webkitExitFullscreen) {
        doc.webkitExitFullscreen();
      }
    } else if (docEl.requestFullscreen) {
      docEl.requestFullscreen().catch(() => {});
    } else if (docEl.webkitRequestFullscreen) {
      docEl.webkitRequestFullscreen();
    }
  }, []);

  const handlePageChange = useCallback((pageIdx: number) => {
    setCurrentPage(pageIdx);
    try {
      window.history.replaceState(null, '', `#p${pageIdx + 1}`);
    } catch {
      // Ignore history restrictions in sandboxed environments
    }
  }, []);

  // Keyboard shortcuts for effortless reading
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (contentsOpen) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        flipbookRef.current?.flipNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        flipbookRef.current?.flipPrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        flipbookRef.current?.goToPage(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        flipbookRef.current?.goToPage(totalPages - 1);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === '=' || e.key === '+') {
        e.preventDefault();
        flipbookRef.current?.cycleZoom();
      } else if (e.key === 'Escape' && zoom > 1) {
        e.preventDefault();
        flipbookRef.current?.resetZoom();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [contentsOpen, toggleFullscreen, totalPages, zoom]);

  const activePageMeta = BROCHURE_PAGES[currentPage] ?? BROCHURE_PAGES[0];

  // Format crisp spread/page counter
  const pageLabel = (() => {
    if (orientation === 'portrait' || currentPage === 0 || currentPage === totalPages - 1) {
      return `${currentPage + 1} / ${totalPages}`;
    }
    const rightPage = Math.min(totalPages, currentPage + 2);
    return `${currentPage + 1}–${rightPage} / ${totalPages}`;
  })();

  const progressPct = ((currentPage + 1) / totalPages) * 100;

  return (
    <div className="studio-backdrop h-dvh w-screen overflow-hidden flex flex-col">
      {/* Slim 3-zone top bar */}
      <header className="h-12 shrink-0 flex items-center justify-between gap-4 px-4 sm:px-6 border-b border-[#C6AD8C]/15 bg-[#0C1712]/70 backdrop-blur-sm">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-serif text-lg sm:text-xl font-medium tracking-wide text-[#F7F2E9] whitespace-nowrap shrink-0">
            DSB Interior
          </span>
          <span className="hidden sm:inline text-[#C6AD8C]/50" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline text-[11px] uppercase tracking-[0.22em] text-[#C6AD8C] truncate">
            2BHK Dream Art · {activePageMeta.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setContentsOpen(true)}
            className="h-8 px-2.5 sm:px-3 flex items-center gap-1.5 rounded-sm border border-[#C6AD8C]/35 text-xs tracking-wide text-[#F7F2E9] hover:bg-[#C6AD8C] hover:text-[#14271F] hover:border-[#C6AD8C] transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Contents</span>
          </button>

          <button
            type="button"
            onClick={() => flipbookRef.current?.cycleZoom()}
            className={`h-8 px-2.5 sm:px-3 flex items-center gap-1.5 rounded-sm border text-xs tracking-wide transition-colors whitespace-nowrap shrink-0 ${
              zoom > 1
                ? 'bg-[#C6AD8C] text-[#14271F] border-[#C6AD8C]'
                : 'border-[#C6AD8C]/35 text-[#F7F2E9] hover:bg-[#C6AD8C] hover:text-[#14271F] hover:border-[#C6AD8C]'
            }`}
            aria-label="Toggle zoom"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {zoom > 1 ? `${Math.round(zoom * 100)}%` : 'Zoom'}
            </span>
          </button>

          <a
            href={PDF_BROCHURE_URL}
            download={PDF_DOWNLOAD_FILENAME}
            className="h-8 px-2.5 sm:px-3 flex items-center gap-1.5 rounded-sm border border-[#C6AD8C]/35 text-xs tracking-wide text-[#F7F2E9] hover:bg-[#C6AD8C] hover:text-[#14271F] hover:border-[#C6AD8C] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">PDF</span>
          </a>

          {canFullscreen && (
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className="h-8 w-8 flex items-center justify-center rounded-sm border border-[#C6AD8C]/35 text-[#F7F2E9] hover:bg-[#C6AD8C] hover:text-[#14271F] hover:border-[#C6AD8C] transition-colors shrink-0"
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </header>

      {/* Main full-colour 3D flipbook stage */}
      <FlipbookViewer
        ref={flipbookRef}
        currentPage={currentPage}
        zoom={zoom}
        onPageChange={handlePageChange}
        onOrientationChange={setOrientation}
        onZoomChange={setZoom}
      />

      {/* Slim bottom navigation bar with hairline progress */}
      <footer className="shrink-0 bg-[#0C1712]/75 border-t border-[#C6AD8C]/15 backdrop-blur-sm">
        <div className="h-[2px] w-full bg-[#C6AD8C]/15">
          <div
            className="h-full bg-[#C6AD8C] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <nav
          aria-label="Flipbook page controls"
          className="h-12 flex items-center justify-center gap-2 sm:gap-3 px-3 pb-[env(safe-area-inset-bottom)]"
        >
          <button
            type="button"
            onClick={() => flipbookRef.current?.goToPage(0)}
            disabled={currentPage === 0}
            aria-label="First page"
            className="h-8 w-9 flex items-center justify-center rounded-sm border border-[#C6AD8C]/35 text-[#F7F2E9] hover:bg-[#C6AD8C] hover:text-[#14271F] hover:border-[#C6AD8C] disabled:opacity-25 disabled:pointer-events-none transition-colors"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => flipbookRef.current?.flipPrev()}
            disabled={currentPage === 0}
            aria-label="Previous page"
            className="h-8 px-3 flex items-center gap-1 rounded-sm border border-[#C6AD8C]/35 text-xs tracking-wider text-[#F7F2E9] hover:bg-[#C6AD8C] hover:text-[#14271F] hover:border-[#C6AD8C] disabled:opacity-25 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            onClick={() => setContentsOpen(true)}
            className="min-w-[88px] h-8 px-2 text-center text-xs tracking-[0.18em] text-[#C6AD8C] hover:text-[#F7F2E9] tabular-nums transition-colors whitespace-nowrap"
            title="Jump to any page"
          >
            {pageLabel}
          </button>

          <button
            type="button"
            onClick={() => flipbookRef.current?.flipNext()}
            disabled={currentPage >= totalPages - 1}
            aria-label="Next page"
            className="h-8 px-3 flex items-center gap-1 rounded-sm border border-[#C6AD8C]/35 text-xs tracking-wider text-[#F7F2E9] hover:bg-[#C6AD8C] hover:text-[#14271F] hover:border-[#C6AD8C] disabled:opacity-25 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => flipbookRef.current?.goToPage(totalPages - 1)}
            disabled={currentPage >= totalPages - 1}
            aria-label="Last page"
            className="h-8 w-9 flex items-center justify-center rounded-sm border border-[#C6AD8C]/35 text-[#F7F2E9] hover:bg-[#C6AD8C] hover:text-[#14271F] hover:border-[#C6AD8C] disabled:opacity-25 disabled:pointer-events-none transition-colors"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </nav>
      </footer>

      <ContentsDrawer
        isOpen={contentsOpen}
        currentPage={currentPage}
        onClose={() => setContentsOpen(false)}
        onSelectPage={(idx) => flipbookRef.current?.goToPage(idx)}
      />
    </div>
  );
}
