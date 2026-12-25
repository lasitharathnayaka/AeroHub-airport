import axiosClient, { type ApiEnvelope } from '@/api/axiosClient';
import type { BaggageTrackDto } from '@/types/baggage';

export const baggageApi = {
  async myBags(email?: string): Promise<BaggageTrackDto[]> {
    const { data } = await axiosClient.get<ApiEnvelope<BaggageTrackDto[]>>('/api/baggage/my', {
      params: email ? { email } : undefined,
    });
    return data.data;
  },

  async track(tagOrPnr: string): Promise<BaggageTrackDto> {
    const { data } = await axiosClient.get<ApiEnvelope<BaggageTrackDto>>(
      `/api/baggage/${encodeURIComponent(tagOrPnr)}`
    );
    return data.data;
  },

  async advanceStage(tagOrPnr: string): Promise<BaggageTrackDto> {
    const { data } = await axiosClient.post<ApiEnvelope<BaggageTrackDto>>(
      `/api/baggage/${encodeURIComponent(tagOrPnr)}/advance`
    );
    return data.data;
  },

  async issueBagTag(payload: {
    pnr: string;
    passengerName: string;
    flightNumber: string;
    weightKg?: number;
  }): Promise<BaggageTrackDto> {
    const { data } = await axiosClient.post<ApiEnvelope<BaggageTrackDto>>(
      '/api/staff/baggage',
      payload
    );
    return data.data;
  },
};
