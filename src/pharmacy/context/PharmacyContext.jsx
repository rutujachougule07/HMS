import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { savePatientNotificationToFirestore } from '../../services/firestoreSync';
import {
  isDemoPharmacyAccount,
  loadScopedSlice,
  matchesPharmacy,
  mergeScopedSliceIntoStorage,
  readStorageArraySafe,
  sanitizeScopeKey,
  writeStorageJsonIfChanged,
} from '../../utils/accountScope';
import {
  DEFAULT_PHARMACY_PROFILE,
  INITIAL_MEDICINES,
  INITIAL_INVENTORY,
  INITIAL_EXPIRY_RECORDS,
  ORDER_STAGES,
  INITIAL_ORDERS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_BILLS,
  INITIAL_DELIVERIES,
} from '../data/pharmacyMockData';

const PharmacyContext = createContext(null);

const buildPharmacyProfileFromUser = (user) => {
  const isPharmaRole = user && (user.role === 'pharmacy' || user.role === 'pharmacy_admin');
  if (!isPharmaRole) return DEFAULT_PHARMACY_PROFILE;

  let matched = null;
  try {
    const pharmaRaw = localStorage.getItem('inocare_admin_pharmacies');
    if (pharmaRaw) {
      const pharmaList = JSON.parse(pharmaRaw);
      matched = (Array.isArray(pharmaList) ? pharmaList : []).find(
        (pharmacy) =>
          (user.email && pharmacy.email?.toLowerCase() === user.email.toLowerCase()) ||
          (user.pharmacyId && pharmacy.id === user.pharmacyId) ||
          (user.id && pharmacy.pharmacyUserId === user.id)
      );
    }
  } catch {}

  const resolvedId = matched?.id || user.pharmacyId || user.id || DEFAULT_PHARMACY_PROFILE.id;
  const resolvedEmail = matched?.email || user.email || DEFAULT_PHARMACY_PROFILE.email;
  const scopeKey = sanitizeScopeKey(resolvedId || resolvedEmail);

  let savedProfile = null;
  try {
    const raw = localStorage.getItem(`inocare_pharmacy_profile_${scopeKey}`);
    if (raw) savedProfile = JSON.parse(raw);
  } catch {}

  if (savedProfile && typeof savedProfile === 'object') {
    return { ...DEFAULT_PHARMACY_PROFILE, ...savedProfile };
  }

  if (isDemoPharmacyAccount({ id: resolvedId, email: resolvedEmail })) {
    return {
      ...DEFAULT_PHARMACY_PROFILE,
      id: matched?.id || 'pharma-001',
      email: resolvedEmail,
    };
  }

  const pharmaName =
    matched?.name || user.pharmacyName || user.hospitalName || user.fullName || 'Medical Store & Pharmacy';
  return {
    ...DEFAULT_PHARMACY_PROFILE,
    id: resolvedId,
    name: pharmaName,
    pharmacyName: pharmaName,
    licenseNumber:
      matched?.licenseNumber || matched?.pharmacistRegNo || user.registrationNumber || 'DL-PENDING',
    email: resolvedEmail,
    phone: matched?.phone || user.phone || '',
    city: matched?.city || user.city || '',
    address: matched?.address || user.address || '',
    pharmacistDetails: matched?.manager || matched?.ownerName || user.fullName || 'Chief Pharmacist',
    isVerified: true,
    verificationBadge: 'FDA Licensed & Active Medical Store',
  };
};

const getPharmacyStamp = (profile) => {
  if (!profile) return {};
  return {
    pharmacyId: profile.id || '',
    pharmacyName: profile.name || profile.pharmacyName || '',
    pharmacyEmail: profile.email || '',
  };
};

