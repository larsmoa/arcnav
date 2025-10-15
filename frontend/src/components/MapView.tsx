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
  sentinel1Date?: string;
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
      
      {showAIS && vessels.map((vessel) => (
        <ShipMarker key={vessel.mmsi} vessel={vessel} />
      ))}
    </MapContainer>
  );
};

export default MapView;

