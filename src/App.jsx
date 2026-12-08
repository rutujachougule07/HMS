import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { LanguageProvider } from './context/LanguageContext';
import { AdminProvider } from './admin/context/AdminContext';
import { HospitalProvider } from './hospital/context/HospitalContext';
import { DoctorProvider } from './doctor/context/DoctorContext';
import { LabProvider } from './lab/context/LabContext';
import { PharmacyProvider } from './pharmacy/context/PharmacyContext';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './admin/layouts/AdminLayout';
import HospitalLayout from './hospital/layouts/HospitalLayout';
import DoctorLayout from './doctor/layouts/DoctorLayout';
import LabLayout from './lab/layouts/LabLayout';
import PharmacyLayout from './pharmacy/layouts/PharmacyLayout';

// Pharmacy Management Pages (/pharmacy/*)
import PharmacyDashboard from './pharmacy/pages/PharmacyDashboard';
import PharmacyRegistration from './pharmacy/pages/PharmacyRegistration';
import PharmacyProfile from './pharmacy/pages/PharmacyProfile';
import MedicineManagement from './pharmacy/pages/MedicineManagement';
import InventoryManagement from './pharmacy/pages/InventoryManagement';
import ExpiryManagement from './pharmacy/pages/ExpiryManagement';
import OrderManagement from './pharmacy/pages/OrderManagement';
import PrescriptionVerification from './pharmacy/pages/PrescriptionVerification';
import BillingManagement from './pharmacy/pages/BillingManagement';
import PharmacyReports from './pharmacy/pages/PharmacyReports';

// Lab Management Pages (/lab/*)
import LabDashboard from './lab/pages/LabDashboard';
import LabProfile from './lab/pages/LabProfile';
import TestManagement from './lab/pages/TestManagement';
import TestPricing from './lab/pages/TestPricing';
import TestBookings from './lab/pages/TestBookings';
import SampleCollection from './lab/pages/SampleCollection';
import TestProcessing from './lab/pages/TestProcessing';
import ReportUpload from './lab/pages/ReportUpload';
import ReportManagement from './lab/pages/ReportManagement';
import PaymentManagementLab from './lab/pages/PaymentManagement';

// Doctor Pages (/doctor/*)
import DoctorRegistration from './doctor/pages/DoctorRegistration';
import DoctorDashboard from './doctor/pages/DoctorDashboard';
import DoctorProfile from './doctor/pages/DoctorProfile';
import ScheduleManagement from './doctor/pages/ScheduleManagement';
import DoctorAppointments from './doctor/pages/DoctorAppointments';
import DoctorPatients from './doctor/pages/DoctorPatients';
import DoctorMedicalHistory from './doctor/pages/DoctorMedicalHistory';
import PrescriptionManagement from './doctor/pages/PrescriptionManagement';
import DoctorReports from './doctor/pages/DoctorReports';
import ConsultationRecords from './doctor/pages/ConsultationRecords';
import DoctorSettings from './doctor/pages/DoctorSettings';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import OurDoctors from './pages/OurDoctors';
import Services from './pages/Services';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';

// Public CMS Dynamic Content Pages
import HealthArticles from './pages/HealthArticles';
import HealthArticleDetail from './pages/HealthArticleDetail';
import HealthBlogs from './pages/HealthBlogs';
import HealthBlogDetail from './pages/HealthBlogDetail';
import Diseases from './pages/Diseases';
import DiseaseDetail from './pages/DiseaseDetail';
import Treatments from './pages/Treatments';
import TreatmentDetail from './pages/TreatmentDetail';
import HealthVideos from './pages/HealthVideos';
import HealthVideoDetail from './pages/HealthVideoDetail';

// Dashboard Pages (User Panel)
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import MedicalRecords from './pages/MedicalRecords';
import Prescriptions from './pages/Prescriptions';
import LabReports from './pages/LabReports';
import Payments from './pages/Payments';
import Notifications from './pages/Notifications';
import Feedback from './pages/Feedback';

// Super Admin Pages (Super Admin Panel at /superadmin)
import AdminDashboard from './admin/pages/AdminDashboard';
import AdminLogin from './admin/pages/AdminLogin';
import AdminPortalLogin from './admin/pages/AdminPortalLogin';
import UserManagement from './admin/pages/UserManagement';
import AdminManagement from './admin/pages/AdminManagement';
import DoctorManagement from './admin/pages/DoctorManagement';
import HospitalManagement from './admin/pages/HospitalManagement';
import PatientManagement from './admin/pages/PatientManagement';
import LabManagement from './admin/pages/LabManagement';
import PharmacyManagement from './admin/pages/PharmacyManagement';
import AppointmentManagement from './admin/pages/AppointmentManagement';
import EmergencyManagement from './admin/pages/EmergencyManagement';
import PaymentManagement from './admin/pages/PaymentManagement';
import ReportsAnalytics from './admin/pages/ReportsAnalytics';
import CmsManagement from './admin/pages/CmsManagement';
import NotificationManagement from './admin/pages/NotificationManagement';
import InquiryManagement from './admin/pages/InquiryManagement';
import RolesPermissions from './admin/pages/RolesPermissions';
import SystemSettings from './admin/pages/SystemSettings';
import WebsiteContentManagement from './admin/pages/WebsiteContentManagement';

