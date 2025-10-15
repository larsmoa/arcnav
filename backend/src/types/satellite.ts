export interface SatelliteSearchParams {
  bbox: [number, number, number, number]; // [west, south, east, north]
  startDate?: string;
  endDate?: string;
  date?: string; // Single date for simplified search
  cloudCover?: number;
  mission?: 'sentinel-1' | 'sentinel-2' | 'sentinel-3';
}

export interface SatelliteImage {
  id: string;
  title: string;
  date: string;
  cloudCover: number;
  mission: string;
  bbox: [number, number, number, number];
  thumbnailUrl?: string;
  downloadUrl?: string;
  wmsUrl?: string;
}

export interface SatelliteSearchResponse {
  images: SatelliteImage[];
  totalResults: number;
  page: number;
  limit: number;
}

export interface CopernicusApiResponse {
  feed: {
    entry: Array<{
      id: string;
      title: string;
      date: Array<{
        name: string;
        content: string;
      }>;
      double: Array<{
        name: string;
        content: number;
      }>;
      str: Array<{
        name: string;
        content: string;
      }>;
      link: Array<{
        href: string;
        rel: string;
        type?: string;
      }>;
    }>;
    'opensearch:totalResults': number;
    'opensearch:startIndex': number;
    'opensearch:itemsPerPage': number;
  };
}

