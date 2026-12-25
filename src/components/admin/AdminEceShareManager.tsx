import React, { useState, useMemo } from 'react';
import {
  Wrench,
  Plus,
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
  Cpu,
} from 'lucide-react';
import type { EceShareItem, DutyOfficer, ItemStatus } from '../../types';
import { uploadMedia } from '../../lib/supabase';

interface AdminEceShareManagerProps {
  items: EceShareItem[];
  dutyOfficer: DutyOfficer;
  onCreateItem: (data: Partial<EceShareItem>) => Promise<EceShareItem>;
  onUpdateItem: (id: string, data: Partial<EceShareItem>) => Promise<EceShareItem>;
  onToggleStatus: (id: string, status: ItemStatus) => Promise<EceShareItem>;
  onDeleteItem: (id: string) => Promise<void>;
  onUpdateDutyOfficer: (officer: DutyOfficer) => Promise<DutyOfficer>;
  isOpenCreateModal: boolean;
  onOpenCreateModal: () => void;
  onCloseCreateModal: () => void;
  onSelectItemPreview?: (item: EceShareItem) => void;
}

export const AdminEceShareManager: React.FC<AdminEceShareManagerProps> = ({
  items,
  dutyOfficer,
  onCreateItem,
  onUpdateItem,
  onToggleStatus,
  onDeleteItem,
  onUpdateDutyOfficer,
  isOpenCreateModal,
  onOpenCreateModal,
  onCloseCreateModal,
  onSelectItemPreview,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ItemStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [editingItem, setEditingItem] = useState<EceShareItem | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Duty Officer Inline Edit State (derived from live prop until edited)
  const [isEditingDuty, setIsEditingDuty] = useState(false);
  const [dutyDraft, setDutyDraft] = useState<DutyOfficer | null>(null);
  const dutyData = dutyDraft ?? dutyOfficer;
  const setDutyData = (updater: (prev: DutyOfficer) => DutyOfficer) => {
    setDutyDraft((prev) => updater(prev ?? dutyOfficer));
  };
  const [isDutySaving, setIsDutySaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    code: string;
    category: string;
    status: ItemStatus;
    description: string;
    quantity: number;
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
      specsText: '',
      location: 'Cabinet A - Shelf 1',
      imageUrl: '',
    });
    setEditingItem(null);
    setActionError(null);
  };

  const handleStartEdit = (item: EceShareItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      code: item.code,
      category: item.category,
      status: item.status,
      description: item.description || '',
      quantity: item.quantity || 1,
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

    const payload: Partial<EceShareItem> = {
      name: formData.name.trim(),
      code: formData.code.trim().toUpperCase(),
      category: formData.category,
      status: formData.status,
      description: formData.description.trim(),
      quantity: Number(formData.quantity) || 1,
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

  // Metrics
  const totalItems = items.length;
  const availableItems = items.filter((i) => i.status === 'available').length;
  const borrowedItems = items.filter((i) => i.status === 'borrowed').length;
  const maintenanceItems = items.filter((i) => i.status === 'maintenance').length;

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category));
    return Array.from(set);
  }, [items]);

  // Filtered List
  const filteredItems = useMemo(() => {
    return items.filter((i) => {
      const matchesSearch =
        i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        i.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (i.description && i.description.toLowerCase().includes(searchTerm.toLowerCase()));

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
            <h2 className="manager-heading">ECE-Share Apparatus Inventory CMS</h2>
            <p className="manager-subheading">
              Manage equipment lending inventory, stock availability, laboratory apparatus, and custodian schedules
            </p>
          </div>
        </div>

        <button
          type="button"
          className="admin-btn admin-btn-primary"
          onClick={() => {
            resetForm();
            onOpenCreateModal();
          }}
        >
          <Plus size={18} />
          <span>Add Equipment Item</span>
        </button>
      </div>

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

      {/* Metrics Row */}
      <div className="admin-metrics-mini-grid">
        <div className="metric-mini-card glass-card">
          <span className="metric-mini-label">Total Apparatus</span>
          <span className="metric-mini-val">{totalItems}</span>
        </div>
        <div className="metric-mini-card glass-card">
          <span className="metric-mini-label">Available for Borrowing</span>
          <span className="metric-mini-val" style={{ color: '#81c784' }}>
            {availableItems}
          </span>
        </div>
        <div className="metric-mini-card glass-card">
          <span className="metric-mini-label">Currently Borrowed</span>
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

      {/* Toolbar */}
      <div className="admin-toolbar glass-card">
        <div className="admin-search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search equipment by name, code, or description..."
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
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <div className="admin-filter-tabs">
          <button
            type="button"
            className={`filter-tab ${statusFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setStatusFilter('ALL')}
          >
            All Items ({totalItems})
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
            <p>Try modifying your search or add a new equipment item to the inventory catalog.</p>
          </div>
        ) : (
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Availability</th>
                  <th>Asset Code</th>
                  <th>Apparatus Name & Category</th>
                  <th>Stock Qty</th>
                  <th>Lab Location</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  return (
                    <tr key={item.id}>
                      <td>
                        <select
                          className={`status-select status-${item.status}`}
                          value={item.status}
                          onChange={(e) => onToggleStatus(item.id, e.target.value as ItemStatus)}
                        >
                          <option value="available">🟢 Available</option>
                          <option value="borrowed">🟡 Borrowed</option>
                          <option value="maintenance">🔴 Maintenance</option>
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
                        <span className="stock-count">{item.quantity ?? 1} units</span>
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

              <div className="form-row-grid-3">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                    className="admin-input"
                  >
                    <option value="Development Boards">Development Boards</option>
                    <option value="Test & Measurement">Test & Measurement</option>
                    <option value="Tools & Soldering">Tools & Soldering</option>
                    <option value="Sensors & Lab Kits">Sensors & Lab Kits</option>
                    <option value="Textbooks & References">Textbooks & References</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Availability Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value as ItemStatus }))}
                    className="admin-input"
                  >
                    <option value="available">Available for Lending</option>
                    <option value="borrowed">Currently Borrowed</option>
                    <option value="maintenance">Under Maintenance</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Total Quantity (Units)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData((p) => ({ ...p, quantity: parseInt(e.target.value) || 1 }))}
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
                    {isUploading ? 'Uploading photo...' : formData.imageUrl ? 'Photo Attached (Click to replace)' : 'Click or drag item photo here'}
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
