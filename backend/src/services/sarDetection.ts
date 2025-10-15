import axios from 'axios';
import { PNG } from 'pngjs';
import { CopernicusAuthService } from './copernicusAuth';
import { SARDetection } from '../types/sarDetection';

export class SARDetectionService {
  private authService: CopernicusAuthService;

  constructor(authService: CopernicusAuthService) {
    this.authService = authService;
  }

  async detectShips(bbox: [number, number, number, number], date: string): Promise<SARDetection[]> {
    const token = await this.authService.getAccessToken();
    
    // Request PNG with ship detection visualization (same as tiles)
    // Red pixels = potential ships
    const evalscript = `//VERSION=3
function setup() {
  return {
    input: ["VH", "dataMask"],
    output: { bands: 4 }
  };
}

const THRESHOLD_DB = -17.0;

function evaluatePixel(sample) {
  let vh_db = 10 * Math.log10(sample.VH);
  if (vh_db > THRESHOLD_DB) {
    return [1, 0, 0, 1]; // Red = ship
  } else {
    return [0, 0, 0, 0]; // Transparent
  }
}`;

    const requestBody = {
      input: {
        bounds: { bbox, properties: { crs: "http://www.opengis.net/def/crs/EPSG/0/4326" } },
        data: [{
          dataFilter: {
            timeRange: { from: `${date}T00:00:00.000Z`, to: `${date}T23:59:59.999Z` },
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
        width: 256, 
        height: 256, 
        responses: [{ identifier: "default", format: { type: "image/png" } }] 
      },
      evalscript
    };

    const response = await axios.post('https://sh.dataspace.copernicus.eu/api/v1/process', requestBody, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'image/png'
      },
      responseType: 'arraybuffer',
      timeout: 60000,
    });

    // Parse PNG and detect red pixel clusters
    const detections = await this.processImageData(response.data, bbox);
    
    return detections;
  }

  private async processImageData(imageData: ArrayBuffer, bbox: [number, number, number, number]): Promise<SARDetection[]> {
    return new Promise((resolve, reject) => {
      const png = new PNG();
      
      png.parse(Buffer.from(imageData), (error: Error | null, data: PNG) => {
        if (error) {
          reject(error);
          return;
        }
        
        const detections = this.detectShipClusters(data, bbox);
        resolve(detections);
      });
    });
  }

  private detectShipClusters(png: PNG, bbox: [number, number, number, number]): SARDetection[] {
    const width = png.width;
    const height = png.height;
    const visited = new Set<string>();
    const detections: SARDetection[] = [];
    
    // Find all red pixels (ship detections)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (width * y + x) << 2;
        const r = png.data[idx];
        const g = png.data[idx + 1];
        const b = png.data[idx + 2];
        const a = png.data[idx + 3];
        
        // Check if pixel is red (ship detection) and not visited
        if (r > 200 && g < 50 && b < 50 && a > 200 && !visited.has(`${x},${y}`)) {
          // Flood fill to find cluster
          const cluster = this.floodFill(png, x, y, visited);
          
          // Only consider small clusters (<50 pixels) as ships
          if (cluster.length > 0 && cluster.length < 50) {
            const detection = this.clusterToDetection(cluster, width, height, bbox);
            detections.push(detection);
          }
        }
      }
    }
    
    return detections;
  }

  private floodFill(png: PNG, startX: number, startY: number, visited: Set<string>): Array<[number, number]> {
    const cluster: Array<[number, number]> = [];
    const stack: Array<[number, number]> = [[startX, startY]];
    const width = png.width;
    const height = png.height;
    
    while (stack.length > 0) {
      const [x, y] = stack.pop()!;
      const key = `${x},${y}`;
      
      if (visited.has(key) || x < 0 || x >= width || y < 0 || y >= height) {
        continue;
      }
      
      const idx = (width * y + x) << 2;
      const r = png.data[idx];
      const g = png.data[idx + 1];
      const b = png.data[idx + 2];
      const a = png.data[idx + 3];
      
      // Check if pixel is red
      if (r > 200 && g < 50 && b < 50 && a > 200) {
        visited.add(key);
        cluster.push([x, y]);
        
        // Add neighbors (4-connectivity)
        stack.push([x + 1, y]);
        stack.push([x - 1, y]);
        stack.push([x, y + 1]);
        stack.push([x, y - 1]);
      }
    }
    
    return cluster;
  }

  private clusterToDetection(cluster: Array<[number, number]>, width: number, height: number, bbox: [number, number, number, number]): SARDetection {
    // Calculate centroid
    const sumX = cluster.reduce((sum, [x]) => sum + x, 0);
    const sumY = cluster.reduce((sum, [, y]) => sum + y, 0);
    const centerX = sumX / cluster.length;
    const centerY = sumY / cluster.length;
    
    // Convert pixel coordinates to lat/lng
    const latitude = bbox[3] - (centerY / height) * (bbox[3] - bbox[1]);
    const longitude = bbox[0] + (centerX / width) * (bbox[2] - bbox[0]);
    
    // Estimate ship size (rough approximation)
    const pixelSizeMeters = ((bbox[2] - bbox[0]) / width) * 111320; // Approximate meters per pixel
    const estimatedLength = Math.sqrt(cluster.length) * pixelSizeMeters;
    
    return {
      latitude,
      longitude,
      confidence: Math.min(0.95, 0.6 + (cluster.length / 50) * 0.35), // Higher confidence for larger clusters
      backscatter: -17 + (cluster.length / 10), // Estimate based on cluster size
      pixelCount: cluster.length,
      estimatedLength: Math.round(estimatedLength),
    };
  }
}

