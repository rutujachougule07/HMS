import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Receipt,
  Plus,
  Search,
  Download,
  CheckCircle,
  FileText,
  DollarSign,
  Calendar,
  User,
  ShoppingBag,
  CreditCard,
  Trash2,
  X,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export default function BillingManagement() {
  const location = useLocation();
  const navigate = useNavigate();
  const { bills, generateBill, orders, medicines, pharmacyProfile } = usePharmacy();
  const { lang } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [showNewBillModal, setShowNewBillModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Form states for generating bill
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientId, setPatientId] = useState('WALK-IN');
  const [paymentMethod, setPaymentMethod] = useState('UPI (Google Pay)');
  const [gstPercent, setGstPercent] = useState(12);

  const [billItems, setBillItems] = useState([
    {
      medicineName: medicines[0]?.name || 'Dolo 650mg Tablet',
      quantity: 1,
      mrp: medicines[0]?.mrp || 34,
      discount: Math.max(0, (medicines[0]?.mrp || 34) - (medicines[0]?.sellingPrice || 30)),
      finalPrice: medicines[0]?.sellingPrice || 30,
    },
  ]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleSelectOrder = (orderId) => {
    setSelectedOrderId(orderId);
    if (!orderId) {
      setPatientName('');
      setPatientId('WALK-IN');
      const fallbackMed = medicines[0];
      setBillItems([
        {
          medicineName: fallbackMed?.name || 'Dolo 650mg Tablet',
          quantity: 1,
          mrp: Number(fallbackMed?.mrp || 34),
          discount: Math.max(0, Number(fallbackMed?.mrp || 34) - Number(fallbackMed?.sellingPrice || 30)),
          finalPrice: Number(fallbackMed?.sellingPrice || 30),
        },
      ]);
      return;
    }

    const order = (orders || []).find((o) => o.id === orderId);
    if (order) {
      setPatientName(order.patientName || '');
      setPatientId(order.patientId || 'WALK-IN');
      if (order.paymentMethod) {
        if (order.paymentMethod.includes('Online')) setPaymentMethod('UPI (Google Pay)');
      }
      if (order.medicines && order.medicines.length > 0) {
        setBillItems(
          order.medicines.map((m) => {
            const medName = m.medicineName || m.name || 'Prescribed Medicine';
            const medObj = medicines.find(
              (x) => (x.name || '').toLowerCase() === medName.toLowerCase()
            );
            const rawPrice = Number(m.price ?? m.unitPrice ?? medObj?.sellingPrice ?? 0);
            const mrp = Number(medObj?.mrp || m.mrp || rawPrice || 0);
            const finalPrice = rawPrice > 0 ? rawPrice : mrp;
            const discount = Math.max(0, mrp - finalPrice);
            return {
              medicineName: medName,
              quantity: Number(m.quantity || 1),
              mrp: Math.round(mrp),
              discount: Math.round(discount),
              finalPrice: Math.round(finalPrice),
            };
          })
        );
      }
    }
  };

  useEffect(() => {
    const state = location.state;
    if (!state || !state.autoOpenBill) return;

    if (state.orderId) {
      const targetOrder = (orders || []).find((o) => o.id === state.orderId);
      if (targetOrder) {
        handleSelectOrder(targetOrder.id);
        setShowNewBillModal(true);
        navigate(location.pathname, { replace: true, state: {} });
        return;
      }
    }

    if (state.rxPrefill) {
      const rx = state.rxPrefill;
      setSelectedOrderId('');
      setPatientName(rx.patientName || '');
      setPatientId(rx.patientId || 'WALK-IN');
      if (Array.isArray(rx.prescribedMedicines) && rx.prescribedMedicines.length > 0) {
        setBillItems(
          rx.prescribedMedicines.map((pm) => {
            const pmName = pm.name || 'Prescribed Medicine';
            const medObj = medicines.find(
              (x) => (x.name || '').toLowerCase() === pmName.toLowerCase()
            );
            const mrp = Number(medObj?.mrp || 0);
            const finalPrice = Number(medObj?.sellingPrice ?? mrp);
            return {
              medicineName: pmName,
              quantity: 1,
              mrp: Math.round(mrp),
              discount: Math.max(0, Math.round(mrp - finalPrice)),
              finalPrice: Math.round(finalPrice),
            };
          })
        );
      }
      setShowNewBillModal(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, orders]);

  const handleOpenCreateInvoiceForOrder = (order) => {
    if (!order) return;
    handleSelectOrder(order.id);
    setShowNewBillModal(true);
  };

  const handleAddItem = () => {
    if (medicines.length > 0) {
      const defaultMed = medicines[0];
      setBillItems([
        ...billItems,
        {
          medicineName: defaultMed.name,
          quantity: 1,
          mrp: Number(defaultMed.mrp || 0),
          discount: Math.max(0, Number(defaultMed.mrp || 0) - Number(defaultMed.sellingPrice || 0)),
          finalPrice: Number(defaultMed.sellingPrice || 0),
        },
      ]);
    } else {
      setBillItems([
        ...billItems,
        { medicineName: 'Custom Medicine', quantity: 1, mrp: 0, discount: 0, finalPrice: 0 },
      ]);
    }
  };

  const handleRemoveItem = (index) => {
    setBillItems(billItems.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...billItems];
    if (field === 'medicineName') {
      const found = medicines.find((m) => m.name === value);
      if (found) {
        updated[index] = {
          ...updated[index],
          medicineName: found.name,
          mrp: Number(found.mrp || 0),
          discount: Math.max(0, Number(found.mrp || 0) - Number(found.sellingPrice || 0)),
          finalPrice: Number(found.sellingPrice || 0),
        };
      } else {
        updated[index] = { ...updated[index], medicineName: value };
      }
    } else if (field === 'quantity') {
      updated[index].quantity = Math.max(1, Number(value) || 1);
    } else if (field === 'mrp') {
      updated[index].mrp = Math.max(0, Number(value) || 0);
      updated[index].finalPrice = Math.max(0, updated[index].mrp - Number(updated[index].discount || 0));
    } else if (field === 'discount') {
      updated[index].discount = Math.max(0, Number(value) || 0);
      updated[index].finalPrice = Math.max(0, Number(updated[index].mrp || 0) - updated[index].discount);
    }
    setBillItems(updated);
  };

  // Calculations
  const grossTotal = billItems.reduce((acc, item) => acc + item.mrp * item.quantity, 0);
  const totalDiscount = billItems.reduce((acc, item) => acc + item.discount * item.quantity, 0);
  const subTotalAfterDiscount = grossTotal - totalDiscount;
  const calculatedGst = Math.round((subTotalAfterDiscount * gstPercent) / 100);
  const netPayable = subTotalAfterDiscount + calculatedGst;

  const handleGenerateBill = (e) => {
    e.preventDefault();
    if (billItems.length === 0) {
      alert('Please add at least one medicine to the bill.');
      return;
    }
    if (!patientName.trim()) {
      alert('Please enter patient name.');
      return;
    }

    const billData = {
      orderId: selectedOrderId || null,
      patientName: patientName.trim(),
      patientId: patientId.trim() || 'WALK-IN',
      items: billItems.map((i) => ({
        name: i.medicineName,
        quantity: i.quantity,
        mrp: i.mrp,
        discount: i.discount,
        finalPrice: i.finalPrice,
      })),
      grossTotal,
      discountTotal: totalDiscount,
      gstAmount: calculatedGst,
      netPayable,
      paymentMethod,
    };

    const created = generateBill(billData);
    triggerToast(`Bill ${created.id} generated! Stock automatically deducted.`);
    setShowNewBillModal(false);
    downloadInvoicePdf(created);
  };

  // Direct Vector PDF Download using jsPDF
  const downloadInvoicePdf = (bill) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // 1. Top Header Banner (Amber & Gold)
      doc.setFillColor(180, 83, 9);
      doc.rect(0, 0, 210, 28, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(pharmacyProfile?.name || 'Sanjivani 24x7 Medico', 14, 12);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(
        `FDA Lic: ${pharmacyProfile?.drugLicenseNumber || 'MH-PUN-20B-349021'} | GST: ${pharmacyProfile?.gstNumber || '27AABCS1429B1Z8'}`,
        14,
        18
      );
      doc.text(`${pharmacyProfile?.address || 'Apollo Medical Complex, FC Road'}, ${pharmacyProfile?.city || 'Pune'}`, 14, 23);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('TAX INVOICE / CASH MEMO', 196, 14, { align: 'right' });
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(`Receipt #: ${bill.receiptNo || 'RCP-2026-901'}`, 196, 20, { align: 'right' });

      // Patient & Bill Info Box
      doc.setFillColor(248, 250, 252);
      doc.rect(14, 34, 182, 22, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(14, 34, 182, 22, 'S');

      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text(`Bill ID: ${bill.id}`, 18, 41);
      doc.text(`Date & Time: ${bill.billDate || '2026-11-25'}`, 18, 47);
      doc.text(`Payment Mode: ${bill.paymentMethod || 'UPI / Cash'}`, 18, 52);

      doc.text(`Patient: ${bill.patientName}`, 110, 41);
      doc.text(`Patient ID: ${bill.patientId || 'WALK-IN'}`, 110, 47);
      doc.text(`Order Reference: ${bill.orderId ? '#' + bill.orderId : 'Direct Counter Sale'}`, 110, 52);

      // 2. Table of Items
      const tableRows = (bill.items || []).map((item, idx) => [
        idx + 1,
        item.name,
        item.quantity,
        `Rs. ${item.mrp}`,
        `Rs. ${item.discount || 0}`,
        `Rs. ${item.finalPrice * item.quantity}`,
      ]);

      autoTable(doc, {
        startY: 62,
        head: [['#', 'Item Description / Medicine', 'Qty', 'MRP', 'Discount', 'Amount (INR)']],
        body: tableRows,
        theme: 'striped',
        headStyles: {
          fillColor: [217, 119, 6],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 8.5,
        },
        bodyStyles: {
          fontSize: 8,
          textColor: [30, 41, 59],
        },
        columnStyles: {
          0: { cellWidth: 10, halign: 'center' },
          1: { cellWidth: 80 },
          2: { cellWidth: 18, halign: 'center' },
          3: { cellWidth: 24, halign: 'right' },
          4: { cellWidth: 24, halign: 'right' },
          5: { cellWidth: 26, halign: 'right' },
        },
      });

      const finalY = (doc.lastAutoTable?.finalY || 110) + 8;

      // 3. Bill Totals Box
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(120, finalY, 76, 32, 2, 2, 'F');

      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      doc.text(`Gross Amount:`, 124, finalY + 6);
      doc.text(`Rs. ${bill.grossTotal || bill.netPayable}`, 190, finalY + 6, { align: 'right' });

      doc.text(`Total Discount:`, 124, finalY + 12);
      doc.text(`- Rs. ${bill.discountTotal || 0}`, 190, finalY + 12, { align: 'right' });

      doc.text(`GST (Included/Applicable):`, 124, finalY + 18);
      doc.text(`Rs. ${bill.gstAmount || 0}`, 190, finalY + 18, { align: 'right' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(180, 83, 9);
      doc.text(`NET PAYABLE:`, 124, finalY + 27);
      doc.text(`Rs. ${bill.netPayable}`, 190, finalY + 27, { align: 'right' });

      // 4. Pharmacist Signature & Disclaimer
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('Important Notice: Medicines once sold cannot be returned without original cash memo.', 14, finalY + 15);
      doc.text('Store in a cool & dry place. Keep out of reach of children.', 14, finalY + 20);
      doc.text('This is a computer generated invoice authenticated by Registered Pharmacist.', 14, finalY + 25);

      doc.setTextColor(30, 41, 59);
      doc.setFont('helvetica', 'bold');
      doc.text('For ' + (pharmacyProfile?.name || 'Sanjivani Medico'), 14, finalY + 38);
      doc.setFont('helvetica', 'normal');
      doc.text(`Dispensed by: ${pharmacyProfile?.pharmacistDetails || 'Registered Pharmacist'}`, 14, finalY + 43);

      doc.save(`Pharmacy_Invoice_${bill.id}.pdf`);
      triggerToast(`Invoice ${bill.id}.pdf directly downloaded!`);
    } catch (err) {
      console.error('PDF generation error:', err);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const billedOrderIds = new Set((bills || []).map((b) => b.orderId).filter(Boolean));
  const pendingBillingOrders = (orders || []).filter(
    (o) =>
      o &&
      !billedOrderIds.has(o.id) &&
      o.status !== 'Delivered' &&
      o.status !== 'Cancelled' &&
      (o.status === 'Verified' || o.status === 'Confirmed' || o.prescriptionVerified)
  );

  const filteredBills = (bills || []).filter((b) => {
    const query = searchQuery.toLowerCase();
    return (
      (b.patientName && b.patientName.toLowerCase().includes(query)) ||
      (b.id && b.id.toLowerCase().includes(query)) ||
      (b.orderId && b.orderId.toLowerCase().includes(query))
    );
  });

  const totalRevenue = (bills || []).reduce((acc, b) => acc + (b.netPayable || 0), 0);
  const appOrdersCount = (bills || []).filter((b) => b.orderId).length;
  const walkInCount = (bills || []).filter((b) => !b.orderId).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Toast */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            zIndex: 9999,
            backgroundColor: '#059669',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13.5px',
            fontWeight: 600,
          }}
        >
          <CheckCircle size={18} color="#FFFFFF" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #78350F 0%, #B45309 50%, #D97706 100%)',
          borderRadius: '18px',
          padding: '24px 28px',
          color: '#FFFFFF',
          boxShadow: '0 4px 16px rgba(217, 119, 6, 0.2)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                backgroundColor: 'rgba(254, 243, 199, 0.25)',
                color: '#FEF3C7',
                fontSize: '11px',
                fontWeight: 800,
                padding: '2px 9px',
                borderRadius: '6px',
                border: '1px solid rgba(253, 230, 138, 0.4)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Module 8: POS & Billing
            </span>
            <span style={{ color: '#FDE68A', fontSize: '11.5px', fontWeight: 600 }}>
              • Instant Direct PDF Receipt
            </span>
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
            {lang === 'mr' ? 'बिलिंग व पावत्या व्यवस्थापन' : 'Billing Management (औषधांचे बिल व पावती)'}
          </h1>
          <p style={{ fontSize: '13px', color: '#FEF3C7', margin: '4px 0 0 0', opacity: 0.9 }}>
            {lang === 'mr'
              ? 'ऑर्डर्स व काउंटर ग्राहकांसाठी आयटमाइज्ड फार्मसी बिले तयार करा आणि इन्व्हेंटरी स्टॉक स्वयंचलित वजा करा.'
              : 'Generate itemized pharmaceutical invoices for confirmed orders and walk-in counter patients. Automatically deducts inventory stock.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedOrderId('');
            setPatientName('');
            setPatientId('WALK-IN');
            setBillItems([
              { medicineName: medicines[0]?.name || 'Dolo 650mg Tablet', quantity: 1, mrp: 34, discount: 4, finalPrice: 30 },
            ]);
            setShowNewBillModal(true);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#FFFFFF',
            color: '#92400E',
            padding: '11px 20px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '13.5px',
            fontWeight: 800,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
          }}
        >
          <Plus size={18} />
          <span>{lang === 'mr' ? 'नवीन काउंटर बिल (POS)' : 'New Counter Bill (POS)'}</span>
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '16px',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '18px 20px',
            border: '1px solid #E5E7EB',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Total Invoices
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', marginTop: '4px' }}>
              {bills?.length || 0}
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#FEF3C7',
              color: '#B45309',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Receipt size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '18px 20px',
            border: '1px solid #A7F3D0',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#065F46', textTransform: 'uppercase' }}>
              Total Revenue
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
              ₹{totalRevenue.toLocaleString()}
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#ECFDF5',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <DollarSign size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '18px 20px',
            border: '1px solid #BFDBFE',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#1E40AF', textTransform: 'uppercase' }}>
              App Orders Billed
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#2563EB', marginTop: '4px' }}>
              {appOrdersCount}
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShoppingBag size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '18px 20px',
            border: '1px solid #E0E7FF',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#3730A3', textTransform: 'uppercase' }}>
              Counter Walk-ins
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#4F46E5', marginTop: '4px' }}>
              {walkInCount}
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#EEF2FF',
              color: '#4F46E5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <User size={20} />
          </div>
        </div>
      </div>

      {/* Verified & Confirmed Orders Ready for Invoice Creation */}
      {pendingBillingOrders.length > 0 && (
        <div
          style={{
            backgroundColor: '#FFFBEB',
            borderRadius: '16px',
            padding: '18px 22px',
            border: '1px solid #FDE68A',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} color="#B45309" />
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#92400E', margin: 0 }}>
                {lang === 'mr'
                  ? `बिल तयार करण्यासाठी मंजूर ऑर्डर्स (${pendingBillingOrders.length})`
                  : `Rx Verified & Confirmed Orders Ready for Invoice (${pendingBillingOrders.length})`}
              </h3>
            </div>
            <span style={{ fontSize: '12px', color: '#B45309', fontWeight: 600 }}>
              Click &quot;Create Invoice&quot; to generate bill &amp; deduct stock
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '12px' }}>
            {pendingBillingOrders.map((ord) => (
              <div
                key={ord.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  border: '1px solid #FDE68A',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ fontWeight: 800, color: '#B45309', fontFamily: 'monospace', fontSize: '13.5px' }}>
                      {ord.id}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        backgroundColor: '#ECFDF5',
                        color: '#059669',
                        border: '1px solid #A7F3D0',
                      }}
                    >
                      {ord.prescriptionVerified ? '✓ Rx Verified' : ord.status}
                    </span>
                  </div>

                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#111827', marginTop: '4px' }}>
                    {ord.patientName}{' '}
                    <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#6B7280' }}>
                      ({ord.patientId})
                    </span>
                  </div>

                  <div style={{ fontSize: '12px', color: '#4B5563', marginTop: '4px' }}>
                    {(ord.medicines || []).map((m) => `${m.medicineName} (×${m.quantity})`).join(', ')}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '8px',
                    borderTop: '1px solid #F3F4F6',
                  }}
                >
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#059669' }}>
                    {Number(ord.totalAmount) > 0 ? `₹${ord.totalAmount}` : 'Set Pricing'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenCreateInvoiceForOrder(ord)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#D97706',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Receipt size={14} /> Create Invoice
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '14px',
          padding: '14px 20px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: '260px', maxWidth: '420px' }}>
          <Search size={16} color="#9CA3AF" style={{ position: 'absolute', left: '12px', top: '11px' }} />
          <input
            type="text"
            placeholder={lang === 'mr' ? 'बिल आयडी, रुग्णाचे नाव, ऑर्डर नंबर शोधा...' : 'Search invoice by Bill ID, Patient name, Order ref...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px 9px 36px',
              borderRadius: '8px',
              border: '1px solid #D1D5DB',
              fontSize: '13px',
              backgroundColor: '#F9FAFB',
            }}
          />
        </div>

        <div style={{ fontSize: '12.5px', color: '#6B7280' }}>
          Showing <strong style={{ color: '#1F2937' }}>{filteredBills.length}</strong> generated pharmaceutical bills
        </div>
      </div>

      {/* Bills Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E5E7EB',
          boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
          overflow: 'hidden',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
              <tr>
                <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, fontSize: '12px' }}>Invoice / Bill ID</th>
                <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, fontSize: '12px' }}>Patient Information</th>
                <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, fontSize: '12px' }}>Order Ref</th>
                <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, fontSize: '12px' }}>Date</th>
                <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, fontSize: '12px' }}>Items Billed</th>
                <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, fontSize: '12px' }}>Payment Mode</th>
                <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, fontSize: '12px' }}>Net Payable</th>
                <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, fontSize: '12px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.map((bill, idx) => (
                <tr
                  key={bill.id}
                  style={{
                    borderBottom: idx !== filteredBills.length - 1 ? '1px solid #F3F4F6' : 'none',
                    transition: 'background-color 0.15s ease',
                  }}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 800, color: '#111827' }}>{bill.id}</div>
                    <div style={{ fontSize: '11px', color: '#9CA3AF' }}>{bill.receiptNo}</div>
                  </td>

                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 700, color: '#1F2937' }}>{bill.patientName}</div>
                    <div style={{ fontSize: '11.5px', color: '#6B7280' }}>{bill.patientId || 'Walk-in'}</div>
                  </td>

                  <td style={{ padding: '14px 16px' }}>
                    {bill.orderId ? (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          backgroundColor: '#FEF3C7',
                          color: '#B45309',
                          padding: '3px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        {bill.orderId}
                      </span>
                    ) : (
                      <span style={{ fontSize: '11.5px', color: '#9CA3AF' }}>Direct Counter</span>
                    )}
                  </td>

                  <td style={{ padding: '14px 16px', fontSize: '12px', color: '#4B5563' }}>
                    {bill.billDate}
                  </td>

                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontWeight: 700, color: '#1F2937' }}>{bill.items?.length || 0} items</span>
                    <div style={{ fontSize: '11px', color: '#9CA3AF', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {bill.items?.map((i) => i.name).join(', ')}
                    </div>
                  </td>

                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: '#F3F4F6',
                        color: '#374151',
                        padding: '3px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      {bill.paymentMethod}
                    </span>
                  </td>

                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: '#059669' }}>
                      ₹{bill.netPayable}
                    </span>
                  </td>

                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                    <button
                      type="button"
                      onClick={() => downloadInvoicePdf(bill)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '7px 12px',
                        borderRadius: '8px',
                        backgroundColor: '#FFFBEB',
                        color: '#B45309',
                        border: '1px solid #FDE68A',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <Download size={14} color="#D97706" />
                      <span>PDF Receipt</span>
                    </button>
                  </td>
                </tr>
              ))}

              {filteredBills.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: '#9CA3AF' }}>
                    No bills found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Counter Bill / POS Modal */}
      {showNewBillModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(3px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              maxWidth: '720px',
              width: '100%',
              padding: '24px 28px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              maxHeight: '90vh',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F3F4F6', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#111827', margin: 0 }}>
                  Generate Pharmacy Bill (POS)
                </h3>
                <p style={{ fontSize: '12px', color: '#6B7280', margin: '2px 0 0 0' }}>
                  Select a confirmed mobile order or generate direct counter cash memo. Stock will be auto-deducted.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewBillModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#9CA3AF' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleGenerateBill} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Select Confirmed Order (Optional):
                  </label>
                  <select
                    value={selectedOrderId}
                    onChange={(e) => handleSelectOrder(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '12.5px' }}
                  >
                    <option value="">-- Direct Counter Sale --</option>
                    {(orders || [])
                      .filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled')
                      .map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.id} - {o.patientName} (₹{o.totalAmount})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Patient Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Ramesh Kulkarni"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '12.5px' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '4px' }}>
                    Payment Mode *
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '12.5px' }}
                  >
                    <option value="UPI (Google Pay)">UPI (Google Pay)</option>
                    <option value="UPI (PhonePe)">UPI (PhonePe)</option>
                    <option value="Cash (Counter)">Cash (Counter)</option>
                    <option value="Credit / Debit Card">Credit / Debit Card</option>
                    <option value="Net Banking">Net Banking</option>
                  </select>
                </div>
              </div>

              {/* Items Section */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#374151' }}>
                    Medicines & Items ({billItems.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: '#B45309',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <Plus size={14} /> Add Medicine
                  </button>
                </div>

                <div style={{ border: '1px solid #E5E7EB', borderRadius: '10px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                      <tr>
                        <th style={{ padding: '8px 10px' }}>Medicine</th>
                        <th style={{ padding: '8px 10px', width: '70px' }}>Qty</th>
                        <th style={{ padding: '8px 10px', width: '80px' }}>MRP (₹)</th>
                        <th style={{ padding: '8px 10px', width: '80px' }}>Discount (₹)</th>
                        <th style={{ padding: '8px 10px', width: '90px' }}>Rate (₹)</th>
                        <th style={{ padding: '8px 10px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {billItems.map((item, index) => (
                        <tr key={index} style={{ borderBottom: index !== billItems.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
                          <td style={{ padding: '8px 10px' }}>
                            <select
                              value={item.medicineName}
                              onChange={(e) => handleItemChange(index, 'medicineName', e.target.value)}
                              style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '12px' }}
                            >
                              {item.medicineName &&
                                !(medicines || []).some((m) => m.name === item.medicineName) && (
                                  <option value={item.medicineName}>{item.medicineName} (Rx Item)</option>
                                )}
                              {(medicines || []).map((m) => (
                                <option key={m.id} value={m.name}>
                                  {m.name} (Stock: {m.stock})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: '8px 10px' }}>
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                              style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '12px' }}
                            />
                          </td>
                          <td style={{ padding: '8px 10px' }}>
                            <input
                              type="number"
                              min="0"
                              value={item.mrp}
                              onChange={(e) => handleItemChange(index, 'mrp', e.target.value)}
                              style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '12px' }}
                            />
                          </td>
                          <td style={{ padding: '8px 10px' }}>
                            <input
                              type="number"
                              min="0"
                              value={item.discount}
                              onChange={(e) => handleItemChange(index, 'discount', e.target.value)}
                              style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '12px' }}
                            />
                          </td>
                          <td style={{ padding: '8px 10px', fontWeight: 800, color: '#111827' }}>
                            ₹{item.finalPrice * item.quantity}
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>
                            {billItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(index)}
                                style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '4px' }}
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Total Summary Breakdown */}
              <div
                style={{
                  backgroundColor: '#F9FAFB',
                  padding: '14px 18px',
                  borderRadius: '12px',
                  border: '1px solid #E5E7EB',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12px',
                }}
              >
                <div style={{ color: '#4B5563', lineHeight: 1.6 }}>
                  <div>Gross Amount: <strong>₹{grossTotal}</strong></div>
                  <div>Discount Total: <strong style={{ color: '#059669' }}>- ₹{totalDiscount}</strong></div>
                  <div>GST ({gstPercent}%): <strong>+ ₹{calculatedGst}</strong></div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11.5px', color: '#6B7280', fontWeight: 700, textTransform: 'uppercase' }}>
                    Net Final Payable
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: 800, color: '#B45309' }}>
                    ₹{netPayable}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '10px', borderTop: '1px solid #F3F4F6' }}>
                <button
                  type="button"
                  onClick={() => setShowNewBillModal(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D1D5DB',
                    backgroundColor: '#FFFFFF',
                    color: '#374151',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#D97706',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(217, 119, 6, 0.25)',
                  }}
                >
                  <Receipt size={16} />
                  <span>Generate Bill & Download PDF</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
