import React, { useState, useMemo } from 'react';
import {
  Pill,
  Plus,
  Package,
  AlertCircle,
  CheckCircle,
  CheckCircle2,
  Truck,
  RotateCcw,
  DollarSign,
  Eye,
  Edit2,
  Trash2,
  Building2,
  ShieldCheck,
  XCircle,
  FileText,
  Sliders,
  Calendar,
  Clock,
  ThermometerSnowflake,
  Phone,
  Mail,
  MapPin,
  User,
  Layers,
  AlertTriangle,
  Check,
  X,
  FileSearch,
  ShoppingCart,
  TrendingUp,
  LayoutGrid,
  Table as TableIcon,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import DataTable from '../components/DataTable';
import RowActionsDropdown from '../components/RowActionsDropdown';
import AccountStatusSelect from '../components/AccountStatusSelect';
import StatusBadge from '../components/StatusBadge';
import AdminModal from '../components/AdminModal';
import AdminStatCard from '../components/AdminStatCard';
import ConfirmDialog from '../components/ConfirmDialog';

export default function PharmacyManagement() {
  const {
    pharmacies,
    medicines,
    medicineCategories = [],
    pharmacyOrders = [],
    addPharmacy,
    updatePharmacy,
    approvePharmacy,
    rejectPharmacy,
    deletePharmacy,
    addMedicine,
    updateMedicine,
    adjustMedicineStock,
    deleteMedicine,
    addMedicineCategory,
    updateMedicineCategory,
    deleteMedicineCategory,
    addPharmacyOrder,
    updatePharmacyOrderStatus,
  } = useAdmin();

  // Active Main Tab: 'pharmacies' | 'medicines' | 'stock' | 'categories' | 'orders'
  const [activeTab, setActiveTab] = useState('pharmacies');
  const [openPharmaActionRow, setOpenPharmaActionRow] = useState(null);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sub-filters
  const [pharmaFilter, setPharmaFilter] = useState('ALL'); // 'ALL' | 'Approved' | 'Pending Verification' | 'Rejected'
  const [stockFilter, setStockFilter] = useState('ALL'); // 'ALL' | 'LOW' | 'OUT' | 'ADEQUATE'
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL'); // 'ALL' | 'Pending' | 'Processing' | 'Dispatched' | 'Delivered'
  const [categoryViewMode, setCategoryViewMode] = useState('grid'); // 'grid' | 'table'

  // Modals state
  const [registerPharmacyModalOpen, setRegisterPharmacyModalOpen] = useState(false);
  const [editPharmacyModal, setEditPharmacyModal] = useState({ open: false, pharmacy: null });
  const [verifyPharmacyModal, setVerifyPharmacyModal] = useState({ open: false, pharmacy: null });
  const [rejectDialog, setRejectDialog] = useState({ open: false, pharmacy: null, reason: '' });

  const [medicineModal, setMedicineModal] = useState({ open: false, mode: 'add', medicine: null });
  const [medicineDetailsModal, setMedicineDetailsModal] = useState({ open: false, medicine: null });

  const [categoryModal, setCategoryModal] = useState({ open: false, mode: 'add', category: null });
  const [stockAdjustModal, setStockAdjustModal] = useState({
    open: false,
    medicine: null,
    type: 'add', // 'add' | 'subtract' | 'set'
    quantity: 50,
    reason: 'Routine Stock Replenishment',
  });

  const [orderDetailsModal, setOrderDetailsModal] = useState({ open: false, order: null });

  // Confirmation dialog state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, type: 'pharmacy' });

  // ------------------ Form States ------------------
  // Pharmacy Register / Edit Form
  const [pharmaForm, setPharmaForm] = useState({
    name: '',
    licenseNumber: `PHARM-OR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    city: 'Central City',
    address: '',
    manager: '',
    pharmacistRegNo: `RPH-OR-${Math.floor(10000 + Math.random() * 90000)}`,
    phone: '+1 (555) ',
    email: '',
    deliveryPartner: 'FedEx Healthcare Cold-Chain',
    openingHours: '24 Hours / 7 Days',
    coldChainCertified: true,
    isHospitalAffiliated: false,
    approvalStatus: 'Pending Verification',
    inventorySKUs: 120,
  });

  // Medicine Form
  const [medForm, setMedForm] = useState({
    name: '',
    genericName: '',
    category: 'Cardiovascular',
    dosage: '20 mg',
    type: 'Tablet',
    manufacturer: '',
    batchNumber: `BAT-2026-${Math.floor(100 + Math.random() * 900)}`,
    unitPrice: 15.0,
    stockCount: 100,
    reorderLevel: 50,
    expiryDate: '2028-12-31',
    prescriptionRequired: true,
    storageRequirement: 'Room temperature (15°C - 25°C)',
  });

  // Category Form
  const [catForm, setCatForm] = useState({
    name: '',
    code: '',
    description: '',
    storageCondition: 'Store at 20°C - 25°C in dry conditions',
    status: 'Active',
  });

  // ------------------ KPI Calculations ------------------
  const totalSKUs = medicines.length;
  const inStockCount = medicines.filter((m) => (m.stockCount || m.stockQuantity) > (m.reorderLevel || 50)).length;
  const lowStockCount = medicines.filter((m) => {
    const q = m.stockCount ?? m.stockQuantity ?? 0;
    const r = m.reorderLevel || 50;
    return q > 0 && q <= r;
  }).length;
  const outOfStockCount = medicines.filter((m) => (m.stockCount ?? m.stockQuantity ?? 0) === 0).length;
  const pendingPharmaciesCount = pharmacies.filter((p) => p.approvalStatus === 'Pending Verification' || p.approvalStatus === 'Pending').length;
  const approvedPharmaciesCount = pharmacies.filter((p) => p.approvalStatus === 'Approved').length;

  // ------------------ Action Handlers ------------------
  // 1. Register Pharmacy
  const handleOpenRegisterPharma = () => {
    setPharmaForm({
      name: '',
      licenseNumber: `PHARM-OR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      city: 'Central City',
      address: '',
      manager: '',
      pharmacistRegNo: `RPH-OR-${Math.floor(10000 + Math.random() * 90000)}`,
      phone: '+1 (555) ',
      email: '',
      deliveryPartner: 'FedEx Healthcare Cold-Chain',
      openingHours: '24 Hours / 7 Days',
      coldChainCertified: true,
      isHospitalAffiliated: false,
      approvalStatus: 'Pending Verification',
      inventorySKUs: 150,
    });
    setRegisterPharmacyModalOpen(true);
  };

  const handleSaveRegisterPharma = (e) => {
    e.preventDefault();
    addPharmacy(pharmaForm);
    setRegisterPharmacyModalOpen(false);
  };

  // Edit Pharmacy
  const handleOpenEditPharma = (pharma) => {
    setPharmaForm({
      name: pharma.name || '',
      licenseNumber: pharma.licenseNumber || '',
      city: pharma.city || '',
      address: pharma.address || '',
      manager: pharma.manager || '',
      pharmacistRegNo: pharma.pharmacistRegNo || '',
      phone: pharma.phone || '',
      email: pharma.email || '',
      deliveryPartner: pharma.deliveryPartner || 'FedEx Healthcare Cold-Chain',
      openingHours: pharma.openingHours || '24 Hours / 7 Days',
      coldChainCertified: pharma.coldChainCertified ?? true,
      isHospitalAffiliated: pharma.isHospitalAffiliated ?? false,
      approvalStatus: pharma.approvalStatus || 'Approved',
      inventorySKUs: pharma.inventorySKUs || 100,
    });
    setEditPharmacyModal({ open: true, pharmacy: pharma });
  };

  const handleSaveEditPharma = (e) => {
    e.preventDefault();
    if (editPharmacyModal.pharmacy) {
      updatePharmacy(editPharmacyModal.pharmacy.id, pharmaForm);
    }
    setEditPharmacyModal({ open: false, pharmacy: null });
  };

  // 2. Verify Pharmacy
  const handleOpenVerify = (pharma) => {
    setVerifyPharmacyModal({ open: true, pharmacy: pharma });
  };

  // 3. Approve / Reject Pharmacy
  const handleDirectApprove = (pharmaId) => {
    approvePharmacy(pharmaId);
    if (verifyPharmacyModal.open && verifyPharmacyModal.pharmacy?.id === pharmaId) {
      setVerifyPharmacyModal((prev) => ({
        ...prev,
        pharmacy: { ...prev.pharmacy, approvalStatus: 'Approved', status: 'Active' },
      }));
    }
  };

  const handleOpenRejectDialog = (pharma) => {
    setRejectDialog({
      open: true,
      pharmacy: pharma,
      reason: 'State dispensing credentials or refrigeration log compliance failed inspector audit.',
    });
  };

  const handleConfirmReject = () => {
    if (rejectDialog.pharmacy) {
      rejectPharmacy(rejectDialog.pharmacy.id, rejectDialog.reason);
      if (verifyPharmacyModal.open && verifyPharmacyModal.pharmacy?.id === rejectDialog.pharmacy.id) {
        setVerifyPharmacyModal((prev) => ({
          ...prev,
          pharmacy: {
            ...prev.pharmacy,
            approvalStatus: 'Rejected',
            status: 'Inactive',
            rejectionReason: rejectDialog.reason,
          },
        }));
      }
    }
    setRejectDialog({ open: false, pharmacy: null, reason: '' });
  };

  // 4. Medicine Management
  const handleOpenAddMedicine = () => {
    setMedForm({
      name: '',
      genericName: '',
      category: medicineCategories[0]?.name || 'Cardiovascular',
      dosage: '20 mg',
      type: 'Tablet',
      manufacturer: 'Inocare Formulations',
      batchNumber: `BAT-2026-${Math.floor(100 + Math.random() * 900)}`,
      unitPrice: 15.0,
      stockCount: 150,
      reorderLevel: 50,
      expiryDate: '2028-12-31',
      prescriptionRequired: true,
      storageRequirement: 'Room temperature (15°C - 25°C)',
    });
    setMedicineModal({ open: true, mode: 'add', medicine: null });
  };

  const handleOpenEditMedicine = (med) => {
    setMedForm({
      name: med.name || '',
      genericName: med.genericName || '',
      category: med.category || 'Cardiovascular',
      dosage: med.dosage || '',
      type: med.type || 'Tablet',
      manufacturer: med.manufacturer || '',
      batchNumber: med.batchNumber || `BAT-2026-${Math.floor(100 + Math.random() * 900)}`,
      unitPrice: med.unitPrice ?? med.price ?? 10.0,
      stockCount: med.stockCount ?? med.stockQuantity ?? 100,
      reorderLevel: med.reorderLevel || 50,
      expiryDate: med.expiryDate || '2028-12-31',
      prescriptionRequired: med.prescriptionRequired ?? true,
      storageRequirement: med.storageRequirement || 'Room temperature (15°C - 25°C)',
    });
    setMedicineModal({ open: true, mode: 'edit', medicine: med });
  };

  const handleSaveMedicine = (e) => {
    e.preventDefault();
    if (medicineModal.mode === 'add') {
      addMedicine(medForm);
    } else if (medicineModal.medicine) {
      updateMedicine(medicineModal.medicine.id, medForm);
    }
    setMedicineModal({ open: false, mode: 'add', medicine: null });
  };

  // Toggle / Mark Medicine Stock In / Stock Out / Low Stock
  const handleToggleMedicineStock = (med, targetStatus) => {
    if (!med) return;
    if (targetStatus === 'Out of Stock') {
      updateMedicine(med.id, {
        status: 'Out of Stock',
        stockCount: 0,
        stockQuantity: 0,
      });
      if (medicineDetailsModal.open && medicineDetailsModal.medicine?.id === med.id) {
        setMedicineDetailsModal((prev) => ({
          ...prev,
          medicine: { ...prev.medicine, status: 'Out of Stock', stockCount: 0, stockQuantity: 0 },
        }));
      }
      showToast(`⚠ "${med.name}" साठा संपला (Out of Stock) म्हणून चिन्हांकित केले.`);
    } else if (targetStatus === 'In Stock') {
      const currentStock = Number(med.stockCount ?? med.stockQuantity ?? 0);
      const reorderThreshold = Number(med.reorderLevel || 50);
      const restoredStock = currentStock > reorderThreshold ? currentStock : Math.max(120, reorderThreshold * 2);
      updateMedicine(med.id, {
        status: 'In Stock',
        stockCount: restoredStock,
        stockQuantity: restoredStock,
      });
      if (medicineDetailsModal.open && medicineDetailsModal.medicine?.id === med.id) {
        setMedicineDetailsModal((prev) => ({
          ...prev,
          medicine: { ...prev.medicine, status: 'In Stock', stockCount: restoredStock, stockQuantity: restoredStock },
        }));
      }
      showToast(`✓ "${med.name}" साठ्यात उपलब्ध (In Stock - ${restoredStock} units) म्हणून चिन्हांकित केले.`);
    } else if (targetStatus === 'Low Stock') {
      const reorderThreshold = Number(med.reorderLevel || 50);
      const lowStockVal = Math.min(30, Math.floor(reorderThreshold * 0.6));
      updateMedicine(med.id, {
        status: 'Low Stock',
        stockCount: lowStockVal,
        stockQuantity: lowStockVal,
      });
      if (medicineDetailsModal.open && medicineDetailsModal.medicine?.id === med.id) {
        setMedicineDetailsModal((prev) => ({
          ...prev,
          medicine: { ...prev.medicine, status: 'Low Stock', stockCount: lowStockVal, stockQuantity: lowStockVal },
        }));
      }
      showToast(`"${med.name}" कमी साठा (Low Stock - ${lowStockVal} units) म्हणून चिन्हांकित केले.`);
    }
  };

  // 5. Stock Adjustments
  const handleOpenStockAdjust = (med) => {
    setStockAdjustModal({
      open: true,
      medicine: med,
      type: 'add',
      quantity: 100,
      reason: 'Routine Distributor Delivery Restock',
    });
  };

  const handleSaveStockAdjust = (e) => {
    e.preventDefault();
    if (stockAdjustModal.medicine) {
      adjustMedicineStock(
        stockAdjustModal.medicine.id,
        stockAdjustModal.quantity,
        stockAdjustModal.type,
        stockAdjustModal.reason
      );
    }
    setStockAdjustModal({ open: false, medicine: null, type: 'add', quantity: 50, reason: '' });
  };

  // 6. Category Management
  const handleOpenAddCategory = () => {
    setCatForm({
      name: '',
      code: '',
      description: '',
      storageCondition: 'Store at 20°C - 25°C in dry conditions',
      status: 'Active',
    });
    setCategoryModal({ open: true, mode: 'add', category: null });
  };

  const handleOpenEditCategory = (cat) => {
    setCatForm({
      name: cat.name || '',
      code: cat.code || '',
      description: cat.description || '',
      storageCondition: cat.storageCondition || '',
      status: cat.status || 'Active',
    });
    setCategoryModal({ open: true, mode: 'edit', category: cat });
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (categoryModal.mode === 'add') {
      addMedicineCategory(catForm);
    } else if (categoryModal.category) {
      updateMedicineCategory(categoryModal.category.id, catForm);
    }
    setCategoryModal({ open: false, mode: 'add', category: null });
  };

  // 7. Order Status Updates
  const handleUpdateOrderStatus = (orderId, newStatus) => {
    updatePharmacyOrderStatus(orderId, newStatus);
    if (orderDetailsModal.open && orderDetailsModal.order?.id === orderId) {
      setOrderDetailsModal((prev) => ({
        ...prev,
        order: { ...prev.order, status: newStatus },
      }));
    }
    const targetOrder = pharmacyOrders.find((o) => o.id === orderId);
    showToast(`✓ Order ${targetOrder?.orderNumber || orderId} status set to "${newStatus}"`);
  };

  // ------------------ Filtered Data ------------------
  // Filtered Pharmacies
  const filteredPharmacies = useMemo(() => {
    if (pharmaFilter === 'ALL') return pharmacies;
    return pharmacies.filter((p) => p.approvalStatus === pharmaFilter);
  }, [pharmacies, pharmaFilter]);

  // Filtered Stock Items
  const filteredStockMedicines = useMemo(() => {
    if (stockFilter === 'ALL') return medicines;
    if (stockFilter === 'OUT') return medicines.filter((m) => (m.stockCount ?? m.stockQuantity ?? 0) === 0);
    if (stockFilter === 'LOW') {
      return medicines.filter((m) => {
        const q = m.stockCount ?? m.stockQuantity ?? 0;
        const r = m.reorderLevel || 50;
        return q > 0 && q <= r;
      });
    }
    if (stockFilter === 'ADEQUATE') {
      return medicines.filter((m) => {
        const q = m.stockCount ?? m.stockQuantity ?? 0;
        const r = m.reorderLevel || 50;
        return q > r;
      });
    }
    return medicines;
  }, [medicines, stockFilter]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'ALL') return pharmacyOrders;
    return pharmacyOrders.filter((o) => o.status === orderStatusFilter);
  }, [pharmacyOrders, orderStatusFilter]);

  // ------------------ Data Table Columns ------------------
  // 1. Pharmacies Columns (Aligned with Operational Admin flow)
  const pharmaColumns = [
    {
      header: 'Pharmacy ID',
      accessor: 'licenseNumber',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 700, color: '#0D47A1' }}>
          {val || row.id}
        </span>
      ),
    },
    {
      header: 'Pharmacy Name',
      accessor: 'name',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13.5px' }}>{val}</div>
          {row.email && (
            <div style={{ fontSize: '11px', color: '#64748B' }}>{row.email}</div>
          )}
        </div>
      ),
    },
    {
      header: 'Owner Name',
      accessor: 'ownerName',
      sortable: true,
      render: (val, row) => (
        <span style={{ fontWeight: 600, color: '#1E293B', fontSize: '13px' }}>
          {val || row.manager || 'N/A'}
        </span>
      ),
    },
    {
      header: 'Location',
      accessor: 'city',
      sortable: true,
      render: (val, row) => `${val || 'Central City'}${row.address ? ` • ${row.address}` : ''}`,
    },
    {
      header: 'Contact No',
      accessor: 'phone',
      render: (val) => val || 'N/A',
    },
    {
      header: 'Account Status',
      accessor: 'status',
      sortable: true,
      render: (val, row) => {
        const isApproved = (row.approvalStatus || '').toLowerCase() === 'approved';
        const isRejected = (row.approvalStatus || '').toLowerCase() === 'rejected';
        const displayStatus = isApproved ? (val || 'Active') : isRejected ? 'Rejected' : 'Pending Verification';
        return (
          <AccountStatusSelect
            value={displayStatus}
            onChange={(nextStatus) => {
              if (!isApproved && nextStatus === 'Active') {
                approvePharmacy(row.id);
              }
              updatePharmacy(row.id, { status: nextStatus });
              showToast(`Pharmacy "${row.name}" marked as ${nextStatus}.`);
            }}
          />
        );
      },
    },
    {
      header: 'Action',
      accessor: 'id',
      render: (_, row) => {
        const isSuspended = (row.status || '').toLowerCase() === 'inactive' || (row.status || '').toLowerCase() === 'suspended';
        return (
          <RowActionsDropdown
            rowId={row.id}
            activeMenu={openPharmaActionRow}
            setActiveMenu={setOpenPharmaActionRow}
            items={[
              {
                label: 'View',
                icon: Eye,
                color: '#1D4ED8',
                hoverBg: '#EFF6FF',
                onClick: () => handleOpenVerify(row),
              },
              {
                label: 'Approve',
                icon: CheckCircle2,
                color: '#059669',
                hoverBg: '#ECFDF5',
                onClick: () => {
                  handleDirectApprove(row.id);
                  showToast(`✓ Pharmacy "${row.name}" is now Approved & Active. Login access is now active!`);
                },
              },
              {
                label: 'Suspend',
                icon: UserCheck,
                color: '#B45309',
                hoverBg: '#FFFBEB',
                onClick: () => {
                  updatePharmacy(row.id, { status: 'Inactive' });
                  showToast(`Pharmacy "${row.name}" marked as Inactive.`);
                },
              },
              {
                label: 'Reject',
                icon: XCircle,
                color: '#D97706',
                hoverBg: '#FFFBEB',
                onClick: () => handleOpenRejectDialog(row),
              },
              {
                label: 'Delete',
                icon: Trash2,
                color: '#DC2626',
                hoverBg: '#FEF2F2',
                dividerBefore: true,
                onClick: () => setDeleteDialog({ open: true, item: row, type: 'pharmacy' }),
              },
            ]}
          />
        );
      },
    },
  ];

  // Actions formatted matching DoctorManagement, LabManagement, HospitalManagement (Icons in actionDropdown)
  const pharmaActions = [
    {
      label: 'Seen',
      tooltip: 'Verify Pharmacy Credentials & Compliance (तपासणी करणे)',
      type: 'view',
      icon: Eye,
      onClick: handleOpenVerify,
    },
    {
      label: 'Edit',
      tooltip: 'Edit Pharmacy Details (माहिती संपादित करणे)',
      type: 'edit',
      icon: Edit2,
      onClick: handleOpenEditPharma,
    },
    {
      label: 'Approve',
      tooltip: 'Approve Pharmacy Partner (नोंदणी मंजूर करा)',
      icon: Check,
      color: '#059669',
      show: (p) => p.approvalStatus === 'Pending Verification' || p.approvalStatus === 'Pending',
      onClick: (p) => handleDirectApprove(p.id),
    },
    {
      label: 'Reject',
      tooltip: 'Reject Pharmacy Application (नोंदणी नाकारा)',
      icon: XCircle,
      color: '#DC2626',
      show: (p) => p.approvalStatus === 'Pending Verification' || p.approvalStatus === 'Pending',
      onClick: handleOpenRejectDialog,
    },
    {
      label: 'Delete',
      tooltip: 'Remove Pharmacy Partner (काढून टाका)',
      type: 'delete',
      icon: Trash2,
      color: '#DC2626',
      onClick: (p) => setDeleteDialog({ open: true, item: p, type: 'pharmacy' }),
    },
  ];

  // 2. Medicine Formulary Columns
  const medColumns = [
    {
      header: 'Medicine / Therapeutic Compound',
      accessor: 'name',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>{val}</span>
            <span style={{ color: '#0D47A1', fontSize: '11px', fontWeight: 700, backgroundColor: '#EBF3FF', padding: '1px 6px', borderRadius: '4px' }}>
              {row.dosage}
            </span>
            {row.prescriptionRequired ? (
              <span style={{ fontSize: '10px', fontWeight: 800, backgroundColor: '#FEE2E2', color: '#DC2626', padding: '1px 5px', borderRadius: '4px' }}>
                Rx
              </span>
            ) : (
              <span style={{ fontSize: '10px', fontWeight: 800, backgroundColor: '#DCFCE7', color: '#166534', padding: '1px 5px', borderRadius: '4px' }}>
                OTC
              </span>
            )}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            Generic: <strong>{row.genericName}</strong> • Form: {row.type} • Mfr: {row.manufacturer}
          </div>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: 'category',
      sortable: true,
      render: (val) => (
        <span
          style={{
            padding: '3px 8px',
            borderRadius: '6px',
            backgroundColor: '#F8FAFC',
            color: '#334155',
            fontSize: '12px',
            fontWeight: 600,
            border: '1px solid #E2E8F0',
          }}
        >
          {val}
        </span>
      ),
    },
    {
      header: 'Unit Price',
      accessor: 'unitPrice',
      sortable: true,
      render: (val, row) => (
        <strong style={{ color: '#059669', fontSize: '13px' }}>
          ${Number(val ?? row.price ?? 0).toFixed(2)}
        </strong>
      ),
    },
    {
      header: 'Stock / Reorder Level',
      accessor: 'stockCount',
      sortable: true,
      render: (val, row) => {
        const count = val ?? row.stockQuantity ?? 0;
        const reorder = row.reorderLevel || 50;
        const isOut = count === 0;
        const isLow = count > 0 && count <= reorder;

        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Package size={14} color={isOut ? '#DC2626' : isLow ? '#D97706' : '#059669'} />
              <span style={{ fontWeight: 800, color: isOut ? '#DC2626' : isLow ? '#D97706' : '#0F172A' }}>
                {count} Units
              </span>
            </div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>
              Reorder threshold: {reorder}
            </div>
          </div>
        );
      },
    },
    {
      header: 'Batch & Expiry',
      accessor: 'expiryDate',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A' }}>{val}</div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>Batch: {row.batchNumber || 'N/A'}</div>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (val, row) => {
        const count = Number(row.stockCount ?? row.stockQuantity ?? 0);
        const reorder = Number(row.reorderLevel || 50);
        const currentVal = val || (count === 0 ? 'Out of Stock' : count <= reorder ? 'Low Stock' : 'In Stock');
        const isInStock = currentVal === 'In Stock';
        const isOutOfStock = currentVal === 'Out of Stock';
        const isLowStock = currentVal === 'Low Stock';

        return (
          <div style={{ display: 'inline-flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <select
              value={currentVal}
              onChange={(e) => handleToggleMedicineStock(row, e.target.value)}
              title="Click to change Stock Status (साठा स्थिती बदला)"
              style={{
                width: isOutOfStock ? '124px' : isLowStock ? '118px' : '110px',
                height: '28px',
                padding: '2px 8px 2px 10px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
                border: isInStock
                  ? '1.5px solid #A7F3D0'
                  : isOutOfStock
                  ? '1.5px solid #FECACA'
                  : '1.5px solid #FDE68A',
                backgroundColor: isInStock
                  ? '#ECFDF5'
                  : isOutOfStock
                  ? '#FEF2F2'
                  : '#FFFBEB',
                color: isInStock
                  ? '#065F46'
                  : isOutOfStock
                  ? '#991B1B'
                  : '#92400E',
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                transition: 'all 0.15s ease',
              }}
            >
              <option value="In Stock" style={{ color: '#065F46', fontWeight: 700 }}>● In Stock</option>
              <option value="Low Stock" style={{ color: '#92400E', fontWeight: 700 }}>▲ Low Stock</option>
              <option value="Out of Stock" style={{ color: '#991B1B', fontWeight: 700 }}>✕ Out of Stock</option>
            </select>
          </div>
        );
      },
    },
  ];

  const medActions = [
    {
      label: 'Seen',
      tooltip: 'View Clinical Specifications (माहिती पाहणे)',
      type: 'view',
      icon: Eye,
      onClick: (m) => setMedicineDetailsModal({ open: true, medicine: m }),
    },
    {
      label: 'Stock In',
      tooltip: 'Mark as In Stock (साठ्यात उपलब्ध करा)',
      icon: CheckCircle,
      color: '#059669',
      show: (m) => m.status !== 'In Stock',
      onClick: (m) => handleToggleMedicineStock(m, 'In Stock'),
    },
    {
      label: 'Stock Out',
      tooltip: 'Mark as Out of Stock (साठा संपला म्हणून नोंदवा)',
      icon: XCircle,
      color: '#DC2626',
      show: (m) => m.status !== 'Out of Stock',
      onClick: (m) => handleToggleMedicineStock(m, 'Out of Stock'),
    },
    {
      label: 'Edit',
      tooltip: 'Edit Medicine Formulary (माहिती संपादित करणे)',
      type: 'edit',
      icon: Edit2,
      onClick: handleOpenEditMedicine,
    },
    {
      label: 'Adjust',
      tooltip: 'Adjust Stock & Inventory (साठा नियंत्रण)',
      icon: Sliders,
      color: '#D97706',
      onClick: handleOpenStockAdjust,
    },
    {
      label: 'Restock',
      tooltip: 'Quick Restock +100 Units (+100 साठा भरा)',
      icon: RotateCcw,
      color: '#059669',
      onClick: (m) => adjustMedicineStock(m.id, 100, 'add', 'Quick 100 Unit Restock'),
    },
    {
      label: 'Delete',
      tooltip: 'Remove Medicine from Formulary (काढून टाका)',
      type: 'delete',
      icon: Trash2,
      color: '#DC2626',
      onClick: (m) => setDeleteDialog({ open: true, item: m, type: 'medicine' }),
    },
  ];

  // 3. Stock Management Columns
  const stockColumns = [
    {
      header: 'Pharmaceutical Item',
      accessor: 'name',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A' }}>
            {val} <span style={{ color: '#0D47A1', fontSize: '11px' }}>({row.dosage})</span>
          </div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            Category: {row.category} • Batch: {row.batchNumber || 'Active'}
          </div>
        </div>
      ),
    },
    {
      header: 'Stock Health Indicator',
      accessor: 'stockCount',
      sortable: true,
      render: (val, row) => {
        const count = val ?? row.stockQuantity ?? 0;
        const reorder = row.reorderLevel || 50;
        const percentage = Math.min(100, Math.round((count / (reorder * 2)) * 100));

        let barColor = '#10B981'; // Green
        if (count === 0) barColor = '#EF4444'; // Red
        else if (count <= reorder) barColor = '#F59E0B'; // Amber

        return (
          <div style={{ width: '160px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
              <span style={{ fontWeight: 700, color: count <= reorder ? '#DC2626' : '#0F172A' }}>
                {count} / {reorder} min
              </span>
              <span style={{ color: '#64748B' }}>{percentage}%</span>
            </div>
            <div style={{ width: '100%', height: '6px', backgroundColor: '#E2E8F0', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: `${percentage}%`, height: '100%', backgroundColor: barColor, borderRadius: '3px' }} />
            </div>
          </div>
        );
      },
    },
    {
      header: 'Valuation',
      accessor: 'unitPrice',
      sortable: true,
      render: (val, row) => {
        const count = row.stockCount ?? row.stockQuantity ?? 0;
        const unit = Number(val ?? row.price ?? 0);
        const total = count * unit;
        return (
          <div>
            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>${total.toFixed(2)}</div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>@ ${unit.toFixed(2)} / unit</div>
          </div>
        );
      },
    },
    {
      header: 'Storage Directive',
      accessor: 'storageRequirement',
      render: (val) => (
        <span style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <ThermometerSnowflake size={12} color="#0D47A1" />
          {val || 'Controlled Room Temperature'}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (val, row) => {
        const count = Number(row.stockCount ?? row.stockQuantity ?? 0);
        const reorder = Number(row.reorderLevel || 50);
        const currentVal = val || (count === 0 ? 'Out of Stock' : count <= reorder ? 'Low Stock' : 'In Stock');
        const isInStock = currentVal === 'In Stock';
        const isOutOfStock = currentVal === 'Out of Stock';
        const isLowStock = currentVal === 'Low Stock';

        return (
          <div style={{ display: 'inline-flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <select
              value={currentVal}
              onChange={(e) => handleToggleMedicineStock(row, e.target.value)}
              title="Click to change Stock Status (साठा स्थिती बदला)"
              style={{
                width: isOutOfStock ? '124px' : isLowStock ? '118px' : '110px',
                height: '28px',
                padding: '2px 8px 2px 10px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
                border: isInStock
                  ? '1.5px solid #A7F3D0'
                  : isOutOfStock
                  ? '1.5px solid #FECACA'
                  : '1.5px solid #FDE68A',
                backgroundColor: isInStock
                  ? '#ECFDF5'
                  : isOutOfStock
                  ? '#FEF2F2'
                  : '#FFFBEB',
                color: isInStock
                  ? '#065F46'
                  : isOutOfStock
                  ? '#991B1B'
                  : '#92400E',
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                transition: 'all 0.15s ease',
              }}
            >
              <option value="In Stock" style={{ color: '#065F46', fontWeight: 700 }}>● In Stock</option>
              <option value="Low Stock" style={{ color: '#92400E', fontWeight: 700 }}>▲ Low Stock</option>
              <option value="Out of Stock" style={{ color: '#991B1B', fontWeight: 700 }}>✕ Out of Stock</option>
            </select>
          </div>
        );
      },
    },
  ];

  const stockActions = [
    {
      label: 'Stock In',
      tooltip: 'Mark as In Stock (साठ्यात उपलब्ध करा)',
      icon: CheckCircle,
      color: '#059669',
      show: (m) => m.status !== 'In Stock',
      onClick: (m) => handleToggleMedicineStock(m, 'In Stock'),
    },
    {
      label: 'Stock Out',
      tooltip: 'Mark as Out of Stock (साठा संपला म्हणून नोंदवा)',
      icon: XCircle,
      color: '#DC2626',
      show: (m) => m.status !== 'Out of Stock',
      onClick: (m) => handleToggleMedicineStock(m, 'Out of Stock'),
    },
    {
      label: 'Restock',
      tooltip: 'Quick Restock +100 Units (+100 साठा भरा)',
      icon: RotateCcw,
      color: '#059669',
      onClick: (m) => adjustMedicineStock(m.id, 100, 'add', 'Quick 100 Unit Formulary Restock'),
    },
    {
      label: 'Adjust',
      tooltip: 'Custom Stock Audit & Adjustment (साठा तपासणी/बदल)',
      icon: Sliders,
      color: '#0D47A1',
      onClick: handleOpenStockAdjust,
    },
    {
      label: 'Seen',
      tooltip: 'View Specifications (तपशील पहा)',
      type: 'view',
      icon: Eye,
      onClick: (m) => setMedicineDetailsModal({ open: true, medicine: m }),
    },
    {
      label: 'Edit',
      tooltip: 'Edit Medicine (माहिती संपादित करा)',
      type: 'edit',
      icon: Edit2,
      onClick: handleOpenEditMedicine,
    },
  ];

  // 4. Categories Columns (if in Table View)
  const categoryColumns = [
    {
      header: 'Category Name & Code',
      accessor: 'name',
      sortable: true,
      render: (val, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: '#EFF6FF',
              color: '#0D47A1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '11px',
            }}
          >
            {row.code ? row.code.slice(0, 4) : 'CAT'}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#0F172A' }}>{val}</div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>Code: {row.code || 'N/A'}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Therapeutic Scope & Description',
      accessor: 'description',
      render: (val) => (
        <span style={{ fontSize: '12px', color: '#475569', maxWidth: '320px', display: 'inline-block' }}>
          {val}
        </span>
      ),
    },
    {
      header: 'Storage Guidelines',
      accessor: 'storageCondition',
      render: (val) => (
        <span style={{ fontSize: '12px', color: '#334155', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <ThermometerSnowflake size={12} color="#0D47A1" />
          {val || 'Standard storage conditions'}
        </span>
      ),
    },
    {
      header: 'Formulary SKUs',
      accessor: 'id',
      render: (val, row) => {
        const count = medicines.filter((m) => m.category === row.name).length;
        return (
          <span style={{ fontWeight: 700, color: '#0D47A1', backgroundColor: '#EBF3FF', padding: '3px 8px', borderRadius: '6px', fontSize: '12px' }}>
            {count} Medicines
          </span>
        );
      },
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (val) => <StatusBadge status={val} size="sm" />,
    },
  ];

  const categoryActions = [
    {
      label: 'Edit',
      tooltip: 'Edit Category (वर्गवारी संपादित करा)',
      type: 'edit',
      icon: Edit2,
      onClick: handleOpenEditCategory,
    },
    {
      label: 'Delete',
      tooltip: 'Remove Category (वर्गवारी काढून टाका)',
      type: 'delete',
      icon: Trash2,
      color: '#DC2626',
      onClick: (c) => setDeleteDialog({ open: true, item: c, type: 'category' }),
    },
  ];

  // 5. Orders Columns
  const orderColumns = [
    {
      header: 'Order Number & Date',
      accessor: 'orderNumber',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0D47A1', fontSize: '13px' }}>{val}</div>
          <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={11} /> {row.orderDate}
          </div>
        </div>
      ),
    },
    {
      header: 'Patient & Prescriber',
      accessor: 'patientName',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <User size={12} color="#64748B" /> {val}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            Prescribed by: <strong>{row.doctorName || 'Dr. Arthur Pendelton'}</strong>
          </div>
          <div style={{ fontSize: '11px', color: '#059669' }}>
            Ref: {row.prescriptionRef || 'RX-DIRECT'}
          </div>
        </div>
      ),
    },
    {
      header: 'Fulfillment & Delivery',
      accessor: 'pharmacyName',
      render: (val, row) => (
        <div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#1E293B' }}>{val}</div>
          <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Truck size={11} color="#0D47A1" /> {row.deliveryType} • {row.roomOrAddress}
          </div>
        </div>
      ),
    },
    {
      header: 'Items & Total',
      accessor: 'totalAmount',
      sortable: true,
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 800, color: '#059669', fontSize: '13px' }}>
            ${Number(val || 0).toFixed(2)}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            {row.items?.length || 1} Item(s) • <span style={{ color: '#2563EB', fontWeight: 600 }}>{row.paymentStatus}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Order Status',
      accessor: 'status',
      sortable: true,
      render: (val, row) => {
        const currentStatus = val || 'Pending Verification';
        let bg = '#FFFBEB';
        let color = '#92400E';
        let border = '#FDE68A';
        let selectWidth = '155px';

        if (currentStatus === 'Processing') {
          bg = '#EFF6FF';
          color = '#1D4ED8';
          border = '#BFDBFE';
          selectWidth = '126px';
        } else if (currentStatus === 'Dispatched') {
          bg = '#FAF5FF';
          color = '#7C3AED';
          border = '#E9D5FF';
          selectWidth = '130px';
        } else if (currentStatus === 'Delivered') {
          bg = '#ECFDF5';
          color = '#065F46';
          border = '#A7F3D0';
          selectWidth = '120px';
        } else if (currentStatus === 'Cancelled') {
          bg = '#FEF2F2';
          color = '#991B1B';
          border = '#FECACA';
          selectWidth = '115px';
        }

        return (
          <div style={{ display: 'inline-flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <select
              value={currentStatus}
              onChange={(e) => handleUpdateOrderStatus(row.id, e.target.value)}
              style={{
                width: selectWidth,
                height: '28px',
                padding: '2px 8px 2px 10px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
                backgroundColor: bg,
                color: color,
                border: `1.5px solid ${border}`,
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                transition: 'all 0.15s ease',
              }}
            >
              <option value="Pending Verification" style={{ color: '#92400E', fontWeight: 700 }}>⏳ Pending</option>
              <option value="Processing" style={{ color: '#1D4ED8', fontWeight: 700 }}>● Processing</option>
              <option value="Dispatched" style={{ color: '#7C3AED', fontWeight: 700 }}>● Dispatched</option>
              <option value="Delivered" style={{ color: '#065F46', fontWeight: 700 }}>● Delivered</option>
              <option value="Cancelled" style={{ color: '#991B1B', fontWeight: 700 }}>✕ Cancelled</option>
            </select>
          </div>
        );
      },
    },
  ];

  const orderActions = [
    {
      label: 'Seen',
      tooltip: 'View Order & Prescription Details (तपशील पहा)',
      type: 'view',
      icon: Eye,
      onClick: (ord) => setOrderDetailsModal({ open: true, order: ord }),
    },
    {
      label: 'Processing',
      tooltip: 'Mark as Processing in Pharmacy (तयार करा)',
      icon: Clock,
      color: '#1D4ED8',
      show: (ord) => ord.status === 'Pending Verification',
      onClick: (ord) => handleUpdateOrderStatus(ord.id, 'Processing'),
    },
    {
      label: 'Dispatched',
      tooltip: 'Mark Dispatched for Delivery (डिलिव्हरीसाठी पाठवा)',
      icon: Truck,
      color: '#7C3AED',
      show: (ord) => ord.status === 'Processing' || ord.status === 'Pending Verification',
      onClick: (ord) => handleUpdateOrderStatus(ord.id, 'Dispatched'),
    },
    {
      label: 'Delivered',
      tooltip: 'Mark Delivered (वितरण पूर्ण झाले)',
      icon: Check,
      color: '#059669',
      show: (ord) => ord.status === 'Dispatched' || ord.status === 'Processing',
      onClick: (ord) => handleUpdateOrderStatus(ord.id, 'Delivered'),
    },
    {
      label: 'Cancel',
      tooltip: 'Cancel Order (ऑर्डर रद्द करा)',
      icon: XCircle,
      color: '#DC2626',
      show: (ord) => ord.status !== 'Delivered' && ord.status !== 'Cancelled',
      onClick: (ord) => handleUpdateOrderStatus(ord.id, 'Cancelled'),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Toast Alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            backgroundColor: '#071838',
            color: '#FFFFFF',
            padding: '14px 22px',
            borderRadius: '10px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <Sparkles size={16} color="#00BFA5" />
          <span>{toastMessage}</span>
        </div>
      )}
      {/* Page Header matching other Admin sections */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.02em' }}>
            <Pill size={24} color="#0D47A1" />
            <span>Pharmacy Network & Medicine Dispensing Operations</span>
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
            Verify state FDA drug licenses, review pending registrations, and oversee dispensary operations.
          </p>
        </div>
      </div>

      {/* Clean 4-Tab Bar (Aligned with Admin Panel Pharmacy Management) */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '2px solid #E2E8F0',
          paddingBottom: '2px',
          overflowX: 'auto',
        }}
      >
        {[
          { key: 'ALL', label: `All Pharmacies (${pharmacies.length})` },
          { key: 'Approved', label: `Approved Pharmacies (${approvedPharmaciesCount})` },
          { key: 'Pending Verification', label: `Pending Approvals (${pendingPharmaciesCount})` },
          { key: 'Rejected', label: `Rejected Pharmacies (${pharmacies.filter((p) => p.approvalStatus === 'Rejected').length})` },
        ].map((tab) => {
          const isActive = pharmaFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab('pharmacies');
                setPharmaFilter(tab.key);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                border: 'none',
                background: 'transparent',
                borderBottom: isActive ? '2.5px solid #0D47A1' : '2.5px solid transparent',
                marginBottom: '-2px',
                color: isActive ? '#0D47A1' : '#64748B',
                fontWeight: isActive ? 700 : 600,
                fontSize: '13.5px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}
            >
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: PARTNER PHARMACIES ================= */}
      {activeTab === 'pharmacies' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <DataTable
            columns={pharmaColumns}
            data={filteredPharmacies}
            searchPlaceholder="Search pharmacies by name, license number, pharmacist, or city..."
          />
        </div>
      )}

      {/* ================= TAB 2: MEDICINES FORMULARY ================= */}
      {activeTab === 'medicines' && (
        <DataTable
          title="Clinical Medicine Formulary & Catalog"
          subtitle="Manage active medications, strengths, therapeutic classifications, and dispensing prices"
          columns={medColumns}
          data={medicines}
          actions={medActions}
          searchPlaceholder="Search medicine by trade name, generic compound, category or manufacturer..."
          actionDropdown={true}
        />
      )}

      {/* ================= TAB 3: STOCK & INVENTORY CONTROL ================= */}
      {activeTab === 'stock' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Critical Stock Alert Banner if items are out or low */}
          {(outOfStockCount > 0 || lowStockCount > 0) && (
            <div
              style={{
                backgroundColor: '#FEF2F2',
                border: '1px solid #FCA5A5',
                borderRadius: '12px',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <AlertTriangle size={24} color="#DC2626" />
                <div>
                  <div style={{ fontWeight: 800, color: '#991B1B', fontSize: '14px' }}>
                    Stock Depletion Alert: {outOfStockCount} Out-of-Stock, {lowStockCount} Critical Reorder Level!
                  </div>
                  <div style={{ fontSize: '12px', color: '#B91C1C' }}>
                    Immediate purchase order generation recommended for highlighted medications to avoid dispensing delays.
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setStockFilter('OUT')}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    backgroundColor: '#DC2626',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  View Out-of-Stock
                </button>
                <button
                  type="button"
                  onClick={() => setStockFilter('LOW')}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    backgroundColor: '#D97706',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  View Low Stock
                </button>
              </div>
            </div>
          )}

          {/* Sub-Filter Pills - formatted exactly like other sections */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setStockFilter('ALL')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: stockFilter === 'ALL' ? '#0D47A1' : '#F1F5F9',
                color: stockFilter === 'ALL' ? '#FFFFFF' : '#475569',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              All Stock Items ({medicines.length})
            </button>

            <button
              type="button"
              onClick={() => setStockFilter('OUT')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: stockFilter === 'OUT' ? '#DC2626' : '#FEF2F2',
                color: stockFilter === 'OUT' ? '#FFFFFF' : '#991B1B',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Out of Stock ({outOfStockCount})
            </button>

            <button
              type="button"
              onClick={() => setStockFilter('LOW')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: stockFilter === 'LOW' ? '#D97706' : '#FEF3C7',
                color: stockFilter === 'LOW' ? '#FFFFFF' : '#92400E',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Low Stock Warning ({lowStockCount})
            </button>

            <button
              type="button"
              onClick={() => setStockFilter('ADEQUATE')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: stockFilter === 'ADEQUATE' ? '#059669' : '#ECFDF5',
                color: stockFilter === 'ADEQUATE' ? '#FFFFFF' : '#065F46',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Adequate Stock ({inStockCount})
            </button>
          </div>

          <DataTable
            title="Real-Time Medicine Stock & Valuation"
            subtitle="Track live units, reorder levels, adjust inventory counts and replenish stock"
            columns={stockColumns}
            data={filteredStockMedicines}
            actions={stockActions}
            searchPlaceholder="Search stock by item name, dosage or storage instructions..."
            actionDropdown={true}
          />
        </div>
      )}

      {/* ================= TAB 4: MEDICINE CATEGORIES ================= */}
      {activeTab === 'categories' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Subheader and View Mode Toggle */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              padding: '16px 20px',
              border: '1px solid #E2E8F0',
            }}
          >
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Therapeutic Disciplines & Medicine Categories ({medicineCategories.length})
              </h2>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0' }}>
                Organize medications by anatomical therapeutic chemical (ATC) classification and storage guidelines.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Toggle Grid vs Table */}
              <div style={{ display: 'flex', backgroundColor: '#F1F5F9', padding: '3px', borderRadius: '8px' }}>
                <button
                  type="button"
                  onClick={() => setCategoryViewMode('grid')}
                  title="Cards Grid View"
                  style={{
                    padding: '5px 8px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: categoryViewMode === 'grid' ? '#FFFFFF' : 'transparent',
                    color: categoryViewMode === 'grid' ? '#0D47A1' : '#64748B',
                    boxShadow: categoryViewMode === 'grid' ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryViewMode('table')}
                  title="Table View"
                  style={{
                    padding: '5px 8px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: categoryViewMode === 'table' ? '#FFFFFF' : 'transparent',
                    color: categoryViewMode === 'table' ? '#0D47A1' : '#64748B',
                    boxShadow: categoryViewMode === 'table' ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <TableIcon size={15} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleOpenAddCategory}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <Plus size={15} />
                <span>Add Category</span>
              </button>
            </div>
          </div>

          {categoryViewMode === 'grid' ? (
            /* Categories Grid matching LabManagement.jsx */
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '16px',
              }}
            >
              {medicineCategories.map((cat) => {
                const count = medicines.filter((m) => m.category === cat.name).length;
                return (
                  <div
                    key={cat.id}
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      padding: '18px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                      transition: 'transform 0.15s ease',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            backgroundColor: '#EFF6FF',
                            color: '#0D47A1',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            letterSpacing: '0.5px',
                          }}
                        >
                          {cat.code || 'ATC-CODE'}
                        </span>
                        <StatusBadge status={cat.status || 'Active'} size="sm" />
                      </div>

                      <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px' }}>
                        {cat.name}
                      </h3>
                      <p style={{ fontSize: '12px', color: '#64748B', lineHeight: '1.5', margin: '0 0 14px', minHeight: '36px' }}>
                        {cat.description || 'Therapeutic formulation category.'}
                      </p>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#334155', borderTop: '1px solid #F1F5F9', paddingTop: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#64748B' }}>Catalog Medicines:</span>
                          <strong style={{ color: '#0D47A1' }}>{count} Formulations</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#64748B' }}>Storage Directive:</span>
                          <span style={{ fontSize: '11px', color: '#334155' }}>{cat.storageCondition || 'Room Temp'}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', marginTop: '16px', borderTop: '1px solid #F1F5F9', paddingTop: '14px' }}>
                      <button
                        type="button"
                        onClick={() => setActiveTab('medicines')}
                        style={{
                          flex: 1,
                          padding: '7px 12px',
                          borderRadius: '8px',
                          border: '1px solid #CBD5E1',
                          backgroundColor: '#FFFFFF',
                          color: '#0D47A1',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        View Medicines
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEditCategory(cat)}
                        style={{
                          padding: '7px 12px',
                          borderRadius: '8px',
                          border: '1px solid #CBD5E1',
                          backgroundColor: '#FFFFFF',
                          color: '#334155',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteDialog({ open: true, item: cat, type: 'category' })}
                        style={{
                          padding: '7px 10px',
                          borderRadius: '8px',
                          border: '1px solid #FECACA',
                          backgroundColor: '#FEF2F2',
                          color: '#DC2626',
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <DataTable
              title="Medicine Categories & Classifications"
              subtitle="Group medications by therapeutic chemical classification and storage guidelines"
              columns={categoryColumns}
              data={medicineCategories}
              actions={categoryActions}
              searchPlaceholder="Search category by name or code..."
              actionDropdown={true}
            />
          )}
        </div>
      )}

      {/* ================= TAB 5: PHARMACY ORDERS ================= */}
      {activeTab === 'orders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Orders Sub-Filter Pills - formatted exactly like other sections */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setOrderStatusFilter('ALL')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: orderStatusFilter === 'ALL' ? '#0D47A1' : '#F1F5F9',
                color: orderStatusFilter === 'ALL' ? '#FFFFFF' : '#475569',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              All Orders ({pharmacyOrders.length})
            </button>

            <button
              type="button"
              onClick={() => setOrderStatusFilter('Pending Verification')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: orderStatusFilter === 'Pending Verification' ? '#D97706' : '#FEF3C7',
                color: orderStatusFilter === 'Pending Verification' ? '#FFFFFF' : '#92400E',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Pending Verification ({pharmacyOrders.filter((o) => o.status === 'Pending Verification').length})
            </button>

            <button
              type="button"
              onClick={() => setOrderStatusFilter('Processing')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: orderStatusFilter === 'Processing' ? '#2563EB' : '#EFF6FF',
                color: orderStatusFilter === 'Processing' ? '#FFFFFF' : '#1D4ED8',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Processing ({pharmacyOrders.filter((o) => o.status === 'Processing').length})
            </button>

            <button
              type="button"
              onClick={() => setOrderStatusFilter('Dispatched')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: orderStatusFilter === 'Dispatched' ? '#7C3AED' : '#F5F3FF',
                color: orderStatusFilter === 'Dispatched' ? '#FFFFFF' : '#6D28D9',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Dispatched ({pharmacyOrders.filter((o) => o.status === 'Dispatched').length})
            </button>

            <button
              type="button"
              onClick={() => setOrderStatusFilter('Delivered')}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: orderStatusFilter === 'Delivered' ? '#059669' : '#ECFDF5',
                color: orderStatusFilter === 'Delivered' ? '#FFFFFF' : '#065F46',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Delivered ({pharmacyOrders.filter((o) => o.status === 'Delivered').length})
            </button>
          </div>

          <DataTable
            title="Pharmacy Dispensing & Delivery Orders"
            subtitle="Track electronic prescriptions, hospital bedside fulfillment, and outpatient courier tracking"
            columns={orderColumns}
            data={filteredOrders}
            actions={orderActions}
            searchPlaceholder="Search orders by order number, patient name, doctor or prescription ref..."
            actionDropdown={true}
          />
        </div>
      )}

      {/* ================= MODAL 1: REGISTER NEW PHARMACY ================= */}
      <AdminModal
        isOpen={registerPharmacyModalOpen}
        onClose={() => setRegisterPharmacyModalOpen(false)}
        title="नवीन Pharmacy Register करा"
        subtitle="Register new hospital affiliated or retail dispensary partner with license validation"
        maxWidth="640px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRegisterPharmacyModalOpen(false)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveRegisterPharma}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Register Pharmacy Partner
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveRegisterPharma} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Pharmacy / Dispensary Name *
            </label>
            <input
              type="text"
              value={pharmaForm.name}
              onChange={(e) => setPharmaForm({ ...pharmaForm, name: e.target.value })}
              placeholder="e.g. CareWell Central Chemist"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                State License Number *
              </label>
              <input
                type="text"
                value={pharmaForm.licenseNumber}
                onChange={(e) => setPharmaForm({ ...pharmaForm, licenseNumber: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                City *
              </label>
              <input
                type="text"
                value={pharmaForm.city}
                onChange={(e) => setPharmaForm({ ...pharmaForm, city: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Full Physical Address *
            </label>
            <input
              type="text"
              value={pharmaForm.address}
              onChange={(e) => setPharmaForm({ ...pharmaForm, address: e.target.value })}
              placeholder="e.g. Building 4, Medical Enclave, 2nd Avenue"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Pharmacist-In-Charge / Manager *
              </label>
              <input
                type="text"
                value={pharmaForm.manager}
                onChange={(e) => setPharmaForm({ ...pharmaForm, manager: e.target.value })}
                placeholder="e.g. Priya Narayanan, RPh"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Pharmacist Council Reg No *
              </label>
              <input
                type="text"
                value={pharmaForm.pharmacistRegNo}
                onChange={(e) => setPharmaForm({ ...pharmaForm, pharmacistRegNo: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Phone Contact *
              </label>
              <input
                type="text"
                value={pharmaForm.phone}
                onChange={(e) => setPharmaForm({ ...pharmaForm, phone: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Official Email
              </label>
              <input
                type="email"
                value={pharmaForm.email}
                onChange={(e) => setPharmaForm({ ...pharmaForm, email: e.target.value })}
                placeholder="pharmacy@dispensary.com"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Delivery Logistics Partner
              </label>
              <select
                value={pharmaForm.deliveryPartner}
                onChange={(e) => setPharmaForm({ ...pharmaForm, deliveryPartner: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              >
                <option value="FedEx Healthcare Cold-Chain">FedEx Healthcare Cold-Chain</option>
                <option value="DHL Temp-Controlled Express">DHL Temp-Controlled Express</option>
                <option value="Internal Hospital Courier Network">Internal Hospital Courier Network</option>
                <option value="Local Courier / In-Person Pickup">Local Courier / In-Person Pickup</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Operating Hours
              </label>
              <input
                type="text"
                value={pharmaForm.openingHours}
                onChange={(e) => setPharmaForm({ ...pharmaForm, openingHours: e.target.value })}
                placeholder="e.g. 24 Hours / 7 Days or 08:00 AM - 10:00 PM"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', padding: '10px 0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={pharmaForm.coldChainCertified}
                onChange={(e) => setPharmaForm({ ...pharmaForm, coldChainCertified: e.target.checked })}
              />
              <span style={{ fontWeight: 600, color: '#1E293B' }}>Cold-Chain Certified (Refrigeration Log compliant)</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={pharmaForm.isHospitalAffiliated}
                onChange={(e) => setPharmaForm({ ...pharmaForm, isHospitalAffiliated: e.target.checked })}
              />
              <span style={{ fontWeight: 600, color: '#1E293B' }}>In-House Hospital Affiliated</span>
            </label>
          </div>
        </form>
      </AdminModal>

      {/* ================= MODAL 1B: EDIT PHARMACY ================= */}
      <AdminModal
        isOpen={editPharmacyModal.open}
        onClose={() => setEditPharmacyModal({ open: false, pharmacy: null })}
        title="Edit Pharmacy Partner Details"
        subtitle="Update registered dispensary credentials, contact, and logistics information"
        maxWidth="640px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditPharmacyModal({ open: false, pharmacy: null })}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveEditPharma}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Update Pharmacy
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveEditPharma} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Pharmacy / Dispensary Name *
            </label>
            <input
              type="text"
              value={pharmaForm.name}
              onChange={(e) => setPharmaForm({ ...pharmaForm, name: e.target.value })}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                State License Number *
              </label>
              <input
                type="text"
                value={pharmaForm.licenseNumber}
                onChange={(e) => setPharmaForm({ ...pharmaForm, licenseNumber: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                City *
              </label>
              <input
                type="text"
                value={pharmaForm.city}
                onChange={(e) => setPharmaForm({ ...pharmaForm, city: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Full Physical Address *
            </label>
            <input
              type="text"
              value={pharmaForm.address}
              onChange={(e) => setPharmaForm({ ...pharmaForm, address: e.target.value })}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Pharmacist-In-Charge / Manager *
              </label>
              <input
                type="text"
                value={pharmaForm.manager}
                onChange={(e) => setPharmaForm({ ...pharmaForm, manager: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Pharmacist Council Reg No *
              </label>
              <input
                type="text"
                value={pharmaForm.pharmacistRegNo}
                onChange={(e) => setPharmaForm({ ...pharmaForm, pharmacistRegNo: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Phone Contact *
              </label>
              <input
                type="text"
                value={pharmaForm.phone}
                onChange={(e) => setPharmaForm({ ...pharmaForm, phone: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Official Email
              </label>
              <input
                type="email"
                value={pharmaForm.email}
                onChange={(e) => setPharmaForm({ ...pharmaForm, email: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Delivery Logistics Partner
              </label>
              <select
                value={pharmaForm.deliveryPartner}
                onChange={(e) => setPharmaForm({ ...pharmaForm, deliveryPartner: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              >
                <option value="FedEx Healthcare Cold-Chain">FedEx Healthcare Cold-Chain</option>
                <option value="DHL Temp-Controlled Express">DHL Temp-Controlled Express</option>
                <option value="Internal Hospital Courier Network">Internal Hospital Courier Network</option>
                <option value="Local Courier / In-Person Pickup">Local Courier / In-Person Pickup</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Operating Hours
              </label>
              <input
                type="text"
                value={pharmaForm.openingHours}
                onChange={(e) => setPharmaForm({ ...pharmaForm, openingHours: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', padding: '10px 0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={pharmaForm.coldChainCertified}
                onChange={(e) => setPharmaForm({ ...pharmaForm, coldChainCertified: e.target.checked })}
              />
              <span style={{ fontWeight: 600, color: '#1E293B' }}>Cold-Chain Certified</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={pharmaForm.isHospitalAffiliated}
                onChange={(e) => setPharmaForm({ ...pharmaForm, isHospitalAffiliated: e.target.checked })}
              />
              <span style={{ fontWeight: 600, color: '#1E293B' }}>In-House Hospital Affiliated</span>
            </label>
          </div>
        </form>
      </AdminModal>

      {/* ================= MODAL 2: VERIFY PHARMACY DETAILS ================= */}
      <AdminModal
        isOpen={verifyPharmacyModal.open}
        onClose={() => setVerifyPharmacyModal({ open: false, pharmacy: null })}
        title="Pharmacy Details & License Verification"
        subtitle="Review official accreditation, pharmacist credentials and cold-chain compliance"
        maxWidth="620px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setVerifyPharmacyModal({ open: false, pharmacy: null })}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Close
            </button>

            <div style={{ display: 'flex', gap: '8px' }}>
              {verifyPharmacyModal.pharmacy?.approvalStatus !== 'Rejected' && (
                <button
                  type="button"
                  onClick={() => {
                    handleOpenRejectDialog(verifyPharmacyModal.pharmacy);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#DC2626',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  <XCircle size={15} />
                  <span>Reject Application</span>
                </button>
              )}

              {verifyPharmacyModal.pharmacy?.approvalStatus !== 'Approved' && (
                <button
                  type="button"
                  onClick={() => handleDirectApprove(verifyPharmacyModal.pharmacy.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#059669',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  <CheckCircle size={15} />
                  <span>Approve Pharmacy</span>
                </button>
              )}
            </div>
          </div>
        }
      >
        {verifyPharmacyModal.pharmacy && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Header info */}
            <div
              style={{
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>
                  {verifyPharmacyModal.pharmacy.name}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                  Registered on: {verifyPharmacyModal.pharmacy.registeredDate || '2024-01-10'}
                </div>
              </div>
              <StatusBadge status={verifyPharmacyModal.pharmacy.approvalStatus} />
            </div>

            {/* Rejection Reason Alert if rejected */}
            {verifyPharmacyModal.pharmacy.approvalStatus === 'Rejected' && (
              <div
                style={{
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FCA5A5',
                  padding: '12px 16px',
                  borderRadius: '8px',
                }}
              >
                <div style={{ fontWeight: 800, color: '#991B1B', fontSize: '13px', marginBottom: '2px' }}>
                  Application Rejected
                </div>
                <div style={{ fontSize: '12px', color: '#B91C1C' }}>
                  Reason: {verifyPharmacyModal.pharmacy.rejectionReason || 'Failed license or compliance verification standard.'}
                </div>
              </div>
            )}

            {/* Detailed Spec Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '13px' }}>
              <div style={{ padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div style={{ color: '#64748B', fontSize: '11px', fontWeight: 600 }}>STATE LICENSE NUMBER</div>
                <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                  {verifyPharmacyModal.pharmacy.licenseNumber}
                </div>
                <div style={{ fontSize: '11px', color: '#059669', marginTop: '2px' }}>✓ State Board Registry Active</div>
              </div>

              <div style={{ padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div style={{ color: '#64748B', fontSize: '11px', fontWeight: 600 }}>REGISTERED PHARMACIST</div>
                <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                  {verifyPharmacyModal.pharmacy.manager}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                  Council Reg: {verifyPharmacyModal.pharmacy.pharmacistRegNo || 'RPH-OR-44910'}
                </div>
              </div>

              <div style={{ padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div style={{ color: '#64748B', fontSize: '11px', fontWeight: 600 }}>COLD-CHAIN COMPLIANCE</div>
                <div style={{ fontWeight: 700, marginTop: '2px', color: verifyPharmacyModal.pharmacy.coldChainCertified ? '#059669' : '#DC2626' }}>
                  {verifyPharmacyModal.pharmacy.coldChainCertified ? '✓ Certified (2°C - 8°C Monitored)' : '✗ Not Certified'}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                  Automated continuous data logger
                </div>
              </div>

              <div style={{ padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div style={{ color: '#64748B', fontSize: '11px', fontWeight: 600 }}>LOGISTICS & DISPENSING</div>
                <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                  {verifyPharmacyModal.pharmacy.deliveryPartner}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                  Hours: {verifyPharmacyModal.pharmacy.openingHours}
                </div>
              </div>
            </div>

            <div style={{ padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              <div style={{ color: '#64748B', fontSize: '11px', fontWeight: 600 }}>PHYSICAL ADDRESS & CONTACT</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '2px', fontSize: '13px' }}>
                {verifyPharmacyModal.pharmacy.address}, {verifyPharmacyModal.pharmacy.city}
              </div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                Phone: {verifyPharmacyModal.pharmacy.phone} • Email: {verifyPharmacyModal.pharmacy.email}
              </div>
            </div>
          </div>
        )}
      </AdminModal>

      {/* ================= MODAL 3: REJECT PHARMACY WITH REASON ================= */}
      <AdminModal
        isOpen={rejectDialog.open}
        onClose={() => setRejectDialog({ open: false, pharmacy: null, reason: '' })}
        title="Reject Pharmacy Application"
        subtitle="Specify the formal audit or compliance rejection reason"
        maxWidth="500px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRejectDialog({ open: false, pharmacy: null, reason: '' })}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmReject}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#DC2626',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Confirm Rejection
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <p style={{ fontSize: '13px', color: '#475569', margin: 0 }}>
            Are you sure you want to reject the application for{' '}
            <strong>{rejectDialog.pharmacy?.name}</strong>?
          </p>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Rejection Reason *
            </label>
            <textarea
              rows={3}
              value={rejectDialog.reason}
              onChange={(e) => setRejectDialog({ ...rejectDialog, reason: e.target.value })}
              placeholder="Enter official reason for rejection..."
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
              }}
              required
            />
          </div>
        </div>
      </AdminModal>

      {/* ================= MODAL 4: ADD / EDIT MEDICINE ================= */}
      <AdminModal
        isOpen={medicineModal.open}
        onClose={() => setMedicineModal({ open: false, mode: 'add', medicine: null })}
        title={medicineModal.mode === 'add' ? 'Add Medicine to Formulary' : 'Edit Medicine Details'}
        subtitle="Configure drug strength, dosage form, manufacturer, pricing and reorder thresholds"
        maxWidth="620px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setMedicineModal({ open: false, mode: 'add', medicine: null })}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveMedicine}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {medicineModal.mode === 'add' ? 'Save to Formulary' : 'Update Medicine'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveMedicine} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Brand / Commercial Drug Name *
            </label>
            <input
              type="text"
              value={medForm.name}
              onChange={(e) => setMedForm({ ...medForm, name: e.target.value })}
              placeholder="e.g. Lipitor (Atorvastatin Calcium)"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Generic Chemical Compound *
              </label>
              <input
                type="text"
                value={medForm.genericName}
                onChange={(e) => setMedForm({ ...medForm, genericName: e.target.value })}
                placeholder="e.g. Atorvastatin"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Therapeutic Category *
              </label>
              <select
                value={medForm.category}
                onChange={(e) => setMedForm({ ...medForm, category: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              >
                {medicineCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Dosage / Strength *
              </label>
              <input
                type="text"
                value={medForm.dosage}
                onChange={(e) => setMedForm({ ...medForm, dosage: e.target.value })}
                placeholder="20 mg"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Dosage Form
              </label>
              <select
                value={medForm.type}
                onChange={(e) => setMedForm({ ...medForm, type: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              >
                <option value="Tablet">Tablet</option>
                <option value="Capsule">Capsule</option>
                <option value="Syrup / Liquid">Syrup / Liquid</option>
                <option value="Injection / IV">Injection / IV</option>
                <option value="Inhaler / Resp">Inhaler / Resp</option>
                <option value="Ointment / Gel">Ointment / Gel</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Unit Price ($) *
              </label>
              <input
                type="number"
                step="0.01"
                value={medForm.unitPrice}
                onChange={(e) => setMedForm({ ...medForm, unitPrice: Number(e.target.value) })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Stock Count (Units) *
              </label>
              <input
                type="number"
                value={medForm.stockCount}
                onChange={(e) => setMedForm({ ...medForm, stockCount: Number(e.target.value) })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Reorder Threshold *
              </label>
              <input
                type="number"
                value={medForm.reorderLevel}
                onChange={(e) => setMedForm({ ...medForm, reorderLevel: Number(e.target.value) })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Batch Number
              </label>
              <input
                type="text"
                value={medForm.batchNumber}
                onChange={(e) => setMedForm({ ...medForm, batchNumber: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Manufacturer
              </label>
              <input
                type="text"
                value={medForm.manufacturer}
                onChange={(e) => setMedForm({ ...medForm, manufacturer: e.target.value })}
                placeholder="e.g. Pfizer Pharmaceuticals"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Expiry Date
              </label>
              <input
                type="date"
                value={medForm.expiryDate}
                onChange={(e) => setMedForm({ ...medForm, expiryDate: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', padding: '6px 0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={medForm.prescriptionRequired}
                onChange={(e) => setMedForm({ ...medForm, prescriptionRequired: e.target.checked })}
              />
              <span style={{ fontWeight: 600, color: '#1E293B' }}>Prescription Required (Schedule H / Rx)</span>
            </label>
          </div>
        </form>
      </AdminModal>

      {/* ================= MODAL 5: VIEW MEDICINE DETAILS ================= */}
      <AdminModal
        isOpen={medicineDetailsModal.open}
        onClose={() => setMedicineDetailsModal({ open: false, medicine: null })}
        title="Medicine Formulary Specifications"
        subtitle="Complete clinical and storage metadata for medical prescriptions"
        maxWidth="540px"
        footer={
          <button
            type="button"
            onClick={() => setMedicineDetailsModal({ open: false, medicine: null })}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        }
      >
        {medicineDetailsModal.medicine && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: '#EFF6FF',
                border: '1px solid #BFDBFE',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#1E3A8A' }}>
                  {medicineDetailsModal.medicine.name}
                </h3>
                <div style={{ fontSize: '12px', color: '#1E40AF', marginTop: '2px' }}>
                  Generic: <strong>{medicineDetailsModal.medicine.genericName}</strong> • {medicineDetailsModal.medicine.dosage}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                <StatusBadge status={medicineDetailsModal.medicine.status} />
                <div style={{ display: 'flex', gap: '6px' }}>
                  {medicineDetailsModal.medicine.status !== 'In Stock' && (
                    <button
                      type="button"
                      onClick={() => handleToggleMedicineStock(medicineDetailsModal.medicine, 'In Stock')}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        backgroundColor: '#ECFDF5',
                        border: '1px solid #A7F3D0',
                        color: '#065F46',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <CheckCircle size={12} /> Mark In Stock
                    </button>
                  )}
                  {medicineDetailsModal.medicine.status !== 'Out of Stock' && (
                    <button
                      type="button"
                      onClick={() => handleToggleMedicineStock(medicineDetailsModal.medicine, 'Out of Stock')}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        backgroundColor: '#FEF2F2',
                        border: '1px solid #FECACA',
                        color: '#991B1B',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <XCircle size={12} /> Mark Out of Stock
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' }}>
              <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>CATEGORY</span>
                <strong style={{ color: '#0F172A' }}>{medicineDetailsModal.medicine.category}</strong>
              </div>
              <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>DOSAGE FORM</span>
                <strong style={{ color: '#0F172A' }}>{medicineDetailsModal.medicine.type}</strong>
              </div>
              <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>UNIT PRICE</span>
                <strong style={{ color: '#059669', fontSize: '14px' }}>
                  ${Number(medicineDetailsModal.medicine.unitPrice ?? medicineDetailsModal.medicine.price ?? 0).toFixed(2)}
                </strong>
              </div>
              <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>AVAILABLE STOCK</span>
                <strong style={{ color: '#0F172A', fontSize: '14px' }}>
                  {medicineDetailsModal.medicine.stockCount ?? medicineDetailsModal.medicine.stockQuantity ?? 0} Units
                </strong>
                <span style={{ fontSize: '11px', color: '#64748B', marginLeft: '6px' }}>
                  (Reorder: {medicineDetailsModal.medicine.reorderLevel || 50})
                </span>
              </div>
              <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>MANUFACTURER</span>
                <strong style={{ color: '#0F172A' }}>{medicineDetailsModal.medicine.manufacturer}</strong>
              </div>
              <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>BATCH & EXPIRY</span>
                <strong style={{ color: '#0F172A' }}>{medicineDetailsModal.medicine.batchNumber || 'BAT-2026-X'}</strong>
                <div style={{ fontSize: '11px', color: '#DC2626' }}>Exp: {medicineDetailsModal.medicine.expiryDate}</div>
              </div>
            </div>

            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '13px' }}>
              <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>STORAGE INSTRUCTIONS</span>
              <strong style={{ color: '#334155' }}>
                {medicineDetailsModal.medicine.storageRequirement || 'Store below 25°C in dry conditions, protect from sunlight.'}
              </strong>
            </div>
          </div>
        )}
      </AdminModal>

      {/* ================= MODAL 6: STOCK ADJUSTMENT ================= */}
      <AdminModal
        isOpen={stockAdjustModal.open}
        onClose={() => setStockAdjustModal({ open: false, medicine: null, type: 'add', quantity: 50, reason: '' })}
        title="Adjust Medicine Stock"
        subtitle="Replenish, write-off damaged units or correct physical stock counts"
        maxWidth="500px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setStockAdjustModal({ open: false, medicine: null, type: 'add', quantity: 50, reason: '' })}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveStockAdjust}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Save Stock Adjustment
            </button>
          </>
        }
      >
        {stockAdjustModal.medicine && (
          <form onSubmit={handleSaveStockAdjust} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '14px' }}>
                {stockAdjustModal.medicine.name} ({stockAdjustModal.medicine.dosage})
              </div>
              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                Current Available Stock:{' '}
                <strong>{stockAdjustModal.medicine.stockCount ?? stockAdjustModal.medicine.stockQuantity ?? 0} Units</strong>
              </div>
            </div>

            {/* Quick Mark Shortcuts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => {
                  setStockAdjustModal((prev) => ({
                    ...prev,
                    type: 'set',
                    quantity: 0,
                    reason: 'Manually marked as Out of Stock (साठा संपल्याचे नोंदवले)',
                  }));
                }}
                style={{
                  padding: '8px 10px',
                  borderRadius: '6px',
                  backgroundColor: stockAdjustModal.type === 'set' && stockAdjustModal.quantity === 0 ? '#DC2626' : '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: stockAdjustModal.type === 'set' && stockAdjustModal.quantity === 0 ? '#FFFFFF' : '#991B1B',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  transition: 'all 0.15s ease',
                }}
              >
                <XCircle size={14} /> Quick Out of Stock (0 Units)
              </button>
              <button
                type="button"
                onClick={() => {
                  setStockAdjustModal((prev) => ({
                    ...prev,
                    type: 'set',
                    quantity: 150,
                    reason: 'Replenished and marked as In Stock (साठ्यात उपलब्ध केले)',
                  }));
                }}
                style={{
                  padding: '8px 10px',
                  borderRadius: '6px',
                  backgroundColor: stockAdjustModal.type === 'set' && stockAdjustModal.quantity === 150 ? '#059669' : '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  color: stockAdjustModal.type === 'set' && stockAdjustModal.quantity === 150 ? '#FFFFFF' : '#065F46',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  transition: 'all 0.15s ease',
                }}
              >
                <CheckCircle size={14} /> Quick In Stock (150 Units)
              </button>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Adjustment Action *
              </label>
              <select
                value={stockAdjustModal.type}
                onChange={(e) => setStockAdjustModal({ ...stockAdjustModal, type: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              >
                <option value="add">Add / Restock Units (+)</option>
                <option value="subtract">Deduct / Dispensed / Damaged (-)</option>
                <option value="set">Set Exact Physical Inventory Count (=)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Quantity (Units) *
              </label>
              <input
                type="number"
                min="1"
                value={stockAdjustModal.quantity}
                onChange={(e) => setStockAdjustModal({ ...stockAdjustModal, quantity: Number(e.target.value) })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                Adjustment Reason / Audit Reference *
              </label>
              <input
                type="text"
                value={stockAdjustModal.reason}
                onChange={(e) => setStockAdjustModal({ ...stockAdjustModal, reason: e.target.value })}
                placeholder="e.g. Shipment delivery from distributor, Damage write-off, Audit correction"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                required
              />
            </div>
          </form>
        )}
      </AdminModal>

      {/* ================= MODAL 7: ADD / EDIT MEDICINE CATEGORY ================= */}
      <AdminModal
        isOpen={categoryModal.open}
        onClose={() => setCategoryModal({ open: false, mode: 'add', category: null })}
        title={categoryModal.mode === 'add' ? 'Add Medicine Category' : 'Edit Medicine Category'}
        subtitle="Define therapeutic classifications, ATC codes and storage parameters"
        maxWidth="500px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCategoryModal({ open: false, mode: 'add', category: null })}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveCategory}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {categoryModal.mode === 'add' ? 'Save Category' : 'Update Category'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveCategory} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Category Name *
            </label>
            <input
              type="text"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              placeholder="e.g. Oncology & Chemotherapy"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Category Classification Code *
            </label>
            <input
              type="text"
              value={catForm.code}
              onChange={(e) => setCatForm({ ...catForm, code: e.target.value })}
              placeholder="e.g. ONCO"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Therapeutic Scope & Description
            </label>
            <textarea
              rows={2}
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              placeholder="Describe therapeutic indications and classes included..."
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
              Storage Directive Guidelines
            </label>
            <input
              type="text"
              value={catForm.storageCondition}
              onChange={(e) => setCatForm({ ...catForm, storageCondition: e.target.value })}
              placeholder="e.g. Store at 20°C - 25°C in dry conditions"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
            />
          </div>
        </form>
      </AdminModal>

      {/* ================= MODAL 8: PHARMACY ORDER & PRESCRIPTION DETAILS ================= */}
      <AdminModal
        isOpen={orderDetailsModal.open}
        onClose={() => setOrderDetailsModal({ open: false, order: null })}
        title="Pharmacy Prescription Dispensing Order"
        subtitle="Electronic prescription verification and delivery tracking"
        maxWidth="600px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setOrderDetailsModal({ open: false, order: null })}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Close
            </button>

            {orderDetailsModal.order && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>Change Status:</span>
                <select
                  value={orderDetailsModal.order.status}
                  onChange={(e) => handleUpdateOrderStatus(orderDetailsModal.order.id, e.target.value)}
                  style={{
                    padding: '7px 10px',
                    borderRadius: '8px',
                    border: '1px solid #0D47A1',
                    backgroundColor: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '12px',
                    color: '#0D47A1',
                  }}
                >
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Processing">Processing</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            )}
          </div>
        }
      >
        {orderDetailsModal.order && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                padding: '14px 16px',
                borderRadius: '10px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
                  {orderDetailsModal.order.orderNumber}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                  Date: {orderDetailsModal.order.orderDate} • Ref: <strong>{orderDetailsModal.order.prescriptionRef}</strong>
                </div>
              </div>
              <StatusBadge status={orderDetailsModal.order.status} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' }}>
              <div style={{ padding: '10px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>PATIENT</span>
                <strong style={{ color: '#0F172A' }}>{orderDetailsModal.order.patientName}</strong>
                <div style={{ fontSize: '11px', color: '#64748B' }}>{orderDetailsModal.order.patientPhone}</div>
              </div>
              <div style={{ padding: '10px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>PRESCRIBING DOCTOR</span>
                <strong style={{ color: '#0F172A' }}>{orderDetailsModal.order.doctorName}</strong>
                <div style={{ fontSize: '11px', color: '#059669' }}>Rx Verified & Signed</div>
              </div>
            </div>

            {/* Itemized Prescription Breakdown */}
            <div>
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#334155', display: 'block', marginBottom: '6px' }}>
                Dispensed Medication Items:
              </span>
              <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                    <tr>
                      <th style={{ padding: '8px 12px', textAlign: 'left', color: '#475569' }}>Item Name</th>
                      <th style={{ padding: '8px 12px', textAlign: 'center', color: '#475569' }}>Qty</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right', color: '#475569' }}>Unit Price</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right', color: '#475569' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderDetailsModal.order.items?.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '8px 12px', fontWeight: 600, color: '#0F172A' }}>{item.name}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'center', color: '#334155' }}>{item.quantity}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right', color: '#475569' }}>${item.unitPrice.toFixed(2)}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>
                          ${(item.quantity * item.unitPrice).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot style={{ backgroundColor: '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
                    <tr>
                      <td colSpan={3} style={{ padding: '8px 12px', fontWeight: 700, textAlign: 'right', color: '#334155' }}>
                        Total Amount:
                      </td>
                      <td style={{ padding: '8px 12px', fontWeight: 800, textAlign: 'right', color: '#059669', fontSize: '14px' }}>
                        ${orderDetailsModal.order.totalAmount.toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}>
              <span style={{ fontSize: '11px', color: '#64748B', display: 'block', fontWeight: 700 }}>
                DELIVERY & DISPENSING INSTRUCTIONS
              </span>
              <div style={{ color: '#0F172A', marginTop: '2px' }}>
                Mode: <strong>{orderDetailsModal.order.deliveryType}</strong> • Location: <strong>{orderDetailsModal.order.roomOrAddress}</strong>
              </div>
              <div style={{ color: '#475569', marginTop: '4px' }}>
                Pharmacist Notes: {orderDetailsModal.order.notes || 'None recorded.'}
              </div>
            </div>
          </div>
        )}
      </AdminModal>

      {/* ================= CONFIRM DELETE DIALOG ================= */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, type: 'pharmacy' })}
        onConfirm={() => {
          const item = deleteDialog.item;
          if (!item) {
            setDeleteDialog({ open: false, item: null, type: 'pharmacy' });
            return;
          }
          if (deleteDialog.type === 'pharmacy') {
            deletePharmacy(item.id);
            if (verifyPharmacyModal.open && verifyPharmacyModal.pharmacy?.id === item.id) {
              setVerifyPharmacyModal({ open: false, pharmacy: null });
            }
            showToast(`Pharmacy "${item.name}" permanently deleted.`);
          } else if (deleteDialog.type === 'medicine') {
            deleteMedicine(item.id);
            showToast(`Medicine "${item.name}" permanently deleted.`);
          } else if (deleteDialog.type === 'category') {
            deleteMedicineCategory(item.id);
            showToast(`Category "${item.name}" permanently deleted.`);
          }
          setDeleteDialog({ open: false, item: null, type: 'pharmacy' });
        }}
        title={`Remove ${
          deleteDialog.type === 'pharmacy'
            ? 'Pharmacy Partner'
            : deleteDialog.type === 'medicine'
            ? 'Formulary Medicine'
            : 'Medicine Category'
        }`}
        message={`Are you sure you want to permanently delete "${deleteDialog.item?.name}"? This action will update system audit logs.`}
        confirmText="Yes, Delete"
        type="danger"
      />
    </div>
  );
}
