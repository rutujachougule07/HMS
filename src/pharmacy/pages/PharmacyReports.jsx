import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import {
  BarChart3,
  TrendingUp,
  Download,
  Calendar,
  DollarSign,
  AlertTriangle,
  Layers,
  FileSpreadsheet,
  CheckCircle,
  Search,
  Filter,
  ShieldAlert,
  ArrowUpRight,
  Package,
} from 'lucide-react';

export default function PharmacyReports() {
  const { bills, medicines, inventory, expiryRecords, pharmacyProfile } = usePharmacy();
  const { lang } = useLanguage();

  const [activeReportTab, setActiveReportTab] = useState('sales');
  const [timeRange, setTimeRange] = useState('monthly');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  // Aggregate Top Selling Medicines
  const topSellingMedicines = useMemo(() => {
    const map = {};
    (bills || []).forEach((bill) => {
      if (bill.items) {
        bill.items.forEach((item) => {
          if (!map[item.name]) {
            map[item.name] = {
              name: item.name,
              unitsSold: 0,
              totalRevenue: 0,
            };
          }
          map[item.name].unitsSold += Number(item.quantity) || 1;
          const price = item.finalPrice || item.mrp || 0;
          map[item.name].totalRevenue += price * (Number(item.quantity) || 1);
        });
      }
    });

    return Object.values(map)
      .map((item) => {
        const med = (medicines || []).find((m) => m.name.toLowerCase() === item.name.toLowerCase());
        return {
          ...item,
          category: med?.category || 'General Pharma',
          type: med?.type || 'Tablet',
          currentStock: med?.stock ?? 'N/A',
          prescriptionRequired: med?.prescriptionRequired ?? false,
        };
      })
      .sort((a, b) => b.unitsSold - a.unitsSold);
  }, [bills, medicines]);

  // Aggregate Total Revenue
  const totalRevenue = useMemo(() => {
    return (bills || []).reduce((acc, b) => acc + (b.netPayable || 0), 0);
  }, [bills]);

  // Total Orders Count
  const totalOrdersSold = bills?.length || 0;

  // Average Order Value (AOV)
  const avgOrderValue = totalOrdersSold > 0 ? Math.round(totalRevenue / totalOrdersSold) : 0;

  // Expiry Value at Risk
  const totalExpiryRiskValue = useMemo(() => {
    return (expiryRecords || [])
      .filter((e) => e.status !== 'Active Stock')
      .reduce((acc, curr) => acc + (curr.availableQuantity || 0) * (curr.mrp || 0), 0);
  }, [expiryRecords]);

  // Filtered Bills by search
  const filteredBills = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return (bills || []).filter((b) => {
      return (
        (b.id && b.id.toLowerCase().includes(query)) ||
        (b.patientName && b.patientName.toLowerCase().includes(query)) ||
        (b.orderId && b.orderId.toLowerCase().includes(query))
      );
    });
  }, [bills, searchQuery]);

  // 1. Direct CSV Export
  const exportToCsv = () => {
    try {
      let csvContent = '';
      let filename = `Pharmacy_${activeReportTab}_export_${new Date().toISOString().slice(0, 10)}.csv`;

      if (activeReportTab === 'sales') {
        csvContent = 'Invoice ID,Receipt No,Bill Date,Patient Name,Patient ID,Order Ref,Payment Mode,Gross Amount (INR),Discount (INR),GST (INR),Net Payable (INR)\n';
        filteredBills.forEach((b) => {
          csvContent += `"${b.id}","${b.receiptNo}","${b.billDate}","${b.patientName}","${b.patientId || ''}","${b.orderId || ''}","${b.paymentMethod}",${b.grossTotal || b.netPayable},${b.discountTotal || 0},${b.gstAmount || 0},${b.netPayable}\n`;
        });
      } else if (activeReportTab === 'top_medicines') {
        csvContent = 'Rank,Medicine Name,Category,Dosage Form,Units Sold,Total Revenue (INR),Current Stock,Prescription Required\n';
        topSellingMedicines.forEach((m, idx) => {
          csvContent += `${idx + 1},"${m.name}","${m.category}","${m.type}",${m.unitsSold},${m.totalRevenue},${m.currentStock},${m.prescriptionRequired}\n`;
        });
      } else if (activeReportTab === 'expiry_loss') {
        csvContent = 'Medicine Name,Batch Number,Mfg Date,Expiry Date,Available Qty,MRP (INR),Status,Action Taken / Risk\n';
        (expiryRecords || []).forEach((e) => {
          csvContent += `"${e.medicineName}","${e.batchNumber}","${e.mfgDate}","${e.expiryDate}",${e.availableQuantity},${e.mrp},"${e.status}","${e.actionTaken}"\n`;
        });
      } else {
        csvContent = 'Batch Number,Medicine Name,Supplier Name,Purchase Qty,Sold Qty,Available Stock,Purchase Price (INR),Selling Price (INR),Last Updated\n';
        (inventory || []).forEach((i) => {
          csvContent += `"${i.batchNumber}","${i.medicineName}","${i.supplierName}",${i.purchaseQuantity},${i.sellingQuantity},${i.availableQuantity},${i.purchasePrice},${i.sellingPrice},"${i.lastUpdated}"\n`;
        });
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast(`Exported ${filename} successfully!`);
    } catch (err) {
      console.error(err);
      alert('Failed to export CSV file.');
    }
  };

  // 2. Direct PDF Export using jsPDF
  const exportToPdf = () => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      // Amber header
      doc.setFillColor(180, 83, 9);
      doc.rect(0, 0, 297, 24, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text(pharmacyProfile?.name || 'Sanjivani 24x7 Medico & Super Speciality Pharmacy', 14, 11);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(`Official Analytics Report: ${activeReportTab.toUpperCase()} | Generated: ${new Date().toLocaleString()}`, 14, 18);
      doc.text(`FDA Lic: ${pharmacyProfile?.drugLicenseNumber || 'MH-PUN-20B-349021'}`, 283, 18, { align: 'right' });

      // KPI summary
      doc.setFillColor(248, 250, 252);
      doc.rect(14, 28, 269, 12, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(14, 28, 269, 12, 'S');

      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      doc.text(`Total Period Revenue: Rs. ${totalRevenue.toLocaleString()}`, 20, 36);
      doc.text(`Total Orders / Billed: ${totalOrdersSold}`, 90, 36);
      doc.text(`Average Order Value: Rs. ${avgOrderValue}`, 160, 36);
      doc.text(`Expiry Risk Value: Rs. ${totalExpiryRiskValue.toLocaleString()}`, 230, 36);

      let tableHead = [];
      let tableRows = [];

      if (activeReportTab === 'sales') {
        tableHead = [['#', 'Invoice ID', 'Receipt No', 'Date', 'Patient Name', 'Order Ref', 'Payment', 'Gross', 'Discount', 'Net (INR)']];
        tableRows = filteredBills.map((b, idx) => [
          idx + 1,
          b.id,
          b.receiptNo,
          b.billDate,
          b.patientName,
          b.orderId || 'Direct POS',
          b.paymentMethod,
          `Rs. ${b.grossTotal || b.netPayable}`,
          `Rs. ${b.discountTotal || 0}`,
          `Rs. ${b.netPayable}`,
        ]);
      } else if (activeReportTab === 'top_medicines') {
        tableHead = [['Rank', 'Medicine Name', 'Therapeutic Category', 'Dosage Form', 'Units Sold', 'Total Revenue', 'Current Stock', 'Reg. Type']];
        tableRows = topSellingMedicines.map((m, idx) => [
          idx + 1,
          m.name,
          m.category,
          m.type,
          `${m.unitsSold} units`,
          `Rs. ${m.totalRevenue.toLocaleString()}`,
          `${m.currentStock} units`,
          m.prescriptionRequired ? 'Rx Required' : 'OTC Free Sale',
        ]);
      } else if (activeReportTab === 'expiry_loss') {
        tableHead = [['#', 'Medicine Name', 'Batch No', 'Mfg Date', 'Expiry Date', 'Available Qty', 'MRP / Unit', 'Status & Action']];
        tableRows = (expiryRecords || []).map((e, idx) => [
          idx + 1,
          e.medicineName,
          e.batchNumber,
          e.mfgDate,
          e.expiryDate,
          e.availableQuantity,
          `Rs. ${e.mrp}`,
          `${e.status} - ${e.actionTaken}`,
        ]);
      } else {
        tableHead = [['#', 'Batch No', 'Medicine Name', 'Supplier Name', 'Purchased', 'Sold', 'In Stock', 'Purchase Rate', 'Sell Rate', 'Status']];
        tableRows = (inventory || []).map((i, idx) => [
          idx + 1,
          i.batchNumber,
          i.medicineName,
          i.supplierName,
          i.purchaseQuantity,
          i.sellingQuantity,
          i.availableQuantity,
          `Rs. ${i.purchasePrice}`,
          `Rs. ${i.sellingPrice}`,
          i.status,
        ]);
      }

      doc.autoTable({
        startY: 44,
        head: tableHead,
        body: tableRows,
        theme: 'striped',
        headStyles: {
          fillColor: [217, 119, 6],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 8,
        },
        bodyStyles: {
          fontSize: 7.5,
          textColor: [30, 41, 59],
        },
      });

      const finalY = doc.lastAutoTable.finalY + 8;
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `This confidential analytics report is digitally generated by ${pharmacyProfile?.name || 'INOCARE Pharmacy'}.`,
        14,
        finalY
      );

      doc.save(`Pharmacy_${activeReportTab}_Report.pdf`);
      triggerToast(`Pharmacy_${activeReportTab}_Report.pdf downloaded directly!`);
    } catch (err) {
      console.error(err);
      alert('Failed to generate PDF.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Toast Notification */}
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
              Module 10: Analytics & Reports
            </span>
            <span style={{ color: '#FDE68A', fontSize: '11.5px', fontWeight: 600 }}>
              • Direct PDF & CSV Export
            </span>
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
            {lang === 'mr' ? 'विक्री अहवाल व आर्थिक विश्लेषण' : 'Sales & Financial Reports (विक्री अहवाल व विश्लेषण)'}
          </h1>
          <p style={{ fontSize: '13px', color: '#FEF3C7', margin: '4px 0 0 0', opacity: 0.9 }}>
            {lang === 'mr'
              ? 'दैनिक, साप्ताहिक व मासिक औषध विक्री, सर्वाधिक खप असणारी औषधे, इन्व्हेंटरी मूल्य व एक्सपायरी विश्लेषण.'
              : 'Analyze daily, weekly, and monthly medicine sales, best-selling drugs, inventory valuation, and expiry surveillance metrics.'}
          </p>
        </div>

        {/* Dual Export Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={exportToCsv}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '10px',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              color: '#FFFFFF',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
            }}
          >
            <FileSpreadsheet size={16} color="#A7F3D0" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={exportToPdf}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 18px',
              borderRadius: '10px',
              backgroundColor: '#FFFFFF',
              color: '#92400E',
              border: 'none',
              fontSize: '12.5px',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
            }}
          >
            <Download size={16} color="#D97706" />
            <span>Download Vector PDF</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Stats Cards */}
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
            border: '1px solid #A7F3D0',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#065F46', textTransform: 'uppercase' }}>
              Period Revenue
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
              ₹{totalRevenue.toLocaleString()}
            </div>
            <div style={{ fontSize: '11px', color: '#059669', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px', fontWeight: 600 }}>
              <TrendingUp size={12} /> +14.2% vs last month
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
              {totalOrdersSold}
            </div>
            <div style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '2px' }}>
              Mobile orders & counter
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
            <BarChart3 size={20} />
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
              Avg Order Value (AOV)
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#2563EB', marginTop: '4px' }}>
              ₹{avgOrderValue}
            </div>
            <div style={{ fontSize: '11px', color: '#2563EB', marginTop: '2px', fontWeight: 600 }}>
              Per patient transaction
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
            <TrendingUp size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '18px 20px',
            border: '1px solid #FECDD3',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#9F1239', textTransform: 'uppercase' }}>
              Expiry At Risk
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#E11D48', marginTop: '4px' }}>
              ₹{totalExpiryRiskValue.toLocaleString()}
            </div>
            <div style={{ fontSize: '11px', color: '#E11D48', marginTop: '2px', fontWeight: 600 }}>
              {(expiryRecords || []).filter((e) => e.status !== 'Active Stock').length} batches tracked
            </div>
          </div>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: '#FFF1F2',
              color: '#E11D48',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShieldAlert size={20} />
          </div>
        </div>
      </div>

      {/* Report Navigation & Period Filter */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'sales', label: 'Sales & Revenue Summary', icon: DollarSign },
            { id: 'top_medicines', label: 'Top-Selling Medicines', icon: TrendingUp },
            { id: 'expiry_loss', label: 'Expiry Loss Surveillance', icon: AlertTriangle },
            { id: 'stock_movement', label: 'Inventory Batch Movement', icon: Layers },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeReportTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveReportTab(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 700,
                  border: isSelected ? '1px solid #D97706' : '1px solid #E5E7EB',
                  backgroundColor: isSelected ? '#D97706' : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : '#4B5563',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Time Period Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={15} color="#9CA3AF" />
          <div style={{ display: 'flex', backgroundColor: '#F3F4F6', padding: '3px', borderRadius: '8px', gap: '2px' }}>
            {[
              { id: 'daily', label: 'Daily' },
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
              { id: 'all', label: 'All-Time' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setTimeRange(p.id)}
                style={{
                  padding: '4px 10px',
                  fontSize: '11.5px',
                  fontWeight: timeRange === p.id ? 700 : 500,
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: timeRange === p.id ? '#FFFFFF' : 'transparent',
                  color: timeRange === p.id ? '#1F2937' : '#6B7280',
                  cursor: 'pointer',
                  boxShadow: timeRange === p.id ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Report Content Tables */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E5E7EB',
          boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
          overflow: 'hidden',
        }}
      >
        {/* Search inside report */}
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid #F3F4F6',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ position: 'relative', width: '280px' }}>
            <Search size={14} color="#9CA3AF" style={{ position: 'absolute', left: '10px', top: '10px' }} />
            <input
              type="text"
              placeholder="Search records in table..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px 7px 32px',
                borderRadius: '6px',
                border: '1px solid #D1D5DB',
                fontSize: '12px',
              }}
            />
          </div>
          <div style={{ fontSize: '12px', color: '#6B7280' }}>
            Exporting in active view: <strong style={{ color: '#B45309' }}>{activeReportTab.toUpperCase()}</strong>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          {/* View 1: Sales Invoices */}
          {activeReportTab === 'sales' && (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
              <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                <tr>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Invoice ID</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Date</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Patient Information</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Order Link</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Payment Method</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Gross Total</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Discount</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>GST</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, textAlign: 'right' }}>Net Revenue</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((b, idx) => (
                  <tr
                    key={b.id}
                    style={{
                      borderBottom: idx !== filteredBills.length - 1 ? '1px solid #F3F4F6' : 'none',
                    }}
                  >
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#111827' }}>{b.id}</td>
                    <td style={{ padding: '12px 16px', color: '#6B7280' }}>{b.billDate}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 700, color: '#1F2937' }}>{b.patientName}</div>
                      <div style={{ fontSize: '11px', color: '#9CA3AF' }}>{b.patientId}</div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {b.orderId ? (
                        <span style={{ fontSize: '11px', fontWeight: 700, backgroundColor: '#FEF3C7', color: '#B45309', padding: '2px 7px', borderRadius: '4px' }}>
                          {b.orderId}
                        </span>
                      ) : (
                        <span style={{ fontSize: '11.5px', color: '#9CA3AF' }}>Direct POS</span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: '#374151' }}>{b.paymentMethod}</td>
                    <td style={{ padding: '12px 16px', color: '#6B7280' }}>₹{b.grossTotal || b.netPayable}</td>
                    <td style={{ padding: '12px 16px', color: '#059669', fontWeight: 600 }}>-₹{b.discountTotal || 0}</td>
                    <td style={{ padding: '12px 16px', color: '#6B7280' }}>+₹{b.gstAmount || 0}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 800, color: '#059669', fontSize: '13.5px' }}>
                      ₹{b.netPayable}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* View 2: Top Selling Medicines */}
          {activeReportTab === 'top_medicines' && (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
              <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                <tr>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Rank / Medicine Name</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Therapeutic Category</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Dosage Form</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Units Dispensed</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Total Revenue Generated</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Current Stock Remaining</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, textAlign: 'right' }}>Regulatory Status</th>
                </tr>
              </thead>
              <tbody>
                {topSellingMedicines.map((m, index) => (
                  <tr
                    key={m.name}
                    style={{
                      borderBottom: index !== topSellingMedicines.length - 1 ? '1px solid #F3F4F6' : 'none',
                    }}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            backgroundColor: '#FEF3C7',
                            color: '#B45309',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                          }}
                        >
                          {index + 1}
                        </span>
                        <span style={{ fontWeight: 700, color: '#111827' }}>{m.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#6B7280' }}>{m.category}</td>
                    <td style={{ padding: '12px 16px', color: '#6B7280' }}>{m.type}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#4F46E5' }}>{m.unitsSold} units</td>
                    <td style={{ padding: '12px 16px', fontWeight: 800, color: '#059669' }}>₹{m.totalRevenue.toLocaleString()}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontWeight: 700, color: m.currentStock < 10 ? '#E11D48' : '#111827' }}>
                        {m.currentStock} units
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      {m.prescriptionRequired ? (
                        <span style={{ fontSize: '10.5px', fontWeight: 700, backgroundColor: '#FEF3C7', color: '#B45309', padding: '2px 8px', borderRadius: '4px' }}>
                          Rx Required
                        </span>
                      ) : (
                        <span style={{ fontSize: '10.5px', fontWeight: 700, backgroundColor: '#ECFDF5', color: '#059669', padding: '2px 8px', borderRadius: '4px' }}>
                          OTC Free Sale
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* View 3: Expiry Loss Surveillance */}
          {activeReportTab === 'expiry_loss' && (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
              <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                <tr>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Medicine Name</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Batch Number</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Mfg Date</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Expiry Date</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Available Units</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>MRP (Unit)</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Financial Value at Risk</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, textAlign: 'right' }}>Status & Action</th>
                </tr>
              </thead>
              <tbody>
                {(expiryRecords || []).map((e, idx) => (
                  <tr
                    key={e.id}
                    style={{
                      borderBottom: idx !== (expiryRecords || []).length - 1 ? '1px solid #F3F4F6' : 'none',
                    }}
                  >
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#111827' }}>{e.medicineName}</td>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', color: '#4B5563' }}>{e.batchNumber}</td>
                    <td style={{ padding: '12px 16px', color: '#6B7280' }}>{e.mfgDate}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#1F2937' }}>{e.expiryDate}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{e.availableQuantity}</td>
                    <td style={{ padding: '12px 16px' }}>₹{e.mrp}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 800, color: '#E11D48' }}>
                      ₹{(e.availableQuantity * e.mrp).toLocaleString()}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          backgroundColor:
                            e.status === 'Expired'
                              ? '#FFF1F2'
                              : e.status === 'Expiring Soon'
                              ? '#FEF3C7'
                              : '#ECFDF5',
                          color:
                            e.status === 'Expired'
                              ? '#E11D48'
                              : e.status === 'Expiring Soon'
                              ? '#B45309'
                              : '#059669',
                        }}
                      >
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* View 4: Inventory Batch Movement */}
          {activeReportTab === 'stock_movement' && (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
              <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                <tr>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Batch Number</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Medicine Name</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Authorized Supplier</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Purchased Qty</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Sold Qty</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Current In-Stock</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700 }}>Purchase Rate</th>
                  <th style={{ padding: '12px 16px', color: '#4B5563', fontWeight: 700, textAlign: 'right' }}>Batch Status</th>
                </tr>
              </thead>
              <tbody>
                {(inventory || []).map((inv, idx) => (
                  <tr
                    key={inv.id}
                    style={{
                      borderBottom: idx !== (inventory || []).length - 1 ? '1px solid #F3F4F6' : 'none',
                    }}
                  >
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 700, color: '#111827' }}>{inv.batchNumber}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#1F2937' }}>{inv.medicineName}</td>
                    <td style={{ padding: '12px 16px', color: '#6B7280' }}>{inv.supplierName}</td>
                    <td style={{ padding: '12px 16px', color: '#2563EB', fontWeight: 700 }}>{inv.purchaseQuantity}</td>
                    <td style={{ padding: '12px 16px', color: '#D97706', fontWeight: 700 }}>{inv.sellingQuantity}</td>
                    <td style={{ padding: '12px 16px', color: '#059669', fontWeight: 700 }}>{inv.availableQuantity}</td>
                    <td style={{ padding: '12px 16px', color: '#6B7280' }}>₹{inv.purchasePrice}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          backgroundColor:
                            inv.status === 'In Stock'
                              ? '#ECFDF5'
                              : inv.status === 'Low Stock'
                              ? '#FEF3C7'
                              : '#FFF1F2',
                          color:
                            inv.status === 'In Stock'
                              ? '#059669'
                              : inv.status === 'Low Stock'
                              ? '#B45309'
                              : '#E11D48',
                        }}
                      >
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
