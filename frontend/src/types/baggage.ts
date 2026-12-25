export interface BaggageCheckpointDto {
  stageOrder: number;
  title: string;
  timestampLabel: string;
  location: string;
  state: 'done' | 'active' | 'pending' | string;
}

export interface BaggageTrackDto {
  tagNumber: string;
  pnr: string;
  passengerName: string;
  flightNumber: string;
  routeSummary: string;
  aircraftModel: string;
  weightKg: number;
  claimCarousel: string;
  currentStage: number;
  status: string;
  checkpoints: BaggageCheckpointDto[];
}
