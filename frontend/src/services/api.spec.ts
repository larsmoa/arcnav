import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { ApiService } from './api';
import { SatelliteSearchParams } from '../types/satellite';

vi.mock(import('axios'));

describe('ApiService', () => {
  let apiService: ApiService;
  const mockAxios = vi.mocked(axios);

  beforeEach(() => {
    apiService = new ApiService();
    vi.clearAllMocks();
    
    mockAxios.create = vi.fn().mockReturnValue({
      get: vi.fn(),
    });
  });

  describe('searchSatelliteImages', () => {
    it('should make API call with correct parameters', async () => {
      // Arrange
      const searchParams: SatelliteSearchParams = {
        bbox: [-1, 51, 1, 52],
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        cloudCover: 30,
        mission: 'sentinel-2',
      };

      const mockResponse = {
        data: {
          images: [],
          totalResults: 0,
          searchParams,
        },
      };

      const mockGet = vi.fn().mockResolvedValue(mockResponse);
      mockAxios.create = vi.fn().mockReturnValue({ get: mockGet });
      
      apiService = new ApiService();

      // Act
      const result = await apiService.searchSatelliteImages(searchParams);

      // Assert
      expect(result).toEqual(mockResponse.data);
      expect(mockGet).toHaveBeenCalled();
    });

    it('should handle API errors', async () => {
      // Arrange
      const searchParams: SatelliteSearchParams = {
        bbox: [-1, 51, 1, 52],
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        mission: 'sentinel-2',
      };

      const mockGet = vi.fn().mockRejectedValue(new Error('Network error'));
      mockAxios.create = vi.fn().mockReturnValue({ get: mockGet });
      
      apiService = new ApiService();

      // Act & Assert
      await expect(apiService.searchSatelliteImages(searchParams)).rejects.toThrow(
        'Network error'
      );
    });
  });

  describe('getMissions', () => {
    it('should fetch missions successfully', async () => {
      // Arrange
      const mockMissions = {
        missions: [
          {
            id: 'sentinel-2',
            name: 'Sentinel-2',
            description: 'Optical imaging',
            bands: ['Visible'],
          },
        ],
      };

      const mockGet = vi.fn().mockResolvedValue({ data: mockMissions });
      mockAxios.create = vi.fn().mockReturnValue({ get: mockGet });
      
      apiService = new ApiService();

      // Act
      const result = await apiService.getMissions();

      // Assert
      expect(result).toEqual(mockMissions);
      expect(mockGet).toHaveBeenCalledWith('/satellite/missions');
    });
  });

  describe('healthCheck', () => {
    it('should perform health check successfully', async () => {
      // Arrange
      const mockHealth = {
        status: 'healthy',
        timestamp: '2024-01-01T00:00:00.000Z',
        service: 'satellite-mapping-backend',
      };

      const mockGet = vi.fn().mockResolvedValue({ data: mockHealth });
      mockAxios.create = vi.fn().mockReturnValue({ get: mockGet });
      
      apiService = new ApiService();

      // Act
      const result = await apiService.healthCheck();

      // Assert
      expect(result).toEqual(mockHealth);
      expect(mockGet).toHaveBeenCalledWith('/health');
    });
  });
});

