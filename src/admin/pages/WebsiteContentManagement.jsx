import React, { useState } from 'react';
import {
  Sparkles,
  LayoutTemplate,
  Info,
  Stethoscope,
  Users,
  Plus,
  Trash2,
  Edit,
  Save,
  RotateCcw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Eye,
  HeartPulse,
  Brain,
  Baby,
  Bone,
  Eye as EyeIcon,
  Smile,
  Activity,
  Award,
  Search,
  Check,
  Calendar,
  Clock,
  ShieldCheck,
  X,
  TestTube,
  FileText,
  Pill,
  Ambulance,
  PhoneCall,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import AdminModal from '../components/AdminModal';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  INITIAL_HERO_CONTENT,
  INITIAL_ABOUT_CONTENT,
  INITIAL_CONTACT_CONTENT,
} from '../data/adminMockData';

// Available icons for services matching mockData and common hospital tools
const SERVICE_ICONS = {
  Stethoscope: Stethoscope,
  Calendar: Calendar,
  TestTube: TestTube,
  FileText: FileText,
  Pill: Pill,
  Ambulance: Ambulance,
  HeartPulse: HeartPulse,
  Brain: Brain,
  Baby: Baby,
  Bone: Bone,
  Eye: EyeIcon,
  Smile: Smile,
  Activity: Activity,
};

