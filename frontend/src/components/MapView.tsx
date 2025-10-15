import React from 'react';
import { MapContainer, TileLayer, Rectangle, Popup } from 'react-leaflet';
import { LatLngBoundsExpression, LatLngBounds } from 'leaflet';
import { SatelliteImage } from '../types/satellite';
import { Vessel } from '../types/ais';
import { ShipMarker } from './ShipMarker';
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
  onBoundsChange,
}) => {
  const defaultCenter: [number, number] = [51.505, -0.09];
  const defaultZoom = 6;

  const getBounds = (bbox: [number, number, number, number]): LatLngBoundsExpression => {
    return [
      [bbox[1], bbox[0]], // southwest [lat, lng]
      [bbox[3], bbox[2]], // northeast [lat, lng]
    ];
  };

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

      {/* Sentinel-1 overlay layer */}
      {/* NOTE: ImageOverlay disabled - Copernicus requires authentication for thumbnail downloads */}
      {/* Showing footprints instead */}
      {sentinel1Images.length > 0 && sentinel1Images.map((image) => (
        <Rectangle
          key={`sentinel1-${image.id}`}
          bounds={getBounds(image.bbox)}
          pathOptions={{ 
            color: '#06b6d4', 
            weight: 2, 
            fillOpacity: sentinel1Opacity / 200,  // Half of the opacity value
            fillColor: '#06b6d4' 
          }}
        >
          <Popup>
            <div>
              <h4>{image.title}</h4>
              <p><strong>Date:</strong> {new Date(image.date).toLocaleDateString()}</p>
              <p><strong>Mission:</strong> {image.mission}</p>
              <p><strong>Note:</strong> Thumbnail requires authentication</p>
            </div>
          </Popup>
        </Rectangle>
      ))}
      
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
      
      {showAIS && vessels.map((vessel) => (
        <ShipMarker key={vessel.mmsi} vessel={vessel} />
      ))}
    </MapContainer>
  );
};

export default MapView;

