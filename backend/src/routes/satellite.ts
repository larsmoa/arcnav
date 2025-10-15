import { Router, Request, Response } from 'express';
import axios from 'axios';
import { CopernicusService } from '../services/copernicus';
import { CopernicusAuthService } from '../services/copernicusAuth';
import { SARDetectionService } from '../services/sarDetection';
import { SatelliteSearchParams } from '../types/satellite';

export const satelliteRouter = Router();
const copernicusService = new CopernicusService();
const authService = new CopernicusAuthService();
const sarDetectionService = new SARDetectionService(authService);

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

// Thumbnail proxy endpoint - requires OAuth2 authentication
satelliteRouter.get('/thumbnail/:productId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;
    const startTime = Date.now();

    // Validate product ID format (UUID)
    const productIdRegex = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
    if (!productIdRegex.test(productId)) {
      res.status(400).json({ error: 'Invalid product ID format' });
      return;
    }

    // Check if auth is configured
    if (!authService.isConfigured()) {
      res.status(503).json({ 
        error: 'Copernicus authentication not configured',
        message: 'Set COPERNICUS_CLIENT_ID and COPERNICUS_CLIENT_SECRET environment variables'
      });
      return;
    }

    // Get access token
    const token = await authService.getAccessToken();
    
    console.log('[Thumbnail Proxy] Using Sentinel Hub Processing API');

    // First, get product metadata to extract bbox and date
    const catalogueUrl = `https://catalogue.dataspace.copernicus.eu/odata/v1/Products(${productId})`;
    const catalogueResponse = await axios.get(catalogueUrl, { timeout: 10000 });
    
    const product = catalogueResponse.data;
    console.log('[Thumbnail Proxy] Product data:', JSON.stringify(product, null, 2).substring(0, 500));
    
    // Parse footprint - it's in WKT format as a string
    const footprintWKT = product.Footprint || product.GeoFootprint;
    console.log('[Thumbnail Proxy] Footprint:', footprintWKT);
    
    // Extract coordinates from WKT POLYGON
    const coordsMatch = footprintWKT.match(/POLYGON\s*\(\(([^)]+)\)\)/);
    if (!coordsMatch) {
      throw new Error('Invalid footprint format');
    }
    
    const coordPairs = coordsMatch[1].split(',').map((pair: string) => {
      const [lon, lat] = pair.trim().split(' ').map(Number);
      return [lon, lat];
    });
    
    const lons = coordPairs.map((c: number[]) => c[0]);
    const lats = coordPairs.map((c: number[]) => c[1]);
    const bbox = [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)];
    
    // Get product date for time filtering
    const contentDate = product.ContentDate?.Start || product.OriginDate;
    const date = new Date(contentDate);
    const dateStr = date.toISOString().split('T')[0];
    
    // Use the proven evalscript for SAR visualization (urban areas)
    const evalscript = `
      //VERSION=3
      function setup() {
        return {
          input: ["VV", "VH", "dataMask"],
          output: { bands: 4 }
        }
      }

      function evaluatePixel(sample) {
        return [5.5 * sample.VH > 0.5, sample.VV, sample.VH * 8, sample.dataMask]
      }
    `;
    
    const requestBody = {
      input: {
        bounds: { bbox, properties: { crs: "http://www.opengis.net/def/crs/EPSG/0/4326" } },
        data: [{
          dataFilter: {
            timeRange: {
              from: `${dateStr}T00:00:00.000Z`,
              to: `${dateStr}T23:59:59.999Z`
            },
            mosaickingOrder: "mostRecent",
            previewMode: "EXTENDED_PREVIEW",
            acquisitionMode: "IW",
            polarization: "DV",
            resolution: "HIGH"
          },
          processing: {
            upsampling: "NEAREST",
            downsampling: "NEAREST",
            backCoeff: "GAMMA0_ELLIPSOID",
            demInstance: "COPERNICUS",
            orthorectify: true,
            speckleFilter: { type: "NONE" }
          },
          type: "S1GRD"
        }]
      },
      output: { 
        width: 512, 
        height: 512, 
        responses: [{ identifier: "default", format: { type: "image/png" } }] 
      },
      evalscript
    };

    const sentinelHubUrl = 'https://sh.dataspace.copernicus.eu/api/v1/process';
    console.log('[Thumbnail Proxy] Requesting from Sentinel Hub');
    
    const response = await axios.post(sentinelHubUrl, requestBody, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'image/png'
      },
      responseType: 'arraybuffer',
      timeout: 30000,
    });

    // Forward the image to frontend with caching headers
    res.set('Content-Type', 'image/png');
    res.set('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
    res.set('X-Response-Time', `${Date.now() - startTime}ms`);
    res.send(response.data);

    console.log(`[Thumbnail Proxy] Served ${productId} in ${Date.now() - startTime}ms`);

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('[Thumbnail Proxy] Error:', {
        productId: req.params.productId,
        status: error.response?.status,
        statusText: error.response?.statusText,
        message: error.message,
      });

      // Handle specific errors
      if (error.response?.status === 401) {
        // Token might be expired, clear it
        authService.clearToken();
        res.status(401).json({ error: 'Authentication failed. Token may have expired.' });
      } else if (error.response?.status === 404) {
        res.status(404).json({ error: 'Thumbnail not found for this product' });
      } else if (error.response?.status === 429) {
        res.status(429).json({ error: 'Rate limit exceeded. Please try again later.' });
      } else {
        res.status(500).json({ error: 'Failed to fetch thumbnail' });
      }
    } else {
      console.error('[Thumbnail Proxy] Unexpected error:', error);
      res.status(500).json({ error: 'Failed to fetch thumbnail' });
    }
  }
});