// Available doctor image presets for quick selection
const DOCTOR_IMAGE_PRESETS = [
  { label: 'Female Doctor 1', url: '/hero-doctor.jpg' },
  { label: 'Female Doctor 2', url: 'https://images.unsplash.com/photo-1594824813686-2183c509355f?auto=format&fit=crop&q=80&w=400' },
  { label: 'Male Doctor 1', url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400' },
  { label: 'Male Doctor 2', url: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400' },
  { label: 'Senior Doctor', url: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&q=80&w=400' },
];

export default function WebsiteContentManagement() {
  const {
    heroContent,
    updateHeroContent,
    aboutContent,
    updateAboutContent,
    addLeadershipMember,
    updateLeadershipMember,
    deleteLeadershipMember,
    addMilestone,
    updateMilestone,
    deleteMilestone,
    services,
    addService,
    updateService,
    deleteService,
    doctors,
    addDoctor,
    updateDoctor,
    deleteDoctor,
    contactContent,
    updateContactContent,
  } = useAdmin();

  // Active top tab
  const [activeTab, setActiveTab] = useState('hero'); // 'hero' | 'about' | 'services' | 'doctors' | 'contact'
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // ----------------------------------------------------
  // 1. HERO SECTION STATE
  // ----------------------------------------------------
  const [heroForm, setHeroForm] = useState(() => ({
    ...INITIAL_HERO_CONTENT,
    ...(heroContent || {}),
    ecosystemPills: Array.isArray(heroContent?.ecosystemPills)
      ? heroContent.ecosystemPills
      : INITIAL_HERO_CONTENT.ecosystemPills,
  }));

  const handleBannerImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setHeroForm((prev) => ({
        ...prev,
        backgroundMode: 'image',
        backgroundImageUrl: String(reader.result || ''),
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveHero = (e) => {
    e?.preventDefault();
    updateHeroContent(heroForm);
    showToast('Home banner updated! Changes are live on the public homepage.');
  };

  const handleResetHero = () => {
    setHeroForm(INITIAL_HERO_CONTENT);
    updateHeroContent(INITIAL_HERO_CONTENT);
    showToast('Home banner reset to default values.');
  };

  // ----------------------------------------------------
  // 2. ABOUT US STATE
  // ----------------------------------------------------
  const [aboutForm, setAboutForm] = useState(() => ({
    heroBadge: aboutContent?.heroBadge || 'PIONEERING COMPASSIONATE CARE & MEDICAL EXCELLENCE',
    heroTitle: aboutContent?.heroTitle || 'Pioneering World-Class Healthcare Ecosystem',
    heroSubtitle:
      aboutContent?.heroSubtitle ||
      'Connecting patients, renowned clinical specialists, accredited laboratories, and encrypted health records into one unified, patient-first care ecosystem.',
    primaryCtaText: aboutContent?.primaryCtaText || INITIAL_ABOUT_CONTENT.primaryCtaText,
    secondaryCtaText: aboutContent?.secondaryCtaText || INITIAL_ABOUT_CONTENT.secondaryCtaText,
    stat1Number: aboutContent?.stat1Number || '350+',
    stat1Label: aboutContent?.stat1Label || 'Inpatient ICU & Specialty Beds',
    stat2Number: aboutContent?.stat2Number || '120+',
    stat2Label: aboutContent?.stat2Label || 'Board-Certified Specialists',
    stat3Number: aboutContent?.stat3Number || '50,000+',
    stat3Label: aboutContent?.stat3Label || 'Surgeries & Care Interventions',
    stat4Number: aboutContent?.stat4Number || '99.4%',
    stat4Label: aboutContent?.stat4Label || 'Patient Satisfaction Score',
    stat5Number: aboutContent?.stat5Number || INITIAL_ABOUT_CONTENT.stat5Number,
    stat5Label: aboutContent?.stat5Label || INITIAL_ABOUT_CONTENT.stat5Label,
    storyHeading: aboutContent?.storyHeading || 'Redefining Clinical Quality & Human Care Since 2018',
    storyParagraph1:
      aboutContent?.storyParagraph1 ||
      'Founded with an uncompromising belief that high-quality, evidence-based healthcare should be immediate, synchronized, and compassionate, INOCARE 360 has grown from a premier tertiary medical center into a holistic healthcare ecosystem.',
    storyParagraph2:
      aboutContent?.storyParagraph2 ||
      'By integrating digital electronic medical records, real-time diagnostic reporting, telehealth telemedicine, and specialized emergency trauma pavilions, we bridge the gap between patients and specialized medical attention.',
    missionEyebrow: aboutContent?.missionEyebrow || INITIAL_ABOUT_CONTENT.missionEyebrow,
    missionTitle: aboutContent?.missionTitle || INITIAL_ABOUT_CONTENT.missionTitle,
    missionParagraph1: aboutContent?.missionParagraph1 || INITIAL_ABOUT_CONTENT.missionParagraph1,
    missionParagraph2: aboutContent?.missionParagraph2 || INITIAL_ABOUT_CONTENT.missionParagraph2,
    missionBadges: Array.isArray(aboutContent?.missionBadges)
      ? aboutContent.missionBadges
      : INITIAL_ABOUT_CONTENT.missionBadges,
    missionPillars: Array.isArray(aboutContent?.missionPillars)
      ? aboutContent.missionPillars
      : INITIAL_ABOUT_CONTENT.missionPillars,
    leadershipEyebrow: aboutContent?.leadershipEyebrow || INITIAL_ABOUT_CONTENT.leadershipEyebrow,
    leadershipTitle: aboutContent?.leadershipTitle || INITIAL_ABOUT_CONTENT.leadershipTitle,
    leadershipSubtitle: aboutContent?.leadershipSubtitle || INITIAL_ABOUT_CONTENT.leadershipSubtitle,
    milestonesEyebrow: aboutContent?.milestonesEyebrow || INITIAL_ABOUT_CONTENT.milestonesEyebrow,
    milestonesTitle: aboutContent?.milestonesTitle || INITIAL_ABOUT_CONTENT.milestonesTitle,
    milestonesSubtitle: aboutContent?.milestonesSubtitle || INITIAL_ABOUT_CONTENT.milestonesSubtitle,
  }));

  const handleSaveAbout = (e) => {
    e?.preventDefault();
    updateAboutContent(aboutForm);
    showToast('About Us page information updated!');
  };

  // Milestones Modals
  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [milestoneForm, setMilestoneForm] = useState({
    year: '',
    title: '',
    description: '',
  });

  const handleOpenAddMilestone = () => {
    setEditingMilestone(null);
    setMilestoneForm({ year: '2026', title: '', description: '' });
    setMilestoneModalOpen(true);
  };

  const handleOpenEditMilestone = (ms) => {
    setEditingMilestone(ms);
    setMilestoneForm({
      year: ms.year || '',
      title: ms.title || '',
      description: ms.description || '',
    });
    setMilestoneModalOpen(true);
  };

  const handleSaveMilestone = (e) => {
    e?.preventDefault();
    if (!milestoneForm.title.trim()) return;
    if (editingMilestone) {
      updateMilestone(editingMilestone.id, milestoneForm);
      showToast(`Updated milestone: ${milestoneForm.year} - ${milestoneForm.title}`);
    } else {
      addMilestone(milestoneForm);
      showToast(`Added milestone: ${milestoneForm.year} - ${milestoneForm.title}`);
    }
    setMilestoneModalOpen(false);
  };

  // Leadership Team Modals
  const [leaderModalOpen, setLeaderModalOpen] = useState(false);
  const [editingLeader, setEditingLeader] = useState(null);
  const [leaderForm, setLeaderForm] = useState({
    name: '',
    role: '',
    qualifications: '',
    experience: '',
    specialty: '',
    badge: 'Executive Council',
    bio: '',
    image: '/hero-doctor.jpg',
  });
  const [deleteLeaderDialog, setDeleteLeaderDialog] = useState({ open: false, leader: null });

  const handleOpenAddLeader = () => {
    setEditingLeader(null);
    setLeaderForm({
      name: '',
      role: '',
      qualifications: '',
      experience: '15+ Years Experience',
      specialty: 'Clinical Medicine',
      badge: 'Executive Council',
      bio: '',
      image: '/hero-doctor.jpg',
    });
    setLeaderModalOpen(true);
  };

  const handleOpenEditLeader = (leader) => {
    setEditingLeader(leader);
    setLeaderForm({ ...leader });
    setLeaderModalOpen(true);
  };

  const handleSaveLeader = (e) => {
    e.preventDefault();
    if (!leaderForm.name.trim()) return;
    if (editingLeader) {
      updateLeadershipMember(editingLeader.id, leaderForm);
      showToast(`Updated leadership profile for ${leaderForm.name}`);
    } else {
      addLeadershipMember(leaderForm);
      showToast(`Added ${leaderForm.name} to leadership team`);
    }
    setLeaderModalOpen(false);
  };

  const handleConfirmDeleteLeader = () => {
    if (deleteLeaderDialog.leader) {
      deleteLeadershipMember(deleteLeaderDialog.leader.id);
      showToast(`Removed ${deleteLeaderDialog.leader.name} from leadership`);
      setDeleteLeaderDialog({ open: false, leader: null });
    }
  };

  // ----------------------------------------------------
  // 3. SERVICES MANAGEMENT STATE
  // ----------------------------------------------------
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [deleteServiceDialog, setDeleteServiceDialog] = useState({ open: false, service: null });

  const [serviceForm, setServiceForm] = useState({
    name: '',
    highlight: '',
    description: '',
    iconName: 'Stethoscope',
    color: '#0D47A1',
    bgColor: '#EBF3FF',
    features: '',
  });

  const handleOpenAddService = () => {
    setEditingService(null);
    setServiceForm({
      name: '',
      highlight: '24/7 Available',
      description: '',
      iconName: 'Stethoscope',
      color: '#0D47A1',
      bgColor: '#EBF3FF',
      features: 'Instant Digital Confirmation, Certified Doctors, 24/7 Support',
    });
    setServiceModalOpen(true);
  };

  const handleOpenEditService = (srv) => {
    setEditingService(srv);
    setServiceForm({
      name: srv.name || '',
      highlight: srv.highlight || srv.badge || '',
      description: srv.description || '',
      iconName: srv.iconName || 'Stethoscope',
      color: srv.color || '#0D47A1',
      bgColor: srv.bgColor || '#EBF3FF',
      features: Array.isArray(srv.features) ? srv.features.join(', ') : srv.features || '',
    });
    setServiceModalOpen(true);
  };

  const handleSaveService = (e) => {
    e.preventDefault();
    if (!serviceForm.name.trim()) return;

    const parsedFeatures = serviceForm.features
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    const payload = {
      ...serviceForm,
      badge: serviceForm.highlight,
      highlight: serviceForm.highlight,
      features: parsedFeatures.length > 0 ? parsedFeatures : ['Specialized Healthcare Services', 'Verified Medical Practitioners'],
    };

    if (editingService) {
      updateService(editingService.id, payload);
      showToast(`Updated service: ${payload.name}`);
    } else {
      addService(payload);
      showToast(`Added new service: ${payload.name}`);
    }
    setServiceModalOpen(false);
  };

  const handleConfirmDeleteService = () => {
    if (deleteServiceDialog.service) {
      deleteService(deleteServiceDialog.service.id);
      showToast(`Deleted service: ${deleteServiceDialog.service.name}`);
      setDeleteServiceDialog({ open: false, service: null });
    }
  };

  const filteredServices = (services || []).filter((s) => {
    const term = serviceSearch.toLowerCase();
    const matchesName = s.name ? s.name.toLowerCase().includes(term) : false;
    const matchesDesc = s.description ? s.description.toLowerCase().includes(term) : false;
    const matchesHighlight = (s.highlight || s.badge) ? (s.highlight || s.badge).toLowerCase().includes(term) : false;
    return matchesName || matchesDesc || matchesHighlight;
  });

  // ----------------------------------------------------
  // 4. DOCTORS DIRECTORY STATE
  // ----------------------------------------------------
  const [doctorSearch, setDoctorSearch] = useState('');
  const [doctorSpecialtyFilter, setDoctorSpecialtyFilter] = useState('All');
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [deleteDoctorDialog, setDeleteDoctorDialog] = useState({ open: false, doctor: null });

  const [doctorForm, setDoctorForm] = useState({
    name: '',
    specialty: 'Cardiology',
    qualifications: 'MD, FACC',
    experience: '10+ Years',
    fee: '$120.00',
    hospital: 'Inocare Central Pavilion',
    nextAvailable: 'Today, 02:30 PM',
    rating: 4.9,
    reviewsCount: 120,
    image: '/hero-doctor.jpg',
    bio: '',
  });

  const handleOpenAddDoctor = () => {
    setEditingDoctor(null);
    setDoctorForm({
      name: '',
      specialty: 'Cardiology',
      qualifications: 'MD, Board Certified',
      experience: '12+ Years',
      fee: '$130.00',
      hospital: 'Inocare Central Pavilion, Suite 402',
      nextAvailable: 'Tomorrow, 10:00 AM',
      rating: 4.9,
      reviewsCount: 45,
      image: '/hero-doctor.jpg',
      bio: 'Dedicated specialist providing comprehensive patient care and innovative evidence-based treatments.',
    });
    setDoctorModalOpen(true);
  };

  const handleOpenEditDoctor = (doc) => {
    setEditingDoctor(doc);
    setDoctorForm({
      name: doc.name || '',
      specialty: doc.specialty || 'Cardiology',
      qualifications: doc.qualifications || 'MD',
      experience: doc.experience || '10+ Years',
      fee: doc.fee || '$120.00',
      hospital: doc.hospital || 'Inocare Central Pavilion',
      nextAvailable: doc.nextAvailable || 'Today, 02:30 PM',
      rating: doc.rating || 4.9,
      reviewsCount: doc.reviewsCount || 100,
      image: doc.image || '/hero-doctor.jpg',
      bio: doc.bio || '',
    });
    setDoctorModalOpen(true);
  };

  const handleSaveDoctor = (e) => {
    e.preventDefault();
    if (!doctorForm.name.trim()) return;

    if (editingDoctor) {
      updateDoctor(editingDoctor.id, doctorForm);
      showToast(`Updated doctor profile: ${doctorForm.name}`);
    } else {
      addDoctor(doctorForm);
      showToast(`Added new specialist: ${doctorForm.name}`);
    }
    setDoctorModalOpen(false);
  };

  const handleConfirmDeleteDoctor = () => {
    if (deleteDoctorDialog.doctor) {
      deleteDoctor(deleteDoctorDialog.doctor.id);
      showToast(`Removed doctor: ${deleteDoctorDialog.doctor.name}`);
      setDeleteDoctorDialog({ open: false, doctor: null });
    }
  };

  const filteredDoctors = (doctors || []).filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(doctorSearch.toLowerCase()) ||
      d.specialty.toLowerCase().includes(doctorSearch.toLowerCase());
    const matchesSpec =
      doctorSpecialtyFilter === 'All' || d.specialty.toLowerCase() === doctorSpecialtyFilter.toLowerCase();
    return matchesSearch && matchesSpec;
  });

  // ----------------------------------------------------
  // 5. CONTACT US PAGE STATE
  // ----------------------------------------------------
  const [contactForm, setContactForm] = useState(() => ({
    heroBadge: contactContent?.heroBadge || '24/7 PATIENT ADVOCACY & CLINICAL SUPPORT',
    heroTitle: contactContent?.heroTitle || 'Contact Our Medical Center',
    heroSubtitle:
      contactContent?.heroSubtitle ||
      'Reach our trauma desk, book outpatient visits, inquire about lab results, or visit our central hospital campus.',
    badge1: contactContent?.badge1 || '24/7 Toll-Free Medical Support',
    badge2: contactContent?.badge2 || 'Under 15-Minute Emergency Response',
    emergencyTitle: contactContent?.emergencyTitle || 'Emergency Trauma Helpline',
    emergencyDesc:
      contactContent?.emergencyDesc ||
      '24/7 dedicated trauma desk, ambulance dispatch, and ICU emergency admission.',
    emergencyDetail: contactContent?.emergencyDetail || '1800-360-CARE (2273)',
    appointmentTitle: contactContent?.appointmentTitle || 'Doctor Appointments Desk',
    appointmentDesc:
      contactContent?.appointmentDesc ||
      'Schedule, reschedule, or inquire about specialist consultation timings and slots.',
    appointmentDetail: contactContent?.appointmentDetail || '+1 (800) 555-0199',
    supportTitle: contactContent?.supportTitle || 'Medical Support & Records',
    supportDesc:
      contactContent?.supportDesc ||
      'Inquiries regarding diagnostic reports, e-prescriptions, and insurance approvals.',
    supportDetail: contactContent?.supportDetail || 'support@inocare360.com',
    campusTitle: contactContent?.campusTitle || 'Central Hospital Campus',
    campusDesc:
      contactContent?.campusDesc ||
      'Main multi-specialty clinical hospital pavilion and diagnostic testing center.',
    campusDetail: contactContent?.campusDetail || '742 Healthcare Blvd, Medical Enclave',
  }));

  const handleSaveContact = (e) => {
    e?.preventDefault();
    updateContactContent(contactForm);
    showToast('Contact page content & channels updated successfully!');
  };

  const handleResetContact = () => {
    setContactForm(INITIAL_CONTACT_CONTENT);
    updateContactContent(INITIAL_CONTACT_CONTENT);
    showToast('Contact page content reset to defaults.');
  };

  return (
    <div style={{ paddingBottom: '60px' }}>
      {/* Toast Alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            zIndex: 9999,
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '14px 22px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          <CheckCircle2 size={18} color="#4ADE80" />
          <span style={{ fontSize: '14px', fontWeight: 600 }}>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: '#EBF3FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LayoutTemplate size={20} color="#0D47A1" />
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Website CMS & Content Management
            </h1>
          </div>
          <p style={{ fontSize: '14px', color: '#64748B', margin: 0 }}>
            Live control center to customize the Homepage Hero, About Us details, Services catalog, and Contact page channels.
          </p>
        </div>

        {/* Action quick links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '10px',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #CBD5E1',
              color: '#0D47A1',
              fontSize: '13px',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              transition: 'all 0.2s ease',
            }}
          >
            <Eye size={15} />
            <span>Preview Public Home</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {/* Top Nav Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '2px solid #E2E8F0',
          marginBottom: '28px',
          overflowX: 'auto',
          paddingBottom: '2px',
        }}
      >
        {[
          { key: 'hero', label: 'Hero Section', icon: Sparkles, count: null },
          { key: 'about', label: 'About Us Content', icon: Info, count: null },
          { key: 'services', label: 'Services Catalog', icon: HeartPulse, count: services?.length || 0 },
          { key: 'contact', label: 'Contact Us Channels', icon: PhoneCall, count: 4 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                border: 'none',
                background: 'transparent',
                borderBottom: isActive ? '3px solid #0D47A1' : '3px solid transparent',
                marginBottom: '-2px',
                color: isActive ? '#0D47A1' : '#64748B',
                fontWeight: isActive ? 800 : 600,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon size={17} color={isActive ? '#0D47A1' : '#94A3B8'} />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span
                  style={{
                    backgroundColor: isActive ? '#EBF3FF' : '#F1F5F9',
                    color: isActive ? '#0D47A1' : '#64748B',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '20px',
                  }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: HERO SECTION MANAGER                                               */}
      {/* ========================================================================= */}
      {activeTab === 'hero' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '24px' }}>
          {/* Left: Edit Form */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Homepage Hero Editor
                </h2>
                <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
                  Changes will update immediately across the live homepage and persist in local storage.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetHero}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  color: '#64748B',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={13} />
                <span>Reset Defaults</span>
              </button>
            </div>

            <form onSubmit={handleSaveHero} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Top Badge */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Top Banner Badge Text
                </label>
                <input
                  type="text"
                  value={heroForm.badgeText || ''}
                  onChange={(e) => setHeroForm({ ...heroForm, badgeText: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Headline + Italic Highlight */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Main Headline
                  </label>
                  <input
                    type="text"
                    value={heroForm.headline || ''}
                    onChange={(e) => setHeroForm({ ...heroForm, headline: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '14px',
                      fontWeight: 700,
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#059669', marginBottom: '6px' }}>
                    Italic Green Highlight Word(s)
                  </label>
                  <input
                    type="text"
                    value={heroForm.headlineHighlight || ''}
                    onChange={(e) => setHeroForm({ ...heroForm, headlineHighlight: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '14px',
                      fontWeight: 700,
                      fontStyle: 'italic',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              {/* Subheadline */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Banner Subtitle / Description
                </label>
                <textarea
                  rows={3}
                  value={heroForm.subheadline || ''}
                  onChange={(e) => setHeroForm({ ...heroForm, subheadline: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13px',
                    lineHeight: 1.5,
                    outline: 'none',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Background Mode & Media Upload */}
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  padding: '14px',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A' }}>
                  Banner Background Media
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Background Type
                    </label>
                    <select
                      value={heroForm.backgroundMode || 'video'}
                      onChange={(e) => setHeroForm({ ...heroForm, backgroundMode: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        fontSize: '12.5px',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <option value="video">Default HD Hospital Video</option>
                      <option value="image">Custom Banner Image</option>
                      <option value="gradient">Clean Dark Medical Gradient</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Upload Banner Image (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerImageUpload}
                      style={{ fontSize: '12px', width: '100%' }}
                    />
                  </div>
                </div>
                {heroForm.backgroundMode === 'image' && (
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Banner Image URL (or uploaded above)
                    </label>
                    <input
                      type="text"
                      placeholder="https://... or leave blank for default hospital photo"
                      value={heroForm.backgroundImageUrl || ''}
                      onChange={(e) => setHeroForm({ ...heroForm, backgroundImageUrl: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        fontSize: '12.5px',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                )}
              </div>

              {/* 3 CTA Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Primary CTA (Gold Button)
                  </label>
                  <input
                    type="text"
                    value={heroForm.primaryCtaText || ''}
                    onChange={(e) => setHeroForm({ ...heroForm, primaryCtaText: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 11px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Secondary CTA (Outline Button)
                  </label>
                  <input
                    type="text"
                    value={heroForm.secondaryCtaText || ''}
                    onChange={(e) => setHeroForm({ ...heroForm, secondaryCtaText: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 11px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Video Link CTA Text
                  </label>
                  <input
                    type="text"
                    value={heroForm.videoCtaText || ''}
                    onChange={(e) => setHeroForm({ ...heroForm, videoCtaText: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 11px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              {/* Ecosystem Pills */}
              <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A' }}>
                    Ecosystem Pills (Comma Separated)
                  </span>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={heroForm.showEcosystemPills !== false}
                      onChange={(e) => setHeroForm({ ...heroForm, showEcosystemPills: e.target.checked })}
                    />
                    Show Pills on Banner
                  </label>
                </div>
                <input
                  type="text"
                  value={(heroForm.ecosystemPills || []).join(', ')}
                  onChange={(e) =>
                    setHeroForm({
                      ...heroForm,
                      ecosystemPills: e.target.value.split(',').map((s) => s.trim()),
                    })
                  }
                  placeholder="Hospital, Doctor, Appointment, Pharmacy, Lab, Ayurveda, Records"
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Bottom 3 Quickbar Highlights */}
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  padding: '14px',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A' }}>
                  Bottom Banner Quickbar Cards (3 Highlight Tiles)
                </div>
                {[1, 2, 3].map((num) => (
                  <div key={num} style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '10px' }}>
                    <input
                      type="text"
                      placeholder={`Card ${num} Title`}
                      value={heroForm[`quickStat${num}Title`] || ''}
                      onChange={(e) => setHeroForm({ ...heroForm, [`quickStat${num}Title`]: e.target.value })}
                      style={{
                        padding: '7px 10px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        fontSize: '12px',
                      }}
                    />
                    <input
                      type="text"
                      placeholder={`Card ${num} Subtitle`}
                      value={heroForm[`quickStat${num}Sub`] || ''}
                      onChange={(e) => setHeroForm({ ...heroForm, [`quickStat${num}Sub`]: e.target.value })}
                      style={{
                        padding: '7px 10px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        fontSize: '12px',
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Submit Button */}
              <div style={{ marginTop: '6px' }}>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 24px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 100%)',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(13, 71, 161, 0.25)',
                  }}
                >
                  <Save size={16} />
                  <span>Save Hero Banner Changes</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right: Live Preview Card */}
          <div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E2E8F0',
                padding: '24px',
                position: 'sticky',
                top: '20px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Eye size={18} color="#0D47A1" />
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Real-time Home Banner Preview
                </h3>
              </div>

              {/* Miniature Hero Box matching actual Home Banner */}
              <div
                style={{
                  background:
                    heroForm.backgroundMode === 'image' && heroForm.backgroundImageUrl
                      ? `linear-gradient(rgba(6, 24, 46, 0.72), rgba(10, 46, 71, 0.78)), url(${heroForm.backgroundImageUrl}) center/cover`
                      : 'linear-gradient(135deg, #07192F 0%, #0D2F45 55%, #124C44 100%)',
                  borderRadius: '14px',
                  border: '1px solid #1E293B',
                  padding: '22px 18px',
                  position: 'relative',
                  overflow: 'hidden',
                  textAlign: 'center',
                  color: '#FFFFFF',
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '10px',
                    fontWeight: 700,
                    color: '#E2E8F0',
                    marginBottom: '12px',
                    border: '1px solid rgba(255,255,255,0.18)',
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#4ADE80', display: 'inline-block' }} />
                  <span>{heroForm.badgeText}</span>
                </div>

                <h2 style={{ fontSize: '20px', fontWeight: 800, lineHeight: 1.25, margin: '0 0 10px 0', color: '#FFFFFF' }}>
                  {heroForm.headline}{' '}
                  <em style={{ color: '#6EE7B7', fontStyle: 'italic' }}>{heroForm.headlineHighlight}</em>
                </h2>

                <p style={{ fontSize: '11.5px', color: '#CBD5E1', lineHeight: 1.5, margin: '0 0 14px 0' }}>
                  {heroForm.subheadline}
                </p>

                {heroForm.showEcosystemPills !== false && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '5px', marginBottom: '14px' }}>
                    {(heroForm.ecosystemPills || []).filter(Boolean).map((pill, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: '10px',
                          fontWeight: 600,
                          padding: '3px 9px',
                          borderRadius: '999px',
                          backgroundColor: 'rgba(255,255,255,0.12)',
                          color: '#F1F5F9',
                          border: '1px solid rgba(255,255,255,0.16)',
                        }}
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px', marginBottom: '14px' }}>
                  <span style={{ backgroundColor: '#EA580C', color: '#FFFFFF', padding: '6px 12px', borderRadius: '8px', fontSize: '10.5px', fontWeight: 700 }}>
                    {heroForm.primaryCtaText}
                  </span>
                  <span style={{ backgroundColor: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.25)', padding: '6px 12px', borderRadius: '8px', fontSize: '10.5px', fontWeight: 700 }}>
                    {heroForm.secondaryCtaText}
                  </span>
                  <span style={{ color: '#E2E8F0', padding: '6px 8px', fontSize: '10.5px', fontWeight: 600 }}>
                    ▶ {heroForm.videoCtaText}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '10px', textAlign: 'left' }}>
                  {[1, 2, 3].map((num) => (
                    <div key={num} style={{ backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '8px', padding: '6px 8px' }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: '#FFFFFF' }}>{heroForm[`quickStat${num}Title`]}</div>
                      <div style={{ fontSize: '9px', color: '#94A3B8' }}>{heroForm[`quickStat${num}Sub`]}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ABOUT US PAGE MANAGER                                              */}
      {/* ========================================================================= */}
      {activeTab === 'about' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {/* General About Us Info Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}
          >
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                About Us Hero & Mission Statement
              </h2>
              <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
                Manage header titles, key ecosystem performance statistics, and hospital philosophy.
              </p>
            </div>

            <form onSubmit={handleSaveAbout} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Hero Eyebrow Badge
                  </label>
                  <input
                    type="text"
                    value={aboutForm.heroBadge}
                    onChange={(e) => setAboutForm({ ...aboutForm, heroBadge: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13px',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Hero Main Title
                  </label>
                  <input
                    type="text"
                    value={aboutForm.heroTitle}
                    onChange={(e) => setAboutForm({ ...aboutForm, heroTitle: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 700,
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Hero Subtitle
                </label>
                <textarea
                  rows={2}
                  value={aboutForm.heroSubtitle}
                  onChange={(e) => setAboutForm({ ...aboutForm, heroSubtitle: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13px',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Primary CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={aboutForm.primaryCtaText}
                    onChange={(e) => setAboutForm({ ...aboutForm, primaryCtaText: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Secondary CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={aboutForm.secondaryCtaText}
                    onChange={(e) => setAboutForm({ ...aboutForm, secondaryCtaText: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* 5 Ecosystem Statistics */}
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  padding: '16px',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                }}
              >
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginBottom: '12px' }}>
                  Ecosystem Key Metrics (Shown on About Page)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Stat 1 (e.g. 350+)
                    </label>
                    <input
                      type="text"
                      value={aboutForm.stat1Number}
                      onChange={(e) => setAboutForm({ ...aboutForm, stat1Number: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px', marginBottom: '4px' }}
                    />
                    <input
                      type="text"
                      value={aboutForm.stat1Label}
                      onChange={(e) => setAboutForm({ ...aboutForm, stat1Label: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Stat 2 (e.g. 120+)
                    </label>
                    <input
                      type="text"
                      value={aboutForm.stat2Number}
                      onChange={(e) => setAboutForm({ ...aboutForm, stat2Number: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px', marginBottom: '4px' }}
                    />
                    <input
                      type="text"
                      value={aboutForm.stat2Label}
                      onChange={(e) => setAboutForm({ ...aboutForm, stat2Label: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Stat 3 (e.g. 50,000+)
                    </label>
                    <input
                      type="text"
                      value={aboutForm.stat3Number}
                      onChange={(e) => setAboutForm({ ...aboutForm, stat3Number: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px', marginBottom: '4px' }}
                    />
                    <input
                      type="text"
                      value={aboutForm.stat3Label}
                      onChange={(e) => setAboutForm({ ...aboutForm, stat3Label: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Stat 4 (e.g. 99.4%)
                    </label>
                    <input
                      type="text"
                      value={aboutForm.stat4Number}
                      onChange={(e) => setAboutForm({ ...aboutForm, stat4Number: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px', marginBottom: '4px' }}
                    />
                    <input
                      type="text"
                      value={aboutForm.stat4Label}
                      onChange={(e) => setAboutForm({ ...aboutForm, stat4Label: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Stat 5 (e.g. &lt; 15 Mins)
                    </label>
                    <input
                      type="text"
                      value={aboutForm.stat5Number}
                      onChange={(e) => setAboutForm({ ...aboutForm, stat5Number: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px', marginBottom: '4px' }}
                    />
                    <input
                      type="text"
                      value={aboutForm.stat5Label}
                      onChange={(e) => setAboutForm({ ...aboutForm, stat5Label: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    backgroundColor: '#0D47A1',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Save size={15} />
                  <span>Update About Information</span>
                </button>
              </div>
            </form>
          </div>

          {/* Section 1: Our Mission & Core Pillars */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}
          >
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                1. Our Mission &amp; Core Pillars
              </h2>
              <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
                Manage the Our Mission heading, descriptions, accreditation badges, and the 4 core pillar cards.
              </p>
            </div>

            <form onSubmit={handleSaveAbout} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Mission Eyebrow
                  </label>
                  <input
                    type="text"
                    value={aboutForm.missionEyebrow}
                    onChange={(e) => setAboutForm({ ...aboutForm, missionEyebrow: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Mission Main Headline
                  </label>
                  <input
                    type="text"
                    value={aboutForm.missionTitle}
                    onChange={(e) => setAboutForm({ ...aboutForm, missionTitle: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 700 }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Mission Paragraph 1
                  </label>
                  <textarea
                    rows={3}
                    value={aboutForm.missionParagraph1}
                    onChange={(e) => setAboutForm({ ...aboutForm, missionParagraph1: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Mission Paragraph 2
                  </label>
                  <textarea
                    rows={3}
                    value={aboutForm.missionParagraph2}
                    onChange={(e) => setAboutForm({ ...aboutForm, missionParagraph2: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Accreditation Badges (comma separated)
                </label>
                <input
                  type="text"
                  value={(aboutForm.missionBadges || []).join(', ')}
                  onChange={(e) =>
                    setAboutForm({
                      ...aboutForm,
                      missionBadges: e.target.value.split(',').map((b) => b.trim()).filter(Boolean),
                    })
                  }
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                />
              </div>

              {/* 4 Core Pillar Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                {(aboutForm.missionPillars || []).map((pillar, idx) => (
                  <div
                    key={pillar.id || idx}
                    style={{
                      backgroundColor: '#F8FAFC',
                      borderRadius: '12px',
                      padding: '14px',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#0D47A1', textTransform: 'uppercase' }}>
                      Pillar Card {idx + 1}
                    </div>
                    <input
                      type="text"
                      value={pillar.title}
                      onChange={(e) => {
                        const next = (aboutForm.missionPillars || []).map((p, i) =>
                          i === idx ? { ...p, title: e.target.value } : p
                        );
                        setAboutForm({ ...aboutForm, missionPillars: next });
                      }}
                      placeholder="Pillar Title"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 700 }}
                    />
                    <textarea
                      rows={3}
                      value={pillar.desc}
                      onChange={(e) => {
                        const next = (aboutForm.missionPillars || []).map((p, i) =>
                          i === idx ? { ...p, desc: e.target.value } : p
                        );
                        setAboutForm({ ...aboutForm, missionPillars: next });
                      }}
                      placeholder="Pillar Description"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                    />
                  </div>
                ))}
              </div>

              <div>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    backgroundColor: '#0D47A1',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Save size={15} />
                  <span>Save Mission &amp; Pillars</span>
                </button>
              </div>
            </form>
          </div>

          {/* Section 2: Leadership Team Sub-manager */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  2. Our Medical Leadership Team ({(aboutContent?.leadershipTeam || []).length} Members)
                </h2>
                <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
                  Manage section headings and executive medical directors shown on the public About Us page.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddLeader}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 16px',
                  borderRadius: '9px',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Plus size={16} />
                <span>Add Leadership Member</span>
              </button>
            </div>

            {/* Leadership Section Header Fields */}
            <form
              onSubmit={handleSaveAbout}
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: '12px',
                padding: '14px',
                border: '1px solid #E2E8F0',
                marginBottom: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Section Eyebrow
                  </label>
                  <input
                    type="text"
                    value={aboutForm.leadershipEyebrow}
                    onChange={(e) => setAboutForm({ ...aboutForm, leadershipEyebrow: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Section Headline
                  </label>
                  <input
                    type="text"
                    value={aboutForm.leadershipTitle}
                    onChange={(e) => setAboutForm({ ...aboutForm, leadershipTitle: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', fontWeight: 600 }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Section Subtitle
                  </label>
                  <input
                    type="text"
                    value={aboutForm.leadershipSubtitle}
                    onChange={(e) => setAboutForm({ ...aboutForm, leadershipSubtitle: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    backgroundColor: '#0D47A1',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Save size={13} />
                  <span>Save Heading</span>
                </button>
              </div>
            </form>

            {/* Leadership Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {(aboutContent?.leadershipTeam || []).map((leader) => (
                <div
                  key={leader.id}
                  style={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    padding: '16px',
                    backgroundColor: '#FAFAFA',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                      <img
                        src={leader.image}
                        alt={leader.name}
                        style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.src = '/hero-doctor.jpg';
                        }}
                      />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>{leader.name}</div>
                        <div style={{ fontSize: '12px', color: '#0D47A1', fontWeight: 600 }}>{leader.role}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '4px' }}>
                      <strong>Specs:</strong> {leader.specialty}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '8px' }}>
                      <strong>Exp:</strong> {leader.experience} • {leader.qualifications}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '8px',
                      borderTop: '1px solid #E2E8F0',
                      paddingTop: '10px',
                      marginTop: '10px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenEditLeader(leader)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#0D47A1',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Edit size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteLeaderDialog({ open: true, leader })}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #FCA5A5',
                        backgroundColor: '#FEF2F2',
                        color: '#DC2626',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Trash2 size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Our Milestones of Growth */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  3. Our Milestones of Growth ({(aboutContent?.milestones || []).length} Milestones)
                </h2>
                <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
                  Manage the timeline heading and milestone cards displayed on the public About Us page.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddMilestone}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 16px',
                  borderRadius: '8px',
                  backgroundColor: '#0D47A1',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Plus size={15} />
                <span>Add Milestone</span>
              </button>
            </div>

            {/* Milestones Section Header Fields */}
            <form
              onSubmit={handleSaveAbout}
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: '12px',
                padding: '14px',
                border: '1px solid #E2E8F0',
                marginBottom: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Section Eyebrow
                  </label>
                  <input
                    type="text"
                    value={aboutForm.milestonesEyebrow}
                    onChange={(e) => setAboutForm({ ...aboutForm, milestonesEyebrow: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Section Headline
                  </label>
                  <input
                    type="text"
                    value={aboutForm.milestonesTitle}
                    onChange={(e) => setAboutForm({ ...aboutForm, milestonesTitle: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', fontWeight: 600 }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Section Subtitle
                  </label>
                  <input
                    type="text"
                    value={aboutForm.milestonesSubtitle}
                    onChange={(e) => setAboutForm({ ...aboutForm, milestonesSubtitle: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    backgroundColor: '#0D47A1',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Save size={13} />
                  <span>Save Heading</span>
                </button>
              </div>
            </form>

            {/* Milestones Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
              {(aboutContent?.milestones || []).map((ms) => (
                <div
                  key={ms.id}
                  style={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    borderTop: '4px solid #f58220',
                    padding: '16px',
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '20px', fontWeight: 800, color: '#004b70', marginBottom: '4px' }}>
                      {ms.year}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                      {ms.title}
                    </div>
                    <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.5, margin: 0 }}>
                      {ms.description}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid #F1F5F9', paddingTop: '10px' }}>
                    <button
                      type="button"
                      onClick={() => handleOpenEditMilestone(ms)}
                      style={{
                        flex: 1,
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#0D47A1',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                      }}
                    >
                      <Edit size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteMilestone(ms.id);
                        showToast(`Deleted milestone: ${ms.year}`);
                      }}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #FCA5A5',
                        backgroundColor: '#FEF2F2',
                        color: '#DC2626',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Trash2 size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: SERVICES MANAGEMENT (ADD & DELETE)                                  */}
      {/* ========================================================================= */}
      {activeTab === 'services' && (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          }}
        >
          {/* Header Controls */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
              marginBottom: '24px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Healthcare Services Catalog ({filteredServices.length} Services)
              </h2>
              <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
                Add new specialized healthcare departments, edit clinical protocols, or delete obsolete services.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAddService}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                borderRadius: '10px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(13, 71, 161, 0.2)',
              }}
            >
              <Plus size={16} />
              <span>Add New Service</span>
            </button>
          </div>

          {/* Search Input (Categories bar removed per user request) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '20px',
            }}
          >
            <div
              style={{
                maxWidth: '460px',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 14px',
                borderRadius: '10px',
                border: '1.5px solid #CBD5E1',
                backgroundColor: '#F8FAFC',
              }}
            >
              <Search size={16} color="#64748B" />
              <input
                type="text"
                placeholder="Search services by title or description..."
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  width: '100%',
                  fontSize: '13px',
                }}
              />
              {serviceSearch && (
                <button
                  type="button"
                  onClick={() => setServiceSearch('')}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: '#94A3B8',
                    padding: 0,
                    display: 'flex',
                  }}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {/* Services Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {filteredServices.map((service) => {
              const IconComponent = SERVICE_ICONS[service.iconName] || Stethoscope;
              return (
                <div
                  key={service.id}
                  style={{
                    borderRadius: '14px',
                    border: '1.5px solid #E2E8F0',
                    padding: '20px',
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div>
                    {/* Top Row: Icon + Badge */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                      <div
                        style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '10px',
                          backgroundColor: service.bgColor || '#EBF3FF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <IconComponent size={22} color={service.color || '#0D47A1'} />
                      </div>
                      {(service.highlight || service.badge) && (
                        <span
                          style={{
                            backgroundColor: '#F1F5F9',
                            color: '#0D47A1',
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: '6px',
                            border: '1px solid #E2E8F0',
                          }}
                        >
                          {service.highlight || service.badge}
                        </span>
                      )}
                    </div>

                    <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: '0 0 8px' }}>
                      {service.name}
                    </h3>
                    <p style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.5, margin: '0 0 14px' }}>
                      {service.description}
                    </p>

                    {/* Features list */}
                    {service.features && service.features.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                        {service.features.map((feat, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#334155' }}>
                            <Check size={13} color="#16A34A" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTop: '1px solid #F1F5F9',
                      paddingTop: '12px',
                      marginTop: '8px',
                    }}
                  >
                    <span style={{ fontSize: '11px', color: '#94A3B8' }}>ID: {service.id}</span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenEditService(service)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: '1px solid #CBD5E1',
                          backgroundColor: '#FFFFFF',
                          color: '#0D47A1',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <Edit size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteServiceDialog({ open: true, service })}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: '1px solid #FCA5A5',
                          backgroundColor: '#FEF2F2',
                          color: '#DC2626',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <Trash2 size={13} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: DOCTORS DIRECTORY (ADD & DELETE)                                    */}
      {/* ========================================================================= */}
      {activeTab === 'doctors' && (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          }}
        >
          {/* Header Controls */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
              marginBottom: '24px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Public Doctors Directory ({filteredDoctors.length} Specialists)
              </h2>
              <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
                Add new consultant physicians, edit consultation fees, or remove profiles from the public website.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAddDoctor}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                borderRadius: '10px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(13, 71, 161, 0.2)',
              }}
            >
              <Plus size={16} />
              <span>Add New Doctor</span>
            </button>
          </div>

          {/* Search & Specialty Filter */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '20px',
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                flex: '1',
                minWidth: '240px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 14px',
                borderRadius: '10px',
                border: '1.5px solid #CBD5E1',
                backgroundColor: '#F8FAFC',
              }}
            >
              <Search size={16} color="#64748B" />
              <input
                type="text"
                placeholder="Search doctors by name or specialty..."
                value={doctorSearch}
                onChange={(e) => setDoctorSearch(e.target.value)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  width: '100%',
                  fontSize: '13px',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
              {['All', 'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Ophthalmology', 'Dermatology'].map(
                (spec) => (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => setDoctorSpecialtyFilter(spec)}
                    style={{
                      padding: '7px 14px',
                      borderRadius: '8px',
                      border: '1px solid',
                      borderColor: doctorSpecialtyFilter === spec ? '#0D47A1' : '#E2E8F0',
                      backgroundColor: doctorSpecialtyFilter === spec ? '#EBF3FF' : '#FFFFFF',
                      color: doctorSpecialtyFilter === spec ? '#0D47A1' : '#64748B',
                      fontSize: '12px',
                      fontWeight: doctorSpecialtyFilter === spec ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {spec}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Doctors Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                style={{
                  borderRadius: '14px',
                  border: '1.5px solid #E2E8F0',
                  padding: '20px',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                }}
              >
                <div>
                  {/* Doctor Profile Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                    <img
                      src={doc.image}
                      alt={doc.name}
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid #E2E8F0',
                      }}
                      onError={(e) => {
                        e.target.src = '/hero-doctor.jpg';
                      }}
                    />
                    <div>
                      <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: '0 0 2px' }}>
                        {doc.name}
                      </h3>
                      <div style={{ fontSize: '12px', color: '#0D47A1', fontWeight: 700 }}>{doc.specialty}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{doc.qualifications}</div>
                    </div>
                  </div>

                  {/* Info Meta Grid */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '8px',
                      backgroundColor: '#F8FAFC',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      marginBottom: '14px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '10px', color: '#64748B' }}>Experience</div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#1E293B' }}>{doc.experience}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10px', color: '#64748B' }}>Consult Fee</div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#16A34A' }}>{doc.fee}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10px', color: '#64748B' }}>Rating</div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#D97706' }}>
                        ★ {doc.rating} ({doc.reviewsCount || 0})
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10px', color: '#64748B' }}>Next Slot</div>
                      <div style={{ fontSize: '11px', fontWeight: 600, color: '#0D47A1' }}>
                        {doc.nextAvailable || 'Today'}
                      </div>
                    </div>
                  </div>

                  <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.5, margin: '0 0 14px' }}>
                    {doc.hospital || 'Inocare Central Healthcare Pavilion'}
                  </p>
                </div>

                {/* Actions */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '1px solid #F1F5F9',
                    paddingTop: '12px',
                  }}
                >
                  <span style={{ fontSize: '11px', color: '#94A3B8' }}>ID: {doc.id}</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handleOpenEditDoctor(doc)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#0D47A1',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Edit size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteDoctorDialog({ open: true, doctor: doc })}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: '1px solid #FCA5A5',
                        backgroundColor: '#FEF2F2',
                        color: '#DC2626',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Trash2 size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: CONTACT US CHANNELS & CONTENT MANAGER                              */}
      {/* ========================================================================= */}
      {activeTab === 'contact' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '24px' }}>
          {/* Left Column: Form */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Contact Page Cards & Channels
                </h2>
                <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0' }}>
                  Manage the 4 public contact desk cards, phone numbers, email, and campus address.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetContact}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  color: '#64748B',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={13} />
                <span>Reset Defaults</span>
              </button>
            </div>

            <form onSubmit={handleSaveContact} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* 1. Channel 1: Emergency Helpline */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  padding: '16px',
                  border: '1.5px solid #FCA5A5',
                  boxShadow: '0 2px 4px rgba(220, 38, 38, 0.04)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <PhoneCall size={16} color="#DC2626" />
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#991B1B' }}>
                    Card 1: Emergency Trauma Channel
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Channel Title
                      </label>
                      <input
                        type="text"
                        value={contactForm.emergencyTitle}
                        onChange={(e) => setContactForm({ ...contactForm, emergencyTitle: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 600 }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Helpline Phone Number / Detail *
                      </label>
                      <input
                        type="text"
                        value={contactForm.emergencyDetail}
                        onChange={(e) => setContactForm({ ...contactForm, emergencyDetail: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #FCA5A5', fontSize: '13px', fontWeight: 700, color: '#DC2626' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Channel Description
                    </label>
                    <textarea
                      rows={2}
                      value={contactForm.emergencyDesc}
                      onChange={(e) => setContactForm({ ...contactForm, emergencyDesc: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                    />
                  </div>
                </div>
              </div>

              {/* 3. Channel 2: Doctor Appointments Desk */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  padding: '16px',
                  border: '1.5px solid #BFDBFE',
                  boxShadow: '0 2px 4px rgba(13, 71, 161, 0.04)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#EBF3FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Calendar size={16} color="#0D47A1" />
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#0D47A1' }}>
                    Card 2: Doctor Appointments Desk
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Channel Title
                      </label>
                      <input
                        type="text"
                        value={contactForm.appointmentTitle}
                        onChange={(e) => setContactForm({ ...contactForm, appointmentTitle: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 600 }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Booking Phone Number / Detail *
                      </label>
                      <input
                        type="text"
                        value={contactForm.appointmentDetail}
                        onChange={(e) => setContactForm({ ...contactForm, appointmentDetail: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #BFDBFE', fontSize: '13px', fontWeight: 700, color: '#0D47A1' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Channel Description
                    </label>
                    <textarea
                      rows={2}
                      value={contactForm.appointmentDesc}
                      onChange={(e) => setContactForm({ ...contactForm, appointmentDesc: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                    />
                  </div>
                </div>
              </div>

              {/* 4. Channel 3: Medical Support & Records */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  padding: '16px',
                  border: '1.5px solid #BBF7D0',
                  boxShadow: '0 2px 4px rgba(67, 160, 71, 0.04)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#E8F5E9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mail size={16} color="#16A34A" />
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#166534' }}>
                    Card 3: Medical Support & Records
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Channel Title
                      </label>
                      <input
                        type="text"
                        value={contactForm.supportTitle}
                        onChange={(e) => setContactForm({ ...contactForm, supportTitle: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 600 }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Support Email Address *
                      </label>
                      <input
                        type="text"
                        value={contactForm.supportDetail}
                        onChange={(e) => setContactForm({ ...contactForm, supportDetail: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #BBF7D0', fontSize: '13px', fontWeight: 700, color: '#16A34A' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Channel Description
                    </label>
                    <textarea
                      rows={2}
                      value={contactForm.supportDesc}
                      onChange={(e) => setContactForm({ ...contactForm, supportDesc: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                    />
                  </div>
                </div>
              </div>

              {/* 5. Channel 4: Central Hospital Campus */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  padding: '16px',
                  border: '1.5px solid #99F6E4',
                  boxShadow: '0 2px 4px rgba(0, 191, 165, 0.04)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#E0F2F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MapPin size={16} color="#00BFA5" />
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#0F766E' }}>
                    Card 4: Central Hospital Campus
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Channel Title
                      </label>
                      <input
                        type="text"
                        value={contactForm.campusTitle}
                        onChange={(e) => setContactForm({ ...contactForm, campusTitle: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 600 }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                        Campus Address / Detail *
                      </label>
                      <input
                        type="text"
                        value={contactForm.campusDetail}
                        onChange={(e) => setContactForm({ ...contactForm, campusDetail: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #99F6E4', fontSize: '13px', fontWeight: 700, color: '#0D9488' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                      Channel Description
                    </label>
                    <textarea
                      rows={2}
                      value={contactForm.campusDesc}
                      onChange={(e) => setContactForm({ ...contactForm, campusDesc: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 24px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 100%)',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(13, 71, 161, 0.25)',
                  }}
                >
                  <Save size={16} />
                  <span>Save Contact Page Changes</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Real-time Live Preview */}
          <div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E2E8F0',
                padding: '24px',
                position: 'sticky',
                top: '20px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Eye size={18} color="#0D47A1" />
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Real-time Contact Cards Preview
                </h3>
              </div>

              {/* 4 Mini Cards Preview */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {/* Mini Card 1 */}
                <div style={{ backgroundColor: '#FFFFFF', borderRadius: '10px', border: '1px solid #E2E8F0', padding: '12px' }}>
                  <div style={{ width: '26px', height: '26px', borderRadius: '6px', backgroundColor: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                    <PhoneCall size={13} color="#DC2626" />
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>
                    {contactForm.emergencyTitle}
                  </div>
                  <div style={{ fontSize: '9px', color: '#64748B', lineHeight: 1.4, marginBottom: '8px' }}>
                    {contactForm.emergencyDesc}
                  </div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#DC2626', backgroundColor: '#FEF2F2', padding: '3px 6px', borderRadius: '4px', textAlign: 'center' }}>
                    {contactForm.emergencyDetail}
                  </div>
                </div>

                {/* Mini Card 2 */}
                <div style={{ backgroundColor: '#FFFFFF', borderRadius: '10px', border: '1px solid #E2E8F0', padding: '12px' }}>
                  <div style={{ width: '26px', height: '26px', borderRadius: '6px', backgroundColor: '#EBF3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                    <Calendar size={13} color="#0D47A1" />
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>
                    {contactForm.appointmentTitle}
                  </div>
                  <div style={{ fontSize: '9px', color: '#64748B', lineHeight: 1.4, marginBottom: '8px' }}>
                    {contactForm.appointmentDesc}
                  </div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#0D47A1', backgroundColor: '#EBF3FF', padding: '3px 6px', borderRadius: '4px', textAlign: 'center' }}>
                    {contactForm.appointmentDetail}
                  </div>
                </div>

                {/* Mini Card 3 */}
                <div style={{ backgroundColor: '#FFFFFF', borderRadius: '10px', border: '1px solid #E2E8F0', padding: '12px' }}>
                  <div style={{ width: '26px', height: '26px', borderRadius: '6px', backgroundColor: '#E8F5E9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                    <Mail size={13} color="#16A34A" />
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>
                    {contactForm.supportTitle}
                  </div>
                  <div style={{ fontSize: '9px', color: '#64748B', lineHeight: 1.4, marginBottom: '8px' }}>
                    {contactForm.supportDesc}
                  </div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#16A34A', backgroundColor: '#F0FDF4', padding: '3px 6px', borderRadius: '4px', textAlign: 'center', wordBreak: 'break-all' }}>
                    {contactForm.supportDetail}
                  </div>
                </div>

                {/* Mini Card 4 */}
                <div style={{ backgroundColor: '#FFFFFF', borderRadius: '10px', border: '1px solid #E2E8F0', padding: '12px' }}>
                  <div style={{ width: '26px', height: '26px', borderRadius: '6px', backgroundColor: '#E0F2F1', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                    <MapPin size={13} color="#00BFA5" />
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>
                    {contactForm.campusTitle}
                  </div>
                  <div style={{ fontSize: '9px', color: '#64748B', lineHeight: 1.4, marginBottom: '8px' }}>
                    {contactForm.campusDesc}
                  </div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#0D9488', backgroundColor: '#F0FDFA', padding: '3px 6px', borderRadius: '4px', textAlign: 'center' }}>
                    {contactForm.campusDetail}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: ADD / EDIT LEADERSHIP MEMBER                                      */}
      {/* ========================================================================= */}
      <AdminModal
        isOpen={leaderModalOpen}
        onClose={() => setLeaderModalOpen(false)}
        title={editingLeader ? 'Edit Leadership Member' : 'Add New Leadership Member'}
        subtitle="Manage senior clinical leadership profile shown on About Us page"
        maxWidth="540px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setLeaderModalOpen(false)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveLeader}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {editingLeader ? 'Save Changes' : 'Add to Team'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveLeader} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Full Name *
            </label>
            <input
              type="text"
              required
              value={leaderForm.name}
              onChange={(e) => setLeaderForm({ ...leaderForm, name: e.target.value })}
              placeholder="e.g. Dr. Arthur Pendelton"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Role / Title *
              </label>
              <input
                type="text"
                required
                value={leaderForm.role}
                onChange={(e) => setLeaderForm({ ...leaderForm, role: e.target.value })}
                placeholder="Chief Medical Officer"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Specialty *
              </label>
              <input
                type="text"
                required
                value={leaderForm.specialty}
                onChange={(e) => setLeaderForm({ ...leaderForm, specialty: e.target.value })}
                placeholder="Internal Medicine"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Experience
              </label>
              <input
                type="text"
                value={leaderForm.experience}
                onChange={(e) => setLeaderForm({ ...leaderForm, experience: e.target.value })}
                placeholder="20+ Years Experience"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Qualifications
              </label>
              <input
                type="text"
                value={leaderForm.qualifications}
                onChange={(e) => setLeaderForm({ ...leaderForm, qualifications: e.target.value })}
                placeholder="MD, FRCP, Harvard Fellow"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Photo URL / Image Preset
            </label>
            <input
              type="text"
              value={leaderForm.image}
              onChange={(e) => setLeaderForm({ ...leaderForm, image: e.target.value })}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', marginBottom: '6px' }}
            />
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {DOCTOR_IMAGE_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLeaderForm({ ...leaderForm, image: preset.url })}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: leaderForm.image === preset.url ? '#EBF3FF' : '#F8FAFC',
                    color: leaderForm.image === preset.url ? '#0D47A1' : '#64748B',
                    fontSize: '11px',
                    cursor: 'pointer',
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Biography Summary
            </label>
            <textarea
              rows={3}
              value={leaderForm.bio}
              onChange={(e) => setLeaderForm({ ...leaderForm, bio: e.target.value })}
              placeholder="Overview of clinical background and contributions..."
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
            />
          </div>
        </form>
      </AdminModal>

      {/* CONFIRM DELETE LEADERSHIP MEMBER */}
      <ConfirmDialog
        isOpen={deleteLeaderDialog.open}
        onClose={() => setDeleteLeaderDialog({ open: false, leader: null })}
        onConfirm={handleConfirmDeleteLeader}
        title="Remove Leadership Member?"
        message={`Are you sure you want to delete ${deleteLeaderDialog.leader?.name} from the medical leadership council? This will immediately remove their card from the public About Us page.`}
        confirmText="Yes, Delete Member"
        type="danger"
      />

      {/* ADD / EDIT MILESTONE MODAL */}
      <AdminModal
        isOpen={milestoneModalOpen}
        onClose={() => setMilestoneModalOpen(false)}
        title={editingMilestone ? 'Edit Growth Milestone' : 'Add New Growth Milestone'}
        subtitle="Manage timeline cards shown under Our Milestones of Growth on About Us"
        maxWidth="500px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setMilestoneModalOpen(false)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveMilestone}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {editingMilestone ? 'Save Milestone' : 'Add Milestone'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveMilestone} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Year *
              </label>
              <input
                type="text"
                required
                value={milestoneForm.year}
                onChange={(e) => setMilestoneForm({ ...milestoneForm, year: e.target.value })}
                placeholder="e.g. 2026"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Milestone Title *
              </label>
              <input
                type="text"
                required
                value={milestoneForm.title}
                onChange={(e) => setMilestoneForm({ ...milestoneForm, title: e.target.value })}
                placeholder="e.g. Inocare 360 Ecosystem Unified"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={milestoneForm.description}
              onChange={(e) => setMilestoneForm({ ...milestoneForm, description: e.target.value })}
              placeholder="Brief summary of this growth milestone..."
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
            />
          </div>
        </form>
      </AdminModal>

      {/* ========================================================================= */}
      {/* MODAL 2: ADD / EDIT SERVICE                                               */}
      {/* ========================================================================= */}
      <AdminModal
        isOpen={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        title={editingService ? 'Edit Medical Service' : 'Add New Medical Service'}
        subtitle="Manage healthcare department offerings shown on Services and Home pages"
        maxWidth="560px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setServiceModalOpen(false)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveService}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {editingService ? 'Save Service' : 'Add Service'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveService} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Service Name *
            </label>
            <input
              type="text"
              required
              value={serviceForm.name}
              onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
              placeholder="e.g. Cardiology & Heart Center"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Service Highlight / Tag (e.g. In-person & HD Video, 24/7 Rapid Ambulance, NABL Certified Labs)
            </label>
            <input
              type="text"
              value={serviceForm.highlight}
              onChange={(e) => setServiceForm({ ...serviceForm, highlight: e.target.value })}
              placeholder="e.g. In-person & HD Video"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={serviceForm.description}
              onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
              placeholder="Clinical overview and patient benefits of this department..."
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Clinical Features (comma separated)
            </label>
            <input
              type="text"
              value={serviceForm.features}
              onChange={(e) => setServiceForm({ ...serviceForm, features: e.target.value })}
              placeholder="e.g. 24/7 ICU, ECG Monitoring, Non-invasive tests"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Service Icon
              </label>
              <select
                value={serviceForm.iconName}
                onChange={(e) => setServiceForm({ ...serviceForm, iconName: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF' }}
              >
                {Object.keys(SERVICE_ICONS).map((iconKey) => (
                  <option key={iconKey} value={iconKey}>
                    {iconKey}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Accent Color Theme
              </label>
              <select
                value={serviceForm.color}
                onChange={(e) => {
                  const color = e.target.value;
                  const bgMap = {
                    '#0D47A1': '#EBF3FF',
                    '#2ea843': '#e8f5f1',
                    '#0089a7': '#e3f7f2',
                    '#c95f08': '#fff7ed',
                    '#e53935': '#fef2f2',
                  };
                  setServiceForm({ ...serviceForm, color, bgColor: bgMap[color] || '#EBF3FF' });
                }}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF' }}
              >
                <option value="#0D47A1">Medical Blue</option>
                <option value="#2ea843">Emerald Green</option>
                <option value="#0089a7">Clinical Teal</option>
                <option value="#c95f08">Warm Amber</option>
                <option value="#e53935">Emergency Red</option>
              </select>
            </div>
          </div>
        </form>
      </AdminModal>

      {/* CONFIRM DELETE SERVICE */}
      <ConfirmDialog
        isOpen={deleteServiceDialog.open}
        onClose={() => setDeleteServiceDialog({ open: false, service: null })}
        onConfirm={handleConfirmDeleteService}
        title="Delete Medical Service?"
        message={`Are you sure you want to delete "${deleteServiceDialog.service?.name}"? It will immediately disappear from the public website services catalog and booking selection.`}
        confirmText="Yes, Delete Service"
        type="danger"
      />

      {/* ========================================================================= */}
      {/* MODAL 3: ADD / EDIT DOCTOR                                                */}
      {/* ========================================================================= */}
      <AdminModal
        isOpen={doctorModalOpen}
        onClose={() => setDoctorModalOpen(false)}
        title={editingDoctor ? 'Edit Doctor Profile' : 'Add New Specialist Doctor'}
        subtitle="Manage public doctor credentials, consultation fees, and appointment availability"
        maxWidth="600px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDoctorModalOpen(false)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveDoctor}
              style={{
                padding: '9px 18px',
                borderRadius: '8px',
                backgroundColor: '#0D47A1',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {editingDoctor ? 'Save Changes' : 'Add Doctor'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveDoctor} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Full Name *
              </label>
              <input
                type="text"
                required
                value={doctorForm.name}
                onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                placeholder="e.g. Dr. Sarah Jenkins, MD"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Specialty *
              </label>
              <select
                value={doctorForm.specialty}
                onChange={(e) => setDoctorForm({ ...doctorForm, specialty: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              >
                <option value="Cardiology">Cardiology</option>
                <option value="Neurology">Neurology</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Ophthalmology">Ophthalmology</option>
                <option value="Dermatology">Dermatology</option>
                <option value="General Medicine">General Medicine</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Qualifications
              </label>
              <input
                type="text"
                value={doctorForm.qualifications}
                onChange={(e) => setDoctorForm({ ...doctorForm, qualifications: e.target.value })}
                placeholder="MD, FACC"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Experience
              </label>
              <input
                type="text"
                value={doctorForm.experience}
                onChange={(e) => setDoctorForm({ ...doctorForm, experience: e.target.value })}
                placeholder="14+ Years"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Consult Fee
              </label>
              <input
                type="text"
                value={doctorForm.fee}
                onChange={(e) => setDoctorForm({ ...doctorForm, fee: e.target.value })}
                placeholder="$120.00"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Hospital / Clinic Pavilion
              </label>
              <input
                type="text"
                value={doctorForm.hospital}
                onChange={(e) => setDoctorForm({ ...doctorForm, hospital: e.target.value })}
                placeholder="Inocare Central Pavilion"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Next Available Slot
              </label>
              <input
                type="text"
                value={doctorForm.nextAvailable}
                onChange={(e) => setDoctorForm({ ...doctorForm, nextAvailable: e.target.value })}
                placeholder="Today, 02:30 PM"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Photo URL / Image Preset
            </label>
            <input
              type="text"
              value={doctorForm.image}
              onChange={(e) => setDoctorForm({ ...doctorForm, image: e.target.value })}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', marginBottom: '6px' }}
            />
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {DOCTOR_IMAGE_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setDoctorForm({ ...doctorForm, image: preset.url })}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: doctorForm.image === preset.url ? '#EBF3FF' : '#F8FAFC',
                    color: doctorForm.image === preset.url ? '#0D47A1' : '#64748B',
                    fontSize: '11px',
                    cursor: 'pointer',
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </form>
      </AdminModal>

      {/* CONFIRM DELETE DOCTOR */}
      <ConfirmDialog
        isOpen={deleteDoctorDialog.open}
        onClose={() => setDeleteDoctorDialog({ open: false, doctor: null })}
        onConfirm={handleConfirmDeleteDoctor}
        title="Remove Specialist Doctor?"
        message={`Are you sure you want to remove ${deleteDoctorDialog.doctor?.name} from the public directory? This will remove their profile and booking availability from the website.`}
        confirmText="Yes, Delete Doctor"
        type="danger"
      />
    </div>
  );
}
