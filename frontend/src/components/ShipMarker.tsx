import React from 'react';
import { Marker, Popup, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import { Vessel } from '../types/ais';

interface ShipMarkerProps {
  vessel: Vessel;
}

const createShipIcon = (heading: number): L.DivIcon => {
  return L.divIcon({
    className: 'ship-marker-icon',
    html: `
      <div style="transform: rotate(${heading}deg); transform-origin: center;">
        <svg width="24" height="24" viewBox="0 0 24 24">
          <path 
            d="M12 2 L20 20 L12 17 L4 20 Z" 
            fill="#dc2626" 
            stroke="#ffffff" 
            stroke-width="1.5"
          />
        </svg>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
};

export const ShipMarker: React.FC<ShipMarkerProps> = ({ vessel }) => {
  const icon = createShipIcon(vessel.heading || vessel.course);
  
  return (
    <Marker
      position={[vessel.latitude, vessel.longitude]}
      icon={icon}
    >
      <Tooltip direction="top" offset={[0, -12]} permanent={false}>
        <strong>{vessel.name}</strong>
      </Tooltip>
      <Popup maxWidth={300}>
        <div className="ship-popup">
          <h4>{vessel.name}</h4>
          <table>
            <tbody>
              <tr>
                <td><strong>MMSI:</strong></td>
                <td>{vessel.mmsi}</td>
              </tr>
              {vessel.shipType && (
                <tr>
                  <td><strong>Type:</strong></td>
                  <td>{vessel.shipType}</td>
                </tr>
              )}
              <tr>
                <td><strong>Speed:</strong></td>
                <td>{vessel.speed.toFixed(1)} knots</td>
              </tr>
              <tr>
                <td><strong>Course:</strong></td>
                <td>{vessel.course.toFixed(0)}°</td>
              </tr>
              {vessel.destination && (
                <tr>
                  <td><strong>Destination:</strong></td>
                  <td>{vessel.destination}</td>
                </tr>
              )}
              {vessel.length && (
                <tr>
                  <td><strong>Length:</strong></td>
                  <td>{vessel.length}m</td>
                </tr>
              )}
              <tr>
                <td><strong>Updated:</strong></td>
                <td>{new Date(vessel.timestamp).toLocaleTimeString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Popup>
    </Marker>
  );
};

