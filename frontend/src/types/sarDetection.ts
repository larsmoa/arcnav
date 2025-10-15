export interface SARDetection {
  latitude: number;
  longitude: number;
  confidence: number;
  backscatter: number;
  pixelCount: number;
  estimatedLength?: number;
}