const loadAllPharmacyData = (profile, scopeKey, isAuthenticated) => {
  if (!isAuthenticated || !profile) {
    return {
      scope: scopeKey,
      medicines: [],
      inventory: [],
      expiryRecords: [],
      orders: [],
      prescriptions: [],
      bills: [],
      deliveries: [],
    };
  }
  const isDemo = isDemoPharmacyAccount(profile);
  const stamp = getPharmacyStamp(profile);

  return {
    scope: scopeKey,
    medicines: loadScopedSlice({
      storageKey: 'inocare_pharmacy_medicines',
      owner: profile,
      matchesFn: matchesPharmacy,
      isDemo,
      demoFallback: INITIAL_MEDICINES,
      stampFields: stamp,
      seedId: `ph_med_${scopeKey}`,
    }),
    inventory: loadScopedSlice({
      storageKey: 'inocare_pharmacy_inventory',
      owner: profile,
      matchesFn: matchesPharmacy,
      isDemo,
      demoFallback: INITIAL_INVENTORY,
      stampFields: stamp,
      seedId: `ph_inv_${scopeKey}`,
    }),
    expiryRecords: loadScopedSlice({
      storageKey: 'inocare_pharmacy_expiry',
      owner: profile,
      matchesFn: matchesPharmacy,
      isDemo,
      demoFallback: INITIAL_EXPIRY_RECORDS,
      stampFields: stamp,
      seedId: `ph_exp_${scopeKey}`,
    }),
    orders: loadScopedSlice({
      storageKey: 'inocare_pharmacy_orders',
      owner: profile,
      matchesFn: matchesPharmacy,
      isDemo,
      demoFallback: INITIAL_ORDERS,
      stampFields: stamp,
      seedId: `ph_ord_${scopeKey}`,
    }),
    prescriptions: loadScopedSlice({
      storageKey: 'inocare_pharmacy_prescriptions',
      owner: profile,
      matchesFn: matchesPharmacy,
      isDemo,
      demoFallback: INITIAL_PRESCRIPTIONS,
      stampFields: stamp,
      seedId: `ph_rx_${scopeKey}`,
    }),
    bills: loadScopedSlice({
      storageKey: 'inocare_pharmacy_bills',
      owner: profile,
      matchesFn: matchesPharmacy,
      isDemo,
      demoFallback: INITIAL_BILLS,
      stampFields: stamp,
      seedId: `ph_bill_${scopeKey}`,
    }),
    deliveries: loadScopedSlice({
      storageKey: 'inocare_pharmacy_deliveries',
      owner: profile,
      matchesFn: matchesPharmacy,
      isDemo,
      demoFallback: INITIAL_DELIVERIES,
      stampFields: stamp,
      seedId: `ph_del_${scopeKey}`,
    }),
  };
};

