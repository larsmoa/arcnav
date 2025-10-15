import { Router, Request, Response } from 'express';
import { CopernicusService } from '../services/copernicus';
import { SatelliteSearchParams } from '../types/satellite';

export const satelliteRouter = Router();
const copernicusService = new CopernicusService();

satelliteRouter.get('/search', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      bbox,
      startDate,
      endDate,
      date,
      cloudCover,
      mission,
    } = req.query;

    // Validate required parameters - either date OR startDate/endDate
    if (!bbox || (!date && (!startDate || !endDate))) {
      res.status(400).json({
        error: 'Missing required parameters: bbox and either date OR (startDate and endDate)',
      });
      return;
    }

    // Parse and validate bbox
    let parsedBbox: [number, number, number, number];
    try {
      const bboxArray = (bbox as string).split(',').map(Number);
      if (bboxArray.length !== 4) {
        throw new Error('Invalid bbox format');
      }
      parsedBbox = bboxArray as [number, number, number, number];
    } catch {
      res.status(400).json({
        error: 'Invalid bbox format. Expected: west,south,east,north',
      });
      return;
    }

    const searchParams: SatelliteSearchParams = {
      bbox: parsedBbox,
      ...(date && { date: date as string }),
      ...(startDate && { startDate: startDate as string }),
      ...(endDate && { endDate: endDate as string }),
      ...(cloudCover && { cloudCover: Number(cloudCover) }),
      ...(mission && { mission: mission as 'sentinel-1' | 'sentinel-2' | 'sentinel-3' }),
    };

    const images = await copernicusService.searchImages(searchParams);

    res.json({
      images,
      totalResults: images.length,
      searchParams,
    });
  } catch (error) {
    console.error('Error in satellite search:', error);
    res.status(500).json({
      error: 'Failed to search satellite images',
    });
  }
});

satelliteRouter.get('/missions', (_req: Request, res: Response): void => {
  res.json({
    missions: [
      {
        id: 'sentinel-1',
        name: 'Sentinel-1',
        description: 'SAR imaging for all weather conditions',
        bands: ['C-band SAR'],
      },
      {
        id: 'sentinel-2',
        name: 'Sentinel-2',
        description: 'High-resolution optical imaging',
        bands: ['Visible', 'Near Infrared', 'Short Wave Infrared'],
      },
      {
        id: 'sentinel-3',
        name: 'Sentinel-3',
        description: 'Ocean and land monitoring',
        bands: ['Ocean and Land Color Instrument', 'Sea and Land Surface Temperature Radiometer'],
      },
    ],
  });
});

