export interface BookingRecord {
  id: number;
  pnr: string;
  userEmail?: string;
  passengerName: string;
  lastName: string;
  flightNumber: string;
  originCode: string;
  destinationCode: string;
  departureDate: string;
  departureTime: string;
  gateCode: string;
  cabinClass: string;
  seatNumber: string;
  boardingZone: string;
  status: string;
  bagCount: number;
}

export interface BoardingPassRecord {
  pnr: string;
  passengerName: string;
  flightNumber: string;
  originCode: string;
  destinationCode: string;
  departureDate: string;
  departureTime: string;
  boardingTime: string;
  gateCode: string;
  seatNumber: string;
  cabinClass: string;
  boardingZone: string;
  status: string;
  qrPayload: string;
}
