import { MotionConfig } from 'framer-motion';
import AppRouter from '@/routes/AppRouter';
import { NotificationProvider } from '@/store/NotificationContext';

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <NotificationProvider>
        <AppRouter />
      </NotificationProvider>
    </MotionConfig>
  );
}
