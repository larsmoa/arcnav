import React from 'react';

interface LayerControlsProps {
  showOSM: boolean;
  showSatellite: boolean;
  showAIS: boolean;
  onToggleOSM: () => void;
  onToggleSatellite: () => void;
  onToggleAIS: () => void;
}

const LayerControls: React.FC<LayerControlsProps> = ({
  showOSM,
  showSatellite,
  showAIS,
  onToggleOSM,
  onToggleSatellite,
  onToggleAIS,
}) => {
  return (
    <div className="layer-controls">
      <h4>Map Layers</h4>
      <div className="layer-control">
        <input 
          type="checkbox" 
          id="osm-layer"
          checked={showOSM} 
          onChange={onToggleOSM}
        />
        <label htmlFor="osm-layer">OpenStreetMap</label>
      </div>
      <div className="layer-control">
        <input 
          type="checkbox" 
          id="satellite-layer"
          checked={showSatellite} 
          onChange={onToggleSatellite}
        />
        <label htmlFor="satellite-layer">Satellite Imagery</label>
      </div>
      <div className="layer-control">
        <input 
          type="checkbox" 
          id="ais-layer"
          checked={showAIS} 
          onChange={onToggleAIS}
        />
        <label htmlFor="ais-layer">AIS Ships</label>
      </div>
    </div>
  );
};

export default LayerControls;

