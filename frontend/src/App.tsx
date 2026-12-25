import { MotionConfig } from 'framer-motion';
import AppRouter from '@/routes/AppRouter';
import { NotificationProvider } from '@/store/NotificationContext';
import { AuditLogProvider } from '@/store/AuditLogContext';

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <NotificationProvider>
        <AuditLogProvider>
          <AppRouter />
        </AuditLogProvider>
      </NotificationProvider>
    </MotionConfig>
  );
}
