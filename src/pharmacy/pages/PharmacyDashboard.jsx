import React from 'react';
import { Link } from 'react-router-dom';
import { usePharmacy } from '../context/PharmacyContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Pill,
  Boxes,
  AlertTriangle,
  XCircle,
  ShoppingBag,
  Clock,
  CheckCircle2,
  DollarSign,
  ArrowRight,
  PlusCircle,
  Receipt,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

export default function PharmacyDashboard() {
  const { pharmacyProfile, stats } = usePharmacy();
  const { lang } = useLanguage();

  // The 8 Metric Cards exactly as required in user specification:
  // 1. Total Medicines
  // 2. Available Stock
  // 3. Low Stock Medicines
  // 4. Out of Stock Medicines
  // 5. Total Orders
  // 6. Pending Orders
  // 7. Delivered Orders
  // 8. Total Sales
  const metricCards = [
    {
      id: 'total-medicines',
      title: lang === 'mr' ? 'एकूण उपलब्ध औषधे' : 'Total Medicines',
      subtitle: lang === 'mr' ? 'नोंदणीकृत औषधांची संख्या' : 'Active formulary items',
      value: stats.totalMedicines,
      icon: Pill,
      color: '#D97706',
      bg: '#FFFBEB',
      border: '#FDE68A',
      link: '/pharmacy/medicines',
    },
    {
      id: 'available-stock',
      title: lang === 'mr' ? 'उपलब्ध एकूण स्टॉक' : 'Available Stock',
      subtitle: lang === 'mr' ? 'शिल्लक युनिट्स / स्ट्रिप्स' : 'Total units in stock',
      value: stats.availableStock,
      icon: Boxes,
      color: '#2563EB',
      bg: '#EFF6FF',
      border: '#BFDBFE',
      link: '/pharmacy/inventory',
    },
    {
      id: 'low-stock',
      title: lang === 'mr' ? 'कमी शिल्लक औषधे' : 'Low Stock Medicines',
      subtitle: lang === 'mr' ? 'थ्रेशोल्ड खालील साठा' : 'Below minimum threshold',
      value: stats.lowStockMedicines,
      icon: AlertTriangle,
      color: '#EA580C',
      bg: '#FFF7ED',
      border: '#FED7AA',
      link: '/pharmacy/inventory',
    },
    {
      id: 'out-of-stock',
      title: lang === 'mr' ? 'संपलेली औषधे' : 'Out of Stock Medicines',
      subtitle: lang === 'mr' ? '० साठा - तातडीने मागवा' : 'Zero inventory alert',
      value: stats.outOfStockMedicines,
      icon: XCircle,
      color: '#DC2626',
      bg: '#FEF2F2',
      border: '#FECACA',
      link: '/pharmacy/inventory',
    },
    {
      id: 'total-orders',
      title: lang === 'mr' ? 'एकूण ऑर्डर्स' : 'Total Orders',
      subtitle: lang === 'mr' ? 'ॲप व काउंटरवरून मिळालेल्या' : 'All incoming requests',
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: '#7C3AED',
      bg: '#F5F3FF',
      border: '#DDD6FE',
      link: '/pharmacy/orders',
    },
    {
      id: 'pending-orders',
      title: lang === 'mr' ? 'प्रलंबित ऑर्डर्स' : 'Pending Orders',
      subtitle: lang === 'mr' ? 'पडताळणी / पॅकिंग बाकी' : 'Verification & packaging',
      value: stats.pendingOrders,
      icon: Clock,
      color: '#D97706',
      bg: '#FFFBEB',
      border: '#FDE68A',
      link: '/pharmacy/orders',
    },
    {
      id: 'delivered-orders',
      title: lang === 'mr' ? 'डिलिव्हर केलेल्या ऑर्डर्स' : 'Delivered Orders',
      subtitle: lang === 'mr' ? 'यशस्वीरीत्या वितरित' : 'Fulfilled to patients',
      value: stats.deliveredOrders,
      icon: CheckCircle2,
      color: '#059669',
      bg: '#ECFDF5',
      border: '#A7F3D0',
      link: '/pharmacy/orders',
    },
    {
      id: 'total-sales',
      title: lang === 'mr' ? 'एकूण विक्री रक्कम' : 'Total Sales Revenue',
      subtitle: lang === 'mr' ? 'औषध विक्रीतून मिळालेली' : 'Gross collections',
      value: `₹${stats.totalSales.toLocaleString()}`,
      icon: DollarSign,
      color: '#059669',
      bg: '#ECFDF5',
      border: '#A7F3D0',
      link: '/pharmacy/reports',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 1. Welcome & Pharmacy Hero Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #78350F 0%, #B45309 50%, #D97706 100%)',
          borderRadius: '20px',
          padding: '26px 30px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          boxShadow: '0 10px 25px -5px rgba(217, 119, 6, 0.25)',
        }}
      >
        <div style={{ maxWidth: '650px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <span
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.18)',
                color: '#FEF3C7',
                padding: '4px 12px',
                borderRadius: '999px',
                fontSize: '11.5px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Sparkles size={13} color="#FDE68A" />
              FDA Licensed & 24x7 E-Pharmacy Network Live
            </span>
            <span style={{ fontSize: '12px', color: '#FDE68A' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <h1
            style={{
              fontSize: '24px',
              fontWeight: 800,
              margin: '0 0 8px 0',
              letterSpacing: '-0.4px',
              color: '#FFFFFF',
            }}
          >
            {lang === 'mr' ? 'स्वागत आहे, फार्मसी व्यवस्थापन कन्सोल!' : 'Welcome to Pharmacy Management Operations!'}
          </h1>
          <p style={{ fontSize: '13.5px', color: '#FEF3C7', margin: 0, lineHeight: 1.55 }}>
            {pharmacyProfile.name} • {pharmacyProfile.drugLicenseNumber.split('&')[0]}. {lang === 'mr' ? 'औषधांची माहिती, साठा, एक्स्पायरी तारीख, ई-प्रिस्क्रिप्शन पडताळणी आणि थेट होम डिलिव्हरी एकाच ठिकाणी व्यवस्थापित करा.' : 'Manage medicine inventory, cold-chain storage, electronic prescriptions, billing invoices, and patient home delivery in real time.'}
          </p>
        </div>

        {/* Quick Launch Buttons */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link
            to="/pharmacy/inventory"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#FFFFFF',
              color: '#B45309',
              padding: '11px 18px',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '13px',
              textDecoration: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}
          >
            <Boxes size={16} />
            <span>{lang === 'mr' ? 'स्टॉक जोडा' : 'Receive Stock'}</span>
          </Link>
          <Link
            to="/pharmacy/billing"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.18)',
              color: '#FFFFFF',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              padding: '11px 18px',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '13px',
              textDecoration: 'none',
              backdropFilter: 'blur(4px)',
            }}
          >
            <Receipt size={16} />
            <span>{lang === 'mr' ? 'नवीन बिल तयार करा' : 'New Invoice'}</span>
          </Link>
        </div>
      </div>

      {/* 2. The 8 Main Metric Cards (Symmetrical, Clean 4x2 Grid) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '18px',
        }}
      >
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.id}
              to={card.link}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '18px',
                padding: '22px 24px',
                border: `1.5px solid ${card.border}`,
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 10px 24px rgba(0, 0, 0, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.03)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    backgroundColor: card.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: card.color,
                  }}
                >
                  <Icon size={24} />
                </div>
                <ArrowRight size={18} color="#9CA3AF" />
              </div>

              <div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#111827', lineHeight: 1.1 }}>
                  {card.value}
                </div>
                <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#1F2937', marginTop: '6px' }}>
                  {card.title}
                </div>
                <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '3px' }}>
                  {card.subtitle}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
