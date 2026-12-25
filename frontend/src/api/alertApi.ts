import axiosClient, { type ApiEnvelope } from '@/api/axiosClient';

export interface BackendAlertDto {
  id: number;
  title: string;
  message: string;
  category: 'gate' | 'delay' | 'boarding' | 'baggage';
  flightCode?: string;
  time: string;
}

export const alertApi = {
  async list(): Promise<BackendAlertDto[]> {
    const { data } = await axiosClient.get<ApiEnvelope<BackendAlertDto[]>>('/api/alerts');
    return data.data;
  },

  async broadcast(payload: {
    title: string;
    message: string;
    category: string;
    flightCode?: string;
  }): Promise<BackendAlertDto> {
    const { data } = await axiosClient.post<ApiEnvelope<BackendAlertDto>>(
      '/api/staff/alerts/broadcast',
      payload
    );
    return data.data;
  },

  async dismiss(id: number | string): Promise<void> {
    if (typeof id === 'number' || /^\d+$/.test(String(id))) {
      await axiosClient.delete(`/api/alerts/${id}`);
    }
  },

  async clearAll(): Promise<void> {
    await axiosClient.delete('/api/alerts');
  },

  async savePreferences(payload: {
    channelTab: string;
    gate: boolean;
    delay: boolean;
    boarding: boolean;
    baggage: boolean;
  }): Promise<void> {
    await axiosClient.put('/api/alerts/preferences', payload);
  },
};
