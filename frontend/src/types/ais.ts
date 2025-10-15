export interface Vessel {
  mmsi: string;
  name: string;
  latitude: number;
  longitude: number;
  course: number;
  speed: number;
  heading: number;
  timestamp: string;
  shipType?: string;
  callsign?: string;
  imo?: string;
  destination?: string;
  length?: number;
  width?: number;
}

export interface VesselFilter {
  shipType?: string;
  name?: string;
  minLength?: number;
  maxLength?: number;
  minSpeed?: number;
  maxSpeed?: number;
}

export interface ShipType {
  id: string;
  name: string;
  code: number;
}

