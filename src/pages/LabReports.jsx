import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { useAdmin } from '../admin/context/AdminContext';
import {
  downloadLabReportPdf,
  filterReportsForCurrentPatient,
} from '../utils/labReportPdf';
import {
  TestTube,
  Eye,
  Download,
  ShieldCheck,
  Search,
  Building2,
  MapPin,
  Phone,
  Clock,
  Home,
  FlaskConical,
  CheckCircle2,
  X,
  Plus,
  CalendarCheck,
  FileText,
  Trash2,
} from 'lucide-react';

const TIME_SLOTS = [
  '07:30 AM - 08:30 AM',
  '09:00 AM - 10:00 AM',
  '11:00 AM - 12:00 PM',
  '02:00 PM - 03:00 PM',
  '04:30 PM - 05:30 PM',
];

const isApprovedActiveLab = (lab) => {
  if (!lab) return false;
  if (lab.approvalStatus === 'Rejected') return false;
  if (lab.approvalStatus === 'Pending Verification' || lab.approvalStatus === 'Pending') return false;
  if (lab.status === 'Inactive' || lab.status === 'Rejected') return false;
  return true;
};

const doesTestBelongToLab = (test, lab, isOnlyOrDefaultLab = false) => {
  if (!test || !lab) return false;
  if (test.status === 'Inactive') return false;
  if (test.labId && (test.labId === lab.id || test.labId === lab.code)) return true;
  if (test.labEmail && lab.email && test.labEmail.toLowerCase() === lab.email.toLowerCase()) return true;
  if (test.labName && lab.name && test.labName.trim().toLowerCase() === lab.name.trim().toLowerCase()) return true;
  if (!test.labId && !test.labName && !test.labEmail && isOnlyOrDefaultLab) return true;
  return false;
};

const getTestPrice = (test) => {
  if (test.finalPrice !== undefined && test.finalPrice !== null) return Number(test.finalPrice) || 0;
  if (test.price !== undefined && test.price !== null) return Number(test.price) || 0;
  const orig = Number(test.originalPrice) || 500;
  const disc = Number(test.discount) || 0;
  return Math.round(orig - (orig * disc) / 100);
};

