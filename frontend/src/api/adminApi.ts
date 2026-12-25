import axiosClient, { type ApiEnvelope } from '@/api/axiosClient';
import type { AircraftDto, StaffMemberDto, SystemSettingsDto } from '@/types/admin';
import type { AuditEvent } from '@/store/AuditLogContext';

export const adminApi = {
  // ---- Aircraft Fleet ----
  async listAircraft(): Promise<AircraftDto[]> {
    const { data } = await axiosClient.get<ApiEnvelope<AircraftDto[]>>('/api/admin/aircraft');
    return data.data;
  },

  async createAircraft(
    payload: Omit<AircraftDto, 'id'> & { destination?: string; departureTime?: string }
  ): Promise<AircraftDto> {
    const { data } = await axiosClient.post<ApiEnvelope<AircraftDto>>('/api/admin/aircraft', payload);
    return data.data;
  },

  async updateAircraft(
    id: number | string,
    payload: Omit<AircraftDto, 'id'> & { destination?: string; departureTime?: string }
  ): Promise<AircraftDto> {
    const { data } = await axiosClient.put<ApiEnvelope<AircraftDto>>(
      `/api/admin/aircraft/${id}`,
      payload
    );
    return data.data;
  },

  async deleteAircraft(id: number | string): Promise<void> {
    await axiosClient.delete(`/api/admin/aircraft/${id}`);
  },

  // ---- Staff Directory ----
  async listStaff(): Promise<StaffMemberDto[]> {
    const { data } = await axiosClient.get<ApiEnvelope<StaffMemberDto[]>>('/api/admin/staff');
    return data.data;
  },

  async createStaff(payload: Omit<StaffMemberDto, 'id'> & { password?: string }): Promise<StaffMemberDto> {
    const { data } = await axiosClient.post<ApiEnvelope<StaffMemberDto>>('/api/admin/staff', payload);
    return data.data;
  },

  async updateStaff(
    id: number | string,
    payload: Omit<StaffMemberDto, 'id'> & { password?: string }
  ): Promise<StaffMemberDto> {
    const { data } = await axiosClient.put<ApiEnvelope<StaffMemberDto>>(
      `/api/admin/staff/${id}`,
      payload
    );
    return data.data;
  },

  async toggleStaffDuty(id: number | string): Promise<StaffMemberDto> {
    const { data } = await axiosClient.patch<ApiEnvelope<StaffMemberDto>>(
      `/api/admin/staff/${id}/toggle-duty`
    );
    return data.data;
  },

  async deleteStaff(id: number | string): Promise<void> {
    await axiosClient.delete(`/api/admin/staff/${id}`);
  },

  // ---- Audit Logs & Settings ----
  async listAuditLogs(): Promise<AuditEvent[]> {
    const { data } = await axiosClient.get<ApiEnvelope<AuditEvent[]>>('/api/admin/audit-logs');
    return data.data;
  },

  async createAuditLog(payload: {
    action: string;
    resource: string;
    status?: string;
    actor?: string;
    ip?: string;
  }): Promise<AuditEvent> {
    const { data } = await axiosClient.post<ApiEnvelope<AuditEvent>>('/api/admin/audit-logs', payload);
    return data.data;
  },

  async getSettings(): Promise<SystemSettingsDto> {
    const { data } = await axiosClient.get<ApiEnvelope<SystemSettingsDto>>('/api/admin/settings');
    return data.data;
  },

  async toggleAlertBanner(): Promise<SystemSettingsDto> {
    const { data } = await axiosClient.post<ApiEnvelope<SystemSettingsDto>>(
      '/api/admin/settings/alert-banner/toggle'
    );
    return data.data;
  },

  async updateCapacities(payload: {
    t1: number;
    t2: number;
    t3: number;
  }): Promise<SystemSettingsDto> {
    const { data } = await axiosClient.put<ApiEnvelope<SystemSettingsDto>>(
      '/api/admin/settings/capacities',
      payload
    );
    return data.data;
  },

  async rotatePartnerToken(partnerId: 'ba' | 'lh'): Promise<SystemSettingsDto> {
    const { data } = await axiosClient.post<ApiEnvelope<SystemSettingsDto>>(
      `/api/admin/settings/tokens/${partnerId}/rotate`
    );
    return data.data;
  },

  async triggerCron(jobKey: 'aodb' | 'baggage'): Promise<SystemSettingsDto> {
    const { data } = await axiosClient.post<ApiEnvelope<SystemSettingsDto>>(
      `/api/admin/settings/cron/${jobKey}/run`
    );
    return data.data;
  },
};
