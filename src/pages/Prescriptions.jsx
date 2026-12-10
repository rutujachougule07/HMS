import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useOutletContext, useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useAdmin } from '../admin/context/AdminContext';
import { matchesPatient } from '../utils/accountScope';
import {
  Pill,
  FileText,
  Eye,
  ShieldCheck,
  Search,
  Building2,
  MapPin,
  Phone,
  Clock,
  Tag,
  Package,
  ShoppingBag,
  ShoppingCart,
  Upload,
  CheckCircle2,
  X,
  Plus,
  Minus,
  Trash2,
  Truck,
  AlertCircle,
} from 'lucide-react';

const PHARMACY_FORMULARY_CATEGORIES = [
  'Antibiotic',
  'Analgesic & Antipyretic',
  'Gastrointestinal / Antacid',
  'Antidiabetic',
  'Cardiovascular / Statin',
  'Respiratory / Cough',
  'Nutritional / Vitamin',
];

const isApprovedActivePharmacy = (pharma) => {
  if (!pharma) return false;
  if (pharma.approvalStatus === 'Rejected') return false;
  if (pharma.approvalStatus === 'Pending Verification' || pharma.approvalStatus === 'Pending') return false;
  if (pharma.status === 'Inactive' || pharma.status === 'Rejected') return false;
  return true;
};

const doesMedicineBelongToPharmacy = (med, pharmacy, isSinglePharmacy = false) => {
  if (!med || !pharmacy) return false;
  if (med.pharmacyId && (med.pharmacyId === pharmacy.id || med.pharmacyId === pharmacy.code)) return true;
  if (med.pharmacyEmail && pharmacy.email && med.pharmacyEmail.toLowerCase() === pharmacy.email.toLowerCase()) return true;
  if (med.pharmacyName && pharmacy.name && med.pharmacyName.trim().toLowerCase() === pharmacy.name.trim().toLowerCase()) {
    return true;
  }
  if (!med.pharmacyId && !med.pharmacyName && !med.pharmacyEmail && isSinglePharmacy) return true;
  return false;
};

const readStoredOrders = () => {
  try {
    const portalRaw = localStorage.getItem('inocare_pharmacy_orders');
    const adminRaw = localStorage.getItem('inocare_admin_pharmacy_orders');
    const portalList = portalRaw ? JSON.parse(portalRaw) : [];
    const adminList = adminRaw ? JSON.parse(adminRaw) : [];
    const map = new Map();
    (Array.isArray(adminList) ? adminList : []).forEach((o) => {
      if (o && o.id) map.set(o.id, o);
    });
    (Array.isArray(portalList) ? portalList : []).forEach((o) => {
      if (o && o.id) map.set(o.id, { ...(map.get(o.id) || {}), ...o });
    });
    return Array.from(map.values());
  } catch {
    return [];
  }
};

