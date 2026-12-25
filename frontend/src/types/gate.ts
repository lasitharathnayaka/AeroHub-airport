export type GateBlockTone = 'onTime' | 'delay' | 'scheduled';

export interface GateBlockDto {
  id: number | string;
  gate: string;
  label: string;
  startHour: number;
  endHour: number;
  tone: GateBlockTone;
}

export interface UpsertGateBlockPayload {
  gate: string;
  label: string;
  startHour: number;
  endHour: number;
  tone: GateBlockTone;
}
