import React, { useState, useMemo } from 'react';
import {
  Search,
  ClipboardList,
} from 'lucide-react';
import type { EceShareItem, ThemeMode } from '../types';

interface EceSharePageProps {
  theme: ThemeMode;
  onSelectItem: (item: EceShareItem) => void;
  onOpenBorrowModal?: () => void;
  borrowFormUrl?: string;
  searchQuery?: string;
  items?: EceShareItem[];
}

function getItemStock(item: EceShareItem): {
  total: number;
  available: number;
  isAvailable: boolean;
} {
  const total = Math.max(1, item.quantity ?? 1);
  const available =
    typeof item.availableQuantity === 'number'
      ? Math.max(0, Math.min(total, item.availableQuantity))
      : item.status === 'available'
      ? total
      : 0;
  return {
    total,
    available,
    isAvailable: item.status === 'available' && available > 0,
  };
}

const EMPTY_ITEMS: EceShareItem[] = [];

export const EceSharePage: React.FC<EceSharePageProps> = ({
  theme: _theme,
  onSelectItem,
  onOpenBorrowModal,
  searchQuery: initialSearchQuery = '',
  items,
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);

  const sourceItems = items ?? EMPTY_ITEMS;

  // Filtered inventory items by name or asset code
  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sourceItems.filter((item) => {
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
      );
    });
  }, [searchTerm, sourceItems]);

  const availableCount = filteredItems.filter((i) => getItemStock(i).isAvailable).length;

  return (
    <div className="ece-share-page-container">
      {/* Top Badge Pill */}
      <div className="ece-share-header-center">
        <div className="ece-share-top-badge glass-card">
          <h1 className="share-badge-title">ECE-SHARE</h1>
          <p className="share-badge-sub">Borrow from our live inventory of laboratory apparatus &amp; kits</p>
        </div>
      </div>

      {/* Centered Requisition & Search Controls */}
      <div className="ece-share-top-grid">
        <div className="share-controls-col">
          {/* Borrow Request Action Pill */}
          <div className="share-control-group">
            <label className="share-field-label">EQUIPMENT REQUISITION</label>
            <button
              type="button"
              className="google-form-link-pill glass-card"
              onClick={() => onOpenBorrowModal?.()}
              title="Submit an ECE-Share Equipment Borrow Request"
            >
              <span className="form-link-text">REQUEST TO BORROW EQUIPMENT / KIT</span>
              <ClipboardList size={18} className="form-link-icon" />
            </button>
          </div>

          {/* Search Input Bar */}
          <div className="share-search-bar glass-card">
            <input
              type="text"
              className="share-search-input"
              placeholder="Search items by name or asset code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search inventory"
            />
            <Search size={18} className="share-search-icon" />
          </div>
        </div>
      </div>

      {/* Inventory Items Section */}
      <section className="share-items-section" aria-label="Available Inventory Items">
        <div className="share-items-heading-row">
          <h2 className="share-items-heading">
            AVAILABLE ITEMS ({availableCount} OF {filteredItems.length} READY)
          </h2>
        </div>

        <div className="share-items-grid">
          {filteredItems.map((item) => {
            const stock = getItemStock(item);
            const effectiveStatus =
              item.status === 'maintenance'
                ? 'maintenance'
                : stock.available > 0
                ? 'available'
                : 'borrowed';

            const statusLabel =
              effectiveStatus === 'maintenance'
                ? 'MAINTENANCE'
                : effectiveStatus === 'borrowed'
                ? stock.total > 1
                  ? `0 / ${stock.total} BORROWED`
                  : 'BORROWED'
                : stock.total > 1
                ? `${stock.available} / ${stock.total} AVAILABLE`
                : 'AVAILABLE';

            return (
              <div
                key={item.id}
                className={`share-item-card glass-card ${effectiveStatus}`}
                onClick={() => onSelectItem(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectItem(item);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`View ${item.name} (${statusLabel})`}
              >
                <div className="item-card-inner">
                  {/* Item Name */}
                  <h3 className="item-card-name">{item.name}</h3>

                  {/* Item Code */}
                  <div className="item-card-code">{item.code}</div>

                  {/* Live Stock & Availability Status Badge */}
                  <div className="item-status-row">
                    <span className="status-text">{statusLabel}</span>
                    <span className={`status-dot ${effectiveStatus}`} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="share-empty-state glass-card">
            {sourceItems.length === 0
              ? 'No laboratory apparatus or equipment has been listed in ECE-Share yet.'
              : 'No equipment or resources found matching your search.'}
          </div>
        )}
      </section>
    </div>
  );
};
