import React, { useEffect, useRef, useState } from 'react';
import {
  ACCORDION_ITEMS,
  FRAME_OPTIONS,
  FrameOptionId,
  PAPER_OPTIONS,
  PRINTS,
  SIGNATURE_OPTIONS,
  SIZE_OPTIONS,
  getCollectionPrints,
} from '../data/prints';
import { ScreenRect } from '../scene/SilkRoomScene';
import { CropThumbnail } from './CropThumbnail';

export interface SelectedPrintOptions {
  paper: string;
  size: string;
  signature: string;
  frame: FrameOptionId;
  qty: number;
}

interface PrintPageProps {
  open: boolean;
  printId: number;
  imageHidden: boolean;
  detailsVisible: boolean;
  isSaved: boolean;
  heroImageRef: React.RefObject<HTMLDivElement | null>;
  scrollContainerRef: React.RefObject<HTMLElement | null>;
  onAddToBag: (printId: number, options: SelectedPrintOptions) => void;
  onSelectCollectionPrint: (printId: number, sourceRect: ScreenRect) => void;
  onToggleSaved: (printId: number) => void;
  onViewInRoom: () => void;
}

export const PrintPage: React.FC<PrintPageProps> = ({
  open,
  printId,
  imageHidden,
  detailsVisible,
  isSaved,
  heroImageRef,
  scrollContainerRef,
  onAddToBag,
  onSelectCollectionPrint,
  onToggleSaved,
  onViewInRoom,
}) => {
  const print = PRINTS[printId] ?? PRINTS[0];
  const collectionPrints = getCollectionPrints(print.id);

  const [paper, setPaper] = useState<string>(PAPER_OPTIONS[0]);
  const [size, setSize] = useState<string>(SIZE_OPTIONS[1]);
  const [signature, setSignature] = useState<string>(SIGNATURE_OPTIONS[0]);
  const [frame, setFrame] = useState<FrameOptionId>('Unframed');
  const [qty, setQty] = useState<number>(1);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});

  const accordionBodyRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    setQty(1);
  }, [printId]);

  const toggleAccordion = (id: string) => {
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCardClick = (
    targetId: number,
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    const thumb = e.currentTarget.querySelector('.card-thumb') as HTMLElement | null;
    const rect = (thumb ?? e.currentTarget).getBoundingClientRect();
    onSelectCollectionPrint(targetId, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    });
  };

  return (
    <section
      id="page"
      ref={scrollContainerRef}
      className={`page-overlay${open ? ' is-open' : ''}`}
      aria-hidden={!open}
      data-testid="print-page"
    >
      <div className="page-wrap">
        <div className="page-left">
          <div className="page-sticky">
            <div
              className={`page-hero-frame${imageHidden ? ' is-flying' : ''}`}
              ref={heroImageRef}
            >
              <CropThumbnail
                printIndex={print.id}
                className="page-hero-img"
                ariaLabel={`${print.title} by ${print.artist}`}
              />
            </div>

            <div
              className={`page-meta page-reveal${detailsVisible ? ' is-visible' : ''}`}
            >
              <span className="page-meta-edition">1/1</span>

              <button
                type="button"
                className="page-meta-room"
                onClick={onViewInRoom}
              >
                <svg
                  className="page-meta-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
                  <path d="M12 12l8-4.5" />
                  <path d="M12 12v9" />
                  <path d="M12 12L4 7.5" />
                </svg>
                <span>View in room</span>
              </button>

              <button
                type="button"
                className="page-meta-bookmark"
                aria-label={isSaved ? 'Remove bookmark' : 'Bookmark print'}
                aria-pressed={isSaved}
                onClick={() => onToggleSaved(print.id)}
              >
                <svg
                  className="page-meta-icon"
                  viewBox="0 0 24 24"
                  fill={isSaved ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 4h12v16l-6-4-6 4V4z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div
          className={`page-right page-reveal${detailsVisible ? ' is-visible' : ''}`}
        >
          <h1 className="page-title">{print.title}</h1>
          <p className="page-artist">{print.artist}</p>
          <p className="page-desc">{print.description}</p>
          <p className="page-price">$ {print.price.toFixed(2)}</p>
          <p className="page-tax">
            Prices include VAT. Shipping calculated at checkout.
          </p>

          <div className="option-groups">
            {/* Paper */}
            <div className="option-group">
              <div className="option-head">
                <span className="option-label">PAPER</span>
                <span className="option-current">{paper}</span>
              </div>
              <div className="chip-row" role="radiogroup" aria-label="Paper">
                {PAPER_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={paper === opt}
                    className={`chip${paper === opt ? ' is-selected' : ''}`}
                    onClick={() => setPaper(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="option-group">
              <div className="option-head">
                <span className="option-label">SIZE</span>
                <span className="option-current">{size}</span>
              </div>
              <div className="chip-row" role="radiogroup" aria-label="Size">
                {SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={size === opt}
                    className={`chip${size === opt ? ' is-selected' : ''}`}
                    onClick={() => setSize(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Signature */}
            <div className="option-group">
              <div className="option-head">
                <span className="option-label">SIGNATURE</span>
                <span className="option-current">{signature}</span>
              </div>
              <div className="chip-row" role="radiogroup" aria-label="Signature">
                {SIGNATURE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={signature === opt}
                    className={`chip${signature === opt ? ' is-selected' : ''}`}
                    onClick={() => setSignature(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Frame */}
            <div className="option-group">
              <div className="option-head">
                <span className="option-label">FRAME</span>
                <span className="option-current">{frame}</span>
              </div>
              <div className="frame-chip-row" role="radiogroup" aria-label="Frame">
                {FRAME_OPTIONS.map((opt) => {
                  const previewMod =
                    opt.id === 'Classic Frame'
                      ? ' frame-thumb--classic'
                      : opt.id === 'Framed Canvas'
                        ? ' frame-thumb--canvas'
                        : '';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={frame === opt.id}
                      className={`frame-chip${frame === opt.id ? ' is-selected' : ''}`}
                      onClick={() => setFrame(opt.id)}
                    >
                      <span className={`frame-thumb-wrap${previewMod}`}>
                        <CropThumbnail
                          printIndex={print.id}
                          className="frame-thumb-crop"
                        />
                      </span>
                      <span className="frame-chip-label">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="buy-row">
            <div className="qty-stepper" aria-label="Quantity">
              <button
                type="button"
                className="qty-btn"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span className="qty-val" data-testid="page-qty">
                {qty}
              </span>
              <button
                type="button"
                className="qty-btn"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(9, q + 1))}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="add-btn"
              onClick={() =>
                onAddToBag(print.id, { paper, size, signature, frame, qty })
              }
            >
              ADD TO BAG
            </button>
          </div>

          <div className="accordions">
            {ACCORDION_ITEMS.map((item) => {
              const isOpen = !!openAccordions[item.id];
              const bodyEl = accordionBodyRefs.current[item.id];
              const maxH = isOpen ? (bodyEl?.scrollHeight ?? 140) : 0;
              return (
                <div
                  key={item.id}
                  className={`acc-item${isOpen ? ' is-open' : ''}`}
                >
                  <button
                    type="button"
                    className="acc-trigger"
                    aria-expanded={isOpen}
                    onClick={() => toggleAccordion(item.id)}
                  >
                    <span>{item.title}</span>
                    <span className="acc-plus" aria-hidden="true">
                      +
                    </span>
                  </button>
                  <div
                    className="acc-panel"
                    style={{ height: `${maxH}px` }}
                    aria-hidden={!isOpen}
                  >
                    <div
                      className="acc-body"
                      ref={(el) => {
                        accordionBodyRefs.current[item.id] = el;
                      }}
                    >
                      {item.body}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div
        className={`collection-band page-reveal${detailsVisible ? ' is-visible' : ''}`}
      >
        <h2 className="collection-heading">GET THE COLLECTION</h2>
        <div className="collection-row">
          {collectionPrints.map((item) => (
            <button
              key={item.id}
              type="button"
              className="print-card"
              onClick={(e) => handleCardClick(item.id, e)}
            >
              <div className="card-mat">
                <CropThumbnail
                  printIndex={item.id}
                  className="card-thumb"
                  ariaLabel={`${item.title} by ${item.artist}`}
                />
              </div>
              <div className="card-title">{item.title}</div>
              <div className="card-artist">{item.artist}</div>
              <div className="card-price">${item.price}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
