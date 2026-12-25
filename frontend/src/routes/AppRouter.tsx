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

// TODO: Wire remaining AeroHub screens as each Stitch AI UI design is implemented
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/live-flights" element={<LiveFlightsPage />} />
        <Route path="/departures" element={<LiveFlightBoardPage />} />
        <Route path="/flights/:flightId" element={<FlightDetailPage />} />
        <Route path="/checkin" element={<CheckInSeatMapPage />} />
        <Route path="/boarding-pass" element={<BoardingPassPage />} />
        <Route path="/trips" element={<MyTripsAlertsPage />} />
        <Route path="/terminal-map" element={<TerminalMapPage />} />
        <Route path="/baggage" element={<BaggageTrackerPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/staff" element={<StaffOverviewPage />} />
        <Route path="/staff/flights" element={<StaffDashboardPage />} />
        <Route path="/staff/notifications" element={<StaffNotificationsPage />} />
        <Route path="/staff/manifest" element={<StaffManifestPage />} />
        <Route path="/staff/counters" element={<Navigate to="/staff/manifest" replace />} />
        <Route path="/admin" element={<AdminControlCenterPage />} />
        <Route path="/admin/fleet" element={<AdminFleetPage />} />
        <Route path="/admin/staff" element={<AdminStaffPage />} />
        <Route path="/admin/audit" element={<AdminAuditSettingsPage />} />
        <Route path="/flights" element={<Navigate to="/departures" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
