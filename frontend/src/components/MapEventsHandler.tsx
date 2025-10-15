import { useMapEvents } from 'react-leaflet';
import { LatLngBounds } from 'leaflet';

interface MapEventsHandlerProps {
  onBoundsChange: (bounds: LatLngBounds) => void;
}

export const MapEventsHandler: React.FC<MapEventsHandlerProps> = ({ onBoundsChange }) => {
  useMapEvents({
    moveend: (e) => {
      const bounds = e.target.getBounds();
      onBoundsChange(bounds);
    },
    zoomend: (e) => {
      const bounds = e.target.getBounds();
      onBoundsChange(bounds);
    },
  });

  return null;
};

