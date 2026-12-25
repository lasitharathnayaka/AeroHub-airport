import axiosClient, { type ApiEnvelope } from '@/api/axiosClient';
import type { BoardingPassRecord } from '@/types/booking';

export const boardingPassApi = {
  async getByPnr(pnr: string): Promise<BoardingPassRecord> {
    const { data } = await axiosClient.get<ApiEnvelope<BoardingPassRecord>>(
      `/api/boarding-pass/${encodeURIComponent(pnr)}`
    );
    return data.data;
  },
};
