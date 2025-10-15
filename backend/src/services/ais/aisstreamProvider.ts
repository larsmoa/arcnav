import axios from 'axios';
import { AISProvider } from './aisProvider';
import { BoundingBox, Vessel, VesselDetails } from '../../types/ais';

export class AISStreamProvider implements AISProvider {
  private readonly apiKey: string;
  private readonly baseUrl = 'https://api.aisstream.io/v0';
  
  constructor() {
    this.apiKey = process.env.AISSTREAM_API_KEY || '';
    if (!this.apiKey) {
      console.warn('AISStream API key not configured. Set AISSTREAM_API_KEY environment variable.');
    }
  }
  
  getName(): string {
    return 'AISStream';
  }
  
  async getVesselsInBounds(_bounds: BoundingBox): Promise<Vessel[]> {
    if (!this.apiKey) {
      console.log('AISStream not configured, returning empty vessel list');
      return [];
    }
    
    try {
      // NOTE: AISStream primarily uses WebSocket for real-time data
      // The REST API endpoints may not be available for querying vessels by bounds
      // For now, we'll return empty data and log a helpful message
      // TODO: Implement WebSocket client for real-time AIS data streaming
      
      console.warn('AISStream REST API for vessel queries not available.');
      console.warn('AISStream requires WebSocket connection for real-time vessel data.');
      console.warn('Returning empty vessel list. To get real data, implement WebSocket client.');
      console.warn('See: https://aisstream.io/documentation for WebSocket implementation guide.');
      
      return [];
      
      // Keeping REST API code for reference when/if endpoints become available:
      // const response = await axios.get(`${this.baseUrl}/vessels`, {
      //   headers: {
      //     'Authorization': `Bearer ${this.apiKey}`,
      //   },
      //   params: {
      //     min_lat: bounds.south,
      //     max_lat: bounds.north,
      //     min_lon: bounds.west,
      //     max_lon: bounds.east,
      //   },
      //   timeout: 10000,
      // });
      // return this.transformResponse(response.data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('AISStream API Error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          url: error.config?.url,
        });
      }
      // Return empty list instead of throwing to allow graceful degradation
      console.warn('Returning empty vessel list due to API error');
      return [];
    }
  }
  
  async getVesselDetails(mmsi: string): Promise<VesselDetails> {
    if (!this.apiKey) {
      throw new Error('AISStream not configured - cannot fetch vessel details');
    }
    
    try {
      const response = await axios.get(`${this.baseUrl}/vessels/${mmsi}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
        timeout: 10000,
      });
      
      return this.transformVesselDetails(response.data);
    } catch (error) {
      console.error('Failed to fetch vessel details from AISStream:', error);
      throw new Error(`Vessel details not available for MMSI: ${mmsi}`);
    }
  }
  
  // Kept for future WebSocket implementation - currently commented out to avoid unused code warnings
  /*
  private transformResponse(data: unknown): Vessel[] {
    if (!data || typeof data !== 'object') {
      return [];
    }
    
    // AISStream returns array of vessel position reports
    const vessels = (data as { vessels?: unknown[] }).vessels || [];
    
    if (!Array.isArray(vessels)) {
      return [];
    }
    
    return vessels.map((v: unknown) => {
      const vessel = v as {
        mmsi?: number | string;
        name?: string;
        latitude?: number;
        longitude?: number;
        course?: number;
        speed?: number;
        heading?: number;
        timestamp?: string;
        ship_type?: number;
        callsign?: string;
        imo?: number | string;
        destination?: string;
        eta?: string;
        draught?: number;
        dimension_a?: number;  // Distance to bow
        dimension_b?: number;  // Distance to stern
        dimension_c?: number;  // Distance to port
        dimension_d?: number;  // Distance to starboard
      };
      
      const result: Vessel = {
        mmsi: String(vessel.mmsi || ''),
        name: vessel.name || `Vessel ${vessel.mmsi}`,
        latitude: vessel.latitude || 0,
        longitude: vessel.longitude || 0,
        course: vessel.course || 0,
        speed: vessel.speed || 0,
        heading: vessel.heading || vessel.course || 0,
        timestamp: vessel.timestamp || new Date().toISOString(),
      };
      
      // Add optional properties only if they exist
      const shipType = this.mapShipType(vessel.ship_type);
      if (shipType) result.shipType = shipType;
      if (vessel.callsign) result.callsign = vessel.callsign;
      if (vessel.imo) result.imo = String(vessel.imo);
      if (vessel.destination) result.destination = vessel.destination;
      if (vessel.eta) result.eta = vessel.eta;
      if (vessel.draught !== undefined) result.draught = vessel.draught;
      
      // Calculate length from dimensions if available
      if (vessel.dimension_a !== undefined && vessel.dimension_b !== undefined) {
        result.length = vessel.dimension_a + vessel.dimension_b;
      }
      
      // Calculate width from dimensions if available
      if (vessel.dimension_c !== undefined && vessel.dimension_d !== undefined) {
        result.width = vessel.dimension_c + vessel.dimension_d;
      }
      
      return result;
    });
  }
  */
  
  private transformVesselDetails(data: unknown): VesselDetails {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid vessel details response');
    }
    
    const vessel = data as {
      mmsi?: number | string;
      name?: string;
      latitude?: number;
      longitude?: number;
      course?: number;
      speed?: number;
      heading?: number;
      timestamp?: string;
      ship_type?: number;
      callsign?: string;
      imo?: number | string;
      destination?: string;
      flag?: string;
      year_built?: number;
      gross_tonnage?: number;
      dwt?: number;
    };
    
    const result: VesselDetails = {
      mmsi: String(vessel.mmsi || ''),
      name: vessel.name || `Vessel ${vessel.mmsi}`,
      latitude: vessel.latitude || 0,
      longitude: vessel.longitude || 0,
      course: vessel.course || 0,
      speed: vessel.speed || 0,
      heading: vessel.heading || vessel.course || 0,
      timestamp: vessel.timestamp || new Date().toISOString(),
    };
    
    // Add optional properties
    const shipType = this.mapShipType(vessel.ship_type);
    if (shipType) result.shipType = shipType;
    if (vessel.callsign) result.callsign = vessel.callsign;
    if (vessel.imo) result.imo = String(vessel.imo);
    if (vessel.destination) result.destination = vessel.destination;
    if (vessel.flag) result.flag = vessel.flag;
    if (vessel.year_built) result.yearBuilt = vessel.year_built;
    if (vessel.gross_tonnage) result.grossTonnage = vessel.gross_tonnage;
    if (vessel.dwt) result.dwt = vessel.dwt;
    
    return result;
  }
  
  private mapShipType(typeCode?: number): string | undefined {
    if (!typeCode) return undefined;
    
    // AIS ship type codes (standard international codes)
    const typeMap: Record<number, string> = {
      30: 'fishing',
      31: 'fishing',
      32: 'fishing',
      33: 'fishing',
      34: 'fishing',
      35: 'military',
      36: 'sailing',
      37: 'pleasure',
      50: 'pilot',
      51: 'search_rescue',
      52: 'tugboat',
      53: 'port_tender',
      54: 'anti_pollution',
      55: 'law_enforcement',
      58: 'medical',
      60: 'passenger',
      61: 'passenger',
      62: 'passenger',
      63: 'passenger',
      64: 'passenger',
      65: 'passenger',
      66: 'passenger',
      67: 'passenger',
      68: 'passenger',
      69: 'passenger',
      70: 'cargo',
      71: 'cargo',
      72: 'cargo',
      73: 'cargo',
      74: 'cargo',
      75: 'cargo',
      76: 'cargo',
      77: 'cargo',
      78: 'cargo',
      79: 'cargo',
      80: 'tanker',
      81: 'tanker',
      82: 'tanker',
      83: 'tanker',
      84: 'tanker',
      85: 'tanker',
      86: 'tanker',
      87: 'tanker',
      88: 'tanker',
      89: 'tanker',
    };
    
    return typeMap[typeCode] || 'other';
  }
}

