import React, { useEffect, useState } from 'react';
import { PRINTS } from '../data/prints';
import { BagLineItem, getBagSubtotal } from '../utils/bag';
import { CropThumbnail } from './CropThumbnail';

interface BagDrawerProps {
  open: boolean;
  items: ReadonlyArray<BagLineItem>;
  revealingKey: string | null;
  reducedMotion: boolean;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  open,
  items,
  revealingKey,
  reducedMotion,
  onClose,
  onUpdateQty,
  onRemove,
}) => {
  const [checkedOut, setCheckedOut] = useState(false);
  const subtotal = getBagSubtotal(items);

  useEffect(() => {
    if (!open) setCheckedOut(false);
  }, [open]);

  return (
    <>
      <div
        className={`drawer-backdrop${open ? ' is-open' : ''}`}
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        className={`drawer${open ? ' is-open' : ''}`}
        aria-label="Your bag"
        aria-hidden={!open}
        data-testid="bag-drawer"
      >
        <div className="drawer-head">
          <h2 className="drawer-title">YOUR BAG</h2>
          <button
            type="button"
            className="drawer-close"
            aria-label="Close bag"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="drawer-empty">YOUR BAG IS EMPTY</div>
          ) : (
            <ul className="drawer-list">
              {items.map((item) => {
                const print = PRINTS[item.printId];
                if (!print) return null;
                const isRevealing = revealingKey === item.key && !reducedMotion;
                return (
                  <li
                    key={item.key}
                    className={`drawer-item${isRevealing ? ' is-entering' : ''}`}
                  >
                    <div className="drawer-thumb-wrap">
                      <CropThumbnail
                        printIndex={item.printId}
                        className="drawer-thumb"
                        ariaLabel={print.title}
                      />
                    </div>
                    <div className="drawer-item-info">
                      <div className="drawer-item-top">
                        <div>
                          <div className="drawer-item-title">{print.title}</div>
                          <div className="drawer-item-artist">{print.artist}</div>
                          <div className="drawer-item-size">{item.size}</div>
                        </div>
                        <div className="drawer-item-price">
                          ${(print.price * item.qty).toFixed(2)}
                        </div>
                      </div>
                      <div className="drawer-item-actions">
                        <div className="drawer-qty">
                          <button
                            type="button"
                            className="drawer-qty-btn"
                            aria-label={`Decrease quantity for ${print.title}`}
                            onClick={() => onUpdateQty(item.key, -1)}
                          >
                            −
                          </button>
                          <span className="drawer-qty-val">{item.qty}</span>
                          <button
                            type="button"
                            className="drawer-qty-btn"
                            aria-label={`Increase quantity for ${print.title}`}
                            onClick={() => onUpdateQty(item.key, 1)}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="drawer-trash"
                          aria-label={`Remove ${print.title}`}
                          onClick={() => onRemove(item.key)}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                            <path d="M9 6V4h6v2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="drawer-foot">
          <div className="drawer-subtotal">
            <span>Subtotal</span>
            <span data-testid="bag-subtotal">$ {subtotal.toFixed(2)}</span>
          </div>
          {checkedOut && items.length > 0 && (
            <p className="drawer-note" role="status">
              Order reserved in The Silk Room archive.
            </p>
          )}
          <button
            type="button"
            className="checkout-btn"
            disabled={items.length === 0}
            onClick={() => setCheckedOut(true)}
          >
            CHECKOUT →
          </button>
        </div>
      </aside>
    </>
  );
};
