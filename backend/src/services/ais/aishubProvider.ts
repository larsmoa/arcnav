import axios from 'axios';
import { AISProvider } from './aisProvider';
import { BoundingBox, Vessel, VesselDetails } from '../../types/ais';

export class AISHubProvider implements AISProvider {
  private readonly baseUrl = 'https://data.aishub.net/ws.php';
  private readonly username: string;
  
  constructor() {
    this.username = process.env.AISHUB_USERNAME || '';
    if (!this.username) {
      console.warn('AISHub username not configured. Set AISHUB_USERNAME environment variable.');
    }
  }
  
  getName(): string {
    return 'AISHub';
  }
  
  async getVesselsInBounds(bounds: BoundingBox): Promise<Vessel[]> {
    if (!this.username) {
      throw new Error('AISHub not configured');
    }
    
    const params = {
      username: this.username,
      format: '1',  // JSON format
      output: 'json',
      compress: '0',
      latmin: bounds.south.toString(),
      latmax: bounds.north.toString(),
      lonmin: bounds.west.toString(),
      lonmax: bounds.east.toString(),
    };
    
    try {
      const response = await axios.get(this.baseUrl, { 
        params,
        timeout: 10000 
      });
      
      return this.transformResponse(response.data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('AISHub API Error:', {
          status: error.response?.status,
          data: error.response?.data,
        });
      }
      throw new Error('Failed to fetch AIS data from AISHub');
    }
  }
  
  async getVesselDetails(mmsi: string): Promise<VesselDetails> {
    // AISHub free tier doesn't provide detailed vessel info
    throw new Error(`Vessel details not available in AISHub free tier for MMSI: ${mmsi}`);
  }
  
  private transformResponse(data: unknown): Vessel[] {
    // AISHub returns: [ERROR, [vessel1, vessel2, ...]]
    if (!Array.isArray(data) || data.length < 2) {
      return [];
    }
    
    const error = data[0];
    if (error !== false && error !== 0) {
      console.error('AISHub returned error:', error);
      return [];
    }
    
    const vessels = data[1];
    if (!Array.isArray(vessels)) {
      return [];
    }
    
    return vessels.map((v: unknown) => {
      const vessel = v as {
        MMSI: string;
        NAME?: string;
        LATITUDE: number;
        LONGITUDE: number;
        COG: number;
        SOG: number;
        HEADING: number;
        TIME: string;
        SHIP_TYPE?: number;
        CALLSIGN?: string;
        IMO?: string;
        DESTINATION?: string;
        ETA?: string;
        DRAUGHT?: number;
        LENGTH?: number;
        WIDTH?: number;
      };
      
      const result: Vessel = {
        mmsi: vessel.MMSI,
        name: vessel.NAME || `Vessel ${vessel.MMSI}`,
        latitude: vessel.LATITUDE,
        longitude: vessel.LONGITUDE,
        course: vessel.COG,
        speed: vessel.SOG,
        heading: vessel.HEADING,
        timestamp: vessel.TIME,
      };
      
      // Add optional properties only if they exist
      const shipType = this.mapShipType(vessel.SHIP_TYPE);
      if (shipType) result.shipType = shipType;
      if (vessel.CALLSIGN) result.callsign = vessel.CALLSIGN;
      if (vessel.IMO) result.imo = vessel.IMO;
      if (vessel.DESTINATION) result.destination = vessel.DESTINATION;
      if (vessel.ETA) result.eta = vessel.ETA;
      if (vessel.DRAUGHT !== undefined) result.draught = vessel.DRAUGHT;
      if (vessel.LENGTH !== undefined) result.length = vessel.LENGTH;
      if (vessel.WIDTH !== undefined) result.width = vessel.WIDTH;
      
      return result;
    });
  }
  
  private mapShipType(typeCode?: number): string | undefined {
    if (!typeCode) return undefined;
    
    // AIS ship type codes (simplified mapping)
    const typeMap: Record<number, string> = {
      30: 'fishing',
      35: 'military',
      36: 'sailing',
      37: 'pleasure',
      52: 'tugboat',
      60: 'passenger',
      70: 'cargo',
      80: 'tanker',
    };
    
    // Find closest match (codes are in ranges)
    const matchedCode = Math.floor(typeCode / 10) * 10;
    return typeMap[matchedCode] || 'other';
  }
}

