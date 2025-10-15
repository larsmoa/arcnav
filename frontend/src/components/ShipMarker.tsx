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
      <div style="transform: rotate(${heading}deg); transform-origin: center; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));">
        <svg width="28" height="28" viewBox="0 0 28 28">
          <path 
            d="M14 3 L22 23 L14 19 L6 23 Z" 
            fill="#06b6d4" 
            stroke="#0e7490" 
            stroke-width="2"
            stroke-linejoin="round"
          />
        </svg>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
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