export const PharmacyProvider = ({ children }) => {
  const { user } = useAuth();
  const isPharmacyAuthenticated = Boolean(
    user && (user.role === 'pharmacy' || user.role === 'pharmacy_admin')
  );

  // 1. Pharmacy Profile (strictly derived from active pharmacy user)
  const [pharmacyProfile, setPharmacyProfile] = useState(() =>
    buildPharmacyProfileFromUser(user)
  );

  useEffect(() => {
    setPharmacyProfile(buildPharmacyProfileFromUser(user));
  }, [user]);

  const pharmaScopeKey = useMemo(() => {
    if (!isPharmacyAuthenticated || !pharmacyProfile) return 'guest';
    return sanitizeScopeKey(pharmacyProfile.id || pharmacyProfile.email || 'default');
  }, [isPharmacyAuthenticated, pharmacyProfile]);

  const pharmaStamp = useMemo(() => getPharmacyStamp(pharmacyProfile), [pharmacyProfile]);

  const [pharmaState, setPharmaState] = useState(() =>
    loadAllPharmacyData(pharmacyProfile, pharmaScopeKey, isPharmacyAuthenticated)
  );

  useEffect(() => {
    setPharmaState(loadAllPharmacyData(pharmacyProfile, pharmaScopeKey, isPharmacyAuthenticated));
  }, [pharmacyProfile, pharmaScopeKey, isPharmacyAuthenticated]);

  const {
    medicines,
    inventory,
    expiryRecords,
    orders,
    prescriptions,
    bills,
    deliveries,
  } = pharmaState;

  const updatePharmaSlice = useCallback((sliceKey, updater) => {
    setPharmaState((prev) => {
      const curr = prev[sliceKey] || [];
      const next = typeof updater === 'function' ? updater(curr) : updater;
      return { ...prev, [sliceKey]: next };
    });
  }, []);

  const setMedicines = useCallback((updater) => updatePharmaSlice('medicines', updater), [updatePharmaSlice]);
  const setInventory = useCallback((updater) => updatePharmaSlice('inventory', updater), [updatePharmaSlice]);
  const setExpiryRecords = useCallback((updater) => updatePharmaSlice('expiryRecords', updater), [updatePharmaSlice]);
  const setOrders = useCallback((updater) => updatePharmaSlice('orders', updater), [updatePharmaSlice]);
  const setPrescriptions = useCallback((updater) => updatePharmaSlice('prescriptions', updater), [updatePharmaSlice]);
  const setBills = useCallback((updater) => updatePharmaSlice('bills', updater), [updatePharmaSlice]);
  const setDeliveries = useCallback((updater) => updatePharmaSlice('deliveries', updater), [updatePharmaSlice]);

  // Persist pharmacy profile per account
  useEffect(() => {
    if (!isPharmacyAuthenticated || !pharmacyProfile?.id) return;
    writeStorageJsonIfChanged(`inocare_pharmacy_profile_${pharmaScopeKey}`, pharmacyProfile);
    writeStorageJsonIfChanged('inocare_pharmacy_profile', pharmacyProfile);
  }, [pharmacyProfile, isPharmacyAuthenticated, pharmaScopeKey]);

  // Persist ONLY this pharmacy's slices when scope matches
  useEffect(() => {
    if (!isPharmacyAuthenticated || pharmaState.scope !== pharmaScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_pharmacy_medicines', ownSlice: medicines, owner: pharmacyProfile, matchesFn: matchesPharmacy, stampFields: pharmaStamp });
  }, [medicines, isPharmacyAuthenticated, pharmaState.scope, pharmaScopeKey, pharmacyProfile, pharmaStamp]);

  useEffect(() => {
    if (!isPharmacyAuthenticated || pharmaState.scope !== pharmaScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_pharmacy_inventory', ownSlice: inventory, owner: pharmacyProfile, matchesFn: matchesPharmacy, stampFields: pharmaStamp });
  }, [inventory, isPharmacyAuthenticated, pharmaState.scope, pharmaScopeKey, pharmacyProfile, pharmaStamp]);

  useEffect(() => {
    if (!isPharmacyAuthenticated || pharmaState.scope !== pharmaScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_pharmacy_expiry', ownSlice: expiryRecords, owner: pharmacyProfile, matchesFn: matchesPharmacy, stampFields: pharmaStamp });
  }, [expiryRecords, isPharmacyAuthenticated, pharmaState.scope, pharmaScopeKey, pharmacyProfile, pharmaStamp]);

  useEffect(() => {
    if (!isPharmacyAuthenticated || pharmaState.scope !== pharmaScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_pharmacy_orders', ownSlice: orders, owner: pharmacyProfile, matchesFn: matchesPharmacy, stampFields: pharmaStamp });
  }, [orders, isPharmacyAuthenticated, pharmaState.scope, pharmaScopeKey, pharmacyProfile, pharmaStamp]);

  useEffect(() => {
    if (!isPharmacyAuthenticated || pharmaState.scope !== pharmaScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_pharmacy_prescriptions', ownSlice: prescriptions, owner: pharmacyProfile, matchesFn: matchesPharmacy, stampFields: pharmaStamp });
  }, [prescriptions, isPharmacyAuthenticated, pharmaState.scope, pharmaScopeKey, pharmacyProfile, pharmaStamp]);

  useEffect(() => {
    if (!isPharmacyAuthenticated || pharmaState.scope !== pharmaScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_pharmacy_bills', ownSlice: bills, owner: pharmacyProfile, matchesFn: matchesPharmacy, stampFields: pharmaStamp });
  }, [bills, isPharmacyAuthenticated, pharmaState.scope, pharmaScopeKey, pharmacyProfile, pharmaStamp]);

  useEffect(() => {
    if (!isPharmacyAuthenticated || pharmaState.scope !== pharmaScopeKey) return;
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_pharmacy_deliveries', ownSlice: deliveries, owner: pharmacyProfile, matchesFn: matchesPharmacy, stampFields: pharmaStamp });
  }, [deliveries, isPharmacyAuthenticated, pharmaState.scope, pharmaScopeKey, pharmacyProfile, pharmaStamp]);

  // Cross-portal sync listeners (scoped strictly to current pharmacy)
  useEffect(() => {
    if (!isPharmacyAuthenticated || !pharmacyProfile) return;

    const syncOrdersFromStorage = () => {
      try {
        const fresh = loadScopedSlice({
          storageKey: 'inocare_pharmacy_orders',
          owner: pharmacyProfile,
          matchesFn: matchesPharmacy,
          isDemo: false,
          stampFields: pharmaStamp,
        });
        setOrders((prev) => (JSON.stringify(prev) === JSON.stringify(fresh) ? prev : fresh));
      } catch {}
    };

    const syncPrescriptionsFromStorage = () => {
      try {
        const fresh = loadScopedSlice({
          storageKey: 'inocare_pharmacy_prescriptions',
          owner: pharmacyProfile,
          matchesFn: matchesPharmacy,
          isDemo: false,
          stampFields: pharmaStamp,
        });
        setPrescriptions((prev) => (JSON.stringify(prev) === JSON.stringify(fresh) ? prev : fresh));
      } catch {}
    };

    const handleStorage = (e) => {
      if (e.key === 'inocare_pharmacy_orders') syncOrdersFromStorage();
      if (e.key === 'inocare_pharmacy_prescriptions') syncPrescriptionsFromStorage();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', syncOrdersFromStorage);
    window.addEventListener('focus', syncPrescriptionsFromStorage);
    window.addEventListener('inocare_pharmacy_orders_updated', syncOrdersFromStorage);
    window.addEventListener('inocare_pharmacy_prescriptions_updated', syncPrescriptionsFromStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', syncOrdersFromStorage);
      window.removeEventListener('focus', syncPrescriptionsFromStorage);
      window.removeEventListener('inocare_pharmacy_orders_updated', syncOrdersFromStorage);
      window.removeEventListener('inocare_pharmacy_prescriptions_updated', syncPrescriptionsFromStorage);
    };
  }, [isPharmacyAuthenticated, pharmacyProfile, pharmaStamp, setOrders, setPrescriptions]);

  const persistOrdersAndSync = (nextOrders) => {
    try {
      mergeScopedSliceIntoStorage({
        storageKey: 'inocare_pharmacy_orders',
        ownSlice: nextOrders,
        owner: pharmacyProfile,
        matchesFn: matchesPharmacy,
        stampFields: pharmaStamp,
      });
      const adminRaw = localStorage.getItem('inocare_admin_pharmacy_orders');
      const adminList = adminRaw ? JSON.parse(adminRaw) : [];
      const orderMap = new Map();
      (Array.isArray(adminList) ? adminList : []).forEach((o) => {
        if (o && o.id) orderMap.set(o.id, o);
      });
      nextOrders.forEach((o) => {
        if (o && o.id) orderMap.set(o.id, { ...(orderMap.get(o.id) || {}), ...o });
      });
      localStorage.setItem('inocare_admin_pharmacy_orders', JSON.stringify(Array.from(orderMap.values())));
      window.dispatchEvent(new Event('inocare_pharmacy_orders_updated'));
    } catch {}
  };

  const persistPrescriptionsAndSync = (nextRx) => {
    try {
      mergeScopedSliceIntoStorage({
        storageKey: 'inocare_pharmacy_prescriptions',
        ownSlice: nextRx,
        owner: pharmacyProfile,
        matchesFn: matchesPharmacy,
        stampFields: pharmaStamp,
      });
      window.dispatchEvent(new Event('inocare_pharmacy_prescriptions_updated'));
    } catch {}
  };

  // Actions: Profile & Registration
  const updatePharmacyProfile = (updates) => {
    setPharmacyProfile((prev) => ({ ...prev, ...updates }));
  };

  const registerNewPharmacy = (newPharm) => {
    const registered = {
      ...DEFAULT_PHARMACY_PROFILE,
      ...newPharm,
      id: `pharma-${Date.now()}`,
      isVerified: true,
      verificationBadge: 'FDA Licensed & Active Medical Store',
    };
    setPharmacyProfile(registered);
    return registered;
  };

  const syncMedicinesToAdminStorage = (nextMeds) => {
    try {
      const saved = localStorage.getItem('inocare_admin_medicines');
      const existingAdmin = saved ? JSON.parse(saved) : [];
      const currentIds = new Set(nextMeds.map((m) => m.id));
      const otherMeds = (Array.isArray(existingAdmin) ? existingAdmin : []).filter(
        (m) =>
          !currentIds.has(m.id) &&
          m.pharmacyId !== pharmacyProfile.id &&
          !(m.pharmacyEmail && pharmacyProfile.email && m.pharmacyEmail.toLowerCase() === pharmacyProfile.email.toLowerCase())
      );
      localStorage.setItem('inocare_admin_medicines', JSON.stringify([...nextMeds, ...otherMeds]));
      window.dispatchEvent(new Event('inocare_medicines_updated'));
    } catch {}
  };

  // Actions: Medicine Management
  const addMedicine = (medData) => {
    const stock = Number(medData.stock || 0);
    const reorder = Number(medData.minThreshold || 20);
    const sellingPrice = Number(medData.sellingPrice || medData.mrp || 0);
    const newMed = {
      ...medData,
      id: `med-${Date.now()}`,
      stock,
      stockCount: stock,
      stockQuantity: stock,
      mrp: Number(medData.mrp || 0),
      sellingPrice,
      unitPrice: sellingPrice,
      price: sellingPrice,
      minThreshold: reorder,
      reorderLevel: reorder,
      status: stock > 0 ? (stock <= reorder ? 'Low Stock' : 'In Stock') : 'Out of Stock',
      pharmacyId: pharmacyProfile.id,
      pharmacyName: pharmacyProfile.name,
      pharmacyEmail: pharmacyProfile.email,
    };
    const nextMeds = [newMed, ...medicines];
    setMedicines(nextMeds);
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_pharmacy_medicines', ownSlice: nextMeds, owner: pharmacyProfile, matchesFn: matchesPharmacy, stampFields: pharmaStamp });
    syncMedicinesToAdminStorage(nextMeds);
    return newMed;
  };

  const updateMedicine = (id, medData) => {
    const nextMeds = medicines.map((m) => {
      if (m.id !== id) return m;
      const merged = { ...m, ...medData };
      const stock = Number(merged.stock ?? merged.stockCount ?? 0);
      const reorder = Number(merged.minThreshold ?? merged.reorderLevel ?? 20);
      const sellingPrice = Number(merged.sellingPrice ?? merged.unitPrice ?? merged.mrp ?? 0);
      return {
        ...merged,
        stock,
        stockCount: stock,
        stockQuantity: stock,
        sellingPrice,
        unitPrice: sellingPrice,
        price: sellingPrice,
        status: stock > 0 ? (stock <= reorder ? 'Low Stock' : 'In Stock') : 'Out of Stock',
        pharmacyId: m.pharmacyId || pharmacyProfile.id,
        pharmacyName: m.pharmacyName || pharmacyProfile.name,
        pharmacyEmail: m.pharmacyEmail || pharmacyProfile.email,
      };
    });
    setMedicines(nextMeds);
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_pharmacy_medicines', ownSlice: nextMeds, owner: pharmacyProfile, matchesFn: matchesPharmacy, stampFields: pharmaStamp });
    syncMedicinesToAdminStorage(nextMeds);
  };

  const deleteMedicine = (id) => {
    const nextMeds = medicines.filter((m) => m.id !== id);
    setMedicines(nextMeds);
    mergeScopedSliceIntoStorage({ storageKey: 'inocare_pharmacy_medicines', ownSlice: nextMeds, owner: pharmacyProfile, matchesFn: matchesPharmacy, stampFields: pharmaStamp });
    syncMedicinesToAdminStorage(nextMeds);
  };

  // Actions: Inventory Management
  const addInventoryStock = (batchData) => {
    const newBatch = {
      ...batchData,
      ...pharmaStamp,
      id: `BAT-2026-${Math.floor(100 + Math.random() * 900)}`,
      lastUpdated: new Date().toISOString().split('T')[0],
      purchaseQuantity: Number(batchData.purchaseQuantity),
      sellingQuantity: 0,
      availableQuantity: Number(batchData.purchaseQuantity),
      status: 'In Stock',
    };
    setInventory((prev) => [newBatch, ...prev]);

    setMedicines((prev) =>
      prev.map((m) =>
        m.name.toLowerCase() === batchData.medicineName.toLowerCase()
          ? { ...m, stock: m.stock + Number(batchData.purchaseQuantity) }
          : m
      )
    );

    if (batchData.expiryDate) {
      setExpiryRecords((prev) => [
        {
          id: `EXP-${Math.floor(100 + Math.random() * 900)}`,
          ...pharmaStamp,
          medicineName: batchData.medicineName,
          batchNumber: batchData.batchNumber,
          mfgDate: batchData.mfgDate || '2025-01',
          expiryDate: batchData.expiryDate,
          availableQuantity: Number(batchData.purchaseQuantity),
          mrp: Number(batchData.sellingPrice || 100),
          status: 'Active Stock',
          actionTaken: 'Normal Shelf Life (> 6 Months)',
        },
        ...prev,
      ]);
    }

    return newBatch;
  };

  // Actions: Expiry Tracking
  const updateExpiryStatus = (id, newStatus, actionNote) => {
    setExpiryRecords((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, status: newStatus, actionTaken: actionNote || e.actionTaken } : e
      )
    );
  };

  // Patient Identity Resolution & Patient Dashboard Notification Sync
  const resolveOrderPatientIdentity = useCallback((ord) => {
    if (!ord) return {};
    let targetUid = ord.patientUid || ord.uid || ord.userId || '';
    let patientId = ord.patientId || '';
    let patientEmail = (ord.patientEmail || ord.email || '').trim();
    let patientName = (ord.patientName || '').trim();

    const normEmail = patientEmail.toLowerCase();
    const rawPatId = String(patientId || '').trim();
    const normPatId = rawPatId.toLowerCase();
    const isGenericPatId = !normPatId || normPatId === 'ino-patient' || normPatId === 'walk-in';
    const normName = patientName.toLowerCase();

    const pools = [
      ...readStorageArraySafe('inocare_registered_users'),
      ...readStorageArraySafe('inocare_admin_patients'),
      ...readStorageArraySafe('inocare_appointments'),
      ...readStorageArraySafe('inocare_hosp_patients'),
    ];

    for (const rec of pools) {
      if (!rec || typeof rec !== 'object') continue;
      const recEmail = String(rec.patientEmail || rec.email || '').trim().toLowerCase();
      const recPatId = String(rec.patientId || rec.id || '').trim().toLowerCase();
      const isMatch =
        (!isGenericPatId && recPatId && recPatId === normPatId) ||
        (normEmail && recEmail && recEmail === normEmail);
      if (!isMatch) continue;
      if (!targetUid) targetUid = rec.patientUid || rec.uid || rec.userId || '';
      if (isGenericPatId && rec.patientId) patientId = rec.patientId;
      if (!patientEmail) patientEmail = rec.patientEmail || rec.email || '';
      if (!patientName) patientName = rec.patientName || rec.fullName || rec.name || '';
      if (targetUid && patientEmail) break;
    }

    if ((!targetUid || !patientEmail) && normName) {
      for (const rec of pools) {
        if (!rec || typeof rec !== 'object') continue;
        const recName = String(rec.patientName || rec.fullName || rec.name || '').trim().toLowerCase();
        if (!recName || recName !== normName) continue;
        if (!targetUid) targetUid = rec.patientUid || rec.uid || rec.userId || '';
        if (isGenericPatId && rec.patientId) patientId = rec.patientId;
        if (!patientEmail) patientEmail = rec.patientEmail || rec.email || '';
        if (targetUid && patientEmail) break;
      }
    }

    return { targetUid, patientId, patientEmail, patientName };
  }, []);

  const sendPatientOrderNotification = useCallback(
    (ord, statusType = 'Confirmed', extra = {}) => {
      if (!ord) return null;
      const { targetUid, patientId, patientEmail, patientName } = resolveOrderPatientIdentity(ord);
      const pharmaName = ord.pharmacyName || pharmacyProfile?.name || 'INOCARE Pharmacy';
      const orderId = ord.id || ord.orderNumber || 'Order';
      const medCount = Array.isArray(ord.medicines) ? ord.medicines.length : 0;

      let title = `Prescription Order Confirmed (${orderId})`;
      let description = `${pharmaName} has confirmed your prescription order (${medCount} item${medCount === 1 ? '' : 's'}) and sent the update to your dashboard.`;

      if (statusType === 'Verified') {
        title = `Prescription Verified by Pharmacy (${orderId})`;
        description = `${pharmaName} verified your prescription for order ${orderId} and is preparing your medicines.`;
      } else if (statusType === 'Processing') {
        title = `Order Being Prepared (${orderId})`;
        description = `${pharmaName} generated your invoice and is packing your medicines${extra.netPayable ? ` (Total: ₹${extra.netPayable})` : ''}.`;
      } else if (statusType === 'Ready for Delivery') {
        title = `Order Ready for Dispatch (${orderId})`;
        description = `Your medicines from ${pharmaName} are packed and ready for delivery.`;
      } else if (statusType === 'Out for Delivery') {
        title = `Order Out for Delivery (${orderId})`;
        description = `Your medicines from ${pharmaName} are out for delivery${ord.deliveryPerson ? ` with ${ord.deliveryPerson}` : ''}.`;
      } else if (statusType === 'Delivered') {
        title = `Order Delivered (${orderId})`;
        description = `Your prescription order ${orderId} from ${pharmaName} has been delivered.`;
      } else if (statusType === 'Cancelled') {
        title = `Order Cancelled by Pharmacy (${orderId})`;
        description = `Your prescription order ${orderId} at ${pharmaName} was cancelled${extra.reason ? `: ${extra.reason}` : '.'}`;
      }

      const statusSlug = String(statusType || 'update').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const notifId = `notif-pharma-${statusSlug}-${orderId}`;

      const newNotif = {
        id: notifId,
        _docId: notifId,
        ...(targetUid ? { uid: targetUid, patientUid: targetUid, userId: targetUid } : {}),
        ...(patientId ? { patientId } : {}),
        ...(patientEmail ? { patientEmail } : {}),
        ...(patientName ? { patientName } : {}),
        orderId,
        pharmacyId: ord.pharmacyId || pharmacyProfile?.id || '',
        pharmacyName: pharmaName,
        title,
        description,
        message: description,
        time: 'Just now',
        createdAt: new Date().toISOString(),
        type: 'pharmacy',
        link: '/dashboard/prescriptions',
        tab: 'orders',
        read: false,
      };

      try {
        const existing = readStorageArraySafe('inocare_notifications');
        const nextList = [newNotif, ...existing.filter((n) => n && n.id !== notifId)];
        localStorage.setItem('inocare_notifications', JSON.stringify(nextList));
        window.dispatchEvent(new Event('inocare_notifications_updated'));
      } catch {}

      if (targetUid) {
        savePatientNotificationToFirestore(newNotif).catch((err) => {
          console.warn('Could not write pharmacy patient notification to Firestore:', err?.message || err);
        });
      }

      return newNotif;
    },
    [pharmacyProfile, resolveOrderPatientIdentity]
  );

  // Actions: Order Processing (9 Stages)
  const updateOrderStatus = (orderId, newStatus, deliveryPerson, extra = {}) => {
    const sentAt = new Date().toISOString();
    let updatedOrder = null;
    const nextOrders = orders.map((o) => {
      if (o.id === orderId) {
        const resolved = resolveOrderPatientIdentity(o);
        updatedOrder = {
          ...o,
          ...(resolved.targetUid && !o.uid ? { uid: resolved.targetUid, patientUid: resolved.targetUid } : {}),
          ...(resolved.patientEmail && !o.patientEmail ? { patientEmail: resolved.patientEmail } : {}),
          status: newStatus,
          deliveryPerson: deliveryPerson || o.deliveryPerson,
          sentToPatientDashboard: true,
          patientNotifiedAt: sentAt,
        };
        return updatedOrder;
      }
      return o;
    });
    setOrders(nextOrders);
    persistOrdersAndSync(nextOrders);

    if (updatedOrder) {
      sendPatientOrderNotification(updatedOrder, newStatus, extra);
    }

    if (newStatus === 'Ready for Delivery' || newStatus === 'Out for Delivery') {
      const ord = updatedOrder || orders.find((o) => o.id === orderId);
      if (ord) {
        const existingDel = deliveries.find((d) => d.orderId === orderId);
        if (!existingDel) {
          const newDel = {
            id: `DEL-${Math.floor(200 + Math.random() * 800)}`,
            ...pharmaStamp,
            orderId,
            patientName: ord.patientName,
            contact: ord.contact,
            deliveryAddress: ord.deliveryAddress,
            deliveryPerson: deliveryPerson || 'Sandeep Shinde',
            deliveryContact: '+91 98901 22334',
            dispatchTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: newStatus === 'Out for Delivery' ? 'Out for Delivery' : 'Ready for Delivery',
            estimatedTime: 'Within 30-45 mins',
            trackingNotes: `Dispatched from ${pharmacyProfile.name || 'pharmacy'} counter.`,
          };
          setDeliveries((prev) => [newDel, ...prev]);
        } else {
          setDeliveries((prev) =>
            prev.map((d) => (d.orderId === orderId ? { ...d, status: newStatus } : d))
          );
        }
      }
    }

    return updatedOrder;
  };

  const confirmOrder = (orderId) => {
    return updateOrderStatus(orderId, 'Confirmed');
  };

  const sendOrderConfirmationToPatient = (orderId) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) return null;
    const targetStatus =
      targetOrder.status === 'New Order' || targetOrder.status === 'Pending Verification'
        ? 'Confirmed'
        : targetOrder.status;
    return updateOrderStatus(orderId, targetStatus);
  };

  const cancelOrder = (orderId, reason = 'Out of stock or invalid prescription') => {
    const sentAt = new Date().toISOString();
    let cancelledOrder = null;
    const nextOrders = orders.map((o) => {
      if (o.id === orderId) {
        cancelledOrder = {
          ...o,
          status: 'Cancelled',
          cancelReason: reason,
          sentToPatientDashboard: true,
          patientNotifiedAt: sentAt,
        };
        return cancelledOrder;
      }
      return o;
    });
    setOrders(nextOrders);
    persistOrdersAndSync(nextOrders);
    if (cancelledOrder) {
      sendPatientOrderNotification(cancelledOrder, 'Cancelled', { reason });
    }
  };

  // Actions: Prescription Verification
  const verifyPrescription = (id, newStatus, pharmacistNotes) => {
    const nextPrescriptions = prescriptions.map((p) => {
      if (p.id === id) {
        return {
          ...p,
          status: newStatus,
          pharmacistNotes: pharmacistNotes || p.pharmacistNotes,
          verifiedBy: pharmacyProfile.pharmacistDetails,
        };
      }
      return p;
    });
    setPrescriptions(nextPrescriptions);
    persistPrescriptionsAndSync(nextPrescriptions);

    const pRecord = prescriptions.find((p) => p.id === id);
    if (pRecord && pRecord.orderId) {
      const sentAt = new Date().toISOString();
      let updatedOrder = null;
      const mappedStatus =
        newStatus === 'Verified' ? 'Verified' : newStatus === 'Rejected' ? 'Cancelled' : 'Pending Verification';
      const nextOrders = orders.map((o) => {
        if (o.id === pRecord.orderId) {
          updatedOrder = {
            ...o,
            prescriptionVerified: newStatus === 'Verified',
            status: mappedStatus,
            sentToPatientDashboard: true,
            patientNotifiedAt: sentAt,
            ...(newStatus === 'Rejected' && pharmacistNotes ? { cancelReason: pharmacistNotes } : {}),
          };
          return updatedOrder;
        }
        return o;
      });
      setOrders(nextOrders);
      persistOrdersAndSync(nextOrders);
      if (updatedOrder) {
        sendPatientOrderNotification(updatedOrder, mappedStatus, { reason: pharmacistNotes });
      }
    }
  };

  // Actions: Billing & Invoicing (Deducts stock automatically!)
  const generateBill = (billData) => {
    const newBillId = `BILL-PH-${Math.floor(800 + Math.random() * 200)}`;
    const newReceiptNo = `RCPT-PH-${Math.floor(7700 + Math.random() * 200)}`;
    const now = new Date();
    const formattedDate = now.toISOString().split('T')[0];

    const newBill = {
      ...billData,
      ...pharmaStamp,
      id: newBillId,
      billDate: formattedDate,
      receiptNo: newReceiptNo,
      paymentStatus: 'Paid',
    };

    setBills((prev) => [newBill, ...prev]);

    if (billData.items && billData.items.length > 0) {
      billData.items.forEach((item) => {
        setMedicines((prev) =>
          prev.map((m) =>
            m.name.toLowerCase() === item.name.toLowerCase()
              ? { ...m, stock: Math.max(0, m.stock - Number(item.quantity)) }
              : m
          )
        );

        setInventory((prev) =>
          prev.map((inv) =>
            inv.medicineName.toLowerCase() === item.name.toLowerCase()
              ? {
                  ...inv,
                  availableQuantity: Math.max(0, inv.availableQuantity - Number(item.quantity)),
                  sellingQuantity: inv.sellingQuantity + Number(item.quantity),
                }
              : inv
          )
        );
      });
    }

    if (billData.orderId) {
      let billedOrder = null;
      const nextOrders = orders.map((o) => {
        if (o.id === billData.orderId) {
          billedOrder = {
            ...o,
            paymentStatus: 'Paid',
            status: 'Processing',
            totalAmount: Number(billData.netPayable ?? o.totalAmount ?? 0),
            sentToPatientDashboard: true,
            patientNotifiedAt: now.toISOString(),
          };
          return billedOrder;
        }
        return o;
      });
      setOrders(nextOrders);
      persistOrdersAndSync(nextOrders);
      if (billedOrder) {
        sendPatientOrderNotification(billedOrder, 'Processing', { netPayable: billData.netPayable });
      }
    }

    return newBill;
  };

  // Actions: Delivery Management
  const assignDeliveryPerson = (orderId, personName, contact) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, deliveryPerson: personName } : o))
    );

    setDeliveries((prev) =>
      prev.map((d) =>
        d.orderId === orderId
          ? { ...d, deliveryPerson: personName, deliveryContact: contact, status: 'Assigned' }
          : d
      )
    );
  };

  const updateDeliveryStatus = (deliveryId, newStatus) => {
    setDeliveries((prev) =>
      prev.map((d) => (d.id === deliveryId ? { ...d, status: newStatus } : d))
    );

    const del = deliveries.find((d) => d.id === deliveryId);
    if (del && del.orderId) {
      const nextOrders = orders.map((o) => (o.id === del.orderId ? { ...o, status: newStatus } : o));
      setOrders(nextOrders);
      persistOrdersAndSync(nextOrders);
    }
  };

  // Aggregated Stats for Module 1 (The 8 KPI Cards)
  const stats = {
    totalMedicines: medicines.length,
    availableStock: medicines.reduce((acc, m) => acc + (Number(m.stock) || 0), 0),
    lowStockMedicines: medicines.filter((m) => m.stock > 0 && m.stock <= (m.minThreshold || 20)).length,
    outOfStockMedicines: medicines.filter((m) => Number(m.stock) === 0).length,
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length,
    deliveredOrders: orders.filter((o) => o.status === 'Delivered').length,
    totalSales: bills.reduce((acc, b) => acc + (Number(b.netPayable) || 0), 0),
    expiringSoonCount: expiryRecords.filter((e) => e.status === 'Expiring Soon' || e.status === 'Expired').length,
  };

  return (
    <PharmacyContext.Provider
      value={{
        pharmacyProfile,
        updatePharmacyProfile,
        registerNewPharmacy,
        medicines,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        inventory,
        addInventoryStock,
        expiryRecords,
        updateExpiryStatus,
        orders,
        ORDER_STAGES,
        updateOrderStatus,
        confirmOrder,
        sendOrderConfirmationToPatient,
        cancelOrder,
        prescriptions,
        verifyPrescription,
        bills,
        generateBill,
        deliveries,
        assignDeliveryPerson,
        updateDeliveryStatus,
        stats,
      }}
    >
      {children}
    </PharmacyContext.Provider>
  );
};

export const usePharmacy = () => {
  const context = useContext(PharmacyContext);
  if (!context) {
    throw new Error('usePharmacy must be used within a PharmacyProvider');
  }
  return context;
};
