import React, { useState } from 'react';
import { Marker, Tooltip, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { TrackedVessel } from '../types/trackedVessel';

interface TrackedVesselMarkerProps {
  vessel: TrackedVessel;
}

export const TrackedVesselMarker: React.FC<TrackedVesselMarkerProps> = ({ vessel }) => {
  const [showPaths, setShowPaths] = useState(false);

  const createVesselIcon = (heading: number): L.DivIcon => {
    return L.divIcon({
      className: 'tracked-vessel-icon',
      html: `
        <div style="transform: rotate(${heading}deg); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));">
          <svg width="24" height="24" viewBox="0 0 24 24">
            <path
              d="M12 2 L18 20 L12 17 L6 20 Z"
              fill="#06b6d4"
              stroke="#0e7490"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -12],
    });
  };

  const icon = createVesselIcon(vessel.heading);

  return (
    <>
      <Marker
        position={[vessel.latitude, vessel.longitude]}
        icon={icon}
        eventHandlers={{
          click: () => setShowPaths(!showPaths),
        }}
      >
        <Tooltip direction="top" offset={[0, -12]} permanent={false}>
          <div style={{ fontSize: '0.75rem' }}>
            <strong>{vessel.name}</strong><br/>
            {vessel.speed.toFixed(1)} kts | {vessel.heading}°
          </div>
        </Tooltip>
        <Popup>
          <div style={{ minWidth: '200px' }}>
            <h4 style={{ marginBottom: '0.5rem' }}>{vessel.name}</h4>
            <table style={{ width: '100%', fontSize: '0.875rem' }}>
              <tbody>
                <tr>
                  <td><strong>Type:</strong></td>
                  <td>{vessel.type}</td>
                </tr>
                <tr>
                  <td><strong>Speed:</strong></td>
                  <td>{vessel.speed.toFixed(1)} knots</td>
                </tr>
                <tr>
                  <td><strong>Heading:</strong></td>
                  <td>{vessel.heading}°</td>
                </tr>
                <tr>
                  <td><strong>Position:</strong></td>
                  <td>{vessel.latitude.toFixed(4)}°N, {vessel.longitude.toFixed(4)}°E</td>
                </tr>
              </tbody>
            </table>
            <p style={{ marginTop: '0.75rem', fontSize: '0.75rem', fontStyle: 'italic' }}>
              Click marker to {showPaths ? 'hide' : 'show'} historical and projected paths
            </p>
          </div>
        </Popup>
      </Marker>

      {/* Historical path */}
      {showPaths && vessel.historicalPath.length > 0 && (
        <Polyline
          positions={vessel.historicalPath}
          pathOptions={{
            color: '#94a3b8',
            weight: 2,
            opacity: 0.6,
            dashArray: '5, 5',
          }}
        />
      )}

      {/* Projected paths */}
      {showPaths && (
        <>
          <Polyline
            positions={vessel.projectedPaths.hours3}
            pathOptions={{
              color: '#22c55e',
              weight: 2,
              opacity: 0.7,
            }}
          />
          <Polyline
            positions={vessel.projectedPaths.hours6}
            pathOptions={{
              color: '#eab308',
              weight: 2,
              opacity: 0.6,
            }}
          />
          <Polyline
            positions={vessel.projectedPaths.hours12}
            pathOptions={{
              color: '#f97316',
              weight: 2,
              opacity: 0.5,
            }}
          />
          <Polyline
            positions={vessel.projectedPaths.hours24}
            pathOptions={{
              color: '#ef4444',
              weight: 2,
              opacity: 0.4,
            }}
          />
        </>
      )}
    </>
  );
};

