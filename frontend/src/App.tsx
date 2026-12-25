import { MotionConfig } from 'framer-motion';
import AppRouter from '@/routes/AppRouter';
import { AuthProvider } from '@/store/AuthContext';
import { FlightWebSocketProvider } from '@/store/FlightWebSocketContext';
import { NotificationProvider } from '@/store/NotificationContext';
import { AuditLogProvider } from '@/store/AuditLogContext';

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <AuthProvider>
        <FlightWebSocketProvider>
          <NotificationProvider>
            <AuditLogProvider>
              <AppRouter />
            </AuditLogProvider>
          </NotificationProvider>
        </FlightWebSocketProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
