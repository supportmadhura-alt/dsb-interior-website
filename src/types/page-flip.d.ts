declare module 'page-flip/dist/js/page-flip.module.js' {
  export type FlipSize = 'fixed' | 'stretch';
  export type FlipOrientation = 'portrait' | 'landscape';
  export type FlipState = 'user_fold' | 'fold_corner' | 'flipping' | 'read';
  export type FlipCorner = 'top' | 'bottom';

  export interface PageFlipSettings {
    startPage?: number;
    size?: FlipSize;
    width: number;
    height: number;
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    startZIndex?: number;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    swipeDistance?: number;
    clickEventForward?: boolean;
    useMouseEvents?: boolean;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
  }

  export interface PageFlipEvent {
    data: number | string | { page: number; mode: FlipOrientation };
    object: PageFlip;
  }

  export class PageFlip {
    constructor(htmlParentElement: HTMLElement, settings: PageFlipSettings);
    on(
      eventName: 'flip' | 'changeOrientation' | 'changeState' | 'init' | 'update',
      callback: (e: PageFlipEvent) => void
    ): this;
    off(eventName: string): void;
    loadFromHTML(items: NodeListOf<HTMLElement> | HTMLElement[]): void;
    loadFromImages(images: string[]): void;
    updateFromHtml(items: NodeListOf<HTMLElement> | HTMLElement[]): void;
    updateFromImages(images: string[]): void;
    update(): void;
    destroy(): void;
    clear(): void;
    getPageCount(): number;
    getCurrentPageIndex(): number;
    getOrientation(): FlipOrientation;
    getState(): FlipState;
    getBoundsRect(): {
      left: number;
      top: number;
      width: number;
      height: number;
      pageWidth: number;
    };
    turnToPage(pageNum: number): void;
    turnToNextPage(): void;
    turnToPrevPage(): void;
    flipNext(corner?: FlipCorner): void;
    flipPrev(corner?: FlipCorner): void;
    flip(pageNum: number, corner?: FlipCorner): void;
  }
}
