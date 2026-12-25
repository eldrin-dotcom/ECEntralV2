import React, { useState, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import type { EceShareItem, DutyOfficer, ThemeMode } from '../types';
import { INITIAL_ECE_SHARE_ITEMS, CURRENT_DUTY_OFFICER } from '../data/eceShareData';

interface EceSharePageProps {
  theme: ThemeMode;
  onSelectItem: (item: EceShareItem) => void;
  onOpenBorrowModal?: () => void;
  borrowFormUrl?: string;
  searchQuery?: string;
  items?: EceShareItem[];
  dutyOfficer?: DutyOfficer;
}

const CATEGORIES = [
  'ALL',
  'Development Boards',
  'Test & Measurement',
  'Tools & Soldering',
  'Sensors & Lab Kits',
  'Textbooks & References',
];

export const EceSharePage: React.FC<EceSharePageProps> = ({
  theme: _theme,
  onSelectItem,
  onOpenBorrowModal,
  borrowFormUrl,
  searchQuery: initialSearchQuery = '',
  items,
  dutyOfficer,
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  const activeOfficer = dutyOfficer || CURRENT_DUTY_OFFICER;
  const sourceItems = items && items.length > 0 ? items : INITIAL_ECE_SHARE_ITEMS;

  const handleOpenBorrowForm = () => {
    const trimmed = borrowFormUrl?.trim();
    const isConfiguredUrl =
      Boolean(trimmed) &&
      /^https?:\/\//i.test(trimmed!) &&
      !/^https?:\/\/(forms\.gle|docs\.google\.com\/forms)\/?$/i.test(trimmed!);

    if (isConfiguredUrl && trimmed) {
      window.open(trimmed, '_blank', 'noopener,noreferrer');
      return;
    }
    onOpenBorrowModal?.();
  };

  // Filtered inventory items
  const filteredItems = useMemo(() => {
    return sourceItems.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === 'ALL' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, sourceItems]);

  const availableCount = filteredItems.filter((i) => i.status === 'available').length;

  return (
    <div className="ece-share-page-container">
      {/* ======================================================================
          TOP BADGE PILL (Matching Mockup ECE-SHARE)
          ====================================================================== */}
      <div className="ece-share-header-center">
        <div className="ece-share-top-badge glass-card">
          <h1 className="share-badge-title">ECE-SHARE</h1>
          <p className="share-badge-sub">Borrow from our inventory of educational resources</p>
        </div>
      </div>

      {/* ======================================================================
          CONTROLS & OFFICER STATUS SECTION (2-Column Grid on PC, Stacked on Mobile)
          ====================================================================== */}
      <div className="ece-share-top-grid">
        {/* Left Column: Form Link, Search & Filter */}
        <div className="share-controls-col">
          {/* Google Forms Link Pill */}
          <div className="share-control-group">
            <label className="share-field-label">GOOGLE FORMS LINK</label>
            <button
              type="button"
              className="google-form-link-pill glass-card"
              onClick={handleOpenBorrowForm}
              title="Open Official Borrowing Request Google Form"
            >
              <span className="form-link-text">REQUEST TO BORROW EQUIPMENT / KIT</span>
              <ExternalLink size={18} className="form-link-icon" />
            </button>
          </div>

          {/* Search Input Bar */}
          <div className="share-search-bar glass-card">
            <input
              type="text"
              className="share-search-input"
              placeholder="Search items by name or code..."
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
                {CATEGORIES.map((cat) => (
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
        {/* Section Heading matching mockup: AVAILABLE ITEM (XX ITEMS) */}
        <div className="share-items-heading-row">
          <h2 className="share-items-heading">
            AVAILABLE ITEM ({availableCount} ITEMS)
          </h2>
        </div>

        {/* Item Cards Grid (4 columns on PC, 3 on tablet, 2 on small mobile) */}
        <div className="share-items-grid">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`share-item-card glass-card ${item.status}`}
              onClick={() => onSelectItem(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectItem(item);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`View ${item.name}`}
            >
              <div className="item-card-inner">
                {/* Item Name */}
                <h3 className="item-card-name">{item.name}</h3>

                {/* Item Code */}
                <div className="item-card-code">{item.code}</div>

                {/* Category */}
                <div className="item-card-category">{item.category}</div>

                {/* Availability Status Badge */}
                <div className="item-status-row">
                  <span className="status-text">
                    {item.status === 'available'
                      ? 'AVAILABLE'
                      : item.status === 'maintenance'
                      ? 'MAINTENANCE'
                      : 'BORROWED'}
                  </span>
                  <span className={`status-dot ${item.status}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="share-empty-state glass-card">
            No equipment or resources found matching your current filter.
          </div>
        )}
      </section>
    </div>
  );
};
