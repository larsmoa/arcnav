import axios from 'axios';
import { SatelliteSearchParams, SatelliteSearchResponse, Mission } from '../types/satellite';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export class ApiService {
  async searchSatelliteImages(params: SatelliteSearchParams): Promise<SatelliteSearchResponse> {
    const queryParams = new URLSearchParams({
      bbox: params.bbox.join(','),
      startDate: params.startDate,
      endDate: params.endDate,
    });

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
}

export const apiService = new ApiService();

