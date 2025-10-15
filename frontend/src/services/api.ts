import axios from 'axios';
import { SatelliteSearchParams, SatelliteSearchResponse, Mission } from '../types/satellite';
import { Vessel, VesselFilter, ShipType } from '../types/ais';
import { SARDetection } from '../types/sarDetection';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export class ApiService {
  async searchSatelliteImages(params: SatelliteSearchParams): Promise<SatelliteSearchResponse> {
    const queryParams = new URLSearchParams({
      bbox: params.bbox.join(','),
    });

    // Add date parameter (single date or date range)
    if (params.date) {
      queryParams.append('date', params.date);
    } else if (params.startDate && params.endDate) {
      queryParams.append('startDate', params.startDate);
      queryParams.append('endDate', params.endDate);
    }

    if (params.cloudCover !== undefined) {
      queryParams.append('cloudCover', params.cloudCover.toString());
    }

    if (params.mission) {
      queryParams.append('mission', params.mission);
    }

    const response = await api.get(`/satellite/search?${queryParams.toString()}`);
    return response.data;
  }

  async getMissions(): Promise<{ missions: Mission[] }> {
    const response = await api.get('/satellite/missions');
    return response.data;
  }

  async healthCheck(): Promise<{ status: string; timestamp: string; service: string }> {
    const response = await api.get('/health');
    return response.data;
  }

  async getVessels(
    bounds: { north: number; south: number; east: number; west: number },
    filters?: VesselFilter
  ): Promise<{ vessels: Vessel[]; count: number; provider: string }> {
    const params = new URLSearchParams({
      north: bounds.north.toString(),
      south: bounds.south.toString(),
      east: bounds.east.toString(),
      west: bounds.west.toString(),
    });
    
    if (filters) {
      if (filters.shipType) params.append('shipType', filters.shipType);
      if (filters.name) params.append('name', filters.name);
      if (filters.minLength) params.append('minLength', filters.minLength.toString());
      if (filters.maxLength) params.append('maxLength', filters.maxLength.toString());
      if (filters.minSpeed) params.append('minSpeed', filters.minSpeed.toString());
      if (filters.maxSpeed) params.append('maxSpeed', filters.maxSpeed.toString());
    }
    
    const response = await api.get(`/ais/vessels?${params.toString()}`);
    return response.data;
  }

  async getShipTypes(): Promise<{ shipTypes: ShipType[] }> {
    const response = await api.get('/ais/ship-types');
    return response.data;
  }

  async getAISHealth(): Promise<{ status: string; provider: string; message: string }> {
    const response = await api.get('/ais/health');
    return response.data;
  }

  async getSARDetections(bbox: [number, number, number, number], date: string): Promise<{ detections: SARDetection[] }> {
    const params = new URLSearchParams({
      bbox: bbox.join(','),
      date,
    });
    
    const response = await api.get(`/satellite/detections?${params.toString()}`);
    return response.data;
  }
}

export const apiService = new ApiService();

