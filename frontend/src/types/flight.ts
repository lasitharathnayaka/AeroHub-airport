export type FlightStatus = 'ON_TIME' | 'BOARDING' | 'DELAYED' | 'CANCELLED' | 'DEPARTED';
export type TerminalId = 'Terminal A' | 'Terminal B' | 'Terminal E';

export interface AircraftHighlight {
  title: string;
  description: string;
}

export interface AircraftSpec {
  model: string;
  fullName: string;
  range: string;
  cruise: string;
  capacity: string;
  turnaround: string;
  stageImage?: string;
  highlights: {
    exterior: AircraftHighlight;
    avionics: AircraftHighlight;
    propulsion: AircraftHighlight;
  };
}

export interface FlightRecord {
  id: string;
  flightNumber: string;
  airline: string;
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  aircraftShort: string;
  aircraft: AircraftSpec;
  terminal: TerminalId;
  gate: string;
  stand: string;
  departureTime: string;
  countdownSeconds: number | null;
  status: FlightStatus;
  boardingNote: string;
  securityZone: string;
  securityWaitMinutes: number;
  securityStatus: 'Optimal' | 'Moderate' | 'Busy';
  loungeName: string;
  loungeCapacityPercent: number;
  loungeWalkMinutes: number;
}

export interface ApiFlightDto {
  id: number;
  flightNumber: string;
  airline: string;
  origin: string;
  destination: string;
  routeCode: string;
  direction: 'DEPARTURE' | 'ARRIVAL' | string;
  stdTime: string;
  etdTime: string;
  terminal: string;
  gateCode: string;
  counterRange: string;
  status: string;
  aircraftModel: string;
  turnaroundStage: number;
  loadPct: number;
  subscribedPassengers: number;
  opsNote?: string;
}

export interface UpdateFlightDispatchPayload {
  status?: string;
  etdTime?: string;
  gateCode?: string;
  counterRange?: string;
  opsNote?: string;
}
