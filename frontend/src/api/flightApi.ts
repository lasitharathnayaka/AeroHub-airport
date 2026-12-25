import axiosClient, { type ApiEnvelope } from '@/api/axiosClient';
import type { ApiFlightDto, UpdateFlightDispatchPayload } from '@/types/flight';

export const flightApi = {
  async list(direction?: string): Promise<ApiFlightDto[]> {
    const { data } = await axiosClient.get<ApiEnvelope<ApiFlightDto[]>>('/api/flights', {
      params: direction ? { direction } : undefined,
    });
    return data.data;
  },

  async getById(flightId: string): Promise<ApiFlightDto> {
    const { data } = await axiosClient.get<ApiEnvelope<ApiFlightDto>>(
      `/api/flights/${encodeURIComponent(flightId)}`
    );
    return data.data;
  },

  async updateDispatch(flightId: string, payload: UpdateFlightDispatchPayload): Promise<ApiFlightDto> {
    const { data } = await axiosClient.patch<ApiEnvelope<ApiFlightDto>>(
      `/api/staff/flights/${encodeURIComponent(flightId)}/dispatch`,
      payload
    );
    return data.data;
  },

  async updateCounterGate(
    flightId: string,
    payload: { gateCode: string; counterRange: string }
  ): Promise<ApiFlightDto> {
    const { data } = await axiosClient.patch<ApiEnvelope<ApiFlightDto>>(
      `/api/staff/flights/${encodeURIComponent(flightId)}/counter-gate`,
      payload
    );
    return data.data;
  },

  async advanceTurnaround(flightId: string): Promise<ApiFlightDto> {
    const { data } = await axiosClient.post<ApiEnvelope<ApiFlightDto>>(
      `/api/staff/flights/${encodeURIComponent(flightId)}/turnaround/advance`
    );
    return data.data;
  },
};
