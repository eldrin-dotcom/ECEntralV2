import React, { useState, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  ClipboardList,
} from 'lucide-react';
import type { EceShareItem, DutyOfficer, ThemeMode } from '../types';
import { CURRENT_DUTY_OFFICER } from '../data/eceShareData';

interface EceSharePageProps {
  theme: ThemeMode;
  onSelectItem: (item: EceShareItem) => void;
  onOpenBorrowModal?: () => void;
  borrowFormUrl?: string;
  searchQuery?: string;
  items?: EceShareItem[];
  dutyOfficer?: DutyOfficer;
}

const DEFAULT_CATEGORIES = [
  'Development Boards',
  'Test & Measurement',
  'Tools & Soldering',
  'Sensors & Lab Kits',
  'Textbooks & References',
];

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
  dutyOfficer,
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  const activeOfficer = dutyOfficer || CURRENT_DUTY_OFFICER;
  const sourceItems = items ?? EMPTY_ITEMS;

  // Include both standard categories and any custom categories imported from Excel
  const categories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    sourceItems.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [sourceItems]);

  // Filtered inventory items
  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sourceItems.filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.location && item.location.toLowerCase().includes(q));
      const matchesCategory =
        selectedCategory === 'ALL' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, sourceItems]);

  const availableCount = filteredItems.filter((i) => getItemStock(i).isAvailable).length;

  return (
    <div className="ece-share-page-container">
      {/* ======================================================================
          TOP BADGE PILL (Matching Mockup ECE-SHARE)
          ====================================================================== */}
      <div className="ece-share-header-center">
        <div className="ece-share-top-badge glass-card">
          <h1 className="share-badge-title">ECE-SHARE</h1>
          <p className="share-badge-sub">Borrow from our live inventory of laboratory apparatus & kits</p>
        </div>
      </div>

      {/* ======================================================================
          CONTROLS & OFFICER STATUS SECTION (2-Column Grid on PC, Stacked on Mobile)
          ====================================================================== */}
      <div className="ece-share-top-grid">
        {/* Left Column: Borrow Request CTA, Search & Filter */}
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
              placeholder="Search items by name, code, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search inventory"
            />
            <Search size={18} className="share-search-icon" />
          </div>

          {/* Category Filter Dropdown */}
          <div className="share-dropdown-wrapper">
            <button
              type="button"
              className="share-category-btn glass-card"
              onClick={() => setIsCategoryOpen(!isCategoryOpen)}
              aria-expanded={isCategoryOpen}
            >
              <span>FILTER BY CATEGORY ({selectedCategory})</span>
              <ChevronDown
                size={18}
                style={{
                  transform: isCategoryOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s ease',
                }}
              />
            </button>

            {isCategoryOpen && (
              <div className="share-dropdown-menu glass-card">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`share-dropdown-item ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setIsCategoryOpen(false);
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Available Officer On Duty Card */}
        <div className="share-officer-col">
          <label className="share-field-label">AVAILABLE OFFICER</label>
          <div className="officer-duty-card glass-card">
            <div className="officer-info-row">
              <span className="officer-label">DATE:</span>
              <span className="officer-val">{activeOfficer.dutyDate}</span>
            </div>
            <div className="officer-info-row">
              <span className="officer-label">OFFICER:</span>
              <span className="officer-val highlight">{activeOfficer.name}</span>
            </div>
            <div className="officer-info-row">
              <span className="officer-label">YEAR LEVEL:</span>
              <span className="officer-val">{activeOfficer.yearLevel}</span>
            </div>
            <div className="officer-info-row">
              <span className="officer-label">STATION:</span>
              <span className="officer-val sub">{activeOfficer.location}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================================
          INVENTORY ITEMS SECTION (Matching Mockup Card Grid)
          ====================================================================== */}
      <section className="share-items-section" aria-label="Available Inventory Items">
        <div className="share-items-heading-row">
          <h2 className="share-items-heading">
            AVAILABLE ITEMS ({availableCount} OF {filteredItems.length} READY)
          </h2>
        </div>

        {/* Item Cards Grid */}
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

                  {/* Category */}
                  <div className="item-card-category">{item.category}</div>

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
              : 'No equipment or resources found matching your current filter.'}
          </div>
        )}
      </section>
    </div>
  );
};
