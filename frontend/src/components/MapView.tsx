import React from 'react';
import { MapContainer, TileLayer, Rectangle, Popup, Marker, Polyline, Tooltip } from 'react-leaflet';
import { LatLngBoundsExpression, LatLngBounds } from 'leaflet';
import L from 'leaflet';
import { SatelliteImage } from '../types/satellite';
import { Vessel } from '../types/ais';
import { SARDetection } from '../types/sarDetection';
import { TrackedVessel } from '../types/trackedVessel';
import { ShipMarker } from './ShipMarker';
import { SARDetectionMarker } from './SARDetectionMarker';
import { TrackedVesselMarker } from './TrackedVesselMarker';
import { MapEventsHandler } from './MapEventsHandler';
import 'leaflet/dist/leaflet.css';

interface MapViewProps {
  images: SatelliteImage[];
  showOSM: boolean;
  showSatellite: boolean;
  vessels?: Vessel[];
  showAIS?: boolean;
  sentinel1Images?: SatelliteImage[];
  sentinel1Opacity?: number;
  sentinel1Date?: string;
  sarDetections?: SARDetection[];
  trackedVessels?: TrackedVessel[];
  onBoundsChange?: (bounds: LatLngBounds) => void;
}

const MapView: React.FC<MapViewProps> = ({ 
  images, 
  showOSM, 
  showSatellite, 
  vessels = [], 
  showAIS = false,
  sentinel1Images = [],
  sentinel1Opacity = 65,
  sentinel1Date,
  sarDetections = [],
  trackedVessels = [],
  onBoundsChange,
}) => {
  // Johan Castberg FPSO location in Barents Sea
  const defaultCenter: [number, number] = [71.9, 22.6];
  const defaultZoom = 7;
  const johanCastbergPosition: [number, number] = [71.9, 22.6];
  const landingPoint: [number, number] = [70.8205, 23.3432];
  
  // Create pipeline path with Catmull-Rom spline for smooth curves
  const createPipelinePath = (): [number, number][] => {
    // Control points for the pipeline route
    const controlPoints: [number, number][] = [
      johanCastbergPosition,     // Start: Johan Castberg (71.9, 22.6)
      [71.5, 22.8],              // Intermediate point
      [71.0, 23.0],              // Intermediate point
      landingPoint,              // End: Landing point (70.8205, 23.3432)
    ];
    
    // Catmull-Rom spline interpolation
    const points: [number, number][] = [];
    const tension = 0.5; // 0 = sharp corners, 1 = very smooth
    const segments = 50; // Points per segment
    
    for (let i = 0; i < controlPoints.length - 1; i++) {
      const p0 = controlPoints[Math.max(0, i - 1)];
      const p1 = controlPoints[i];
      const p2 = controlPoints[i + 1];
      const p3 = controlPoints[Math.min(controlPoints.length - 1, i + 2)];
      
      for (let t = 0; t <= segments; t++) {
        const s = t / segments;
        const s2 = s * s;
        const s3 = s2 * s;
        
        // Catmull-Rom formula
        const lat = tension * (
          2 * p1[0] +
          (-p0[0] + p2[0]) * s +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * s2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * s3
        );
        
        const lng = tension * (
          2 * p1[1] +
          (-p0[1] + p2[1]) * s +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * s2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * s3
        );
        
        points.push([lat, lng]);
      }
    }
    
    return points;
  };
  
  const pipelinePath = createPipelinePath();

  const getBounds = (bbox: [number, number, number, number]): LatLngBoundsExpression => {
    return [
      [bbox[1], bbox[0]], // southwest [lat, lng]
      [bbox[3], bbox[2]], // northeast [lat, lng]
    ];
  };

  // Create FPSO ship icon
  const fpsoIcon = L.divIcon({
    className: 'fpso-marker',
    html: `
      <div style="filter: drop-shadow(0 2px 6px rgba(0,0,0,0.6));">
        <svg width="40" height="40" viewBox="0 0 40 40">
          <rect x="10" y="18" width="20" height="8" fill="#fbbf24" stroke="#f59e0b" stroke-width="2" rx="1"/>
          <polygon points="15,18 25,18 23,14 17,14" fill="#fbbf24" stroke="#f59e0b" stroke-width="2"/>
          <rect x="18" y="10" width="4" height="4" fill="#f59e0b"/>
          <circle cx="20" cy="22" r="2" fill="#0f172a"/>
        </svg>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 26],
    popupAnchor: [0, -26],
  });

  return (
    <MapContainer 
      center={defaultCenter} 
      zoom={defaultZoom} 
      style={{ height: '100%', width: '100%' }}
    >
      {onBoundsChange && <MapEventsHandler onBoundsChange={onBoundsChange} />}
      
      {showOSM && (
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
      )}
      {!showOSM && !showSatellite && (
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
      )}

      {/* Sentinel-1 seamless tile layer */}
      {sentinel1Images.length > 0 && sentinel1Date && (
        <TileLayer
          url={`/api/satellite/sentinel1/{z}/{x}/{y}.png?date=${sentinel1Date}`}
          opacity={sentinel1Opacity / 100}
          zIndex={400}
          attribution='&copy; <a href="https://dataspace.copernicus.eu/">Copernicus</a> Sentinel-1'
          key={`sentinel1-${sentinel1Date}`}
        />
      )}
      
      {showSatellite && images.map((image) => (
        <Rectangle
          key={image.id}
          bounds={getBounds(image.bbox)}
          pathOptions={{ color: 'blue', weight: 2, fillOpacity: 0.1 }}
        >
          <Popup>
            <div>
              <h4>{image.title}</h4>
              <p><strong>Date:</strong> {new Date(image.date).toLocaleDateString()}</p>
              <p><strong>Mission:</strong> {image.mission}</p>
              <p><strong>Cloud Cover:</strong> {image.cloudCover.toFixed(2)}%</p>
              {image.thumbnailUrl && (
                <img 
                  src={image.thumbnailUrl} 
                  alt={image.title}
                  style={{ maxWidth: '200px', marginTop: '10px' }}
                />
              )}
            </div>
          </Popup>
        </Rectangle>
      ))}
      
      {/* Pipeline from Johan Castberg to shore */}
      <Polyline
        positions={pipelinePath}
        pathOptions={{
          color: '#fbbf24',
          weight: 0.5,
          opacity: 0.8,
          dashArray: '10, 5',
        }}
      >
        <Popup>
          <div>
            <h4>Johan Castberg Pipeline</h4>
            <p><strong>From:</strong> Johan Castberg FPSO</p>
            <p><strong>To:</strong> Shore Landing Point</p>
            <p><strong>Length:</strong> ~120 km</p>
          </div>
        </Popup>
      </Polyline>

      {/* Johan Castberg FPSO marker with permanent label */}
      <Marker position={johanCastbergPosition} icon={fpsoIcon}>
        <Tooltip direction="right" offset={[15, -5]} permanent={true} className="fpso-label">
          <strong>Johan Castberg FPSO</strong>
        </Tooltip>
        <Popup>
          <div>
            <h4>Johan Castberg FPSO</h4>
            <p><strong>Type:</strong> Floating Production Storage Offloading</p>
            <p><strong>Location:</strong> Barents Sea</p>
            <p><strong>Coordinates:</strong> 71.9°N, 22.6°E</p>
          </div>
        </Popup>
      </Marker>
      
      {/* Shore landing point marker */}
      <Marker position={landingPoint}>
        <Popup>
          <div>
            <h4>Pipeline Landing Point</h4>
            <p><strong>Location:</strong> Norwegian Coast</p>
            <p><strong>Coordinates:</strong> 70.8205°N, 23.3432°E</p>
          </div>
        </Popup>
      </Marker>

      {/* Tracked vessels with paths */}
      {trackedVessels.map((vessel) => (
        <TrackedVesselMarker key={vessel.id} vessel={vessel} />
      ))}

      {/* SAR ship detection markers */}
      {sarDetections.map((detection, idx) => (
        <SARDetectionMarker key={`sar-${idx}-${detection.latitude}-${detection.longitude}`} detection={detection} />
      ))}

      {showAIS && vessels.map((vessel) => (
        <ShipMarker key={vessel.mmsi} vessel={vessel} />
      ))}
    </MapContainer>
  );
};

export default MapView;

