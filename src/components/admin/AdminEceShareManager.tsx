import React, { useState, useMemo } from 'react';
import {
  Wrench,
  Plus,
  Minus,
  Search,
  AlertCircle,
  Clock,
  MapPin,
  UserCheck,
  Edit2,
  Trash2,
  Save,
  X,
  Upload,
  Download,
  FileSpreadsheet,
  Cpu,
  CheckCircle2,
  RotateCcw,
  ClipboardList,
  UserPlus,
  Zap,
} from 'lucide-react';
import type { EceShareItem, EceShareLoan, DutyOfficer, ItemStatus } from '../../types';
import type { BulkImportSummary, SubmitBorrowRequestInput } from '../../services/api';
import { uploadMedia } from '../../lib/supabase';
import {
  parseEquipmentSpreadsheet,
  exportInventoryToExcel,
  exportInventoryToCsv,
  exportLoansToExcel,
  downloadInventoryTemplate,
  STANDARD_CATEGORIES,
  type SpreadsheetParseResult,
} from '../../lib/eceShareSpreadsheet';

interface AdminEceShareManagerProps {
  items: EceShareItem[];
  loans: EceShareLoan[];
  loansTableMissing?: boolean;
  dutyOfficer: DutyOfficer;
  onCreateItem: (data: Partial<EceShareItem>) => Promise<EceShareItem>;
  onUpdateItem: (id: string, data: Partial<EceShareItem>) => Promise<EceShareItem>;
  onToggleStatus: (id: string, status: ItemStatus) => Promise<EceShareItem>;
  onAdjustStock: (id: string, delta: number) => Promise<EceShareItem>;
  onBulkImport: (rows: Array<Partial<EceShareItem>>) => Promise<BulkImportSummary>;
  onDeleteItem: (id: string) => Promise<void>;
  onUpdateDutyOfficer: (officer: DutyOfficer) => Promise<DutyOfficer>;
  onApproveLoan: (loanId: string) => Promise<void>;
  onMarkLoanReturned: (loanId: string) => Promise<void>;
  onRejectLoan: (loanId: string) => Promise<void>;
  onCreateDirectLoan: (input: SubmitBorrowRequestInput) => Promise<void>;
  onDeleteLoan: (loanId: string) => Promise<void>;
  isOpenCreateModal: boolean;
  onOpenCreateModal: () => void;
  onCloseCreateModal: () => void;
  onSelectItemPreview?: (item: EceShareItem) => void;
}

function getStockCounts(item: EceShareItem) {
  const total = Math.max(1, item.quantity ?? 1);
  const available =
    typeof item.availableQuantity === 'number'
      ? Math.max(0, Math.min(total, item.availableQuantity))
      : item.status === 'available'
      ? total
      : 0;
  return { total, available };
}

function getDefaultReturnDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

