import React from 'react';
import { MapContainer, TileLayer, Rectangle, Popup } from 'react-leaflet';
import { LatLngBoundsExpression } from 'leaflet';
import { SatelliteImage } from '../types/satellite';
import { Vessel } from '../types/ais';
import { ShipMarker } from './ShipMarker';
import 'leaflet/dist/leaflet.css';

interface MapViewProps {
  images: SatelliteImage[];
  showOSM: boolean;
  showSatellite: boolean;
  vessels?: Vessel[];
  showAIS?: boolean;
}

const MapView: React.FC<MapViewProps> = ({ images, showOSM, showSatellite, vessels = [], showAIS = false }) => {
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
      {showOSM && (
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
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

