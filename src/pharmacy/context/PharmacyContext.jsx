import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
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

export const PharmacyProvider = ({ children }) => {
  const { user } = useAuth();

  // 1. Pharmacy Profile
  const [pharmacyProfile, setPharmacyProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_pharmacy_profile');
      return saved ? JSON.parse(saved) : DEFAULT_PHARMACY_PROFILE;
    } catch {
      return DEFAULT_PHARMACY_PROFILE;
    }
  });

  // Sync profile from currently authenticated pharmacy user
  useEffect(() => {
    try {
      if (user?.role === 'pharmacy' || user?.role === 'pharmacy_admin') {
        let matched = null;
        try {
          const pharmaRaw = localStorage.getItem('inocare_admin_pharmacies');
          if (pharmaRaw) {
            const pharmaList = JSON.parse(pharmaRaw);
            matched = pharmaList.find(
              (pharmacy) =>
                pharmacy.email?.toLowerCase() === user.email?.toLowerCase() ||
                pharmacy.id === user.pharmacyId ||
                pharmacy.pharmacyUserId === user.id
            );
          }
        } catch {}

        setPharmacyProfile((prev) => ({
          ...prev,
          id: matched?.id || user.pharmacyId || DEFAULT_PHARMACY_PROFILE.id,
          name: matched?.name || user.pharmacyName || user.hospitalName || user.fullName || DEFAULT_PHARMACY_PROFILE.name,
          pharmacyName: matched?.name || user.pharmacyName || user.hospitalName || user.fullName || DEFAULT_PHARMACY_PROFILE.pharmacyName,
          licenseNumber: matched?.licenseNumber || matched?.pharmacistRegNo || user.registrationNumber || DEFAULT_PHARMACY_PROFILE.licenseNumber,
          email: matched?.email || user.email || DEFAULT_PHARMACY_PROFILE.email,
          phone: matched?.phone || user.phone || DEFAULT_PHARMACY_PROFILE.phone,
          city: matched?.city || user.city || DEFAULT_PHARMACY_PROFILE.city,
          address: matched?.address || user.address || DEFAULT_PHARMACY_PROFILE.address,
          pharmacistDetails: matched?.manager || matched?.ownerName || user.fullName || DEFAULT_PHARMACY_PROFILE.pharmacistDetails,
          isVerified: true,
          verificationBadge: 'FDA Licensed & Active Medical Store',
        }));
      }
    } catch {}
  }, [user]);

  // 2. Medicine Formulary
  const [medicines, setMedicines] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_pharmacy_medicines');
      return saved ? JSON.parse(saved) : INITIAL_MEDICINES;
    } catch {
      return INITIAL_MEDICINES;
    }
  });

  // 3. Inventory & Batches
  const [inventory, setInventory] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_pharmacy_inventory');
      return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
    } catch {
      return INITIAL_INVENTORY;
    }
  });

  // 4. Expiry Tracking Records
  const [expiryRecords, setExpiryRecords] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_pharmacy_expiry');
      return saved ? JSON.parse(saved) : INITIAL_EXPIRY_RECORDS;
    } catch {
      return INITIAL_EXPIRY_RECORDS;
    }
  });

  // 5. Patient Orders
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_pharmacy_orders');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  // 6. Prescription Verifications
  const [prescriptions, setPrescriptions] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_pharmacy_prescriptions');
      return saved ? JSON.parse(saved) : INITIAL_PRESCRIPTIONS;
    } catch {
      return INITIAL_PRESCRIPTIONS;
    }
  });

  // 7. Bills & Invoices
  const [bills, setBills] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_pharmacy_bills');
      return saved ? JSON.parse(saved) : INITIAL_BILLS;
    } catch {
      return INITIAL_BILLS;
    }
  });

  // 8. Deliveries
  const [deliveries, setDeliveries] = useState(() => {
    try {
      const saved = localStorage.getItem('inocare_pharmacy_deliveries');
      return saved ? JSON.parse(saved) : INITIAL_DELIVERIES;
    } catch {
      return INITIAL_DELIVERIES;
    }
  });

  // LocalStorage Persistence
  useEffect(() => {
    try { localStorage.setItem('inocare_pharmacy_profile', JSON.stringify(pharmacyProfile)); } catch(e){}
  }, [pharmacyProfile]);

  useEffect(() => {
    try { localStorage.setItem('inocare_pharmacy_medicines', JSON.stringify(medicines)); } catch(e){}
  }, [medicines]);

  useEffect(() => {
    try { localStorage.setItem('inocare_pharmacy_inventory', JSON.stringify(inventory)); } catch(e){}
  }, [inventory]);

  useEffect(() => {
    try { localStorage.setItem('inocare_pharmacy_expiry', JSON.stringify(expiryRecords)); } catch(e){}
  }, [expiryRecords]);

  useEffect(() => {
    try { localStorage.setItem('inocare_pharmacy_orders', JSON.stringify(orders)); } catch(e){}
  }, [orders]);

  useEffect(() => {
    try { localStorage.setItem('inocare_pharmacy_prescriptions', JSON.stringify(prescriptions)); } catch(e){}
  }, [prescriptions]);

  useEffect(() => {
    try { localStorage.setItem('inocare_pharmacy_bills', JSON.stringify(bills)); } catch(e){}
  }, [bills]);

  useEffect(() => {
    try { localStorage.setItem('inocare_pharmacy_deliveries', JSON.stringify(deliveries)); } catch(e){}
  }, [deliveries]);

  // Cross-portal sync listeners (Patient Dashboard -> Pharmacy Portal -> Admin)
  useEffect(() => {
    const syncOrdersFromStorage = () => {
      try {
        const saved = localStorage.getItem('inocare_pharmacy_orders');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setOrders((prev) => (JSON.stringify(prev) === saved ? prev : parsed));
          }
        }
      } catch {}
    };

    const syncPrescriptionsFromStorage = () => {
      try {
        const saved = localStorage.getItem('inocare_pharmacy_prescriptions');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setPrescriptions((prev) => (JSON.stringify(prev) === saved ? prev : parsed));
          }
        }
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
  }, []);

  const persistOrdersAndSync = (nextOrders) => {
    try {
      localStorage.setItem('inocare_pharmacy_orders', JSON.stringify(nextOrders));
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
      localStorage.setItem('inocare_pharmacy_prescriptions', JSON.stringify(nextRx));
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
    try {
      localStorage.setItem('inocare_pharmacy_medicines', JSON.stringify(nextMeds));
    } catch {}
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
    try {
      localStorage.setItem('inocare_pharmacy_medicines', JSON.stringify(nextMeds));
    } catch {}
    syncMedicinesToAdminStorage(nextMeds);
  };

  const deleteMedicine = (id) => {
    const nextMeds = medicines.filter((m) => m.id !== id);
    setMedicines(nextMeds);
    try {
      localStorage.setItem('inocare_pharmacy_medicines', JSON.stringify(nextMeds));
    } catch {}
    syncMedicinesToAdminStorage(nextMeds);
  };

  // Actions: Inventory Management
  const addInventoryStock = (batchData) => {
    const newBatch = {
      ...batchData,
      id: `BAT-2026-${Math.floor(100 + Math.random() * 900)}`,
      lastUpdated: new Date().toISOString().split('T')[0],
      purchaseQuantity: Number(batchData.purchaseQuantity),
      sellingQuantity: 0,
      availableQuantity: Number(batchData.purchaseQuantity),
      status: 'In Stock',
    };
    setInventory((prev) => [newBatch, ...prev]);

    // Also update overall medicine stock
    setMedicines((prev) =>
      prev.map((m) =>
        m.name.toLowerCase() === batchData.medicineName.toLowerCase()
          ? { ...m, stock: m.stock + Number(batchData.purchaseQuantity) }
          : m
      )
    );

    // Also register in expiry tracking
    if (batchData.expiryDate) {
      setExpiryRecords((prev) => [
        {
          id: `EXP-${Math.floor(100 + Math.random() * 900)}`,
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

  // Actions: Order Processing (9 Stages)
  const updateOrderStatus = (orderId, newStatus, deliveryPerson) => {
    const nextOrders = orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          status: newStatus,
          deliveryPerson: deliveryPerson || o.deliveryPerson,
        };
      }
      return o;
    });
    setOrders(nextOrders);
    persistOrdersAndSync(nextOrders);

    // If moved to Ready for Delivery, ensure in deliveries list
    if (newStatus === 'Ready for Delivery' || newStatus === 'Out for Delivery') {
      const ord = orders.find((o) => o.id === orderId);
      if (ord) {
        const existingDel = deliveries.find((d) => d.orderId === orderId);
        if (!existingDel) {
          const newDel = {
            id: `DEL-${Math.floor(200 + Math.random() * 800)}`,
            orderId,
            patientName: ord.patientName,
            contact: ord.contact,
            deliveryAddress: ord.deliveryAddress,
            deliveryPerson: deliveryPerson || 'Sandeep Shinde',
            deliveryContact: '+91 98901 22334',
            dispatchTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: newStatus === 'Out for Delivery' ? 'Out for Delivery' : 'Ready for Delivery',
            estimatedTime: 'Within 30-45 mins',
            trackingNotes: 'Dispatched from Sanjivani 24x7 Medico pharmacy counter.',
          };
          setDeliveries((prev) => [newDel, ...prev]);
        } else {
          setDeliveries((prev) =>
            prev.map((d) => (d.orderId === orderId ? { ...d, status: newStatus } : d))
          );
        }
      }
    }
  };

  const confirmOrder = (orderId) => {
    updateOrderStatus(orderId, 'Confirmed');
  };

  const cancelOrder = (orderId, reason = 'Out of stock or invalid prescription') => {
    const nextOrders = orders.map((o) =>
      o.id === orderId ? { ...o, status: 'Cancelled', cancelReason: reason } : o
    );
    setOrders(nextOrders);
    persistOrdersAndSync(nextOrders);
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

    // Also update matching order
    const pRecord = prescriptions.find((p) => p.id === id);
    if (pRecord && pRecord.orderId) {
      const nextOrders = orders.map((o) =>
        o.id === pRecord.orderId
          ? {
              ...o,
              prescriptionVerified: newStatus === 'Verified',
              status: newStatus === 'Verified' ? 'Verified' : newStatus === 'Rejected' ? 'Cancelled' : 'Pending Verification',
              ...(newStatus === 'Rejected' && pharmacistNotes ? { cancelReason: pharmacistNotes } : {}),
            }
          : o
      );
      setOrders(nextOrders);
      persistOrdersAndSync(nextOrders);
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
      id: newBillId,
      billDate: formattedDate,
      receiptNo: newReceiptNo,
      paymentStatus: 'Paid',
    };

    setBills((prev) => [newBill, ...prev]);

    // Automatically deduct quantity from medicine inventory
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

    // Update order payment status and progress to Processing/Ready for Delivery
    if (billData.orderId) {
      const nextOrders = orders.map((o) =>
        o.id === billData.orderId
          ? { ...o, paymentStatus: 'Paid', status: 'Processing' }
          : o
      );
      setOrders(nextOrders);
      persistOrdersAndSync(nextOrders);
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

    // If delivered, update matching order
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
