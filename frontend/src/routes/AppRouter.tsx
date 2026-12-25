import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LandingPage from '@/pages/public/LandingPage';
import LiveFlightBoardPage from '@/pages/public/LiveFlightBoardPage';
import LiveFlightsPage from '@/pages/public/LiveFlightsPage';
import FlightDetailPage from '@/pages/public/FlightDetailPage';
import CheckInSeatMapPage from '@/pages/passenger/CheckInSeatMapPage';
import BoardingPassPage from '@/pages/passenger/BoardingPassPage';
import MyTripsAlertsPage from '@/pages/passenger/MyTripsAlertsPage';
import TerminalMapPage from '@/pages/public/TerminalMapPage';
import BaggageTrackerPage from '@/pages/public/BaggageTrackerPage';
import AuthPage from '@/pages/public/AuthPage';
import StaffOverviewPage from '@/pages/staff/StaffOverviewPage';
import StaffDashboardPage from '@/pages/staff/StaffDashboardPage';
import StaffManifestPage from '@/pages/staff/StaffManifestPage';
import StaffNotificationsPage from '@/pages/staff/StaffNotificationsPage';
import AdminControlCenterPage from '@/pages/admin/AdminControlCenterPage';
import AdminFleetPage from '@/pages/admin/AdminFleetPage';
import AdminStaffPage from '@/pages/admin/AdminStaffPage';
import AdminAuditSettingsPage from '@/pages/admin/AdminAuditSettingsPage';
import ProtectedRoute from '@/routes/ProtectedRoute';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Only Home and Sign In are accessible without authentication */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />

        {/* Authenticated Passenger & Flight Portal Routes */}
        <Route
          path="/live-flights"
          element={
            <ProtectedRoute>
              <LiveFlightsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/departures"
          element={
            <ProtectedRoute>
              <LiveFlightBoardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/flights/:flightId"
          element={
            <ProtectedRoute>
              <FlightDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkin"
          element={
            <ProtectedRoute>
              <CheckInSeatMapPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/boarding-pass"
          element={
            <ProtectedRoute>
              <BoardingPassPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips"
          element={
            <ProtectedRoute>
              <MyTripsAlertsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/terminal-map"
          element={
            <ProtectedRoute>
              <TerminalMapPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/baggage"
          element={
            <ProtectedRoute>
              <BaggageTrackerPage />
            </ProtectedRoute>
          }
        />

        {/* Airline Staff Portal Routes */}
        <Route
          path="/staff"
          element={
            <ProtectedRoute allowedRoles={['AIRLINE_STAFF', 'GATE_AGENT', 'OPS_LEAD', 'ADMIN']}>
              <StaffOverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/flights"
          element={
            <ProtectedRoute allowedRoles={['AIRLINE_STAFF', 'GATE_AGENT', 'OPS_LEAD', 'ADMIN']}>
              <StaffDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/notifications"
          element={
            <ProtectedRoute allowedRoles={['AIRLINE_STAFF', 'GATE_AGENT', 'OPS_LEAD', 'ADMIN']}>
              <StaffNotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/manifest"
          element={
            <ProtectedRoute allowedRoles={['AIRLINE_STAFF', 'GATE_AGENT', 'OPS_LEAD', 'ADMIN']}>
              <StaffManifestPage />
            </ProtectedRoute>
          }
        />
        <Route path="/staff/counters" element={<Navigate to="/staff/manifest" replace />} />

        {/* Airport Admin Portal Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminControlCenterPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/fleet"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminFleetPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/staff"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminStaffPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/audit"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminAuditSettingsPage />
            </ProtectedRoute>
          }
        />

        <Route path="/flights" element={<Navigate to="/departures" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
