import axiosClient, { type ApiEnvelope } from '@/api/axiosClient';
import type { BookingRecord } from '@/types/booking';

export const bookingApi = {
  async lookup(pnr: string, lastName?: string): Promise<BookingRecord> {
    const { data } = await axiosClient.get<ApiEnvelope<BookingRecord>>('/api/bookings/lookup', {
      params: { pnr, lastName },
    });
    return data.data;
  },

  async myTrips(email?: string): Promise<BookingRecord[]> {
    const { data } = await axiosClient.get<ApiEnvelope<BookingRecord[]>>('/api/bookings/my-trips', {
      params: email ? { email } : undefined,
    });
    return data.data;
  },

  async getOccupiedSeats(flightNumber: string): Promise<string[]> {
    const { data } = await axiosClient.get<ApiEnvelope<string[]>>('/api/bookings/occupied-seats', {
      params: { flightNumber },
    });
    return data.data;
  },

  async checkIn(pnr: string, seatNumber: string, cabinClass?: string): Promise<BookingRecord> {
    const { data } = await axiosClient.post<ApiEnvelope<BookingRecord>>(
      `/api/bookings/${encodeURIComponent(pnr)}/checkin`,
      { seatNumber, cabinClass }
    );
    return data.data;
  },

  async bookAndCheckIn(payload: {
    flightNumber: string;
    passengerName: string;
    userEmail?: string;
    seatNumber: string;
    cabinClass?: string;
  }): Promise<BookingRecord> {
    const { data } = await axiosClient.post<ApiEnvelope<BookingRecord>>('/api/bookings', payload);
    return data.data;
  },
};
