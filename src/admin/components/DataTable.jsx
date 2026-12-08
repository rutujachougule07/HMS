import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowUpDown,
  Download,
  Filter,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  MoreVertical,
  FileText,
  FileSpreadsheet,
} from 'lucide-react';
import { exportToExcel, exportToPDF, exportToCSV } from '../utils/reportExportUtils';

export default function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  title,
  subtitle,
  actions = [],
  filters = [],
  searchPlaceholder = 'Search records...',
  pageSizeOptions = [10, 25, 50],
  initialPageSize = 10,
  onRowClick,
  emptyMessage = 'No records found matching your criteria.',
  onExport,
  headerActions,
  actionDropdown = false,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [sortField, setSortField] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc'); // 'asc' | 'desc'
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [openActionRowId, setOpenActionRowId] = useState(null);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);

  // Close actions & download dropdowns when clicking outside
  useEffect(() => {
    const handleDocumentClick = () => {
      setOpenActionRowId(null);
      setIsDownloadOpen(false);
    };
    if (openActionRowId !== null || isDownloadOpen) {
      document.addEventListener('click', handleDocumentClick);
    }
    return () => {
      document.removeEventListener('click', handleDocumentClick);
    };
  }, [openActionRowId, isDownloadOpen]);

  // Filter & Search processing
  const filteredData = useMemo(() => {
    return data.filter((row) => {
      // 1. Search filter across all searchable fields
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesSearch = Object.values(row).some((val) => {
          if (val === null || val === undefined) return false;
          if (typeof val === 'object') {
            return Object.values(val).some((innerVal) =>
              String(innerVal).toLowerCase().includes(query)
            );
          }
          return String(val).toLowerCase().includes(query);
        });
        if (!matchesSearch) return false;
      }

      // 2. Custom filter dropdowns
      for (const [key, value] of Object.entries(activeFilters)) {
        if (!value || value === 'ALL') continue;
        if (String(row[key]) !== String(value)) return false;
      }

      return true;
    });
  }, [data, searchTerm, activeFilters]);

  // Sort processing
  const sortedData = useMemo(() => {
    if (!sortField) return filteredData;

    return [...filteredData].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (valA === undefined || valA === null) valA = '';
      if (valB === undefined || valB === null) valB = '';

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();

      if (strA < strB) return sortDirection === 'asc' ? -1 : 1;
      if (strA > strB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortField, sortDirection]);

  // Pagination processing
  const totalItems = sortedData.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, safeCurrentPage, pageSize]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleFilterChange = (filterKey, value) => {
    setActiveFilters((prev) => ({ ...prev, [filterKey]: value }));
    setCurrentPage(1);
  };

  const handleExportCSV = () => {
    if (onExport) {
      onExport(sortedData);
      return;
    }

    if (!sortedData.length) return;

    // Default export logic
    const exportableCols = columns.filter((c) => c.accessor || c.exportValue);
    const headers = exportableCols.map((c) => `"${(c.exportHeader || c.header).replace(/"/g, '""')}"`).join(',');
    const rows = sortedData.map((row) =>
      exportableCols
        .map((c) => {
          let val;
          if (typeof c.exportValue === 'function') {
            val = c.exportValue(row);
          } else if (typeof c.accessor === 'function') {
            val = c.accessor(row);
          } else {
            val = row[c.accessor];
          }

          if (val === null || val === undefined) return '""';
          const str = String(val).trim();

          // Check if this field represents a date (e.g. YYYY-MM-DD or header contains date)
          const isDate =
            /^\d{4}-\d{2}-\d{2}/.test(str) ||
            ((c.header || '').toLowerCase().includes('date') && !isNaN(Date.parse(str)));

          if (isDate) {
            // Excel CSV formula formatting: ="YYYY-MM-DD"
            // This prevents Excel from formatting as date and showing ######## due to narrow default column width
            const cleanDate = str.split('T')[0];
            return `="${cleanDate}"`;
          }

          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(',')
    );

    // Add UTF-8 BOM so Excel on Windows recognizes UTF-8 properly
    const csvContent = '\uFEFF' + [headers, ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${(title || 'export').toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderActionToolbar = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
      {headerActions}

      <div style={{ position: 'relative', display: 'inline-block' }}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsDownloadOpen((prev) => !prev);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 14px',
            borderRadius: '8px',
            border: isDownloadOpen ? '1.5px solid #0D47A1' : '1.5px solid #CBD5E1',
            backgroundColor: isDownloadOpen ? '#EFF6FF' : '#FFFFFF',
            color: isDownloadOpen ? '#0D47A1' : '#1E293B',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
            transition: 'all 0.15s ease',
          }}
          title="Download report in PDF or Excel format"
        >
          <Download size={15} color={isDownloadOpen ? '#0D47A1' : '#059669'} />
          <span>Download Report</span>
          <ChevronDown size={14} style={{ transform: isDownloadOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
        </button>

        {isDownloadOpen && (
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 6px)',
              zIndex: 1050,
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
              padding: '8px',
              minWidth: '240px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: '6px 10px 4px', fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Choose Report Format
            </div>

            <button
              type="button"
              onClick={() => {
                setIsDownloadOpen(false);
                exportToPDF({
                  title: title || 'Operational Audit Report',
                  subtitle: subtitle || 'Official hospital administrative record',
                  columns,
                  data: sortedData,
                });
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#0F172A',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.15s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#FEF2F2')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FileText size={16} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>Download PDF File (.pdf)</div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>Direct .pdf file download</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsDownloadOpen(false);
                exportToExcel({
                  title: title || 'Operational Audit Report',
                  subtitle: subtitle || 'Official hospital administrative record',
                  columns,
                  data: sortedData,
                });
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#0F172A',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.15s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#ECFDF5')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: '#DCFCE7', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FileSpreadsheet size={16} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>Download Excel Sheet (.xls)</div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>Microsoft Excel format (XL)</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsDownloadOpen(false);
                if (onExport) {
                  onExport(sortedData);
                } else {
                  exportToCSV({
                    title: title || 'Operational Audit Report',
                    columns,
                    data: sortedData,
                  });
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#0F172A',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.15s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#EFF6FF')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: '#DBEAFE', color: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Download size={16} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>Download Excel CSV (.csv)</div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>Universal data format</div>
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '16px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
        overflow: 'visible',
      }}
    >
      {/* Top Header & Toolbar */}
      <div
        style={{
          padding: title || subtitle ? '20px 24px' : '14px 18px',
          borderBottom: '1px solid #F1F5F9',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        {(title || subtitle) && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              {title && (
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  {title}
                </h2>
              )}
              {subtitle && (
                <p style={{ fontSize: '13px', color: '#64748B', marginTop: '4px', margin: 0 }}>
                  {subtitle}
                </p>
              )}
            </div>

            {renderActionToolbar()}
          </div>
        )}

        {/* Filter Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          {/* Search box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '10px',
              padding: '8px 14px',
              minWidth: '260px',
              maxWidth: '400px',
              flex: 1,
            }}
          >
            <Search size={16} color="#94A3B8" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={searchPlaceholder}
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                width: '100%',
                fontSize: '13px',
                color: '#0F172A',
              }}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                style={{
                  border: 'none',
                  background: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 700,
                  padding: 0,
                }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          {filters.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#64748B', fontWeight: 600 }}>
                <Filter size={14} />
                <span>Filters:</span>
              </div>
              {filters.map((flt) => (
                <select
                  key={flt.key}
                  value={activeFilters[flt.key] || 'ALL'}
                  onChange={(e) => handleFilterChange(flt.key, e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#334155',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="ALL">{flt.label}: All</option>
                  {flt.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {flt.label}: {opt.label}
                    </option>
                  ))}
                </select>
              ))}
            </div>
          )}

          {!title && !subtitle && renderActionToolbar()}
        </div>
      </div>

      {/* Table Container */}
      <div
        style={{
          width: '100%',
          overflowX: 'auto',
          minHeight: actionDropdown ? '260px' : 'auto',
          borderRadius: totalPages <= 1 ? '0 0 16px 16px' : '0',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
              {columns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  onClick={() => col.sortable && col.accessor && handleSort(col.accessor)}
                  style={{
                    padding: '13px 20px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#475569',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    cursor: col.sortable ? 'pointer' : 'default',
                    userSelect: 'none',
                    whiteSpace: 'nowrap',
                    width: col.width || 'auto',
                    minWidth: col.minWidth || (col.accessor && String(col.accessor).toLowerCase().includes('status') ? '120px' : 'auto'),
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>{col.header}</span>
                    {col.sortable && (
                      <ArrowUpDown
                        size={13}
                        color={sortField === col.accessor ? '#0D47A1' : '#94A3B8'}
                      />
                    )}
                  </div>
                </th>
              ))}
              {actions.length > 0 && (
                <th
                  style={{
                    padding: '13px 20px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#475569',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    textAlign: 'right',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (actions.length > 0 ? 1 : 0)}
                  style={{
                    padding: '48px 24px',
                    textAlign: 'center',
                    color: '#64748B',
                    fontSize: '14px',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        backgroundColor: '#F1F5F9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#94A3B8',
                      }}
                    >
                      <Search size={22} />
                    </div>
                    <span style={{ fontWeight: 600, color: '#334155' }}>{emptyMessage}</span>
                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => setSearchTerm('')}
                        style={{
                          fontSize: '12px',
                          color: '#0D47A1',
                          fontWeight: 700,
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        Clear search filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIdx) => (
                <tr
                  key={row[keyField] || rowIdx}
                  onClick={() => onRowClick && onRowClick(row)}
                  style={{
                    borderBottom: '1px solid #F1F5F9',
                    backgroundColor: rowIdx % 2 === 0 ? '#FFFFFF' : '#FAFCFF',
                    transition: 'background-color 0.15s',
                    cursor: onRowClick ? 'pointer' : 'default',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = '#F0F7FF';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.backgroundColor = rowIdx % 2 === 0 ? '#FFFFFF' : '#FAFCFF';
                  }}
                >
                  {columns.map((col, cIdx) => (
                    <td
                      key={col.key || cIdx}
                      style={{
                        padding: '14px 20px',
                        fontSize: '13px',
                        color: '#1E293B',
                        verticalAlign: 'middle',
                        width: col.width || 'auto',
                        minWidth: col.minWidth || (col.accessor && String(col.accessor).toLowerCase().includes('status') ? '120px' : 'auto'),
                        whiteSpace: col.whiteSpace || (col.accessor && String(col.accessor).toLowerCase().includes('status') ? 'nowrap' : 'normal'),
                      }}
                    >
                      {col.render
                        ? col.render(row[col.accessor], row)
                        : row[col.accessor] !== undefined && row[col.accessor] !== null
                        ? String(row[col.accessor])
                        : '—'}
                    </td>
                  ))}

                  {actions.length > 0 && (
                    <td
                      style={{
                        padding: '14px 20px',
                        textAlign: 'right',
                        verticalAlign: 'middle',
                        whiteSpace: 'nowrap',
                        position: 'relative',
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {actionDropdown ? (
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const rKey = row[keyField] || rowIdx;
                              setOpenActionRowId((prev) => (prev === rKey ? null : rKey));
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              border: '1px solid #CBD5E1',
                              backgroundColor: openActionRowId === (row[keyField] || rowIdx) ? '#EFF6FF' : '#FFFFFF',
                              color: openActionRowId === (row[keyField] || rowIdx) ? '#0D47A1' : '#334155',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <span>Actions</span>
                            <ChevronDown size={14} />
                          </button>

                          {openActionRowId === (row[keyField] || rowIdx) && (
                            <div
                              style={{
                                position: 'absolute',
                                right: 0,
                                ...(rowIdx >= paginatedData.length - 2 && paginatedData.length > 2
                                  ? { bottom: 'calc(100% + 4px)' }
                                  : { top: 'calc(100% + 4px)' }),
                                zIndex: 1000,
                                backgroundColor: '#FFFFFF',
                                borderRadius: '10px',
                                border: '1px solid #E2E8F0',
                                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                                padding: '6px 8px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                whiteSpace: 'nowrap',
                              }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              {actions.map((act, actIdx) => {
                                if (act.show && !act.show(row)) return null;

                                let IconComp = act.icon;
                                let itemColor = act.color || '#334155';
                                let itemBg = '#F8FAFC';
                                let itemHoverBg = '#EFF6FF';

                                const labelText =
                                  typeof act.label === 'function'
                                    ? act.label(row)
                                    : act.label ||
                                      (act.type
                                        ? act.type.charAt(0).toUpperCase() + act.type.slice(1)
                                        : 'Action');
                                const lowerLabel = (typeof labelText === 'string' ? labelText.toLowerCase() : '');

                                if (act.type === 'view' || lowerLabel.includes('seen') || lowerLabel.includes('view')) {
                                  IconComp = IconComp || Eye;
                                  itemColor = act.color || '#1D4ED8';
                                  itemBg = '#EFF6FF';
                                  itemHoverBg = '#DBEAFE';
                                } else if (act.type === 'edit' || lowerLabel.includes('update') || lowerLabel.includes('edit')) {
                                  IconComp = IconComp || Edit;
                                  itemColor = act.color || '#059669';
                                  itemBg = '#ECFDF5';
                                  itemHoverBg = '#D1FAE5';
                                } else if (act.type === 'delete' || lowerLabel.includes('delete') || lowerLabel.includes('remove')) {
                                  IconComp = IconComp || Trash2;
                                  itemColor = act.color || '#DC2626';
                                  itemBg = '#FEF2F2';
                                  itemHoverBg = '#FEE2E2';
                                } else if (
                                  act.label === 'Block' ||
                                  (typeof act.label === 'function' && act.label(row) === 'Block')
                                ) {
                                  itemColor = '#DC2626';
                                  itemBg = '#FEF2F2';
                                  itemHoverBg = '#FEE2E2';
                                } else if (
                                  act.label === 'Unblock' ||
                                  (typeof act.label === 'function' && act.label(row) === 'Unblock')
                                ) {
                                  itemColor = '#059669';
                                  itemBg = '#ECFDF5';
                                  itemHoverBg = '#D1FAE5';
                                }

                                if (!IconComp) {
                                  IconComp = Eye;
                                }

                                return (
                                  <button
                                    key={actIdx}
                                    type="button"
                                    title={labelText}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenActionRowId(null);
                                      act.onClick(row);
                                    }}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      width: '32px',
                                      height: '32px',
                                      borderRadius: '8px',
                                      border: 'none',
                                      backgroundColor: itemBg,
                                      color: itemColor,
                                      cursor: 'pointer',
                                      transition: 'all 0.15s ease',
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.backgroundColor = itemHoverBg;
                                      e.currentTarget.style.transform = 'scale(1.08)';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.backgroundColor = itemBg;
                                      e.currentTarget.style.transform = 'scale(1)';
                                    }}
                                  >
                                    {IconComp && <IconComp size={16} color={itemColor} />}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {actions.map((act, actIdx) => {
                            if (act.show && !act.show(row)) return null;

                            let btnBg = '#F1F5F9';
                            let btnColor = '#475569';
                            let IconComp = act.icon;

                            if (act.type === 'view') {
                              IconComp = IconComp || Eye;
                              btnBg = '#EFF6FF';
                              btnColor = '#1D4ED8';
                            } else if (act.type === 'edit') {
                              IconComp = IconComp || Edit;
                              btnBg = '#F0FDF4';
                              btnColor = '#15803D';
                            } else if (act.type === 'delete') {
                              IconComp = IconComp || Trash2;
                              btnBg = '#FEF2F2';
                              btnColor = '#DC2626';
                            } else if (act.type === 'approve') {
                              IconComp = IconComp || CheckCircle;
                              btnBg = '#ECFDF5';
                              btnColor = '#059669';
                            } else if (act.type === 'reject') {
                              IconComp = IconComp || XCircle;
                              btnBg = '#FFF1F2';
                              btnColor = '#E11D48';
                            }

                            return (
                              <button
                                key={actIdx}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  act.onClick(row);
                                }}
                                title={act.tooltip || act.label}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: act.label ? '5px 10px' : '6px',
                                  borderRadius: '7px',
                                  border: 'none',
                                  backgroundColor: btnBg,
                                  color: btnColor,
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  transition: 'all 0.15s',
                                }}
                                onMouseOver={(e) => {
                                  e.currentTarget.style.opacity = '0.85';
                                  e.currentTarget.style.transform = 'scale(1.05)';
                                }}
                                onMouseOut={(e) => {
                                  e.currentTarget.style.opacity = '1';
                                  e.currentTarget.style.transform = 'scale(1)';
                                }}
                              >
                                {IconComp && <IconComp size={14} />}
                                {act.label && <span>{act.label}</span>}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid #F1F5F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            flexWrap: 'wrap',
            gap: '12px',
            backgroundColor: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={safeCurrentPage <= 1}
              style={{
                padding: '6px 10px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: safeCurrentPage <= 1 ? '#CBD5E1' : '#334155',
                cursor: safeCurrentPage <= 1 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              <ChevronLeft size={14} />
              <span>Prev</span>
            </button>

            <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569', padding: '0 8px' }}>
              Page {safeCurrentPage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={safeCurrentPage >= totalPages}
              style={{
                padding: '6px 10px',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: safeCurrentPage >= totalPages ? '#CBD5E1' : '#334155',
                cursor: safeCurrentPage >= totalPages ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
