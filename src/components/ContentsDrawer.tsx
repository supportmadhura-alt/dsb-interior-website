import { useEffect } from 'react';
import { X } from 'lucide-react';
import { BROCHURE_PAGES } from '../data/brochurePages';

interface ContentsDrawerProps {
  isOpen: boolean;
  currentPage: number;
  onClose: () => void;
  onSelectPage: (pageIndex: number) => void;
}

export function ContentsDrawer({
  isOpen,
  currentPage,
  onClose,
  onSelectPage,
}: ContentsDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Brochure Contents"
    >
      <aside
        className="relative h-full w-full max-w-md bg-[#101F19] border-l border-[#C6AD8C]/25 text-[#F7F2E9] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#C6AD8C]/20">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6AD8C]">
              DSB Interior · 2BHK Dream Art
            </p>
            <h2 className="font-serif text-2xl font-medium text-[#F7F2E9] mt-0.5">
              Brochure Contents
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contents"
            className="w-10 h-10 flex items-center justify-center rounded-sm border border-[#C6AD8C]/30 text-[#F7F2E9] hover:bg-[#C6AD8C] hover:text-[#14271F] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
          {BROCHURE_PAGES.map((page) => {
            const isActive = currentPage === page.index;
            return (
              <button
                key={page.pageNumber}
                type="button"
                onClick={() => {
                  onSelectPage(page.index);
                  onClose();
                }}
                className={`w-full flex items-center gap-3.5 p-2.5 rounded-sm border text-left transition-colors ${
                  isActive
                    ? 'bg-[#1D352B] border-[#C6AD8C]/70'
                    : 'bg-[#14271F]/50 border-[#C6AD8C]/15 hover:bg-[#193027] hover:border-[#C6AD8C]/40'
                }`}
              >
                <div className="w-12 h-[68px] shrink-0 overflow-hidden rounded-[2px] bg-[#0C1712] border border-[#C6AD8C]/25">
                  <img
                    src={page.imageSrc}
                    alt={`Page ${page.pageNumber}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.18em] text-[#C6AD8C]">
                    <span>{page.sectionCode}</span>
                    <span className="tabular-nums">Page {String(page.pageNumber).padStart(2, '0')}</span>
                  </div>
                  <p className="font-serif text-lg font-medium text-[#F7F2E9] truncate mt-0.5">
                    {page.title}
                  </p>
                  <p className="text-xs text-[#DFD0B8]/75 truncate mt-0.5">
                    {page.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
