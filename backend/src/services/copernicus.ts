import axios from 'axios';
import { SatelliteSearchParams, SatelliteImage } from '../types/satellite';

export class CopernicusService {
  private readonly baseUrl = 'https://catalogue.dataspace.copernicus.eu/odata/v1';
  
  async searchImages(params: SatelliteSearchParams): Promise<SatelliteImage[]> {
    try {
      const { bbox, mission = 'sentinel-2' } = params;
      
      // Handle single date or date range
      let startDate: string;
      let endDate: string;
      
      if (params.date) {
        // Single date: search ±3 days
        const dateObj = new Date(params.date);
        const startDateObj = new Date(dateObj);
        startDateObj.setDate(dateObj.getDate() - 3);
        const endDateObj = new Date(dateObj);
        endDateObj.setDate(dateObj.getDate() + 3);
        
        startDate = startDateObj.toISOString().split('T')[0];
        endDate = endDateObj.toISOString().split('T')[0];
      } else {
        // Use provided date range
        startDate = params.startDate || '';
        endDate = params.endDate || '';
      }
      
      // Build the OData query
      const collection = this.getMissionCollection(mission);
      const geometry = `SRID=4326;POLYGON((${bbox[0]} ${bbox[1]},${bbox[2]} ${bbox[1]},${bbox[2]} ${bbox[3]},${bbox[0]} ${bbox[3]},${bbox[0]} ${bbox[1]}))`;
      
      const filter = [
        `Collection/Name eq '${collection}'`,
        `ContentDate/Start ge ${startDate}T00:00:00.000Z`,
        `ContentDate/Start le ${endDate}T23:59:59.999Z`,
        `OData.CSC.Intersects(Footprint=geography'${geometry}')`,
      ];

      const queryParams = new URLSearchParams({
        '$filter': filter.join(' and '),
        '$orderby': 'ContentDate/Start desc',
        '$top': '10',
        '$expand': 'Attributes',
      });

      const response = await axios.get(`${this.baseUrl}/Products?${queryParams.toString()}`);
      
      return this.transformResponse(response.data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Copernicus API Error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          url: error.config?.url,
        });
      } else {
        console.error('Error searching Copernicus images:', error);
      }
      throw new Error('Failed to search satellite images');
    }
  }

  private getMissionCollection(mission: string): string {
    const collections: Record<string, string> = {
      'sentinel-1': 'SENTINEL-1',
      'sentinel-2': 'SENTINEL-2',
      'sentinel-3': 'SENTINEL-3',
    };
    return collections[mission] || 'SENTINEL-2';
  }

  private transformResponse(data: { value?: unknown[] }): SatelliteImage[] {
    if (!data.value || !Array.isArray(data.value)) {
      return [];
    }

    return data.value.map((item: unknown): SatelliteImage => {
      const typedItem = item as {
        Id: string;
        Name: string;
        ContentDate?: { Start: string };
        Attributes?: unknown[];
        GeoFootprint?: { coordinates?: number[][][] };
      };

      const cloudCover = this.extractCloudCover(typedItem.Attributes);
      const bbox = this.extractBbox(typedItem.GeoFootprint);
      
      return {
        id: typedItem.Id,
        title: typedItem.Name,
        date: typedItem.ContentDate?.Start || '',
        cloudCover,
        mission: this.extractMission(typedItem.Name),
        bbox,
        thumbnailUrl: this.buildThumbnailUrl(typedItem.Id),
        downloadUrl: `${this.baseUrl}/Products(${typedItem.Id})/$value`,
        wmsUrl: this.buildWmsUrl(typedItem.Id),
      };
    });
  }

  private extractCloudCover(attributes: unknown[] | undefined): number {
    if (!attributes) return 0;
    
    const cloudCoverAttr = attributes.find(
      (attr: unknown) => (attr as { Name?: string }).Name === 'cloudCover'
    ) as { Value?: number } | undefined;
    
    return cloudCoverAttr?.Value || 0;
  }

  private extractBbox(geoFootprint: { coordinates?: number[][][] } | undefined): [number, number, number, number] {
    // Default bbox if parsing fails
    const defaultBbox: [number, number, number, number] = [-180, -90, 180, 90];
    
    if (!geoFootprint?.coordinates) {
      return defaultBbox;
    }

    try {
      const coords = geoFootprint.coordinates[0];
      const lons = coords.map((coord: number[]) => coord[0]);
      const lats = coords.map((coord: number[]) => coord[1]);
      
      return [
        Math.min(...lons), // west
        Math.min(...lats), // south
        Math.max(...lons), // east
        Math.max(...lats), // north
      ];
    } catch {
      return defaultBbox;
    }
  }

  private extractMission(name: string): string {
    if (name.startsWith('S1')) return 'sentinel-1';
    if (name.startsWith('S2')) return 'sentinel-2';
    if (name.startsWith('S3')) return 'sentinel-3';
    return 'unknown';
  }

  private buildThumbnailUrl(productId: string): string {
    return `${this.baseUrl}/Products(${productId})/Products('Thumbnail')/$value`;
  }

  private buildWmsUrl(productId: string): string {
    // This would need to be configured with actual WMS endpoint
    return `https://sh.dataspace.copernicus.eu/ogc/wms/${productId}`;
  }
}

