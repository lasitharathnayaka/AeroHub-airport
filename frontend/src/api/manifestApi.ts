import axiosClient, { type ApiEnvelope } from '@/api/axiosClient';
import type { BookingRecord } from '@/types/booking';

export const manifestApi = {
  async getManifest(flightNumber: string): Promise<BookingRecord[]> {
    const { data } = await axiosClient.get<ApiEnvelope<BookingRecord[]>>(
      `/api/staff/manifest/${encodeURIComponent(flightNumber)}`
    );
    return data.data;
  },

  async markBoarded(pnr: string): Promise<BookingRecord> {
    const { data } = await axiosClient.patch<ApiEnvelope<BookingRecord>>(
      `/api/staff/manifest/${encodeURIComponent(pnr)}/board`
    );
    return data.data;
  },

  async reassignSeat(pnr: string, seatNumber: string, cabinClass?: string): Promise<BookingRecord> {
    const { data } = await axiosClient.patch<ApiEnvelope<BookingRecord>>(
      `/api/staff/manifest/${encodeURIComponent(pnr)}/seat`,
      { seatNumber, cabinClass }
    );
    return data.data;
  },

  async upgradePassenger(
    pnr: string,
    newSeatNumber: string,
    newCabinClass: string
  ): Promise<BookingRecord> {
    const { data } = await axiosClient.post<ApiEnvelope<BookingRecord>>(
      `/api/staff/manifest/${encodeURIComponent(pnr)}/upgrade`,
      { newSeatNumber, newCabinClass }
    );
    return data.data;
  },

  async incrementBagCount(pnr: string): Promise<BookingRecord> {
    const { data } = await axiosClient.post<ApiEnvelope<BookingRecord>>(
      `/api/staff/manifest/${encodeURIComponent(pnr)}/bag-tag`
    );
    return data.data;
  },
};