export default function LabReports() {
  const { labReports = [], labBookings = [], bookLabTest, deleteLabReport } = useData();
  const { onViewLabReport } = useOutletContext() || {};
  const { t } = useLanguage();
  const adminCtx = useAdmin();

  const [activeTab, setActiveTab] = useState('labs'); // 'labs' | 'bookings' | 'reports'
  const [selectedLabFilter, setSelectedLabFilter] = useState('ALL'); // 'ALL' | lab.id
  const [testSearch, setTestSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [homeCollectionOnly, setHomeCollectionOnly] = useState(false);
  const [deletingReport, setDeletingReport] = useState(null);

  // Booking Modal State
  const [bookingModal, setBookingModal] = useState({ open: false, lab: null, test: null });
  const [bookingForm, setBookingForm] = useState(() => {
    let user = null;
    try {
      const saved = sessionStorage.getItem('inocare_user');
      if (saved) user = JSON.parse(saved);
    } catch {}
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return {
      selectedLabIdForCustom: '',
      customTestName: '',
      customCategory: 'Pathology',
      bookingType: 'Walk-in Lab Visit',
      appointmentDate: tomorrow.toISOString().split('T')[0],
      timeSlot: TIME_SLOTS[1],
      contact: user?.phone || '',
      address: user?.address || '',
      notes: '',
    };
  });
  const [bookingSuccess, setBookingSuccess] = useState(null);

  const activeLabs = useMemo(() => {
    const rawLabs = adminCtx?.labs || [];
    return rawLabs.filter(isApprovedActiveLab);
  }, [adminCtx?.labs]);

  const allLabTests = useMemo(() => {
    return (adminCtx?.labTests || []).filter((item) => item && item.status !== 'Inactive');
  }, [adminCtx?.labTests]);

  const selectedLab = useMemo(() => {
    if (selectedLabFilter === 'ALL') return null;
    return activeLabs.find((l) => l.id === selectedLabFilter) || null;
  }, [selectedLabFilter, activeLabs]);

  // Resolve each test with its owning approved laboratory
  const resolvedTestsWithLabs = useMemo(() => {
    const isSingleLab = activeLabs.length === 1;
    const rows = [];

    allLabTests.forEach((test) => {
      const matchedLab = activeLabs.find((lab) => doesTestBelongToLab(test, lab, isSingleLab));
      if (!matchedLab) return;
      if (selectedLabFilter !== 'ALL' && matchedLab.id !== selectedLabFilter) return;
      if (homeCollectionOnly && matchedLab.sampleCollectionHome === false) return;
      rows.push({ test, lab: matchedLab });
    });

    return rows;
  }, [allLabTests, activeLabs, selectedLabFilter, homeCollectionOnly]);

  const testCategories = useMemo(() => {
    const cats = resolvedTestsWithLabs.map(({ test }) => test.category).filter(Boolean);
    return ['All', ...Array.from(new Set(cats))];
  }, [resolvedTestsWithLabs]);

  const filteredTests = useMemo(() => {
    const q = testSearch.trim().toLowerCase();
    return resolvedTestsWithLabs.filter(({ test, lab }) => {
      const catMatch = selectedCategory === 'All' || test.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const name = (test.testName || test.name || '').toLowerCase();
      const cat = (test.category || '').toLowerCase();
      const sample = (test.sampleType || '').toLowerCase();
      const labName = (lab.name || '').toLowerCase();
      const labCity = (lab.city || '').toLowerCase();
      return (
        name.includes(q) ||
        cat.includes(q) ||
        sample.includes(q) ||
        labName.includes(q) ||
        labCity.includes(q)
      );
    });
  }, [resolvedTestsWithLabs, selectedCategory, testSearch]);

  const patientBookings = useMemo(() => {
    let currentUser = null;
    try {
      const saved = sessionStorage.getItem('inocare_user');
      if (saved) currentUser = JSON.parse(saved);
    } catch {}
    if (!currentUser) return labBookings;
    const uId = currentUser.patientId || currentUser.id;
    const uName = (currentUser.fullName || currentUser.name || '').toLowerCase();
    const matched = labBookings.filter(
      (b) =>
        (uId && b.patientId === uId) ||
        (currentUser.id && b.patientId === currentUser.id) ||
        (uName && b.patientName && b.patientName.toLowerCase() === uName)
    );
    return matched.length > 0 ? matched : labBookings;
  }, [labBookings]);

  const patientReports = useMemo(() => {
    return filterReportsForCurrentPatient(labReports);
  }, [labReports]);

  const handleLabDropdownChange = (nextLabId) => {
    setSelectedLabFilter(nextLabId);
    setSelectedCategory('All');
  };

  const handleOpenBookingModal = (lab = null, test = null) => {
    const fallbackLab = lab || selectedLab || activeLabs[0] || null;
    setBookingSuccess(null);
    setBookingForm((prev) => ({
      ...prev,
      selectedLabIdForCustom: fallbackLab?.id || '',
      customTestName: test ? test.testName || test.name : '',
      customCategory: test ? test.category || 'Pathology' : 'Pathology',
      bookingType: fallbackLab?.sampleCollectionHome === false ? 'Walk-in Lab Visit' : prev.bookingType,
    }));
    setBookingModal({ open: true, lab: fallbackLab, test });
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    const { test } = bookingModal;
    const targetLab =
      bookingModal.lab ||
      activeLabs.find((l) => l.id === bookingForm.selectedLabIdForCustom) ||
      activeLabs[0];

    if (!targetLab) return;

    const testTitle = test ? test.testName || test.name : bookingForm.customTestName.trim();
    if (!testTitle) return;

    const price = test ? getTestPrice(test) : 500;
    const created = bookLabTest({
      labId: targetLab.id,
      labName: targetLab.name,
      testId: test?.id || '',
      testName: testTitle,
      testCategory: test?.category || bookingForm.customCategory || 'Pathology',
      amount: price,
      appointmentDate: bookingForm.appointmentDate,
      timeSlot: bookingForm.timeSlot,
      bookingType: bookingForm.bookingType,
      address: bookingForm.bookingType === 'Home Sample Collection' ? bookingForm.address : '',
      contact: bookingForm.contact,
      notes: bookingForm.notes,
    });

    setBookingSuccess(created);
  };

  const subtitleText =
    t.labReportsSubtitle && t.labReportsSubtitle !== 'labReportsSubtitle'
      ? t.labReportsSubtitle
      : 'Select a laboratory to explore available diagnostic tests, book tests online, and view your reports.';

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#1E293B', margin: 0 }}>
              {t.navLabReports && t.navLabReports !== 'navLabReports'
                ? t.navLabReports
                : 'Lab Tests & Reports'}
            </h1>
            <span className="badge badge-cyan">
              <ShieldCheck size={12} /> NABL Accredited Diagnostics
            </span>
          </div>
          <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px', marginBottom: 0 }}>
            {subtitleText}
          </p>
        </div>

        {activeLabs.length > 0 && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setActiveTab('labs');
              handleOpenBookingModal(selectedLab || activeLabs[0], null);
            }}
            style={{ gap: '8px', padding: '10px 18px', fontWeight: 700 }}
          >
            <Plus size={16} />
            <span>Book Lab Test</span>
          </button>
        )}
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
            id: 'labs',
            label: 'Book Lab Tests',
            count: filteredTests.length,
            icon: FlaskConical,
          },
          {
            id: 'bookings',
            label: 'My Booked Tests',
            count: patientBookings.length,
            icon: CalendarCheck,
          },
          {
            id: 'reports',
            label: 'Diagnostic Reports',
            count: patientReports.length,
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
      {/* TAB 1: LABORATORY DROPDOWN & TESTS CATALOG                          */}
      {/* =================================================================== */}
      {activeTab === 'labs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Single Unified Filter Bar: Lab Dropdown + Search + Home Collection */}
          <div
            className="card"
            style={{
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                width: '100%',
              }}
            >
              {/* Laboratory Selector Dropdown */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 240px', minWidth: '220px' }}>
                <Building2 size={17} color="#0D47A1" style={{ flexShrink: 0 }} />
                <select
                  aria-label="Select Laboratory"
                  value={selectedLabFilter}
                  onChange={(e) => handleLabDropdownChange(e.target.value)}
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
                  <option value="ALL">All Laboratories ({activeLabs.length})</option>
                  {activeLabs.map((lab) => (
                    <option key={lab.id} value={lab.id}>
                      {lab.name} {lab.city ? `— ${lab.city}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Tests */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '2 1 240px', minWidth: '200px' }}>
                <Search size={16} color="#64748B" style={{ flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="Search test name, category, sample type, or lab..."
                  value={testSearch}
                  onChange={(e) => setTestSearch(e.target.value)}
                  className="form-input"
                  style={{ padding: '9px 12px', fontSize: '13px', width: '100%' }}
                />
              </div>

              {/* Home Sample Collection Filter */}
              <button
                type="button"
                onClick={() => setHomeCollectionOnly((prev) => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '9px 14px',
                  borderRadius: '10px',
                  border: homeCollectionOnly ? '1.5px solid #059669' : '1.5px solid #E2E8F0',
                  backgroundColor: homeCollectionOnly ? '#ECFDF5' : '#FFFFFF',
                  color: homeCollectionOnly ? '#059669' : '#475569',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                <Home size={14} />
                <span>Home Collection</span>
              </button>
            </div>

            {/* Category Filter Pills (when tests exist) */}
            {testCategories.length > 1 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '4px', borderTop: '1px solid #F1F5F9' }}>
                {testCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: selectedCategory === cat ? '#0D47A1' : '#F1F5F9',
                      color: selectedCategory === cat ? '#FFFFFF' : '#475569',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Compact Selected Laboratory Info Strip (only shown when a single lab is chosen) */}
          {selectedLab && (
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    backgroundColor: '#E0F2F1',
                    color: '#00796B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  {selectedLab.image ? (
                    <img src={selectedLab.image} alt={selectedLab.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <FlaskConical size={20} />
                  )}
                </div>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                    {selectedLab.name}{' '}
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#00796B', marginLeft: '6px' }}>
                      ({selectedLab.accreditation || 'NABL Accredited'})
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={12} color="#0D47A1" /> {selectedLab.address ? `${selectedLab.address}, ` : ''}{selectedLab.city || 'Pune'}
                    </span>
                    {selectedLab.phone && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Phone size={12} color="#059669" /> {selectedLab.phone}
                      </span>
                    )}
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} color="#D97706" /> TAT: {selectedLab.turnaroundTimeAvg || '6 Hours'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleOpenBookingModal(selectedLab, null)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: '9px',
                  border: '1.5px solid #0D47A1',
                  backgroundColor: '#FFFFFF',
                  color: '#0D47A1',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Plus size={14} />
                <span>Book Custom Test</span>
              </button>
            </div>
          )}

          {/* Tests Grid */}
          {activeLabs.length === 0 ? (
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
              <FlaskConical size={32} color="#00796B" />
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
                No Diagnostic Laboratories Available
              </h3>
              <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '440px', margin: 0 }}>
                Approved diagnostic laboratories and their tests will appear here once registered and approved.
              </p>
            </div>
          ) : filteredTests.length === 0 ? (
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
              <TestTube size={30} color="#0D47A1" />
              <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
                {selectedLab
                  ? `No tests found in ${selectedLab.name}`
                  : 'No diagnostic tests match your filter'}
              </h3>
              <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '440px', margin: 0 }}>
                Try selecting another laboratory from the dropdown, or book a custom test request directly.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleOpenBookingModal(selectedLab || activeLabs[0], null)}
                style={{ marginTop: '4px', gap: '7px' }}
              >
                <CalendarCheck size={15} />
                <span>Book Custom Test</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
              {filteredTests.map(({ test, lab }) => {
                const testTitle = test.testName || test.name;
                const finalPrice = getTestPrice(test);
                const origPrice = Number(test.originalPrice) || finalPrice;
                const discount = Number(test.discount) || 0;

                return (
                  <div
                    key={`${lab.id}-${test.id}`}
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
                      {/* Badges row */}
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
                          {test.category || 'Diagnostics'}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {lab.sampleCollectionHome !== false && (
                            <span
                              style={{
                                fontSize: '10.5px',
                                fontWeight: 700,
                                padding: '2px 7px',
                                borderRadius: '6px',
                                backgroundColor: '#ECFDF5',
                                color: '#059669',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                              }}
                            >
                              <Home size={10} /> Home Visit
                            </span>
                          )}
                          {discount > 0 && (
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: 800,
                                padding: '2px 8px',
                                borderRadius: '6px',
                                backgroundColor: '#DCFCE7',
                                color: '#15803D',
                              }}
                            >
                              {discount}% OFF
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
                        {testTitle}
                      </h3>

                      {/* Lab Attribution */}
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#00796B',
                          marginBottom: '10px',
                        }}
                      >
                        <Building2 size={13} />
                        <span>
                          {lab.name}
                          {lab.city ? ` • ${lab.city}` : ''}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '12.5px', color: '#475569' }}>
                        {test.sampleType && (
                          <div>
                            Sample: <strong>{test.sampleType}</strong>
                          </div>
                        )}
                        <div>
                          Report TAT: <strong>{test.duration || test.tat || '4 - 6 Hours'}</strong>
                        </div>
                        {(test.prepInstructions || test.instructions) && (
                          <div style={{ color: '#64748B', lineHeight: 1.4 }}>
                            Prep: {test.prepInstructions || test.instructions}
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '12px',
                        borderTop: '1px solid #E2E8F0',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '18px', fontWeight: 800, color: '#059669' }}>
                          ₹{finalPrice}
                        </div>
                        {discount > 0 && origPrice > finalPrice && (
                          <div style={{ fontSize: '11.5px', color: '#94A3B8', textDecoration: 'line-through' }}>
                            ₹{origPrice}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleOpenBookingModal(lab, test)}
                        style={{ padding: '8px 16px', fontSize: '12.5px', fontWeight: 700, gap: '6px' }}
                      >
                        <CalendarCheck size={14} />
                        <span>Book Test</span>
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
      {/* TAB 2: MY BOOKED LAB TESTS                                          */}
      {/* =================================================================== */}
      {activeTab === 'bookings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {patientBookings.length === 0 ? (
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
              <CalendarCheck size={34} color="#0D47A1" />
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
                No Lab Tests Booked Yet
              </h3>
              <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '420px', margin: 0 }}>
                Select a laboratory from the dropdown and book your required lab test online.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setActiveTab('labs')}
                style={{ marginTop: '6px' }}
              >
                Browse Lab Tests
              </button>
            </div>
          ) : (
            patientBookings.map((booking) => {
              const status = booking.bookingStatus || booking.status || 'Pending';
              const statusBg =
                status === 'Confirmed'
                  ? '#DCFCE7'
                  : status === 'Rejected'
                  ? '#FEE2E2'
                  : '#FEF3C7';
              const statusColor =
                status === 'Confirmed'
                  ? '#15803D'
                  : status === 'Rejected'
                  ? '#B91C1C'
                  : '#B45309';

              return (
                <div
                  key={booking.id}
                  className="card"
                  style={{
                    padding: '20px 24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '14px',
                        backgroundColor: '#EFF6FF',
                        color: '#0D47A1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <FlaskConical size={24} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '16.5px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                          {booking.testName}
                        </h3>
                        <span
                          style={{
                            fontSize: '11.5px',
                            fontWeight: 800,
                            padding: '3px 10px',
                            borderRadius: '999px',
                            backgroundColor: statusBg,
                            color: statusColor,
                          }}
                        >
                          {status}
                        </span>
                      </div>

                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#0D47A1', marginTop: '3px' }}>
                        {booking.labName || 'Diagnostic Laboratory'} • Booking ID: {booking.id}
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '6px', fontSize: '12.5px', color: '#64748B' }}>
                        <span>
                          Date: <strong>{booking.appointmentDate}</strong>
                        </span>
                        {booking.timeSlot && (
                          <span>
                            Slot: <strong>{booking.timeSlot}</strong>
                          </span>
                        )}
                        <span>
                          Mode: <strong>{booking.bookingType || booking.collectionType}</strong>
                        </span>
                      </div>
                      {booking.rejectionReason && status === 'Rejected' && (
                        <div style={{ fontSize: '12px', color: '#DC2626', marginTop: '6px', fontWeight: 600 }}>
                          Note: {booking.rejectionReason}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#059669' }}>
                      ₹{booking.amount || 500}
                    </div>
                    <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>
                      Payment: {booking.paymentStatus || 'Pending'}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: DIAGNOSTIC REPORTS                                           */}
      {/* =================================================================== */}
      {activeTab === 'reports' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {patientReports.length === 0 ? (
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
              <TestTube size={32} color="#00BFA5" />
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
                No Diagnostic Reports Available Yet
              </h3>
              <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '420px', margin: 0 }}>
                Once your booked lab tests are processed and published, your reports will appear here.
              </p>
            </div>
          ) : (
            patientReports.map((report) => (
              <div
                key={report.id}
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
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '18px', flex: '1 1 320px' }}>
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '14px',
                      backgroundColor: '#E0F2F1',
                      color: '#00BFA5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <TestTube size={26} />
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#1E293B', margin: 0 }}>
                        {report.testName}
                      </h3>
                      <span
                        className={`badge ${
                          report.status === 'Normal' || report.status === 'Published' ? 'badge-green' : 'badge-warning'
                        }`}
                      >
                        {report.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#0D47A1', marginTop: '3px' }}>
                      Pathologist / Physician: {report.doctor} • Code: {report.code}
                    </div>

                    <div style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>
                      Laboratory Facility: {report.laboratory}
                    </div>

                    {report.findingsSummary && (
                      <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '6px', maxWidth: '640px', lineHeight: 1.45 }}>
                        {report.findingsSummary}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '8px', fontSize: '12px', color: '#64748B' }}>
                      <span>Test Date: <strong>{report.date}</strong></span>
                      <span>•</span>
                      <span>{(report.parameters || []).length} Clinical Parameters Analyzed</span>
                      {report.reportFile && (
                        <>
                          <span>•</span>
                          <span>File: <strong>{report.reportFile}</strong></span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={() => onViewLabReport && onViewLabReport(report)}
                    style={{ gap: '6px' }}
                  >
                    <Eye size={15} /> View Report
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => downloadLabReportPdf(report)}
                    style={{ gap: '6px' }}
                  >
                    <Download size={15} /> Download PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingReport(report)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '9px 14px',
                      borderRadius: '10px',
                      border: '1px solid #FECACA',
                      backgroundColor: '#FEF2F2',
                      color: '#DC2626',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                    title="Delete Report"
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* BOOK LAB TEST MODAL                                                 */}
      {/* =================================================================== */}
      {bookingModal.open && (
        <div
          className="modal-overlay"
          onClick={() => setBookingModal({ open: false, lab: null, test: null })}
        >
          <div
            className="modal-content"
            style={{ maxWidth: '580px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    backgroundColor: '#EFF6FF',
                    color: '#0D47A1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FlaskConical size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#1E293B', margin: 0 }}>
                    Book Laboratory Test
                  </h3>
                  <p style={{ fontSize: '12.5px', color: '#64748B', margin: 0 }}>
                    {bookingModal.lab?.name || 'Select Laboratory'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBookingModal({ open: false, lab: null, test: null })}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {bookingSuccess ? (
              <div style={{ padding: '40px 24px', textAlign: 'center' }}>
                <div
                  style={{
                    width: '62px',
                    height: '62px',
                    borderRadius: '50%',
                    backgroundColor: '#DCFCE7',
                    color: '#16A34A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 14px auto',
                  }}
                >
                  <CheckCircle2 size={34} />
                </div>
                <h4 style={{ fontSize: '19px', fontWeight: 800, color: '#1E293B', margin: '0 0 8px 0' }}>
                  Lab Test Booking Submitted!
                </h4>
                <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 20px 0' }}>
                  Your booking <strong>{bookingSuccess.id}</strong> for{' '}
                  <strong>{bookingSuccess.testName}</strong> at{' '}
                  <strong>{bookingSuccess.labName}</strong> on{' '}
                  <strong>{bookingSuccess.appointmentDate}</strong> ({bookingSuccess.timeSlot}) has been sent to the laboratory.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setBookingModal({ open: false, lab: null, test: null })}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setBookingModal({ open: false, lab: null, test: null });
                      setActiveTab('bookings');
                    }}
                  >
                    View My Bookings
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit}>
                <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Selected Lab & Test Summary or Custom Picker */}
                  {bookingModal.test ? (
                    <div
                      style={{
                        padding: '14px 16px',
                        borderRadius: '12px',
                        backgroundColor: '#F8FAFF',
                        border: '1px solid #DBEAFE',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#0D47A1', textTransform: 'uppercase' }}>
                          {bookingModal.test.category || 'Diagnostic Test'}
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                          {bookingModal.test.testName || bookingModal.test.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                          {bookingModal.test.sampleType || 'Standard Sample'} • TAT: {bookingModal.test.duration || bookingModal.test.tat || '6 Hours'}
                        </div>
                      </div>
                      <div style={{ fontSize: '18px', fontWeight: 800, color: '#059669' }}>
                        ₹{getTestPrice(bookingModal.test)}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="form-label">Select Laboratory *</label>
                        <select
                          required
                          value={bookingForm.selectedLabIdForCustom || bookingModal.lab?.id || ''}
                          onChange={(e) => {
                            const nextLab = activeLabs.find((l) => l.id === e.target.value) || null;
                            setBookingModal((prev) => ({ ...prev, lab: nextLab }));
                            setBookingForm((prev) => ({
                              ...prev,
                              selectedLabIdForCustom: e.target.value,
                              bookingType: nextLab?.sampleCollectionHome === false ? 'Walk-in Lab Visit' : prev.bookingType,
                            }));
                          }}
                          className="form-input"
                        >
                          {activeLabs.map((lab) => (
                            <option key={lab.id} value={lab.id}>
                              {lab.name} {lab.city ? `— ${lab.city}` : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
                        <div>
                          <label className="form-label">Test Name *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Complete Blood Count (CBC)"
                            value={bookingForm.customTestName}
                            onChange={(e) => setBookingForm({ ...bookingForm, customTestName: e.target.value })}
                            className="form-input"
                          />
                        </div>
                        <div>
                          <label className="form-label">Category</label>
                          <select
                            value={bookingForm.customCategory}
                            onChange={(e) => setBookingForm({ ...bookingForm, customCategory: e.target.value })}
                            className="form-input"
                          >
                            <option value="Pathology">Pathology</option>
                            <option value="Hematology">Hematology</option>
                            <option value="Biochemistry">Biochemistry</option>
                            <option value="Endocrinology">Endocrinology</option>
                            <option value="Radiology">Radiology</option>
                          </select>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Collection Mode */}
                  <div>
                    <label className="form-label">Sample Collection Mode *</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      {[
                        { value: 'Walk-in Lab Visit', label: 'Walk-in Lab Visit', icon: Building2, disabled: false },
                        {
                          value: 'Home Sample Collection',
                          label: 'Home Sample Collection',
                          icon: Home,
                          disabled: bookingModal.lab?.sampleCollectionHome === false,
                        },
                      ].map((mode) => {
                        const ModeIcon = mode.icon;
                        const selected = bookingForm.bookingType === mode.value;
                        return (
                          <button
                            key={mode.value}
                            type="button"
                            disabled={mode.disabled}
                            onClick={() => setBookingForm({ ...bookingForm, bookingType: mode.value })}
                            style={{
                              padding: '10px 12px',
                              borderRadius: '10px',
                              border: selected ? '1.5px solid #0D47A1' : '1px solid #CBD5E1',
                              backgroundColor: mode.disabled ? '#F1F5F9' : selected ? '#EFF6FF' : '#FFFFFF',
                              color: mode.disabled ? '#94A3B8' : selected ? '#0D47A1' : '#334155',
                              fontSize: '12.5px',
                              fontWeight: 700,
                              cursor: mode.disabled ? 'not-allowed' : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                            }}
                          >
                            <ModeIcon size={14} />
                            <span>{mode.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {bookingForm.bookingType === 'Home Sample Collection' && (
                    <div>
                      <label className="form-label">Home Collection Address *</label>
                      <input
                        type="text"
                        required
                        placeholder="Enter full residential address for phlebotomist visit"
                        value={bookingForm.address}
                        onChange={(e) => setBookingForm({ ...bookingForm, address: e.target.value })}
                        className="form-input"
                      />
                    </div>
                  )}

                  {/* Date & Time Slot */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label className="form-label">Preferred Date *</label>
                      <input
                        type="date"
                        required
                        min={todayIso}
                        value={bookingForm.appointmentDate}
                        onChange={(e) => setBookingForm({ ...bookingForm, appointmentDate: e.target.value })}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="form-label">Preferred Time Slot *</label>
                      <select
                        value={bookingForm.timeSlot}
                        onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
                        className="form-input"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="form-label">Patient Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 9876543210"
                      value={bookingForm.contact}
                      onChange={(e) => setBookingForm({ ...bookingForm, contact: e.target.value })}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Referring Doctor / Special Notes (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Recommended by Dr. Rutuja / Fasting sample"
                      value={bookingForm.notes}
                      onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setBookingModal({ open: false, lab: null, test: null })}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ gap: '6px' }}>
                    <CalendarCheck size={15} />
                    <span>Confirm Test Booking</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* DELETE REPORT CONFIRMATION MODAL                                    */}
      {/* =================================================================== */}
      {deletingReport && (
        <div className="modal-overlay" onClick={() => setDeletingReport(null)}>
          <div
            className="modal-content"
            style={{ maxWidth: '420px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    backgroundColor: '#FEF2F2',
                    color: '#DC2626',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Trash2 size={18} />
                </div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#1E293B', margin: 0 }}>
                  Delete Diagnostic Report
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDeletingReport(null)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <p style={{ fontSize: '13.5px', color: '#475569', margin: 0, lineHeight: 1.55 }}>
                Are you sure you want to delete the report{' '}
                <strong>{deletingReport.testName}</strong> ({deletingReport.code})? This action cannot be undone.
              </p>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setDeletingReport(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteLabReport(deletingReport.id);
                  setDeletingReport(null);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Trash2 size={14} /> Delete Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
