import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { flightApi } from '@/api/flightApi';
import { websocketClient } from '@/api/websocketClient';
import type { ApiFlightDto } from '@/types/flight';

interface FlightWebSocketContextValue {
  flights: ApiFlightDto[];
  backendOnline: boolean;
  refreshFlights: () => Promise<void>;
  upsertLocalFlight: (updated: ApiFlightDto) => void;
}

const FlightWebSocketContext = createContext<FlightWebSocketContextValue | null>(null);

export function FlightWebSocketProvider({ children }: { children: ReactNode }) {
  const [flights, setFlights] = useState<ApiFlightDto[]>([]);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);

  const refreshFlights = useCallback(async () => {
    try {
      const list = await flightApi.list();
      setFlights(list);
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  }, []);

  const upsertLocalFlight = useCallback((updated: ApiFlightDto) => {
    setFlights((prev) => {
      const exists = prev.some(
        (f) => f.id === updated.id || f.flightNumber.toLowerCase() === updated.flightNumber.toLowerCase()
      );
      if (!exists) return [updated, ...prev];
      return prev.map((f) =>
        f.id === updated.id || f.flightNumber.toLowerCase() === updated.flightNumber.toLowerCase()
          ? updated
          : f
      );
    });
  }, []);

  useEffect(() => {
    void refreshFlights();
    const unsub = websocketClient.subscribe<ApiFlightDto>('/topic/flights', (incoming) => {
      setBackendOnline(true);
      upsertLocalFlight(incoming);
    });
    return unsub;
  }, [refreshFlights, upsertLocalFlight]);

  const value = useMemo(
    () => ({
      flights,
      backendOnline,
      refreshFlights,
      upsertLocalFlight,
    }),
    [flights, backendOnline, refreshFlights, upsertLocalFlight]
  );

  return (
    <FlightWebSocketContext.Provider value={value}>{children}</FlightWebSocketContext.Provider>
  );
}

export function useFlightStream(): FlightWebSocketContextValue {
  const ctx = useContext(FlightWebSocketContext);
  if (!ctx) {
    throw new Error('useFlightStream must be used within a FlightWebSocketProvider');
  }
  return ctx;
}