export const AdminEceShareManager: React.FC<AdminEceShareManagerProps> = ({
  items,
  loans,
  loansTableMissing = false,
  dutyOfficer,
  onCreateItem,
  onUpdateItem,
  onToggleStatus,
  onAdjustStock,
  onBulkImport,
  onDeleteItem,
  onUpdateDutyOfficer,
  onApproveLoan,
  onMarkLoanReturned,
  onRejectLoan,
  onCreateDirectLoan,
  onDeleteLoan,
  isOpenCreateModal,
  onOpenCreateModal,
  onCloseCreateModal,
  onSelectItemPreview,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'inventory' | 'loans'>('inventory');
  const [loanFilter, setLoanFilter] = useState<'pending' | 'borrowed' | 'history'>('pending');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ItemStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [editingItem, setEditingItem] = useState<EceShareItem | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [busyLoanId, setBusyLoanId] = useState<string | null>(null);
  const [busyStockId, setBusyStockId] = useState<string | null>(null);

  // Quick-Add Inline Bar State (Zero-modal rapid inventory entry)
  const [quickAdd, setQuickAdd] = useState({
    code: '',
    name: '',
    category: 'Development Boards',
    quantity: 1,
    location: 'ECE Laboratory',
  });
  const [isQuickAdding, setIsQuickAdding] = useState(false);

  // Excel / CSV Import Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importFileName, setImportFileName] = useState('');
  const [importPreview, setImportPreview] = useState<SpreadsheetParseResult | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Walk-In Direct Borrow Modal State
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false);
  const [walkInForm, setWalkInForm] = useState({
    itemId: '',
    borrowerName: '',
    studentNumber: '',
    borrowerEmail: '',
    quantity: 1,
    expectedReturnDate: getDefaultReturnDate(),
    purpose: '',
  });

  // Duty Officer Inline Edit State (derived from live prop until edited)
  const [isEditingDuty, setIsEditingDuty] = useState(false);
  const [dutyDraft, setDutyDraft] = useState<DutyOfficer | null>(null);
  const dutyData = dutyDraft ?? dutyOfficer;
  const setDutyData = (updater: (prev: DutyOfficer) => DutyOfficer) => {
    setDutyDraft((prev) => updater(prev ?? dutyOfficer));
  };
  const [isDutySaving, setIsDutySaving] = useState(false);

  // Full Create/Edit Modal Form State
  const [formData, setFormData] = useState<{
    name: string;
    code: string;
    category: string;
    status: ItemStatus;
    description: string;
    quantity: number;
    availableQuantity: number;
    specsText: string;
    location: string;
    imageUrl: string;
  }>({
    name: '',
    code: '',
    category: 'Development Boards',
    status: 'available',
    description: '',
    quantity: 1,
    availableQuantity: 1,
    specsText: '',
    location: 'Cabinet A - Shelf 1',
    imageUrl: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      category: 'Development Boards',
      status: 'available',
      description: '',
      quantity: 1,
      availableQuantity: 1,
      specsText: '',
      location: 'Cabinet A - Shelf 1',
      imageUrl: '',
    });
    setEditingItem(null);
    setActionError(null);
  };

  const handleStartEdit = (item: EceShareItem) => {
    const stock = getStockCounts(item);
    setEditingItem(item);
    setFormData({
      name: item.name,
      code: item.code,
      category: item.category,
      status: item.status,
      description: item.description || '',
      quantity: stock.total,
      availableQuantity: stock.available,
      specsText: (item.specs || []).join('\n'),
      location: item.location || '',
      imageUrl: item.imageUrl || '',
    });
    onOpenCreateModal();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { url, error } = await uploadMedia(file, 'eceshare');
      if (error) {
        setActionError(error);
      } else {
        setFormData((prev) => ({ ...prev, imageUrl: url }));
      }
    } catch (err: any) {
      setActionError(err.message || 'Failed to upload item photo');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) {
      setActionError('Item Name and Asset Code are required.');
      return;
    }

    setIsSubmitting(true);
    setActionError(null);

    const specs = formData.specsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const totalQty = Math.max(1, Number(formData.quantity) || 1);
    const availQty = Math.max(0, Math.min(totalQty, Number(formData.availableQuantity)));

    const payload: Partial<EceShareItem> = {
      name: formData.name.trim(),
      code: formData.code.trim().toUpperCase(),
      category: formData.category,
      status: formData.status,
      description: formData.description.trim(),
      quantity: totalQty,
      availableQuantity: availQty,
      specs,
      location: formData.location.trim(),
      imageUrl: formData.imageUrl.trim() || undefined,
    };

    try {
      if (editingItem) {
        await onUpdateItem(editingItem.id, payload);
      } else {
        await onCreateItem(payload);
      }
      resetForm();
      onCloseCreateModal();
    } catch (err: any) {
      setActionError(err.message || 'Failed to save inventory item');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Rapid Quick-Add Inline Submit
  const handleQuickAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAdd.name.trim() || !quickAdd.code.trim()) {
      setActionError('Quick-Add requires both Asset Code and Equipment Name.');
      return;
    }
    setIsQuickAdding(true);
    setActionError(null);
    const qty = Math.max(1, Number(quickAdd.quantity) || 1);
    try {
      await onCreateItem({
        code: quickAdd.code.trim().toUpperCase(),
        name: quickAdd.name.trim(),
        category: quickAdd.category,
        quantity: qty,
        availableQuantity: qty,
        status: 'available',
        location: quickAdd.location.trim() || 'ECE Laboratory',
      });
      setQuickAdd((p) => ({ ...p, code: '', name: '', quantity: 1 }));
    } catch (err: any) {
      setActionError(err.message || 'Quick-Add failed.');
    } finally {
      setIsQuickAdding(false);
    }
  };

  // Spreadsheet File Picker Handler
  const handleSpreadsheetSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportPreview(null);
    setImportFileName(file.name);

    try {
      const parsed = await parseEquipmentSpreadsheet(file);
      if (parsed.rows.length === 0) {
        setImportError('No valid equipment rows were found in this file.');
      } else {
        setImportPreview(parsed);
      }
    } catch (err: any) {
      setImportError(err?.message || 'Failed to read spreadsheet file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmImport = async () => {
    if (!importPreview || importPreview.rows.length === 0) return;
    setIsImporting(true);
    setImportError(null);
    try {
      await onBulkImport(
        importPreview.rows.map((r) => ({
          name: r.name,
          code: r.code,
          category: r.category,
          quantity: r.quantity,
          availableQuantity: r.availableQuantity,
          status: r.status,
          location: r.location,
          description: r.description,
          specs: r.specs,
        }))
      );
      setIsImportModalOpen(false);
      setImportPreview(null);
      setImportFileName('');
    } catch (err: any) {
      setImportError(err?.message || 'Bulk import failed.');
    } finally {
      setIsImporting(false);
    }
  };

  // Inline Stock Adjust (+/-)
  const handleStockStep = async (item: EceShareItem, delta: number) => {
    setBusyStockId(item.id);
    setActionError(null);
    try {
      await onAdjustStock(item.id, delta);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to adjust available stock.');
    } finally {
      setBusyStockId(null);
    }
  };

  // Loan Desk Handlers
  const handleLoanAction = async (
    loanId: string,
    action: () => Promise<void>
  ) => {
    setBusyLoanId(loanId);
    setActionError(null);
    try {
      await action();
    } catch (err: any) {
      setActionError(err?.message || 'Failed to update borrow record.');
    } finally {
      setBusyLoanId(null);
    }
  };

  const availableForWalkIn = useMemo(
    () =>
      items.filter((i) => {
        const s = getStockCounts(i);
        return i.status !== 'maintenance' && s.available > 0;
      }),
    [items]
  );

  const selectedWalkInItem = useMemo(
    () =>
      availableForWalkIn.find((i) => i.id === walkInForm.itemId) || availableForWalkIn[0] || null,
    [availableForWalkIn, walkInForm.itemId]
  );

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWalkInItem) {
      setActionError('No available equipment item selected.');
      return;
    }
    setIsSubmitting(true);
    setActionError(null);
    try {
      await onCreateDirectLoan({
        itemId: selectedWalkInItem.id,
        itemName: selectedWalkInItem.name,
        itemCode: selectedWalkInItem.code,
        borrowerName: walkInForm.borrowerName,
        studentNumber: walkInForm.studentNumber,
        borrowerEmail: walkInForm.borrowerEmail,
        quantity: walkInForm.quantity,
        expectedReturnDate: walkInForm.expectedReturnDate,
        purpose: walkInForm.purpose,
      });
      setIsWalkInModalOpen(false);
      setWalkInForm({
        itemId: '',
        borrowerName: '',
        studentNumber: '',
        borrowerEmail: '',
        quantity: 1,
        expectedReturnDate: getDefaultReturnDate(),
        purpose: '',
      });
      setLoanFilter('borrowed');
    } catch (err: any) {
      setActionError(err?.message || 'Failed to log walk-in borrow.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setIsSubmitting(true);
    try {
      await onDeleteItem(id);
      setIsDeletingId(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to delete item');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDutyOfficer = async () => {
    setIsDutySaving(true);
    try {
      await onUpdateDutyOfficer(dutyData);
      setDutyDraft(null);
      setIsEditingDuty(false);
    } catch (err: any) {
      setActionError(err.message || 'Failed to update custodian schedule');
    } finally {
      setIsDutySaving(false);
    }
  };

  // Inventory Metrics
  const totalItems = items.length;
  const availableItems = items.filter((i) => i.status === 'available' && getStockCounts(i).available > 0).length;
  const borrowedItems = items.filter((i) => i.status === 'borrowed' || (i.status !== 'maintenance' && getStockCounts(i).available === 0)).length;
  const maintenanceItems = items.filter((i) => i.status === 'maintenance').length;

  // Loan Metrics
  const pendingLoans = useMemo(() => loans.filter((l) => l.status === 'pending'), [loans]);
  const activeLoans = useMemo(() => loans.filter((l) => l.status === 'borrowed'), [loans]);
  const historyLoans = useMemo(
    () => loans.filter((l) => l.status === 'returned' || l.status === 'rejected'),
    [loans]
  );

  const visibleLoans =
    loanFilter === 'pending'
      ? pendingLoans
      : loanFilter === 'borrowed'
      ? activeLoans
      : historyLoans;

  const categories = useMemo(() => {
    const set = new Set<string>(STANDARD_CATEGORIES);
    items.forEach((i) => {
      if (i.category) set.add(i.category);
    });
    return Array.from(set);
  }, [items]);

  // Filtered Inventory List
  const filteredItems = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return items.filter((i) => {
      const matchesSearch =
        i.name.toLowerCase().includes(q) ||
        i.code.toLowerCase().includes(q) ||
        (i.location && i.location.toLowerCase().includes(q)) ||
        (i.description && i.description.toLowerCase().includes(q));

      if (!matchesSearch) return false;
      if (statusFilter !== 'ALL' && i.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && i.category !== categoryFilter) return false;
      return true;
    });
  }, [items, searchTerm, statusFilter, categoryFilter]);

  return (
    <div className="admin-manager-container">
      {/* Top Header */}
      <div className="admin-manager-header glass-card">
        <div className="manager-title-group">
          <div className="manager-icon-wrapper" style={{ color: '#ffd54f' }}>
            <Wrench size={26} />
          </div>
          <div>
            <h2 className="manager-heading">ECE-Share Inventory & Borrow Desk</h2>
            <p className="manager-subheading">
              Auto-synced stock tracking, student borrow/return desk, and 1-click Excel/CSV import & export
            </p>
          </div>
        </div>

        <div className="manager-header-actions">
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            onClick={() => {
              setImportError(null);
              setImportPreview(null);
              setImportFileName('');
              setIsImportModalOpen(true);
            }}
          >
            <FileSpreadsheet size={16} />
            <span>Import Excel / CSV</span>
          </button>

          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            onClick={() => exportInventoryToExcel(items)}
            title="Export current inventory to .xlsx"
          >
            <Download size={16} />
            <span>Export Excel</span>
          </button>

          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={() => {
              resetForm();
              onOpenCreateModal();
            }}
          >
            <Plus size={18} />
            <span>Add Equipment</span>
          </button>
        </div>
      </div>

      {/* Global Error Callout */}
      {actionError && !isOpenCreateModal && !isImportModalOpen && !isWalkInModalOpen && (
        <div className="admin-form-error-banner">
          <AlertCircle size={16} />
          <span>{actionError}</span>
          <button
            type="button"
            className="clear-btn"
            style={{ marginLeft: 'auto' }}
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Duty Custodian Schedule Banner */}
      <div className="admin-duty-banner glass-card">
        <div className="duty-banner-left">
          <div className="duty-icon-badge">
            <UserCheck size={24} style={{ color: '#4fc3f7' }} />
          </div>
          <div className="duty-info-content">
            <div className="duty-tag">ACTIVE LABORATORY CUSTODIAN</div>
            {!isEditingDuty ? (
              <>
                <h4 className="duty-officer-name">{dutyData.name}</h4>
                <div className="duty-meta-row">
                  <span>
                    <Clock size={13} /> {dutyData.hours} ({dutyData.dutyDate})
                  </span>
                  <span>
                    <MapPin size={13} /> {dutyData.location}
                  </span>
                </div>
              </>
            ) : (
              <div className="duty-edit-grid">
                <input
                  type="text"
                  placeholder="Officer Name"
                  value={dutyData.name}
                  onChange={(e) => setDutyData((p) => ({ ...p, name: e.target.value }))}
                  className="admin-input-compact"
                />
                <input
                  type="text"
                  placeholder="Role / Title"
                  value={dutyData.role}
                  onChange={(e) => setDutyData((p) => ({ ...p, role: e.target.value }))}
                  className="admin-input-compact"
                />
                <input
                  type="text"
                  placeholder="Hours (e.g. 8:30 AM - 5:00 PM)"
                  value={dutyData.hours}
                  onChange={(e) => setDutyData((p) => ({ ...p, hours: e.target.value }))}
                  className="admin-input-compact"
                />
                <input
                  type="text"
                  placeholder="Location (e.g. Room 302, ECE Lab)"
                  value={dutyData.location}
                  onChange={(e) => setDutyData((p) => ({ ...p, location: e.target.value }))}
                  className="admin-input-compact"
                />
              </div>
            )}
          </div>
        </div>

        <div className="duty-banner-actions">
          {!isEditingDuty ? (
            <button
              type="button"
              className="admin-btn admin-btn-secondary"
              onClick={() => setIsEditingDuty(true)}
            >
              <Edit2 size={15} />
              <span>Update Schedule</span>
            </button>
          ) : (
            <div className="duty-btn-group">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => {
                  setDutyDraft(null);
                  setIsEditingDuty(false);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={handleSaveDutyOfficer}
                disabled={isDutySaving}
              >
                <Save size={15} />
                <span>{isDutySaving ? 'Saving...' : 'Save Schedule'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Primary Module Tabs: Inventory Catalog vs Borrow & Return Desk */}
      <div className="admin-subtab-bar glass-card">
        <button
          type="button"
          className={`admin-subtab-btn ${activeSubTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('inventory')}
        >
          <Cpu size={16} />
          <span>Inventory Catalog</span>
          <span className="subtab-pill">{totalItems}</span>
        </button>

        <button
          type="button"
          className={`admin-subtab-btn ${activeSubTab === 'loans' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('loans')}
        >
          <ClipboardList size={16} />
          <span>Borrow & Return Desk</span>
          {pendingLoans.length > 0 && (
            <span className="subtab-pill warn">{pendingLoans.length} Pending</span>
          )}
          {activeLoans.length > 0 && (
            <span className="subtab-pill info">{activeLoans.length} Active</span>
          )}
        </button>
      </div>

      {/* =====================================================================
          TAB 1: INVENTORY CATALOG (Quick-Add + Live Stock Steppers + Table)
          ===================================================================== */}
      {activeSubTab === 'inventory' && (
        <>
          {/* Metrics Row */}
          <div className="admin-metrics-mini-grid">
            <div className="metric-mini-card glass-card">
              <span className="metric-mini-label">Total Apparatus</span>
              <span className="metric-mini-val">{totalItems}</span>
            </div>
            <div className="metric-mini-card glass-card">
              <span className="metric-mini-label">Ready to Borrow</span>
              <span className="metric-mini-val" style={{ color: '#81c784' }}>
                {availableItems}
              </span>
            </div>
            <div className="metric-mini-card glass-card">
              <span className="metric-mini-label">All Units Borrowed</span>
              <span className="metric-mini-val" style={{ color: '#ffb74d' }}>
                {borrowedItems}
              </span>
            </div>
            <div className="metric-mini-card glass-card">
              <span className="metric-mini-label">Under Maintenance</span>
              <span className="metric-mini-val" style={{ color: '#e57373' }}>
                {maintenanceItems}
              </span>
            </div>
          </div>

          {/* Inline Quick-Add Bar */}
          <form onSubmit={handleQuickAddSubmit} className="eceshare-quickadd-bar glass-card">
            <div className="quickadd-label">
              <Zap size={15} style={{ color: '#4fc3f7' }} />
              <span>Quick Add:</span>
            </div>
            <input
              type="text"
              placeholder="Asset Code (e.g. ARD-05)"
              value={quickAdd.code}
              onChange={(e) => setQuickAdd((p) => ({ ...p, code: e.target.value }))}
              className="admin-input-compact"
              required
            />
            <input
              type="text"
              placeholder="Equipment / Apparatus Name"
              value={quickAdd.name}
              onChange={(e) => setQuickAdd((p) => ({ ...p, name: e.target.value }))}
              className="admin-input-compact quickadd-name-input"
              required
            />
            <select
              value={quickAdd.category}
              onChange={(e) => setQuickAdd((p) => ({ ...p, category: e.target.value }))}
              className="admin-input-compact"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={999}
              title="Quantity"
              value={quickAdd.quantity}
              onChange={(e) =>
                setQuickAdd((p) => ({ ...p, quantity: Math.max(1, parseInt(e.target.value, 10) || 1) }))
              }
              className="admin-input-compact quickadd-qty-input"
            />
            <input
              type="text"
              placeholder="Location"
              value={quickAdd.location}
              onChange={(e) => setQuickAdd((p) => ({ ...p, location: e.target.value }))}
              className="admin-input-compact"
            />
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={isQuickAdding}
              style={{ whiteSpace: 'nowrap' }}
            >
              <Plus size={15} />
              <span>{isQuickAdding ? 'Adding...' : 'Quick Add'}</span>
            </button>
          </form>

          {/* Toolbar */}
          <div className="admin-toolbar glass-card">
            <div className="admin-search-box">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Search equipment by name, code, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button type="button" className="clear-btn" onClick={() => setSearchTerm('')}>
                  <X size={14} />
                </button>
              )}
            </div>

            <select
              className="admin-input-compact"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="admin-filter-tabs">
              <button
                type="button"
                className={`filter-tab ${statusFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setStatusFilter('ALL')}
              >
                All ({totalItems})
              </button>
              <button
                type="button"
                className={`filter-tab ${statusFilter === 'available' ? 'active' : ''}`}
                onClick={() => setStatusFilter('available')}
              >
                Available ({availableItems})
              </button>
              <button
                type="button"
                className={`filter-tab ${statusFilter === 'borrowed' ? 'active' : ''}`}
                onClick={() => setStatusFilter('borrowed')}
              >
                Borrowed ({borrowedItems})
              </button>
              <button
                type="button"
                className={`filter-tab ${statusFilter === 'maintenance' ? 'active' : ''}`}
                onClick={() => setStatusFilter('maintenance')}
              >
                Maintenance ({maintenanceItems})
              </button>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="admin-content-table-wrapper glass-card">
            {filteredItems.length === 0 ? (
              <div className="admin-empty-state">
                <Cpu size={48} className="empty-icon" />
                <h3>No apparatus items found</h3>
                <p>Use Quick Add above, Import an Excel/CSV file, or click Add Equipment.</p>
              </div>
            ) : (
              <div className="admin-table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Availability</th>
                      <th>Asset Code</th>
                      <th>Apparatus Name & Category</th>
                      <th>Live Stock (Avail / Total)</th>
                      <th>Lab Location</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => {
                      const stock = getStockCounts(item);
                      const isStepping = busyStockId === item.id;
                      return (
                        <tr key={item.id}>
                          <td>
                            <select
                              className={`status-select status-${item.status}`}
                              value={item.status}
                              onChange={(e) => onToggleStatus(item.id, e.target.value as ItemStatus)}
                            >
                              <option value="available">Available</option>
                              <option value="borrowed">Borrowed</option>
                              <option value="maintenance">Maintenance</option>
                            </select>
                          </td>
                          <td>
                            <span className="code-badge">{item.code}</span>
                          </td>
                          <td>
                            <div className="table-title-cell">
                              <span className="table-primary-title">{item.name}</span>
                              <span className="table-secondary-meta">{item.category}</span>
                            </div>
                          </td>
                          <td>
                            <div className="stock-stepper-cell">
                              <button
                                type="button"
                                className="stock-step-btn"
                                title="Decrease available units by 1"
                                disabled={isStepping || stock.available <= 0}
                                onClick={() => handleStockStep(item, -1)}
                                aria-label={`Decrease available stock for ${item.name}`}
                              >
                                <Minus size={12} />
                              </button>
                              <span
                                className={`stock-count ${
                                  stock.available === 0 ? 'depleted' : ''
                                }`}
                              >
                                {stock.available} / {stock.total}
                              </span>
                              <button
                                type="button"
                                className="stock-step-btn"
                                title="Increase available units by 1"
                                disabled={isStepping || stock.available >= stock.total}
                                onClick={() => handleStockStep(item, 1)}
                                aria-label={`Increase available stock for ${item.name}`}
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          </td>
                          <td>
                            <span className="table-secondary-meta">
                              <MapPin size={12} /> {item.location || 'ECE Laboratory'}
                            </span>
                          </td>
                          <td>
                            <div className="table-actions-cell">
                              {onSelectItemPreview && (
                                <button
                                  type="button"
                                  className="action-icon-btn"
                                  title="Preview Details"
                                  onClick={() => onSelectItemPreview(item)}
                                >
                                  <Wrench size={16} />
                                </button>
                              )}
                              <button
                                type="button"
                                className="action-icon-btn"
                                title="Edit Item"
                                onClick={() => handleStartEdit(item)}
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                type="button"
                                className="action-icon-btn delete-action"
                                title="Delete Item"
                                onClick={() => setIsDeletingId(item.id)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* =====================================================================
          TAB 2: BORROW & RETURN DESK (Auto-updates public inventory!)
          ===================================================================== */}
      {activeSubTab === 'loans' && (
        <>
          {loansTableMissing && (
            <div className="admin-form-error-banner" style={{ borderColor: 'rgba(255, 193, 7, 0.55)' }}>
              <AlertCircle size={18} style={{ color: '#ffd54f' }} />
              <span>
                <strong>One-time SQL Setup Required:</strong> Run{' '}
                <code>supabase/migrations/20261225_eceshare_loans_and_stock.sql</code> in your
                Supabase SQL Editor to activate the Borrow &amp; Return Ledger and live unit stock
                tracking.
              </span>
            </div>
          )}

          {/* Loan Desk Toolbar */}
          <div className="admin-toolbar glass-card">
            <div className="admin-filter-tabs">
              <button
                type="button"
                className={`filter-tab ${loanFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setLoanFilter('pending')}
              >
                Pending Requests ({pendingLoans.length})
              </button>
              <button
                type="button"
                className={`filter-tab ${loanFilter === 'borrowed' ? 'active' : ''}`}
                onClick={() => setLoanFilter('borrowed')}
              >
                Currently Borrowed ({activeLoans.length})
              </button>
              <button
                type="button"
                className={`filter-tab ${loanFilter === 'history' ? 'active' : ''}`}
                onClick={() => setLoanFilter('history')}
              >
                Returned / History ({historyLoans.length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => exportLoansToExcel(loans)}
                disabled={loans.length === 0}
              >
                <Download size={15} />
                <span>Export Loan Log</span>
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                disabled={availableForWalkIn.length === 0 || loansTableMissing}
                onClick={() => {
                  setActionError(null);
                  setIsWalkInModalOpen(true);
                }}
              >
                <UserPlus size={16} />
                <span>Log Walk-In Borrow</span>
              </button>
            </div>
          </div>

          {/* Loans List */}
          <div className="admin-content-table-wrapper glass-card">
            {visibleLoans.length === 0 ? (
              <div className="admin-empty-state">
                <ClipboardList size={44} className="empty-icon" />
                <h3>
                  {loanFilter === 'pending'
                    ? 'No pending student borrow requests'
                    : loanFilter === 'borrowed'
                    ? 'No apparatus currently loaned out'
                    : 'No returned or archived loans yet'}
                </h3>
                <p>
                  {loanFilter === 'pending'
                    ? 'When students submit a borrow request from the public ECE-Share page, it will appear here for 1-click approval.'
                    : loanFilter === 'borrowed'
                    ? 'Approve a pending request or click "Log Walk-In Borrow" to release equipment and auto-update live stock.'
                    : 'Completed returns and declined requests will appear here for audit tracking.'}
                </p>
              </div>
            ) : (
              <div className="loan-cards-list">
                {visibleLoans.map((loan) => {
                  const isBusy = busyLoanId === loan.id;
                  return (
                    <div key={loan.id} className={`loan-desk-card loan-status-${loan.status}`}>
                      <div className="loan-desk-main">
                        <div className="loan-desk-top-row">
                          <span className="code-badge">{loan.itemCode}</span>
                          <span className={`loan-status-pill ${loan.status}`}>
                            {loan.status === 'pending'
                              ? 'Pending Approval'
                              : loan.status === 'borrowed'
                              ? 'Out on Loan'
                              : loan.status === 'returned'
                              ? 'Returned'
                              : 'Declined'}
                          </span>
                          <span className="loan-qty-badge">Qty: {loan.quantity}</span>
                        </div>

                        <h4 className="loan-item-title">{loan.itemName}</h4>

                        <div className="loan-meta-grid">
                          <span>
                            <strong>Borrower:</strong> {loan.borrowerName} ({loan.studentNumber})
                          </span>
                          {loan.borrowerEmail && (
                            <span>
                              <strong>Contact:</strong> {loan.borrowerEmail}
                            </span>
                          )}
                          {loan.expectedReturnDate && (
                            <span>
                              <strong>Due:</strong> {loan.expectedReturnDate}
                            </span>
                          )}
                          {loan.purpose && (
                            <span>
                              <strong>Purpose:</strong> {loan.purpose}
                            </span>
                          )}
                        </div>

                        <div className="loan-timestamps">
                          <span>Requested: {new Date(loan.createdAt).toLocaleString()}</span>
                          {loan.borrowedAt && (
                            <span>
                              • Released: {new Date(loan.borrowedAt).toLocaleString()}
                              {loan.approvedBy ? ` by ${loan.approvedBy}` : ''}
                            </span>
                          )}
                          {loan.returnedAt && (
                            <span>• Returned: {new Date(loan.returnedAt).toLocaleString()}</span>
                          )}
                        </div>
                      </div>

                      <div className="loan-desk-actions">
                        {loan.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="admin-btn admin-btn-primary"
                              disabled={isBusy}
                              onClick={() =>
                                handleLoanAction(loan.id, () => onApproveLoan(loan.id))
                              }
                            >
                              <CheckCircle2 size={15} />
                              <span>{isBusy ? 'Updating...' : 'Approve & Release'}</span>
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn-secondary"
                              disabled={isBusy}
                              onClick={() =>
                                handleLoanAction(loan.id, () => onRejectLoan(loan.id))
                              }
                            >
                              Decline
                            </button>
                          </>
                        )}

                        {loan.status === 'borrowed' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn-primary"
                            disabled={isBusy}
                            onClick={() =>
                              handleLoanAction(loan.id, () => onMarkLoanReturned(loan.id))
                            }
                          >
                            <RotateCcw size={15} />
                            <span>{isBusy ? 'Restoring Stock...' : 'Mark Returned'}</span>
                          </button>
                        )}

                        {(loan.status === 'returned' || loan.status === 'rejected') && (
                          <button
                            type="button"
                            className="action-icon-btn delete-action"
                            title="Delete history entry"
                            disabled={isBusy}
                            onClick={() =>
                              handleLoanAction(loan.id, () => onDeleteLoan(loan.id))
                            }
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* =====================================================================
          IMPORT EXCEL / CSV MODAL
          ===================================================================== */}
      {isImportModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsImportModalOpen(false)}>
          <div
            className="admin-modal-box glass-card report-form-modal import-spreadsheet-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title-group">
                <FileSpreadsheet size={20} style={{ color: '#81c784' }} />
                <h3>Import Equipment from Excel / CSV</h3>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setIsImportModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <p className="import-helper-text">
              Upload your existing JIECEP inventory spreadsheet (<strong>.xlsx</strong> or{' '}
              <strong>.csv</strong>). Column names like <em>Name / Equipment</em>,{' '}
              <em>Code / Asset Code</em>, <em>Category</em>, <em>Qty</em>, <em>Available</em>, and{' '}
              <em>Location</em> are matched automatically. Matching Asset Codes update existing
              items without duplicating rows.
            </p>

            <div className="import-template-bar">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={downloadInventoryTemplate}
              >
                <Download size={15} />
                <span>Download Blank Template (.xlsx)</span>
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => exportInventoryToCsv(items)}
              >
                <Download size={15} />
                <span>Export Current (.csv)</span>
              </button>
            </div>

            {importError && (
              <div className="admin-form-error-banner">
                <AlertCircle size={16} />
                <span>{importError}</span>
              </div>
            )}

            <div className="file-upload-box" style={{ marginBottom: '1rem' }}>
              <Upload size={20} />
              <input
                type="file"
                accept=".xlsx,.csv,.tsv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                onChange={handleSpreadsheetSelected}
                disabled={isImporting}
              />
              <span>
                {importFileName
                  ? `Selected: ${importFileName} (Click to choose another file)`
                  : 'Click or drop an Excel (.xlsx) or CSV (.csv) spreadsheet here'}
              </span>
            </div>

            {importPreview && (
              <div className="import-preview-section">
                <div className="import-preview-header">
                  <strong>
                    Ready to import {importPreview.rows.length} equipment item
                    {importPreview.rows.length !== 1 ? 's' : ''}
                  </strong>
                  {importPreview.skippedRows > 0 && (
                    <span className="table-secondary-meta">
                      ({importPreview.skippedRows} empty/duplicate row
                      {importPreview.skippedRows !== 1 ? 's' : ''} skipped)
                    </span>
                  )}
                </div>

                {importPreview.warnings.length > 0 && (
                  <div className="import-warnings-box">
                    {importPreview.warnings.slice(0, 4).map((w, idx) => (
                      <div key={idx}>• {w}</div>
                    ))}
                  </div>
                )}

                <div className="import-preview-table-wrap">
                  <table className="admin-table compact">
                    <thead>
                      <tr>
                        <th>Asset Code</th>
                        <th>Item Name</th>
                        <th>Category</th>
                        <th>Avail / Qty</th>
                        <th>Status</th>
                        <th>Location</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importPreview.rows.slice(0, 50).map((row) => (
                        <tr key={row.code}>
                          <td>
                            <span className="code-badge">{row.code}</span>
                            {row.autoGeneratedCode && (
                              <span className="auto-code-tag" title="Auto-generated code">
                                AUTO
                              </span>
                            )}
                          </td>
                          <td>{row.name}</td>
                          <td>{row.category}</td>
                          <td>
                            {row.availableQuantity} / {row.quantity}
                          </td>
                          <td>{row.status}</td>
                          <td>{row.location}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {importPreview.rows.length > 50 && (
                    <div className="table-secondary-meta" style={{ padding: '0.5rem' }}>
                      Showing first 50 of {importPreview.rows.length} rows…
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="modal-actions-footer">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => setIsImportModalOpen(false)}
                disabled={isImporting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                disabled={!importPreview || importPreview.rows.length === 0 || isImporting}
                onClick={handleConfirmImport}
              >
                <CheckCircle2 size={16} />
                <span>
                  {isImporting
                    ? 'Importing to Supabase...'
                    : `Import ${importPreview?.rows.length || 0} Items`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          WALK-IN BORROW MODAL (Immediate Release & Auto-Decrement Stock)
          ===================================================================== */}
      {isWalkInModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsWalkInModalOpen(false)}>
          <div
            className="admin-modal-box glass-card report-form-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title-group">
                <UserPlus size={20} style={{ color: '#4fc3f7' }} />
                <h3>Log Walk-In Equipment Borrow</h3>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setIsWalkInModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {actionError && (
              <div className="admin-form-error-banner">
                <AlertCircle size={16} />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleWalkInSubmit} className="admin-form">
              <div className="form-group">
                <label>Equipment Item *</label>
                <select
                  className="admin-input"
                  value={selectedWalkInItem?.id || ''}
                  onChange={(e) =>
                    setWalkInForm((p) => ({ ...p, itemId: e.target.value, quantity: 1 }))
                  }
                  required
                >
                  {availableForWalkIn.map((itm) => {
                    const s = getStockCounts(itm);
                    return (
                      <option key={itm.id} value={itm.id}>
                        {itm.name} ({itm.code}) — {s.available}/{s.total} available
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-row-grid-2">
                <div className="form-group">
                  <label>Borrower Full Name *</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Borrower's full name"
                    value={walkInForm.borrowerName}
                    onChange={(e) =>
                      setWalkInForm((p) => ({ ...p, borrowerName: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>PUP Student Number *</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="e.g. 2023-00451-MG-0"
                    value={walkInForm.studentNumber}
                    onChange={(e) =>
                      setWalkInForm((p) => ({ ...p, studentNumber: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-row-grid-3">
                <div className="form-group">
                  <label>
                    Units to Release (Max{' '}
                    {selectedWalkInItem ? getStockCounts(selectedWalkInItem).available : 1})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={selectedWalkInItem ? getStockCounts(selectedWalkInItem).available : 1}
                    className="admin-input"
                    value={walkInForm.quantity}
                    onChange={(e) =>
                      setWalkInForm((p) => ({
                        ...p,
                        quantity: Math.max(1, parseInt(e.target.value, 10) || 1),
                      }))
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Expected Return Date</label>
                  <input
                    type="date"
                    className="admin-input"
                    value={walkInForm.expectedReturnDate}
                    onChange={(e) =>
                      setWalkInForm((p) => ({ ...p, expectedReturnDate: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Contact / Email (Optional)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="email or phone"
                    value={walkInForm.borrowerEmail}
                    onChange={(e) =>
                      setWalkInForm((p) => ({ ...p, borrowerEmail: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Purpose / Lab Activity</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="e.g. Thesis prototype testing"
                  value={walkInForm.purpose}
                  onChange={(e) => setWalkInForm((p) => ({ ...p, purpose: e.target.value }))}
                />
              </div>

              <div className="modal-actions-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => setIsWalkInModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={isSubmitting || !selectedWalkInItem}
                >
                  <CheckCircle2 size={16} />
                  <span>{isSubmitting ? 'Releasing...' : 'Release & Update Live Stock'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {isDeletingId && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box glass-card delete-confirm-modal">
            <div className="modal-header">
              <div className="modal-title-danger">
                <AlertCircle size={22} />
                <h3>Delete Apparatus Item?</h3>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setIsDeletingId(null)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="delete-warning-text">
              Are you sure you want to remove this apparatus from the inventory system?
            </p>
            <div className="modal-actions-footer">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => setIsDeletingId(null)}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                onClick={() => handleDelete(isDeletingId)}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Deleting...' : 'Yes, Delete Item'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Item Modal */}
      {isOpenCreateModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box glass-card report-form-modal">
            <div className="modal-header">
              <div className="modal-title-group">
                <Wrench size={20} style={{ color: '#ffd54f' }} />
                <h3>{editingItem ? 'Edit Equipment Item' : 'Add New Equipment Item'}</h3>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={() => {
                  resetForm();
                  onCloseCreateModal();
                }}
              >
                <X size={18} />
              </button>
            </div>

            {actionError && (
              <div className="admin-form-error-banner">
                <AlertCircle size={16} />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-row-grid-2">
                <div className="form-group">
                  <label>Item Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Rigol DS1054Z 50MHz Digital Oscilloscope"
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                    className="admin-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Asset Code *</label>
                  <input
                    type="text"
                    placeholder="e.g. OSC-RIG-01"
                    value={formData.code}
                    onChange={(e) => setFormData((p) => ({ ...p, code: e.target.value }))}
                    className="admin-input"
                    required
                  />
                </div>
              </div>

              <div className="form-row-grid-2">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                    className="admin-input"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Availability Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        status: e.target.value as ItemStatus,
                        availableQuantity:
                          e.target.value === 'borrowed'
                            ? 0
                            : e.target.value === 'available' && p.availableQuantity === 0
                            ? p.quantity
                            : p.availableQuantity,
                      }))
                    }
                    className="admin-input"
                  >
                    <option value="available">Available for Lending</option>
                    <option value="borrowed">Currently Borrowed</option>
                    <option value="maintenance">Under Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="form-row-grid-2">
                <div className="form-group">
                  <label>Total Quantity (Units)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => {
                      const nextTotal = Math.max(1, parseInt(e.target.value, 10) || 1);
                      setFormData((p) => ({
                        ...p,
                        quantity: nextTotal,
                        availableQuantity: editingItem
                          ? Math.min(nextTotal, p.availableQuantity)
                          : nextTotal,
                      }));
                    }}
                    className="admin-input"
                  />
                </div>

                <div className="form-group">
                  <label>Currently Available Units</label>
                  <input
                    type="number"
                    min="0"
                    max={formData.quantity}
                    value={formData.availableQuantity}
                    onChange={(e) => {
                      const nextAvail = Math.max(
                        0,
                        Math.min(formData.quantity, parseInt(e.target.value, 10) || 0)
                      );
                      setFormData((p) => ({
                        ...p,
                        availableQuantity: nextAvail,
                        status:
                          p.status === 'maintenance'
                            ? 'maintenance'
                            : nextAvail > 0
                            ? 'available'
                            : 'borrowed',
                      }));
                    }}
                    className="admin-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Storage Location in Lab</label>
                <input
                  type="text"
                  placeholder="e.g. Cabinet A - Shelf 2 / Bench Station 3"
                  value={formData.location}
                  onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
                  className="admin-input"
                />
              </div>

              <div className="form-group">
                <label>Description & Purpose</label>
                <textarea
                  rows={2}
                  placeholder="Technical description of the apparatus and what experiments it is used for..."
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  className="admin-textarea"
                />
              </div>

              <div className="form-group">
                <label>Specifications (1 per line)</label>
                <textarea
                  rows={3}
                  placeholder="4 Analog Channels @ 50MHz&#10;1 GSa/s Sample Rate&#10;24 Mpts Memory Depth"
                  value={formData.specsText}
                  onChange={(e) => setFormData((p) => ({ ...p, specsText: e.target.value }))}
                  className="admin-textarea"
                />
              </div>

              <div className="form-group">
                <label>Item Photograph (Optional)</label>
                <div className="file-upload-box">
                  <Upload size={20} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUploading}
                  />
                  <span>
                    {isUploading
                      ? 'Uploading photo...'
                      : formData.imageUrl
                      ? 'Photo Attached (Click to replace)'
                      : 'Click or drag item photo here'}
                  </span>
                </div>
              </div>

              <div className="modal-actions-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => {
                    resetForm();
                    onCloseCreateModal();
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={isSubmitting || isUploading}
                >
                  {isSubmitting ? 'Saving...' : editingItem ? 'Update Equipment' : 'Add to Inventory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
