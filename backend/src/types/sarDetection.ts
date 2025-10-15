export interface SARDetection {
  latitude: number;
  longitude: number;
  confidence: number; // 0-1
  backscatter: number; // dB value
  pixelCount: number; // Size of detection
  estimatedLength?: number; // Estimated ship length in meters
}

export interface SARDetectionRequest {
  bbox: [number, number, number, number];
  date: string;
}

export interface SARDetectionResponse {
  detections: SARDetection[];
  timestamp: string;
  dateQueried: string;
}

