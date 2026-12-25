export type AircraftStatus = 'ACTIVE' | 'BOARDING' | 'IN FLIGHT' | 'MAINTENANCE';

export interface AircraftDto {
  id: number | string;
  registration: string;
  airline: string;
  model: string;
  capacity: number;
  assignedGate: string;
  currentFlight: string;
  status: AircraftStatus;
  imageUrl: string;
}

export type StaffRole = 'AIRLINE_STAFF' | 'GATE_AGENT' | 'OPS_LEAD' | 'ADMIN';
export type StaffDutyStatus = 'ON DUTY' | 'OFF DUTY' | 'SUSPENDED';

export interface StaffMemberDto {
  id: number | string;
  employeeId: string;
  name: string;
  email: string;
  role: StaffRole;
  assignment: string;
  shift: 'Alpha (06–14)' | 'Bravo (14–22)' | 'Night (22–06)' | string;
  status: StaffDutyStatus;
}

export interface SystemSettingsDto {
  alertBannerActive: boolean;
  alertBannerText: string;
  t1Capacity: number;
  t2Capacity: number;
  t3Capacity: number;
  baTokenMask: string;
  lhTokenMask: string;
  aodbLastSync: string;
  baggageLastPoll: string;
}
