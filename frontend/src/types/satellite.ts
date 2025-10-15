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
  searchParams: SatelliteSearchParams;
}

export interface Mission {
  id: string;
  name: string;
  description: string;
  bands: string[];
}