// Sentinel-1 XYZ tile endpoint - generates map tiles on-demand for seamless coverage
satelliteRouter.get('/sentinel1/:z/:x/:y.png', async (req: Request, res: Response): Promise<void> => {
  try {
    const { z, x, y } = req.params;
    const { date } = req.query;
    const startTime = Date.now();

    if (!authService.isConfigured()) {
      res.set('Content-Type', 'image/png');
      // Fully transparent 1x1 PNG
      res.send(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64'));
      return;
    }

    const token = await authService.getAccessToken();
    
    // Convert XYZ to Web Mercator bounds
    const tileSize = 256;
    const zoom = parseInt(z);
    const tileX = parseInt(x);
    const tileY = parseInt(y);
    
    const n = Math.pow(2, zoom);
    const lon1 = (tileX / n) * 360 - 180;
    const lon2 = ((tileX + 1) / n) * 360 - 180;
    
    const lat1Rad = Math.atan(Math.sinh(Math.PI * (1 - 2 * tileY / n)));
    const lat2Rad = Math.atan(Math.sinh(Math.PI * (1 - 2 * (tileY + 1) / n)));
    const lat1 = lat1Rad * 180 / Math.PI;
    const lat2 = lat2Rad * 180 / Math.PI;
    
    const earthRadius = 6378137;
    const x1 = lon1 * earthRadius * Math.PI / 180;
    const x2 = lon2 * earthRadius * Math.PI / 180;
    const y1 = Math.log(Math.tan((90 + lat2) * Math.PI / 360)) * earthRadius;
    const y2 = Math.log(Math.tan((90 + lat1) * Math.PI / 360)) * earthRadius;
    
    const bbox = [x1, y1, x2, y2];
    
    const dateStr = (date as string) || (() => {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      return d.toISOString().split('T')[0];
    })();
    
    const evalscript = `//VERSION=3
function setup() {
  return {
    input: ["VH", "dataMask"],
    output: { bands: 4 }
  };
}

// Set a threshold in decibels (dB).
// -17 is a good starting point.
// For calmer seas or smaller ships, you might need to increase it (e.g., to -19).
// For rough seas, you might need to decrease it (e.g., to -15) to reduce false positives from waves.
const THRESHOLD_DB = -17.0;

function evaluatePixel(sample) {
  // Convert the linear VH value to decibels (dB)
  let vh_db = 10 * Math.log10(sample.VH);

  // If the pixel's backscatter is brighter than the threshold, color it red.
  // Otherwise, make it transparent.
  if (vh_db > THRESHOLD_DB) {
    return [1, 0, 0, 1]; // R=1, G=0, B=0 (Red), Alpha=1 (Opaque)
  } else {
    return [0, 0, 0, 0]; // Alpha=0 (Transparent)
  }
}`;
    
    const requestBody = {
      input: {
        bounds: { bbox, properties: { crs: "http://www.opengis.net/def/crs/EPSG/0/3857" } },
        data: [{
          dataFilter: {
            timeRange: { from: `${dateStr}T00:00:00.000Z`, to: `${dateStr}T23:59:59.999Z` },
            mosaickingOrder: "mostRecent",
            previewMode: "EXTENDED_PREVIEW",
            acquisitionMode: "IW",
            polarization: "DV",
            resolution: "HIGH"
          },
          processing: {
            upsampling: "NEAREST",
            downsampling: "NEAREST",
            backCoeff: "GAMMA0_ELLIPSOID",
            demInstance: "COPERNICUS",
            orthorectify: true,
            speckleFilter: { type: "NONE" }
          },
          type: "S1GRD"
        }]
      },
      output: { width: tileSize, height: tileSize, responses: [{ identifier: "default", format: { type: "image/png" } }] },
      evalscript
    };

    const response = await axios.post('https://sh.dataspace.copernicus.eu/api/v1/process', requestBody, {
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json', 'Accept': 'image/png' },
      responseType: 'arraybuffer',
      timeout: 30000,
    });

    res.set('Content-Type', 'image/png');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(response.data);

    console.log(`[S1 Tile] ${z}/${x}/${y} in ${Date.now() - startTime}ms`);
  } catch (error) {
    res.set('Content-Type', 'image/png');
    // Fully transparent 1x1 PNG on error
    res.send(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64'));
  }
});

// SAR ship detection endpoint - returns vector points of detected ships
satelliteRouter.get('/detections', async (req: Request, res: Response): Promise<void> => {
  try {
    const { bbox, date } = req.query;

    if (!bbox || !date) {
      res.status(400).json({ error: 'Missing bbox or date parameter' });
      return;
    }

    if (!authService.isConfigured()) {
      res.json({ detections: [], timestamp: new Date().toISOString(), dateQueried: date as string });
      return;
    }

    const bboxArray = (bbox as string).split(',').map(Number);
    if (bboxArray.length !== 4) {
      res.status(400).json({ error: 'Invalid bbox format' });
      return;
    }

    const detections = await sarDetectionService.detectShips(
      bboxArray as [number, number, number, number],
      date as string
    );

    res.json({
      detections,
      timestamp: new Date().toISOString(),
      dateQueried: date,
    });

  } catch (error) {
    console.error('[SAR Detection] Error:', error);
    res.status(500).json({ error: 'Failed to detect ships' });
  }
});

