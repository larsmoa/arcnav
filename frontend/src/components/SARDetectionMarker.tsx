import React from 'react';
import { CircleMarker, Tooltip } from 'react-leaflet';
import { SARDetection } from '../types/sarDetection';

interface SARDetectionMarkerProps {
  detection: SARDetection;
}

export const SARDetectionMarker: React.FC<SARDetectionMarkerProps> = ({ detection }) => {
  // Size based on pixel count (larger detections = larger circles)
  const radius = Math.min(Math.max(detection.pixelCount / 3, 3), 10);
  
  // Color based on confidence
  const getColor = (confidence: number): string => {
    if (confidence > 0.9) return '#ef4444'; // High confidence - red
    if (confidence > 0.75) return '#f97316'; // Medium-high - orange
    return '#fbbf24'; // Lower confidence - yellow
  };

  return (
    <CircleMarker
      center={[detection.latitude, detection.longitude]}
      radius={radius}
      pathOptions={{
        fillColor: getColor(detection.confidence),
        fillOpacity: 0.7,
        color: '#ffffff',
        weight: 1,
        opacity: 0.9,
      }}
    >
      <Tooltip direction="top" offset={[0, -5]} opacity={0.95}>
        <div style={{ minWidth: '200px' }}>
          <strong>SAR Ship Detection</strong>
          <table style={{ width: '100%', marginTop: '0.5rem', fontSize: '0.875rem' }}>
            <tbody>
              <tr>
                <td><strong>Confidence:</strong></td>
                <td>{(detection.confidence * 100).toFixed(0)}%</td>
              </tr>
              <tr>
                <td><strong>Backscatter:</strong></td>
                <td>{detection.backscatter.toFixed(1)} dB</td>
              </tr>
              {detection.estimatedLength && (
                <tr>
                  <td><strong>Est. Length:</strong></td>
                  <td>{detection.estimatedLength}m</td>
                </tr>
              )}
              <tr>
                <td><strong>Location:</strong></td>
                <td>{detection.latitude.toFixed(4)}°N, {detection.longitude.toFixed(4)}°E</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Tooltip>
    </CircleMarker>
  );
};

