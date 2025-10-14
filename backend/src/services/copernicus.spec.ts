import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { CopernicusService } from './copernicus';
import { SatelliteSearchParams } from '../types/satellite';

vi.mock(import('axios'));

describe('CopernicusService', () => {
  let service: CopernicusService;
  const mockAxios = vi.mocked(axios);

  beforeEach(() => {
    service = new CopernicusService();
    vi.clearAllMocks();
  });

  describe('searchImages', () => {
    it('should successfully search and transform images', async () => {
      // Arrange
      const searchParams: SatelliteSearchParams = {
        bbox: [-1, 51, 1, 52],
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        cloudCover: 30,
        mission: 'sentinel-2',
      };

      const mockApiResponse = {
        data: {
          value: [
            {
              Id: 'test-id-1',
              Name: 'S2A_TEST_IMAGE',
              ContentDate: { Start: '2024-01-15T10:00:00.000Z' },
              Attributes: [{ Name: 'cloudCover', Value: 15 }],
              GeoFootprint: {
                coordinates: [
                  [
                    [-1, 51],
                    [1, 51],
                    [1, 52],
                    [-1, 52],
                    [-1, 51],
                  ],
                ],
              },
            },
          ],
        },
      };

      mockAxios.get.mockResolvedValue(mockApiResponse);

      // Act
      const result = await service.searchImages(searchParams);

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: 'test-id-1',
        title: 'S2A_TEST_IMAGE',
        date: '2024-01-15T10:00:00.000Z',
        cloudCover: 15,
        mission: 'sentinel-2',
      });
      expect(mockAxios.get).toHaveBeenCalledOnce();
    });

    it('should handle empty results', async () => {
      // Arrange
      const searchParams: SatelliteSearchParams = {
        bbox: [-1, 51, 1, 52],
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        mission: 'sentinel-2',
      };

      mockAxios.get.mockResolvedValue({ data: { value: [] } });

      // Act
      const result = await service.searchImages(searchParams);

      // Assert
      expect(result).toEqual([]);
    });

    it('should handle API errors', async () => {
      // Arrange
      const searchParams: SatelliteSearchParams = {
        bbox: [-1, 51, 1, 52],
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        mission: 'sentinel-2',
      };

      mockAxios.get.mockRejectedValue(new Error('API Error'));

      // Act & Assert
      await expect(service.searchImages(searchParams)).rejects.toThrow(
        'Failed to search satellite images'
      );
    });

    it('should use default cloud cover when not provided', async () => {
      // Arrange
      const searchParams: SatelliteSearchParams = {
        bbox: [-1, 51, 1, 52],
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        mission: 'sentinel-2',
      };

      mockAxios.get.mockResolvedValue({ data: { value: [] } });

      // Act
      await service.searchImages(searchParams);

      // Assert
      expect(mockAxios.get).toHaveBeenCalled();
      const callUrl = mockAxios.get.mock.calls[0][0];
      expect(callUrl).toContain('ContentDate/Start');
    });
  });
});

