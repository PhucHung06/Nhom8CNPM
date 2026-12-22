import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import MainLayout from './layouts/MainLayout';
import AdminTabsLayout from './components/AdminTabsLayout';
import DashboardPage from './pages/DashboardPage';
import ApartmentsPage from './pages/ApartmentsPage';
import HouseholdsPage from './pages/HouseholdsPage';
import ResidentsPage from './pages/ResidentsPage';
import AdminUsersPage from './pages/AdminUsersPage';
import ResidentHomePage from './pages/ResidentHomePage';
import FeesPage from './pages/FeesPage';
import ContributionsPage from './pages/ContributionsPage';
import UtilitiesPage from './pages/UtilitiesPage';
import BillingCyclesPage from './pages/BillingCyclesPage';
import InvoicesPage from './pages/InvoicesPage';
import TransactionsPage from './pages/TransactionsPage';
import PaymentReturnPage from './pages/PaymentReturnPage';
import ParkingPage from './pages/ParkingPage';
import ComplaintsPage from './pages/ComplaintsPage';
import NotificationsPage from './pages/NotificationsPage';
import AuditLogsPage from './pages/AuditLogsPage';
import SystemSettingsPage from './pages/SystemSettingsPage';

const RESIDENT_TABS = [
  { label: 'Căn hộ', path: '/apartments' },
  { label: 'Hộ gia đình', path: '/households' },
  { label: 'Nhân khẩu', path: '/residents' },
];

const BILLING_TABS = [
  { label: 'Hóa đơn', path: '/invoices' },
  { label: 'Đợt thu', path: '/billing-cycles' },
  { label: 'Biểu phí', path: '/fees' },
  { label: 'Đóng góp', path: '/contributions' },
  { label: 'Giao dịch VNPAY', path: '/transactions' },
];

const COMM_TABS = [
  { label: 'Thông báo', path: '/notifications' },
  { label: 'Khiếu nại', path: '/complaints' },
];

const SYSTEM_TABS = [
  { label: 'Tài khoản', path: '/admin/users' },
  { label: 'Cấu hình', path: '/admin/settings' },
  { label: 'Nhật ký', path: '/admin/audit-logs' },
];

function PrivateRoute({ children }) {
  const token = localStorage.getItem('accessToken');
  return token ? children : <Navigate to="/login" replace />;
}

function RoleRoute({ allowedRoles, children }) {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (!user.role) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'ADMIN' ? '/dashboard' : '/resident/home'} replace />;
  }
  return children;
}

function DefaultHomeRedirect() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return <Navigate to={user.role === 'ADMIN' ? '/dashboard' : '/resident/home'} replace />;
}

function ComplaintsRoute() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user.role === 'ADMIN') {
    return (
      <AdminTabsLayout title="Thông báo & Khiếu nại" tabs={COMM_TABS}>
        <ComplaintsPage embedded />
      </AdminTabsLayout>
    );
  }
  return <ComplaintsPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/payment/vnpay-return" element={<PaymentReturnPage />} />

        <Route
          path="/"
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<DefaultHomeRedirect />} />

          <Route
            path="dashboard"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <DashboardPage />
              </RoleRoute>
            }
          />
          <Route
            path="apartments"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Cư dân & Căn hộ" tabs={RESIDENT_TABS}>
                  <ApartmentsPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="households"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Cư dân & Căn hộ" tabs={RESIDENT_TABS}>
                  <HouseholdsPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="residents"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Cư dân & Căn hộ" tabs={RESIDENT_TABS}>
                  <ResidentsPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="invoices"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Thu phí" tabs={BILLING_TABS}>
                  <InvoicesPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="billing-cycles"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Thu phí" tabs={BILLING_TABS}>
                  <BillingCyclesPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="fees"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Thu phí" tabs={BILLING_TABS}>
                  <FeesPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="contributions"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Thu phí" tabs={BILLING_TABS}>
                  <ContributionsPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="transactions"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Thu phí" tabs={BILLING_TABS}>
                  <TransactionsPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="utilities"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <UtilitiesPage />
              </RoleRoute>
            }
          />
          <Route
            path="parking"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <ParkingPage />
              </RoleRoute>
            }
          />
          <Route
            path="notifications"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Thông báo & Khiếu nại" tabs={COMM_TABS}>
                  <NotificationsPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route path="complaints" element={<ComplaintsRoute />} />
          <Route
            path="admin/users"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Hệ thống" tabs={SYSTEM_TABS}>
                  <AdminUsersPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="admin/settings"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Hệ thống" tabs={SYSTEM_TABS}>
                  <SystemSettingsPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="admin/audit-logs"
            element={
              <RoleRoute allowedRoles={['ADMIN']}>
                <AdminTabsLayout title="Hệ thống" tabs={SYSTEM_TABS}>
                  <AuditLogsPage />
                </AdminTabsLayout>
              </RoleRoute>
            }
          />
          <Route
            path="resident/home"
            element={
              <RoleRoute allowedRoles={['RESIDENT', 'ADMIN']}>
                <ResidentHomePage />
              </RoleRoute>
            }
          />
        </Route>

        <Route path="*" element={<DefaultHomeRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