// Hospital Admin Pages (/hospital)
import HospitalDashboard from './hospital/pages/HospitalDashboard';
import HospitalProfile from './hospital/pages/HospitalProfile';
import PatientRegistration from './hospital/pages/PatientRegistration';
import PatientManagementHospital from './hospital/pages/PatientManagement';
import AdmissionManagement from './hospital/pages/AdmissionManagement';
import DischargeManagement from './hospital/pages/DischargeManagement';
import BedManagement from './hospital/pages/BedManagement';
import HospitalDoctorManagement from './hospital/pages/HospitalDoctorManagement';
import HospitalStaffManagement from './hospital/pages/HospitalStaffManagement';
import HospitalAppointmentManagement from './hospital/pages/HospitalAppointmentManagement';
import HospitalMedicalRecords from './hospital/pages/HospitalMedicalRecords';
import HospitalBillingManagement from './hospital/pages/HospitalBillingManagement';
import HospitalReports from './hospital/pages/HospitalReports';
import HospitalNotifications from './hospital/pages/HospitalNotifications';
import HospitalSettings from './hospital/pages/HospitalSettings';
import HospitalMyProfile from './hospital/pages/HospitalMyProfile';
import HospitalChangePassword from './hospital/pages/HospitalChangePassword';

// Automatic scroll-to-top on route change with smooth handling
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // If there is an in-page hash (e.g. #doctors), scroll smoothly to that element
    if (hash) {
      const id = hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }

    // On page navigation, disable smooth scroll temporarily so browser doesn't stutter or scroll jankily
    try {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
      const timer = setTimeout(() => {
        document.documentElement.style.scrollBehavior = '';
      }, 60);
      return () => clearTimeout(timer);
    } catch {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function RoleSessionGuard({ children }) {
  const { isAuthenticated, user } = useAuth();
  const { pathname } = useLocation();

  if (!isAuthenticated || !user) return children;
  const isLoginRoute =
    pathname === '/admin' ||
    pathname.endsWith('/login') ||
    pathname === '/login';
  if (pathname === '/' || isLoginRoute) return children;

  const roleRoutes = {
    patient: { path: '/dashboard', home: '/dashboard' },
    doctor: { path: '/doctor', home: '/doctor/dashboard' },
    hospital: { path: '/hospital', home: '/hospital/dashboard' },
    hospital_admin: { path: '/hospital', home: '/hospital/dashboard' },
    lab: { path: '/lab', home: '/lab/dashboard' },
    lab_admin: { path: '/lab', home: '/lab/dashboard' },
    pharmacy: { path: '/pharmacy', home: '/pharmacy/dashboard' },
    pharmacy_admin: { path: '/pharmacy', home: '/pharmacy/dashboard' },
    admin: { path: '/admin', home: '/admin/dashboard' },
    superadmin: { path: '/superadmin', home: '/superadmin/dashboard' },
    super_admin: { path: '/superadmin', home: '/superadmin/dashboard' },
  };
  const route = roleRoutes[user.role] || roleRoutes.patient;
  const isOnOwnPortal =
    pathname === route.path ||
    pathname.startsWith(`${route.path}/`);

  if (!isOnOwnPortal) return <Navigate to={route.home} replace />;
  return children;
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <DataProvider>
          <AdminProvider>
            <HospitalProvider>
              <DoctorProvider>
                <LabProvider>
                  <PharmacyProvider>
                    <BrowserRouter>
                  <ScrollToTop />
                  <RoleSessionGuard>
                  <Routes>
                  {/* 1. Public Layout Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/doctors" element={<OurDoctors />} />
                    <Route path="/services" element={<Services />} />
                    <Route path="/contact" element={<Contact />} />

                    {/* Dynamic CMS Healthcare Library Pages */}
                    <Route path="/health-articles" element={<HealthArticles />} />
                    <Route path="/health-articles/:slug" element={<HealthArticleDetail />} />
                    <Route path="/health-blogs" element={<HealthBlogs />} />
                    <Route path="/health-blogs/:slug" element={<HealthBlogDetail />} />
                    <Route path="/diseases" element={<Diseases />} />
                    <Route path="/diseases/:slug" element={<DiseaseDetail />} />
                    <Route path="/treatments" element={<Treatments />} />
                    <Route path="/treatments/:slug" element={<TreatmentDetail />} />
                    <Route path="/health-videos" element={<HealthVideos />} />
                    <Route path="/health-videos/:slug" element={<HealthVideoDetail />} />
                  </Route>

                  {/* 2. User Authentication Pages */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />

                  {/* 3. Protected User Dashboard Layout Routes */}
                  <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="doctors" element={<Doctors />} />
                    <Route path="appointments" element={<Appointments />} />
                    <Route path="records" element={<MedicalRecords />} />
                    <Route path="prescriptions" element={<Prescriptions />} />
                    <Route path="lab-reports" element={<LabReports />} />
                    <Route path="payments" element={<Payments />} />
                    <Route path="notifications" element={<Notifications />} />
                    <Route path="feedback" element={<Feedback />} />
                  </Route>

                  {/* 4. Admin & Super Admin Portal Authentication */}
                  <Route path="/admin" element={<AdminPortalLogin />} />
                  <Route path="/admin/login" element={<AdminPortalLogin />} />
                  <Route path="/superadmin/login" element={<AdminLogin />} />

                  {/* 5. Protected Admin Console Routes (/admin/*) */}
                  <Route element={<AdminLayout />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<UserManagement />} />
                    <Route path="/admin/admin-management" element={<AdminManagement />} />
                    <Route path="/admin/doctors" element={<DoctorManagement />} />
                    <Route path="/admin/hospitals" element={<HospitalManagement />} />
                    <Route path="/admin/patients" element={<PatientManagement />} />
                    <Route path="/admin/labs" element={<LabManagement />} />
                    <Route path="/admin/pharmacies" element={<PharmacyManagement />} />
                    <Route path="/admin/appointments" element={<AppointmentManagement />} />
                    <Route path="/admin/emergency" element={<EmergencyManagement />} />
                    <Route path="/admin/emergency-management" element={<Navigate to="/admin/emergency" replace />} />
                    <Route path="/admin/payments" element={<PaymentManagement />} />
                    <Route path="/admin/reports" element={<ReportsAnalytics />} />
                    <Route path="/admin/website-content" element={<WebsiteContentManagement />} />
                    <Route path="/admin/cms" element={<CmsManagement />} />
                    <Route path="/admin/inquiries" element={<InquiryManagement />} />
                    <Route path="/admin/notifications" element={<NotificationManagement />} />
                    <Route path="/admin/roles" element={<Navigate to="/admin/roles-permissions" replace />} />
                    <Route path="/admin/roles-permissions" element={<RolesPermissions />} />
                    <Route path="/admin/settings" element={<SystemSettings />} />
                  </Route>

                  {/* 6. Protected Super Admin Console Routes (/superadmin/*) */}
                  <Route path="/superadmin" element={<AdminLayout />}>
                    <Route index element={<Navigate to="/superadmin/dashboard" replace />} />
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="users" element={<UserManagement />} />
                    <Route path="admin-management" element={<AdminManagement />} />
                    <Route path="doctors" element={<DoctorManagement />} />
                    <Route path="hospitals" element={<HospitalManagement />} />
                    <Route path="patients" element={<PatientManagement />} />
                    <Route path="labs" element={<LabManagement />} />
                    <Route path="pharmacies" element={<PharmacyManagement />} />
                    <Route path="appointments" element={<AppointmentManagement />} />
                    <Route path="emergency" element={<EmergencyManagement />} />
                    <Route path="emergency-management" element={<Navigate to="/superadmin/emergency" replace />} />
                    <Route path="payments" element={<PaymentManagement />} />
                    <Route path="reports" element={<ReportsAnalytics />} />
                    <Route path="website-content" element={<WebsiteContentManagement />} />
                    <Route path="cms" element={<CmsManagement />} />
                    <Route path="inquiries" element={<InquiryManagement />} />
                    <Route path="notifications" element={<NotificationManagement />} />
                    <Route path="roles" element={<Navigate to="/superadmin/roles-permissions" replace />} />
                    <Route path="roles-permissions" element={<RolesPermissions />} />
                    <Route path="settings" element={<SystemSettings />} />
                  </Route>

                  {/* 7. Hospital Admin Authentication (Redirects to Unified 5-Role Login & Registration) */}
                  <Route path="/hospital/login" element={<Navigate to="/login?role=hospital" replace />} />
                  <Route path="/hospital/register" element={<Navigate to="/register?role=hospital" replace />} />
                  <Route path="/hospital-admin/login" element={<Navigate to="/login?role=hospital" replace />} />

                  {/* 7. Protected Hospital Admin Console Routes (/hospital/*) */}
                  <Route path="/hospital" element={<HospitalLayout />}>
                    <Route index element={<Navigate to="/hospital/dashboard" replace />} />
                    <Route path="dashboard" element={<HospitalDashboard />} />
                    <Route path="profile" element={<HospitalProfile />} />
                    <Route path="patient-registration" element={<PatientRegistration />} />
                    <Route path="patients" element={<PatientManagementHospital />} />
                    <Route path="admissions" element={<AdmissionManagement />} />
                    <Route path="discharges" element={<DischargeManagement />} />
                    <Route path="beds" element={<BedManagement />} />
                    <Route path="doctors" element={<HospitalDoctorManagement />} />
                    <Route path="staff" element={<HospitalStaffManagement />} />
                    <Route path="appointments" element={<HospitalAppointmentManagement />} />
                    <Route path="medical-records" element={<HospitalMedicalRecords />} />
                    <Route path="billing" element={<HospitalBillingManagement />} />
                    <Route path="reports" element={<HospitalReports />} />
                    <Route path="notifications" element={<HospitalNotifications />} />
                    <Route path="settings" element={<HospitalSettings />} />
                    <Route path="my-profile" element={<HospitalMyProfile />} />
                    <Route path="change-password" element={<HospitalChangePassword />} />
                  </Route>

                  {/* Redirection alias for /hospital-admin/* */}
                  <Route path="/hospital-admin" element={<Navigate to="/hospital" replace />} />
                  <Route path="/hospital-admin/*" element={<Navigate to="/hospital" replace />} />

                  {/* 8. Doctor Portal Routes (/doctor/* and /doctor/register) */}
                  <Route path="/doctor/register" element={<DoctorRegistration />} />
                  <Route path="/doctor" element={<DoctorLayout />}>
                    <Route index element={<Navigate to="/doctor/dashboard" replace />} />
                    <Route path="dashboard" element={<DoctorDashboard />} />
                    <Route path="profile" element={<DoctorProfile />} />
                    <Route path="schedule" element={<ScheduleManagement />} />
                    <Route path="appointments" element={<DoctorAppointments />} />
                    <Route path="patients" element={<DoctorPatients />} />
                    <Route path="medical-history" element={<DoctorMedicalHistory />} />
                    <Route path="prescriptions" element={<PrescriptionManagement />} />
                    <Route path="reports" element={<Navigate to="/doctor/medical-history" replace />} />
                    <Route path="consultations" element={<ConsultationRecords />} />
                    <Route path="settings" element={<DoctorSettings />} />
                  </Route>

                  {/* 9. Dedicated Diagnostic Laboratory Portal Routes (/lab/*) */}
                  <Route path="/lab/login" element={<Navigate to="/login?role=lab" replace />} />
                  <Route path="/lab" element={<LabLayout />}>
                    <Route index element={<Navigate to="/lab/dashboard" replace />} />
                    <Route path="dashboard" element={<LabDashboard />} />
                    <Route path="registration" element={<Navigate to="/lab/profile" replace />} />
                    <Route path="profile" element={<LabProfile />} />
                    <Route path="tests" element={<TestManagement />} />
                    <Route path="pricing" element={<TestPricing />} />
                    <Route path="bookings" element={<TestBookings />} />
                    <Route path="samples" element={<SampleCollection />} />
                    <Route path="processing" element={<TestProcessing />} />
                    <Route path="report-upload" element={<ReportUpload />} />
                    <Route path="reports" element={<ReportManagement />} />
                    <Route path="payments" element={<PaymentManagementLab />} />
                  </Route>

                  {/* 10. Dedicated Medical Stores & Pharmacy Management Portal Routes (/pharmacy/*) */}
                  <Route path="/pharmacy/login" element={<Navigate to="/login?role=pharmacy" replace />} />
                  <Route path="/pharmacy" element={<PharmacyLayout />}>
                    <Route index element={<Navigate to="/pharmacy/dashboard" replace />} />
                    <Route path="dashboard" element={<PharmacyDashboard />} />
                    <Route path="registration" element={<Navigate to="/pharmacy/profile" replace />} />
                    <Route path="profile" element={<PharmacyProfile />} />
                    <Route path="medicines" element={<MedicineManagement />} />
                    <Route path="inventory" element={<InventoryManagement />} />
                    <Route path="expiry" element={<ExpiryManagement />} />
                    <Route path="orders" element={<OrderManagement />} />
                    <Route path="prescriptions" element={<PrescriptionVerification />} />
                    <Route path="billing" element={<BillingManagement />} />
                    <Route path="reports" element={<PharmacyReports />} />
                  </Route>

                  {/* Fallback to Home */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                  </RoleSessionGuard>
              </BrowserRouter>
              </PharmacyProvider>
            </LabProvider>
          </DoctorProvider>
          </HospitalProvider>
        </AdminProvider>
      </DataProvider>
    </AuthProvider>
  </LanguageProvider>
);
}
