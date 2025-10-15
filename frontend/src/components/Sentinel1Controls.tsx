import React from 'react';

interface Sentinel1ControlsProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  date: string;
  onDateChange: (date: string) => void;
  opacity: number;
  onOpacityChange: (opacity: number) => void;
  loading: boolean;
  sceneCount: number;
}

export const Sentinel1Controls: React.FC<Sentinel1ControlsProps> = ({
  enabled,
  onToggle,
  date,
  onDateChange,
  opacity,
  onOpacityChange,
  loading,
  sceneCount,
}) => {
  return (
    <div className="sentinel1-controls">
      <h4>Sentinel-1 Auto-Overlay</h4>
      
      <div className="control-group">
        <div className="toggle-control">
          <input
            type="checkbox"
            id="sentinel1-enable"
            checked={enabled}
            onChange={(e): void => onToggle(e.target.checked)}
          />
          <label htmlFor="sentinel1-enable">Enable Auto-Load</label>
        </div>
      </div>

      {enabled && (
        <>
          <div className="control-group">
            <label htmlFor="sentinel1-date">Date:</label>
            <input
              id="sentinel1-date"
              type="date"
              value={date}
              onChange={(e): void => onDateChange(e.target.value)}
            />
          </div>

          <div className="control-group">
            <label htmlFor="sentinel1-opacity">
              Opacity: {opacity}%
            </label>
            <input
              id="sentinel1-opacity"
              type="range"
              min="0"
              max="100"
              value={opacity}
              onChange={(e): void => onOpacityChange(Number(e.target.value))}
              className="opacity-slider"
            />
          </div>

          <div className="status-message">
            {loading ? (
              <span className="loading-text">Loading imagery...</span>
            ) : sceneCount > 0 ? (
              <span className="success-text">{sceneCount} scene{sceneCount !== 1 ? 's' : ''} loaded</span>
            ) : (
              <span className="info-text">No imagery available</span>
            )}
          </div>
        </>
      )}
    </div>
  );
};