const getOrderStatusStyle = (status) => {
  switch (status) {
    case 'New Order':
      return { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' };
    case 'Pending Verification':
      return { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' };
    case 'Verified':
    case 'Confirmed':
      return { bg: '#EDE9FE', color: '#6D28D9', border: '#DDD6FE' };
    case 'Processing':
      return { bg: '#FEF3C7', color: '#92400E', border: '#FCD34D' };
    case 'Ready for Delivery':
    case 'Out for Delivery':
    case 'Delivered':
      return { bg: '#ECFDF5', color: '#059669', border: '#A7F3D0' };
    case 'Cancelled':
      return { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' };
    default:
      return { bg: '#F1F5F9', color: '#475569', border: '#CBD5E1' };
  }
};

export default function Prescriptions() {
  const { prescriptions = [], showToast } = useData();
  const { user } = useAuth();
  const { onViewPrescription } = useOutletContext() || {};
  const { t } = useLanguage();
  const adminCtx = useAdmin();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(
    location.state?.tab || 'medicals'
  ); // 'medicals' | 'prescriptions' | 'orders'

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state?.tab]);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [allOrders, setAllOrders] = useState(() => readStoredOrders());

  // Prescription / Medicine Order Modal state
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({
    pharmacyId: '',
    items: [],
    customMedicineText: '',
    selectedRxId: '',
    doctorName: '',
    hospitalClinic: 'INOCARE Partner Clinic',
    fileName: '',
    fileData: '',
    fileType: '',
    patientName: '',
    patientId: '',
    contact: '',
    deliveryAddress: '',
    paymentMethod: 'Pay on Delivery (Cash/UPI)',
    notes: '',
  });
  const [addCatalogMedId, setAddCatalogMedId] = useState('');

  useEffect(() => {
    const syncOrders = () => {
      const next = readStoredOrders();
      setAllOrders((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    const handleStorage = (e) => {
      if (e.key === 'inocare_pharmacy_orders' || e.key === 'inocare_admin_pharmacy_orders') {
        syncOrders();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', syncOrders);
    window.addEventListener('inocare_pharmacy_orders_updated', syncOrders);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', syncOrders);
      window.removeEventListener('inocare_pharmacy_orders_updated', syncOrders);
    };
  }, []);

  const myOrders = useMemo(() => {
    if (!user) return [];
    const ownerName = String(user.fullName || user.name || '').trim().toLowerCase();
    return allOrders.filter((o) => {
      if (matchesPatient(o, user)) return true;
      const ordPatId = String(o?.patientId || '').trim().toUpperCase();
      const ordName = String(o?.patientName || '').trim().toLowerCase();
      return ordPatId === 'INO-PATIENT' && Boolean(ownerName) && ordName === ownerName;
    });
  }, [allOrders, user]);

  const activePharmacies = useMemo(() => {
    const raw = adminCtx?.pharmacies || [];
    return raw.filter(isApprovedActivePharmacy);
  }, [adminCtx?.pharmacies]);

  const allMedicines = useMemo(() => {
    return adminCtx?.medicines || [];
  }, [adminCtx?.medicines]);

  const selectedPharmacy = useMemo(() => {
    if (selectedPharmacyId === 'ALL') return null;
    return activePharmacies.find((p) => p.id === selectedPharmacyId) || null;
  }, [selectedPharmacyId, activePharmacies]);

  // Medicines scoped to the selected medical (or all medicals when 'ALL')
  const medicinesInSelectedMedical = useMemo(() => {
    const isSingle = activePharmacies.length === 1;
    const rows = [];

    allMedicines.forEach((med) => {
      const matchedPharma = activePharmacies.find((p) =>
        doesMedicineBelongToPharmacy(med, p, isSingle)
      );

      if (selectedPharmacyId === 'ALL') {
        rows.push({
          med,
          pharmacy: matchedPharma || {
            id: med.pharmacyId || 'partner-pharma',
            name: med.pharmacyName || 'INOCARE Partner Medical Store',
            city: '',
          },
        });
      } else if (matchedPharma && matchedPharma.id === selectedPharmacyId) {
        rows.push({ med, pharmacy: matchedPharma });
      }
    });

    return rows;
  }, [allMedicines, activePharmacies, selectedPharmacyId]);

  // Second dropdown options: all pharmacy formulary categories + any extra categories in the selected medical
  const { availableCategories, categoryCounts } = useMemo(() => {
    const counts = new Map();
    const list = [];
    const seen = new Set();

    const addCategory = (raw) => {
      const cat = (raw || '').trim();
      if (!cat) return;
      const key = cat.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(cat);
      }
    };

    PHARMACY_FORMULARY_CATEGORIES.forEach(addCategory);

    if (selectedPharmacy && Array.isArray(selectedPharmacy.categories)) {
      selectedPharmacy.categories.forEach(addCategory);
    }

    medicinesInSelectedMedical.forEach(({ med }) => {
      const cat = (med.category || '').trim();
      if (!cat) return;
      const key = cat.toLowerCase();
      counts.set(key, (counts.get(key) || 0) + 1);
      addCategory(cat);
    });

    return { availableCategories: list, categoryCounts: counts };
  }, [medicinesInSelectedMedical, selectedPharmacy]);

  // Final filtered medicines for chosen Medical + chosen Category + search
  const filteredMedicines = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return medicinesInSelectedMedical.filter(({ med, pharmacy }) => {
      const catMatch =
        selectedCategory === 'ALL' ||
        (med.category || '').trim().toLowerCase() === selectedCategory.toLowerCase();
      if (!catMatch) return false;
      if (!q) return true;
      return (
        (med.name || '').toLowerCase().includes(q) ||
        (med.genericName || '').toLowerCase().includes(q) ||
        (med.brandName || '').toLowerCase().includes(q) ||
        (med.manufacturer || '').toLowerCase().includes(q) ||
        (med.composition || '').toLowerCase().includes(q) ||
        (med.category || '').toLowerCase().includes(q) ||
        (pharmacy.name || '').toLowerCase().includes(q)
      );
    });
  }, [medicinesInSelectedMedical, selectedCategory, searchTerm]);

  const handleMedicalChange = (nextPharmacyId) => {
    setSelectedPharmacyId(nextPharmacyId);
    setSelectedCategory('ALL');
  };

  const getStoreMedicines = (pharmaId) => {
    const targetPharma = activePharmacies.find((p) => p.id === pharmaId);
    if (!targetPharma) return [];
    const isSingle = activePharmacies.length === 1;
    return allMedicines.filter((m) => doesMedicineBelongToPharmacy(m, targetPharma, isSingle));
  };

  const openOrderModal = ({ med = null, pharmacy = null, rx = null } = {}) => {
    const defaultPharmaId =
      pharmacy?.id && activePharmacies.some((p) => p.id === pharmacy.id)
        ? pharmacy.id
        : selectedPharmacyId !== 'ALL'
        ? selectedPharmacyId
        : activePharmacies[0]?.id || '';

    let initialItems = [];
    if (med) {
      const price = Number(med.sellingPrice ?? med.unitPrice ?? med.price ?? med.mrp ?? 0);
      initialItems = [
        {
          medicineId: med.id,
          medicineName: med.name,
          category: med.category || 'General Medicine',
          genericName: med.genericName || '',
          quantity: 1,
          price,
          mrp: Number(med.mrp ?? price),
          prescriptionRequired: Boolean(med.prescriptionRequired),
        },
      ];
    } else if (rx) {
      const rxMeds = Array.isArray(rx.medications)
        ? rx.medications
        : Array.isArray(rx.medicines)
        ? rx.medicines
        : [];
      initialItems = rxMeds.map((m, idx) => ({
        medicineId: `rx-item-${idx}-${Date.now()}`,
        medicineName: [m.name, m.dosage].filter(Boolean).join(' '),
        category: 'Prescribed Medicine',
        genericName: m.frequency || m.duration || '',
        quantity: 1,
        price: 0,
        mrp: 0,
        prescriptionRequired: true,
      }));
    }

    setOrderForm({
      pharmacyId: defaultPharmaId,
      items: initialItems,
      customMedicineText: '',
      selectedRxId: rx?.id || '',
      doctorName: rx?.doctorName || '',
      hospitalClinic: rx?.hospitalClinic || 'INOCARE Partner Clinic',
      fileName: '',
      fileData: '',
      fileType: '',
      patientName: user?.fullName || 'Patient',
      patientId: user?.patientId || 'INO-PATIENT',
      contact: user?.phone || user?.contact || '',
      deliveryAddress: user?.address || '',
      paymentMethod: 'Pay on Delivery (Cash/UPI)',
      notes: rx?.diagnosis ? `Diagnosis: ${rx.diagnosis}` : '',
    });
    setAddCatalogMedId('');
    setOrderModalOpen(true);
  };

  const handlePrescriptionFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setOrderForm((prev) => ({
        ...prev,
        fileName: file.name,
        fileData: String(reader.result || ''),
        fileType: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/png'),
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSelectDigitalRx = (rxId) => {
    const rx = prescriptions.find((r) => r.id === rxId);
    if (!rx) {
      setOrderForm((prev) => ({ ...prev, selectedRxId: '' }));
      return;
    }
    setOrderForm((prev) => {
      const rxMeds = Array.isArray(rx.medications)
        ? rx.medications
        : Array.isArray(rx.medicines)
        ? rx.medicines
        : [];
      const rxItems =
        prev.items.length === 0 && rxMeds.length > 0
          ? rxMeds.map((m, idx) => ({
              medicineId: `rx-item-${idx}-${Date.now()}`,
              medicineName: [m.name, m.dosage].filter(Boolean).join(' '),
              category: 'Prescribed Medicine',
              genericName: m.frequency || m.duration || '',
              quantity: 1,
              price: 0,
              mrp: 0,
              prescriptionRequired: true,
            }))
          : prev.items;
      return {
        ...prev,
        selectedRxId: rxId,
        doctorName: rx.doctorName || prev.doctorName,
        notes: prev.notes || (rx.diagnosis ? `Diagnosis: ${rx.diagnosis}` : ''),
        items: rxItems,
      };
    });
  };

  const handleAddCatalogMedicine = (medId) => {
    if (!medId) return;
    const storeMeds = getStoreMedicines(orderForm.pharmacyId);
    const med = storeMeds.find((m) => m.id === medId) || allMedicines.find((m) => m.id === medId);
    if (!med) return;
    const price = Number(med.sellingPrice ?? med.unitPrice ?? med.price ?? med.mrp ?? 0);
    setOrderForm((prev) => {
      const existing = prev.items.find((i) => i.medicineId === med.id);
      if (existing) {
        return {
          ...prev,
          items: prev.items.map((i) =>
            i.medicineId === med.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return {
        ...prev,
        items: [
          ...prev.items,
          {
            medicineId: med.id,
            medicineName: med.name,
            category: med.category || 'General Medicine',
            genericName: med.genericName || '',
            quantity: 1,
            price,
            mrp: Number(med.mrp ?? price),
            prescriptionRequired: Boolean(med.prescriptionRequired),
          },
        ],
      };
    });
    setAddCatalogMedId('');
  };

  const handleItemQtyChange = (medicineId, delta) => {
    setOrderForm((prev) => ({
      ...prev,
      items: prev.items
        .map((i) =>
          i.medicineId === medicineId ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i
        ),
    }));
  };

  const handleRemoveOrderItem = (medicineId) => {
    setOrderForm((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.medicineId !== medicineId),
    }));
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    const chosenPharma = activePharmacies.find((p) => p.id === orderForm.pharmacyId);
    if (!chosenPharma) {
      if (showToast) showToast('Please select a medical store.', 'error');
      return;
    }

    const customLines = orderForm.customMedicineText
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name, idx) => ({
        medicineId: `custom-med-${Date.now()}-${idx}`,
        medicineName: name,
        category: 'Prescription Request',
        quantity: 1,
        price: 0,
        mrp: 0,
        prescriptionRequired: true,
      }));

    const finalMedicines = [...orderForm.items, ...customLines];
    const hasRxAttached = Boolean(orderForm.fileData || orderForm.selectedRxId);
    if (finalMedicines.length === 0 && !hasRxAttached) {
      if (showToast) showToast('Please add at least one medicine or upload a doctor prescription.', 'error');
      return;
    }

    const requiresRx =
      hasRxAttached ||
      finalMedicines.some((item) => item.prescriptionRequired);

    if (finalMedicines.some((item) => item.prescriptionRequired) && !hasRxAttached && finalMedicines.some((i) => !String(i.medicineId).startsWith('rx-'))) {
      // Allow user if prescription file OR digital e-Rx OR if they are requesting verification
    }
    if (orderForm.items.some((i) => i.prescriptionRequired) && !hasRxAttached) {
      if (showToast) {
        showToast('One or more selected medicines require a doctor prescription (upload slip or select e-Rx).', 'error');
      }
      return;
    }

    const orderItems =
      finalMedicines.length > 0
        ? finalMedicines
        : [
            {
              medicineId: `rx-order-${Date.now()}`,
              medicineName: `Prescription Slip (${orderForm.fileName || orderForm.selectedRxId})`,
              category: 'Prescription Order',
              quantity: 1,
              price: 0,
              mrp: 0,
              prescriptionRequired: true,
            },
          ];

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );

    const now = new Date();
    const orderId = `ORD-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const orderNumber = `RX-ORD-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const todayIso = now.toISOString().split('T')[0];

    const newOrder = {
      id: orderId,
      orderNumber,
      ...(user?.uid ? { uid: user.uid, patientUid: user.uid } : {}),
      patientName: orderForm.patientName.trim() || user?.fullName || 'Patient',
      patientId: orderForm.patientId.trim() || user?.patientId || user?.id || 'INO-PATIENT',
      patientEmail: user?.email || '',
      contact: orderForm.contact.trim() || 'N/A',
      deliveryAddress: orderForm.deliveryAddress.trim() || 'Self Pickup / Registered Address',
      pharmacyId: chosenPharma.id,
      pharmacyName: chosenPharma.name,
      pharmacyEmail: chosenPharma.email || '',
      pharmacyCity: chosenPharma.city || '',
      medicines: orderItems,
      totalAmount,
      orderDate: now.toLocaleString(),
      orderDateIso: todayIso,
      paymentMethod: orderForm.paymentMethod,
      paymentStatus: orderForm.paymentMethod.includes('Online') ? 'Paid' : 'Pending',
      status: hasRxAttached || requiresRx ? 'Pending Verification' : 'New Order',
      prescriptionRequired: requiresRx,
      prescriptionVerified: false,
      prescriptionId: '',
      prescriptionFileName: orderForm.fileName || '',
      prescriptionFileData: orderForm.fileData || '',
      prescriptionFileType: orderForm.fileType || '',
      linkedDigitalRxId: orderForm.selectedRxId || '',
      doctorName: orderForm.doctorName.trim() || '',
      notes: orderForm.notes.trim() || '',
      deliveryPerson: '',
    };

    // If Rx attached or Rx required, create Prescription Verification record for Pharmacist
    if (hasRxAttached || requiresRx) {
      const rxReqId = `RX-REQ-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      newOrder.prescriptionId = rxReqId;
      const newRxVerification = {
        id: rxReqId,
        orderId,
        pharmacyId: chosenPharma.id,
        pharmacyName: chosenPharma.name,
        pharmacyEmail: chosenPharma.email || '',
        patientName: newOrder.patientName,
        patientId: newOrder.patientId,
        doctorName: orderForm.doctorName.trim() || 'Attending Physician',
        hospitalClinic: orderForm.hospitalClinic.trim() || 'INOCARE Partner Clinic',
        prescriptionDate: todayIso,
        status: 'Pending',
        image:
          orderForm.fileType?.startsWith('image/') && orderForm.fileData
            ? orderForm.fileData
            : '',
        fileData: orderForm.fileData || '',
        fileName: orderForm.fileName || (orderForm.selectedRxId ? `${orderForm.selectedRxId}.erx` : ''),
        fileType: orderForm.fileType || '',
        prescribedMedicines: orderItems.map((item) => ({
          name: item.medicineName,
          dosage: `Qty: ${item.quantity}${item.genericName ? ` • ${item.genericName}` : ''}`,
          duration: 'As prescribed',
        })),
        pharmacistNotes: orderForm.notes.trim() || '',
      };
      try {
        const existingRxRaw = localStorage.getItem('inocare_pharmacy_prescriptions');
        const existingRx = existingRxRaw ? JSON.parse(existingRxRaw) : [];
        const updatedRx = [newRxVerification, ...(Array.isArray(existingRx) ? existingRx : [])];
        localStorage.setItem('inocare_pharmacy_prescriptions', JSON.stringify(updatedRx));
        window.dispatchEvent(new Event('inocare_pharmacy_prescriptions_updated'));
      } catch {}
    }

    // Persist order to Pharmacy Portal + Super Admin localStorage & notify
    try {
      const portalRaw = localStorage.getItem('inocare_pharmacy_orders');
      const portalList = portalRaw ? JSON.parse(portalRaw) : [];
      const updatedPortal = [newOrder, ...(Array.isArray(portalList) ? portalList : [])];
      localStorage.setItem('inocare_pharmacy_orders', JSON.stringify(updatedPortal));

      if (adminCtx?.addPharmacyOrder) {
        adminCtx.addPharmacyOrder(newOrder);
      } else {
        const adminRaw = localStorage.getItem('inocare_admin_pharmacy_orders');
        const adminList = adminRaw ? JSON.parse(adminRaw) : [];
        localStorage.setItem(
          'inocare_admin_pharmacy_orders',
          JSON.stringify([newOrder, ...(Array.isArray(adminList) ? adminList : [])])
        );
      }
      window.dispatchEvent(new Event('inocare_pharmacy_orders_updated'));
      setAllOrders(readStoredOrders());
    } catch {}

    setOrderModalOpen(false);
    setActiveTab('orders');
    if (showToast) {
      showToast(`Prescription order ${newOrder.id} sent to ${chosenPharma.name}!`, 'success');
    }
  };

  const handleCancelPatientOrder = (orderId) => {
    try {
      const updateList = (list) =>
        (Array.isArray(list) ? list : []).map((o) =>
          o && o.id === orderId
            ? { ...o, status: 'Cancelled', cancelReason: 'Cancelled by patient' }
            : o
        );

      const portalRaw = localStorage.getItem('inocare_pharmacy_orders');
      if (portalRaw) {
        localStorage.setItem('inocare_pharmacy_orders', JSON.stringify(updateList(JSON.parse(portalRaw))));
      }
      const adminRaw = localStorage.getItem('inocare_admin_pharmacy_orders');
      if (adminRaw) {
        localStorage.setItem('inocare_admin_pharmacy_orders', JSON.stringify(updateList(JSON.parse(adminRaw))));
      }
      window.dispatchEvent(new Event('inocare_pharmacy_orders_updated'));
      setAllOrders(readStoredOrders());
      if (showToast) showToast(`Order ${orderId} cancelled.`, 'info');
    } catch {}
  };

  const headingText =
    t.prescriptionsHeading && t.prescriptionsHeading !== 'prescriptionsHeading'
      ? t.prescriptionsHeading
      : 'Prescriptions & Medical Stores';

  const badgeText =
    t.qrVerifiedBadge && t.qrVerifiedBadge !== 'qrVerifiedBadge'
      ? t.qrVerifiedBadge
      : 'Licensed Pharmacies & e-Rx';

  const descText =
    t.prescriptionsDesc && t.prescriptionsDesc !== 'prescriptionsDesc'
      ? t.prescriptionsDesc
      : 'Select a medical store and medicine category to browse available medicines, place prescription orders, or view your digital prescriptions.';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#1E293B', margin: 0 }}>
              {headingText}
            </h1>
            <span className="badge badge-green">
              <ShieldCheck size={12} /> {badgeText}
            </span>
          </div>
          <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px', marginBottom: 0 }}>
            {descText}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => openOrderModal()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            fontWeight: 700,
            borderRadius: '12px',
          }}
        >
          <Plus size={16} />
          <span>Order Prescription / Medicine</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div
        className="card"
        style={{
          padding: '8px',
          display: 'inline-flex',
          flexWrap: 'wrap',
          gap: '8px',
          alignSelf: 'flex-start',
          borderRadius: '14px',
        }}
      >
        {[
          {
            id: 'medicals',
            label: 'Medical Stores & Medicines',
            count: filteredMedicines.length,
            icon: Pill,
          },
          {
            id: 'orders',
            label: 'My Prescription Orders',
            count: myOrders.length,
            icon: ShoppingBag,
          },
          {
            id: 'prescriptions',
            label: 'Digital Prescriptions (e-Rx)',
            count: prescriptions.length,
            icon: FileText,
          },
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 16px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: isActive ? '#0D47A1' : 'transparent',
                color: isActive ? '#FFFFFF' : '#475569',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <IconComp size={15} />
              <span>{tab.label}</span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: '999px',
                  backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : '#F1F5F9',
                  color: isActive ? '#FFFFFF' : '#0D47A1',
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* TAB 1: MEDICAL STORE DROPDOWN -> CATEGORY DROPDOWN -> MEDICINES     */}
      {/* =================================================================== */}
      {activeTab === 'medicals' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Dropdowns & Search Bar */}
          <div
            className="card"
            style={{
              padding: '16px 20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
              alignItems: 'center',
            }}
          >
            {/* Dropdown 1: All Medicals */}
            <div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  color: '#0D47A1',
                  textTransform: 'uppercase',
                  marginBottom: '6px',
                }}
              >
                <Building2 size={13} />
                <span>Select Medical Store</span>
              </label>
              <select
                aria-label="Select Medical Store"
                value={selectedPharmacyId}
                onChange={(e) => handleMedicalChange(e.target.value)}
                className="form-input"
                style={{
                  padding: '9px 12px',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                  width: '100%',
                  cursor: 'pointer',
                }}
              >
                <option value="ALL">All Medicals ({activePharmacies.length})</option>
                {activePharmacies.map((pharma) => (
                  <option key={pharma.id} value={pharma.id}>
                    {pharma.name} {pharma.city ? `— ${pharma.city}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Dropdown 2: Categories of Chosen Medical */}
            <div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  color: '#059669',
                  textTransform: 'uppercase',
                  marginBottom: '6px',
                }}
              >
                <Tag size={13} />
                <span>Medicine Category</span>
              </label>
              <select
                aria-label="Select Medicine Category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="form-input"
                style={{
                  padding: '9px 12px',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                  width: '100%',
                  cursor: 'pointer',
                }}
              >
                <option value="ALL">All Categories ({availableCategories.length})</option>
                {availableCategories.map((cat) => {
                  const count = categoryCounts.get(cat.toLowerCase()) || 0;
                  return (
                    <option key={cat} value={cat}>
                      {cat} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Search Input */}
            <div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  color: '#475569',
                  textTransform: 'uppercase',
                  marginBottom: '6px',
                }}
              >
                <Search size={13} />
                <span>Search Medicine</span>
              </label>
              <input
                type="text"
                placeholder="Search by medicine, generic, or brand..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                style={{ padding: '9px 12px', fontSize: '13px', width: '100%' }}
              />
            </div>
          </div>

          {/* Selected Medical Info Strip (only when a specific medical is selected) */}
          {selectedPharmacy && (
            <div
              className="card"
              style={{
                padding: '14px 20px',
                backgroundColor: '#F8FAFF',
                border: '1px solid #BFDBFE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                  {selectedPharmacy.name}{' '}
                  {selectedPharmacy.licenseNumber && (
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#059669', marginLeft: '6px' }}>
                      (License: {selectedPharmacy.licenseNumber})
                    </span>
                  )}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    flexWrap: 'wrap',
                    fontSize: '12px',
                    color: '#475569',
                    marginTop: '3px',
                  }}
                >
                  {(selectedPharmacy.address || selectedPharmacy.city) && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={12} color="#0D47A1" />
                      {selectedPharmacy.address ? `${selectedPharmacy.address}, ` : ''}
                      {selectedPharmacy.city || ''}
                    </span>
                  )}
                  {selectedPharmacy.phone && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={12} color="#059669" /> {selectedPharmacy.phone}
                    </span>
                  )}
                  {selectedPharmacy.openingHours && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} color="#D97706" /> {selectedPharmacy.openingHours}
                    </span>
                  )}
                </div>
              </div>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '999px',
                  backgroundColor: '#DBEAFE',
                  color: '#0D47A1',
                }}
              >
                {filteredMedicines.length} Medicines
              </span>
            </div>
          )}

          {/* Medicines Grid */}
          {filteredMedicines.length === 0 ? (
            <div
              className="card"
              style={{
                padding: '44px 24px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <Pill size={30} color="#0D47A1" />
              <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
                No Medicines Found
              </h3>
              <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '440px', margin: 0 }}>
                {activePharmacies.length === 0
                  ? 'No approved medical stores are currently listed.'
                  : selectedCategory !== 'ALL'
                  ? `No medicines found under "${selectedCategory}"${selectedPharmacy ? ` in ${selectedPharmacy.name}` : ''}.`
                  : selectedPharmacy
                  ? `No medicines found in ${selectedPharmacy.name}.`
                  : 'No medicines match your selected category or search query.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
              {filteredMedicines.map(({ med, pharmacy }) => {
                const stockCount = Number(med.stock ?? med.stockCount ?? med.stockQuantity ?? 0);
                const sellingPrice = Number(med.sellingPrice ?? med.unitPrice ?? med.price ?? med.mrp ?? 0);
                const mrp = Number(med.mrp ?? sellingPrice);
                const stockStatus =
                  med.status ||
                  (stockCount > 20 ? 'In Stock' : stockCount > 0 ? 'Low Stock' : 'Out of Stock');
                const isOut = stockStatus === 'Out of Stock' || stockCount <= 0;
                const isLow = stockStatus === 'Low Stock';

                return (
                  <div
                    key={`${pharmacy.id}-${med.id}`}
                    className="card"
                    style={{
                      padding: '20px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '14px',
                    }}
                  >
                    <div>
                      {/* Top badges */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 9px',
                            borderRadius: '6px',
                            backgroundColor: '#DBEAFE',
                            color: '#0D47A1',
                          }}
                        >
                          {med.category || 'General Medicine'}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: 700,
                              padding: '2px 7px',
                              borderRadius: '6px',
                              backgroundColor: med.prescriptionRequired ? '#FEF3C7' : '#ECFDF5',
                              color: med.prescriptionRequired ? '#B45309' : '#059669',
                            }}
                          >
                            {med.prescriptionRequired ? 'Rx Required' : 'OTC'}
                          </span>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: 700,
                              padding: '2px 7px',
                              borderRadius: '6px',
                              backgroundColor: isOut ? '#FEE2E2' : isLow ? '#FEF3C7' : '#DCFCE7',
                              color: isOut ? '#DC2626' : isLow ? '#B45309' : '#15803D',
                            }}
                          >
                            {stockStatus}
                          </span>
                        </div>
                      </div>

                      {/* Name & Generic */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '8px' }}>
                        {med.image && (
                          <img
                            src={med.image}
                            alt={med.name}
                            style={{
                              width: '44px',
                              height: '44px',
                              borderRadius: '10px',
                              objectFit: 'cover',
                              border: '1px solid #E2E8F0',
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <div style={{ minWidth: 0 }}>
                          <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                            {med.name}
                          </h3>
                          {(med.genericName || med.strength) && (
                            <div style={{ fontSize: '12px', color: '#475569', fontWeight: 600, marginTop: '2px' }}>
                              {med.genericName}
                              {med.genericName && med.strength ? ' • ' : ''}
                              {med.strength}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Medical store attribution */}
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#059669',
                          marginBottom: '8px',
                        }}
                      >
                        <Building2 size={13} />
                        <span>
                          {pharmacy.name}
                          {pharmacy.city ? ` • ${pharmacy.city}` : ''}
                        </span>
                      </div>

                      {/* Extra Specs */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', color: '#64748B' }}>
                        {(med.brandName || med.manufacturer) && (
                          <div>
                            Brand: <strong>{med.brandName || med.manufacturer}</strong>
                          </div>
                        )}
                        {(med.type || med.packSize) && (
                          <div>
                            Pack: <strong>{[med.type, med.packSize].filter(Boolean).join(' • ')}</strong>
                          </div>
                        )}
                        {med.composition && (
                          <div style={{ lineHeight: 1.4 }}>
                            Composition: {med.composition}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Price & Stock footer + Order CTA */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                        paddingTop: '12px',
                        borderTop: '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                          <span style={{ fontSize: '18px', fontWeight: 800, color: '#059669' }}>
                            ₹{sellingPrice}
                          </span>
                          {mrp > sellingPrice && (
                            <span style={{ fontSize: '12px', color: '#94A3B8', textDecoration: 'line-through' }}>
                              ₹{mrp}
                            </span>
                          )}
                        </div>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '12px',
                            fontWeight: 700,
                            color: '#475569',
                          }}
                        >
                          <Package size={13} color="#0D47A1" />
                          {stockCount} in stock
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={isOut}
                        onClick={() => openOrderModal({ med, pharmacy })}
                        style={{
                          width: '100%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '7px',
                          padding: '9px 14px',
                          borderRadius: '10px',
                          border: 'none',
                          backgroundColor: isOut ? '#E2E8F0' : '#0D47A1',
                          color: isOut ? '#94A3B8' : '#FFFFFF',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: isOut ? 'not-allowed' : 'pointer',
                        }}
                      >
                        <ShoppingCart size={15} />
                        <span>
                          {isOut
                            ? 'Out of Stock'
                            : med.prescriptionRequired
                            ? 'Order with Prescription'
                            : 'Order Medicine'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: MY PRESCRIPTION & MEDICINE ORDERS                            */}
      {/* =================================================================== */}
      {activeTab === 'orders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {myOrders.length === 0 ? (
            <div
              className="card"
              style={{
                padding: '48px 24px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <ShoppingBag size={32} color="#0D47A1" />
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
                No Prescription Orders Yet
              </h3>
              <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '440px', margin: 0 }}>
                Select a medicine from a medical store or upload your doctor prescription to place a home delivery order.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openOrderModal()}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Plus size={15} /> Order Prescription / Medicine
              </button>
            </div>
          ) : (
            myOrders.map((ord) => {
              const badge = getOrderStatusStyle(ord.status);
              const canCancel = ord.status === 'New Order' || ord.status === 'Pending Verification';
              return (
                <div
                  key={ord.id}
                  className="card"
                  style={{
                    padding: '20px 24px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '16px',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: '260px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', fontFamily: 'monospace' }}>
                        {ord.id}
                      </span>
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          padding: '3px 10px',
                          borderRadius: '999px',
                          backgroundColor: badge.bg,
                          color: badge.color,
                          border: `1px solid ${badge.border}`,
                        }}
                      >
                        {ord.status}
                      </span>
                      {ord.prescriptionRequired && (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '6px',
                            backgroundColor: ord.prescriptionVerified ? '#ECFDF5' : '#FEF3C7',
                            color: ord.prescriptionVerified ? '#059669' : '#B45309',
                          }}
                        >
                          {ord.prescriptionVerified ? 'Rx Verified' : 'Rx Verification'}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', fontWeight: 700, color: '#059669' }}>
                      <Building2 size={14} />
                      <span>{ord.pharmacyName || 'Partner Medical Store'}</span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                      {(ord.medicines || []).map((m, idx) => (
                        <span
                          key={idx}
                          style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            padding: '4px 10px',
                            borderRadius: '8px',
                            backgroundColor: '#F1F5F9',
                            color: '#1E293B',
                          }}
                        >
                          {m.medicineName} × {m.quantity}
                          {Number(m.price) > 0 ? ` (₹${Number(m.price) * Number(m.quantity)})` : ''}
                        </span>
                      ))}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                      <span>Ordered: <strong>{ord.orderDate}</strong></span>
                      {ord.prescriptionFileName && (
                        <span>Rx File: <strong>{ord.prescriptionFileName}</strong></span>
                      )}
                      {ord.deliveryAddress && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Truck size={12} /> {ord.deliveryAddress}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Order Total</div>
                      <div style={{ fontSize: '19px', fontWeight: 800, color: '#059669' }}>
                        {Number(ord.totalAmount) > 0 ? `₹${ord.totalAmount}` : 'Pending Pharmacist Quote'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#475569' }}>
                        {ord.paymentMethod || 'Pay on Delivery'} • {ord.paymentStatus || 'Pending'}
                      </div>
                    </div>

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => handleCancelPatientOrder(ord.id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          backgroundColor: '#FEF2F2',
                          color: '#DC2626',
                          border: '1px solid #FECACA',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: DIGITAL PRESCRIPTIONS (e-Rx)                                 */}
      {/* =================================================================== */}
      {activeTab === 'prescriptions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {prescriptions.length === 0 ? (
            <div
              className="card"
              style={{
                padding: '48px 24px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <FileText size={32} color="#0D47A1" />
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
                No Digital Prescriptions Yet
              </h3>
              <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '420px', margin: 0 }}>
                Authorized e-Prescriptions issued by your consulting doctors will appear here. You can also upload an external doctor prescription to order medicines.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openOrderModal()}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}
              >
                <Upload size={15} /> Upload Prescription & Order
              </button>
            </div>
          ) : (
            prescriptions.map((rx) => (
              <div
                key={rx.id}
                className="card"
                style={{
                  padding: '24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '20px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '18px' }}>
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '14px',
                      backgroundColor: '#E8F5E9',
                      color: '#43A047',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Pill size={26} />
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#1E293B', margin: 0 }}>
                        {rx.rxNumber || rx.prescriptionId || rx.id}
                      </h3>
                      <span className="badge badge-blue">
                        {(rx.medications || rx.medicines || []).length} Prescribed Meds
                      </span>
                    </div>

                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#0D47A1', marginTop: '2px' }}>
                      {rx.doctorName} • {rx.doctorSpecialty || 'Specialist'}
                    </div>

                    <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
                      <strong>Indication / Diagnosis:</strong> {rx.diagnosis}
                    </div>

                    <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '12px', color: '#64748B' }}>
                      <span>Issued: <strong>{rx.date}</strong></span>
                      <span>•</span>
                      <span>Direct Pharmacy Dispensation Authorized</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onViewPrescription && onViewPrescription(rx)}
                    style={{ gap: '6px' }}
                  >
                    <Eye size={15} /> View Full e-Rx
                  </button>
                  <button
                    type="button"
                    onClick={() => openOrderModal({ rx })}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '9px 16px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: '#059669',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <ShoppingCart size={15} /> Order Medicines
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* PRESCRIPTION / MEDICINE ORDER MODAL                                 */}
      {/* =================================================================== */}
      {orderModalOpen &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setOrderModalOpen(false);
            }}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.6)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1200,
              padding: '20px 16px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: '620px',
                maxHeight: 'calc(100vh - 40px)',
                backgroundColor: '#FFFFFF',
                borderRadius: '18px',
                boxShadow: '0 24px 60px rgba(15, 23, 42, 0.28)',
                border: '1px solid #E2E8F0',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              {/* Sticky Modal Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px 22px',
                  borderBottom: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  flexShrink: 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShoppingBag size={20} color="#0D47A1" />
                  <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                    Place Prescription / Medicine Order
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setOrderModalOpen(false)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    backgroundColor: '#F1F5F9',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#475569',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <form
                onSubmit={handleOrderSubmit}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  minHeight: 0,
                }}
              >
                {/* Scrollable Body */}
                <div
                  className="custom-scrollbar"
                  style={{
                    padding: '16px 22px',
                    overflowY: 'auto',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  {/* Medical Store Select */}
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                      Select Medical Store *
                    </label>
                    <select
                      required
                      value={orderForm.pharmacyId}
                      onChange={(e) => setOrderForm((prev) => ({ ...prev, pharmacyId: e.target.value }))}
                      className="form-input"
                      style={{ width: '100%', padding: '9px 12px', fontSize: '13px', fontWeight: 600 }}
                    >
                      <option value="">-- Choose Approved Medical Store --</option>
                      {activePharmacies.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} {p.city ? `— ${p.city}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Selected Medicines List */}
                  <div style={{ backgroundColor: '#F8FAFC', padding: '12px 14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A' }}>
                        Medicines in Order ({orderForm.items.length})
                      </span>
                      {orderForm.pharmacyId && getStoreMedicines(orderForm.pharmacyId).length > 0 && (
                        <select
                          value={addCatalogMedId}
                          onChange={(e) => handleAddCatalogMedicine(e.target.value)}
                          className="form-input"
                          style={{ padding: '5px 10px', fontSize: '12px', maxWidth: '240px' }}
                        >
                          <option value="">+ Add store medicine...</option>
                          {getStoreMedicines(orderForm.pharmacyId).map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} (₹{Number(m.sellingPrice ?? m.unitPrice ?? m.price ?? m.mrp ?? 0)})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {orderForm.items.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '10px' }}>
                        {orderForm.items.map((item) => (
                          <div
                            key={item.medicineId}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              backgroundColor: '#FFFFFF',
                              padding: '8px 12px',
                              borderRadius: '10px',
                              border: '1px solid #E2E8F0',
                            }}
                          >
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                                {item.medicineName}
                                {item.prescriptionRequired && (
                                  <span style={{ marginLeft: '6px', fontSize: '10.5px', color: '#B45309', fontWeight: 700 }}>
                                    (Rx Required)
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                                {Number(item.price) > 0 ? `₹${item.price} each` : 'Rate confirmed after pharmacist review'}
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <button
                                type="button"
                                onClick={() => handleItemQtyChange(item.medicineId, -1)}
                                style={{ padding: '4px 7px', borderRadius: '6px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC', cursor: 'pointer' }}
                              >
                                <Minus size={12} />
                              </button>
                              <span style={{ fontSize: '13px', fontWeight: 800, minWidth: '20px', textAlign: 'center' }}>
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleItemQtyChange(item.medicineId, 1)}
                                style={{ padding: '4px 7px', borderRadius: '6px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC', cursor: 'pointer' }}
                              >
                                <Plus size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveOrderItem(item.medicineId)}
                                style={{ padding: '4px 7px', borderRadius: '6px', border: 'none', backgroundColor: '#FEF2F2', color: '#DC2626', cursor: 'pointer', marginLeft: '4px' }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Additional Prescribed Medicines (comma or line separated, optional)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="e.g. Dolo 650mg (10 Tabs), Azithromycin 500mg..."
                        value={orderForm.customMedicineText}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, customMedicineText: e.target.value }))}
                        className="form-input"
                        style={{ width: '100%', padding: '8px 10px', fontSize: '12.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>

                  {/* Prescription Attachment / Link e-Rx */}
                  <div style={{ backgroundColor: '#FFFBEB', padding: '12px 14px', borderRadius: '12px', border: '1px solid #FDE68A', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#92400E', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={14} /> Doctor Prescription {orderForm.items.some((i) => i.prescriptionRequired) ? '(Required for Rx Medicine)' : '(Upload or Link e-Rx)'}
                    </span>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#78350F', marginBottom: '4px' }}>
                          Upload Prescription (Photo / PDF)
                        </label>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={handlePrescriptionFileUpload}
                          style={{ fontSize: '12px', width: '100%' }}
                        />
                        {orderForm.fileName && (
                          <div style={{ fontSize: '11.5px', color: '#059669', fontWeight: 700, marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={12} /> {orderForm.fileName}
                          </div>
                        )}
                      </div>

                      {prescriptions.length > 0 && (
                        <div>
                          <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#78350F', marginBottom: '4px' }}>
                            Or Select Your Digital e-Rx
                          </label>
                          <select
                            value={orderForm.selectedRxId}
                            onChange={(e) => handleSelectDigitalRx(e.target.value)}
                            className="form-input"
                            style={{ width: '100%', padding: '7px 10px', fontSize: '12.5px' }}
                          >
                            <option value="">-- Select e-Rx --</option>
                            {prescriptions.map((rx) => (
                              <option key={rx.id} value={rx.id}>
                                {rx.rxNumber || rx.prescriptionId || rx.id} — {rx.doctorName} ({rx.date})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#78350F', marginBottom: '4px' }}>
                          Prescribing Doctor Name
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Dr. Deshmukh"
                          value={orderForm.doctorName}
                          onChange={(e) => setOrderForm((prev) => ({ ...prev, doctorName: e.target.value }))}
                          className="form-input"
                          style={{ width: '100%', padding: '7px 10px', fontSize: '12.5px', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#78350F', marginBottom: '4px' }}>
                          Clinic / Hospital Name
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. City Hospital"
                          value={orderForm.hospitalClinic}
                          onChange={(e) => setOrderForm((prev) => ({ ...prev, hospitalClinic: e.target.value }))}
                          className="form-input"
                          style={{ width: '100%', padding: '7px 10px', fontSize: '12.5px', boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Delivery & Contact */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Patient Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={orderForm.patientName}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, patientName: e.target.value }))}
                        className="form-input"
                        style={{ width: '100%', padding: '8px 10px', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98XXXXXXXX"
                        value={orderForm.contact}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, contact: e.target.value }))}
                        className="form-input"
                        style={{ width: '100%', padding: '8px 10px', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                      Delivery Address *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="House / Flat No., Street, Landmark, City, Pincode"
                      value={orderForm.deliveryAddress}
                      onChange={(e) => setOrderForm((prev) => ({ ...prev, deliveryAddress: e.target.value }))}
                      className="form-input"
                      style={{ width: '100%', padding: '8px 10px', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Payment Method
                      </label>
                      <select
                        value={orderForm.paymentMethod}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, paymentMethod: e.target.value }))}
                        className="form-input"
                        style={{ width: '100%', padding: '8px 10px', fontSize: '13px' }}
                      >
                        <option value="Pay on Delivery (Cash/UPI)">Pay on Delivery (Cash/UPI)</option>
                        <option value="Online UPI / Card">Online UPI / Card</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                        Order Notes
                      </label>
                      <input
                        type="text"
                        placeholder="Urgent / Call before delivery..."
                        value={orderForm.notes}
                        onChange={(e) => setOrderForm((prev) => ({ ...prev, notes: e.target.value }))}
                        className="form-input"
                        style={{ width: '100%', padding: '8px 10px', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Sticky Modal Footer */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 22px',
                    borderTop: '1px solid #E2E8F0',
                    backgroundColor: '#F8FAFC',
                    gap: '12px',
                    flexWrap: 'wrap',
                    flexShrink: 0,
                  }}
                >
                  <div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>Estimated Total</div>
                    <div style={{ fontSize: '19px', fontWeight: 800, color: '#059669' }}>
                      {(() => {
                        const total = orderForm.items.reduce(
                          (s, i) => s + Number(i.price || 0) * Number(i.quantity || 1),
                          0
                        );
                        return total > 0 ? `₹${total}` : 'Calculated on Verification';
                      })()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setOrderModalOpen(false)}
                      style={{
                        padding: '9px 16px',
                        borderRadius: '10px',
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#334155',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '7px',
                        padding: '9px 20px',
                        borderRadius: '10px',
                        fontSize: '13.5px',
                        fontWeight: 700,
                      }}
                    >
                      <ShoppingCart size={16} /> Confirm & Place Order
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
