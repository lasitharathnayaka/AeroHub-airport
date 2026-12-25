import axiosClient, { type ApiEnvelope } from '@/api/axiosClient';
import type { GateBlockDto, UpsertGateBlockPayload } from '@/types/gate';

export const gateApi = {
  async getTimeline(): Promise<GateBlockDto[]> {
    const { data } = await axiosClient.get<ApiEnvelope<GateBlockDto[]>>('/api/gates/timeline');
    return data.data;
  },

  async createBlock(payload: UpsertGateBlockPayload): Promise<GateBlockDto> {
    const { data } = await axiosClient.post<ApiEnvelope<GateBlockDto>>('/api/gates/assignments', payload);
    return data.data;
  },

  async updateBlock(id: number | string, payload: UpsertGateBlockPayload): Promise<GateBlockDto> {
    const { data } = await axiosClient.put<ApiEnvelope<GateBlockDto>>(
      `/api/gates/assignments/${id}`,
      payload
    );
    return data.data;
  },

  async deleteBlock(id: number | string): Promise<void> {
    await axiosClient.delete(`/api/gates/assignments/${id}`);
  },

  async autoResolve(): Promise<GateBlockDto[]> {
    const { data } = await axiosClient.post<ApiEnvelope<GateBlockDto[]>>('/api/gates/auto-resolve');
    return data.data;
  },
};
