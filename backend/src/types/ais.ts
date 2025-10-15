export interface BoundingBox {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface Vessel {
  mmsi: string;              // Maritime Mobile Service Identity
  name: string;
  latitude: number;
  longitude: number;
  course: number;            // Direction of travel (0-360°)
  speed: number;             // Speed in knots
  heading: number;           // Direction ship is pointing (0-360°)
  timestamp: string;
  shipType?: string;         // e.g., 'cargo', 'tanker'
  callsign?: string;
  imo?: string;
  destination?: string;
  eta?: string;
  draught?: number;          // Draft in meters
  length?: number;           // Length in meters
  width?: number;            // Width in meters
}

export interface VesselFilter {
  shipType?: string;
  name?: string;
  minLength?: number;
  maxLength?: number;
  minSpeed?: number;
  maxSpeed?: number;
}

export interface VesselDetails extends Vessel {
  flag?: string;
  yearBuilt?: number;
  grossTonnage?: number;
  dwt?: number;
  photos?: string[];
}

export interface CacheEntry {
  vessels: Vessel[];
  timestamp: number;
}

