import React from 'react';

const Legend: React.FC = () => {
  return (
    <div className="legend">
      <div className="legend-title">LEGEND</div>
      <div className="legend-items">
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#ef4444' }}></div>
          <span>Critical Threat</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#fbbf24' }}></div>
          <span>High Priority</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#06b6d4' }}></div>
          <span>Medium Alert</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#cbd5e1' }}></div>
          <span>Cooperative Vessel</span>
        </div>
      </div>
    </div>
  );
};

export default Legend;

