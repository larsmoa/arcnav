import { Router, Request, Response } from 'express';
import { AISStreamProvider } from '../services/ais/aisstreamProvider';
import { AISService } from '../services/ais/aisService';
import { BoundingBox, VesselFilter } from '../types/ais';

export const aisRouter = Router();

// Initialize provider and service
const aisProvider = new AISStreamProvider();
const aisService = new AISService(aisProvider);

// Get vessels in bounding box with optional filters
aisRouter.get('/vessels', async (req: Request, res: Response): Promise<void> => {
  try {
    const { north, south, east, west, shipType, name, minLength, maxLength, minSpeed, maxSpeed } = req.query;
    
    // Validate required bounds
    if (!north || !south || !east || !west) {
      res.status(400).json({ 
        error: 'Missing required parameters: north, south, east, west' 
      });
      return;
    }
    
    const bounds: BoundingBox = {
      north: Number(north),
      south: Number(south),
      east: Number(east),
      west: Number(west),
    };
    
    // Build filters
    const filters: VesselFilter = {};
    if (shipType) filters.shipType = shipType as string;
    if (name) filters.name = name as string;
    if (minLength) filters.minLength = Number(minLength);
    if (maxLength) filters.maxLength = Number(maxLength);
    if (minSpeed) filters.minSpeed = Number(minSpeed);
    if (maxSpeed) filters.maxSpeed = Number(maxSpeed);
    
    const vessels = await aisService.getVessels(bounds, filters);
    
    res.json({
      vessels,
      count: vessels.length,
      provider: aisService.getProviderName(),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching AIS data:', error);
    res.status(500).json({ 
      error: 'Failed to fetch vessel data',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Get available ship types
aisRouter.get('/ship-types', (_req: Request, res: Response): void => {
  res.json({
    shipTypes: [
      { id: 'cargo', name: 'Cargo', code: 70 },
      { id: 'tanker', name: 'Tanker', code: 80 },
      { id: 'passenger', name: 'Passenger', code: 60 },
      { id: 'fishing', name: 'Fishing', code: 30 },
      { id: 'tugboat', name: 'Tugboat', code: 52 },
      { id: 'military', name: 'Military', code: 35 },
      { id: 'sailing', name: 'Sailing', code: 36 },
      { id: 'pleasure', name: 'Pleasure Craft', code: 37 },
      { id: 'other', name: 'Other', code: 0 },
    ],
  });
});

// Health check for AIS service
aisRouter.get('/health', (_req: Request, res: Response): void => {
  const isConfigured = process.env.AISSTREAM_API_KEY !== undefined && process.env.AISSTREAM_API_KEY !== '';
  
  res.json({
    status: isConfigured ? 'configured' : 'not_configured',
    provider: aisService.getProviderName(),
    message: isConfigured 
      ? 'AIS service is configured and ready'
      : 'AIS service requires AISSTREAM_API_KEY environment variable',
  });
});

