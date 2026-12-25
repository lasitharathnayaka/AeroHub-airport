export type FlightStatus = 'BOARDING' | 'ON_TIME' | 'DELAYED' | 'CANCELLED' | 'DEPARTED';

export type TerminalId = 'Terminal A' | 'Terminal B' | 'Terminal E';

export interface AircraftSpecs {
  model: string;
  fullName: string;
  range: string;
  cruise: string;
  capacity: string;
  turnaround: string;
  stageImage: string;
  highlights: {
    exterior: {
      title: string;
      description: string;
    };
    avionics: {
      title: string;
      description: string;
    };
    propulsion: {
      title: string;
      description: string;
    };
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
  aircraft: AircraftSpecs;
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
