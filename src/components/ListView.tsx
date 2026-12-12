import React from 'react';
import { PRINTS } from '../data/prints';
import { ScreenRect } from '../scene/SilkRoomScene';
import { CropThumbnail } from './CropThumbnail';

interface ListViewProps {
  open: boolean;
  onSelectPrint: (printId: number, sourceRect: ScreenRect) => void;
}

export const ListView: React.FC<ListViewProps> = ({ open, onSelectPrint }) => {
  const handleCardClick = (
    printId: number,
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    const thumb = e.currentTarget.querySelector('.card-thumb') as HTMLElement | null;
    const rect = (thumb ?? e.currentTarget).getBoundingClientRect();
    onSelectPrint(printId, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    });
  };

  return (
    <section
      id="list"
      className={`list-overlay${open ? ' is-open' : ''}`}
      aria-hidden={!open}
      data-testid="list-view"
    >
      <h1 className="list-heading">THE SILK ROOM — ALL PRINTS</h1>
      <div className="list-grid">
        {PRINTS.map((item) => (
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
    </section>
  );
};
