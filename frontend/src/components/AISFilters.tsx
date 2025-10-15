import React, { useState, useEffect } from 'react';
import { VesselFilter, ShipType } from '../types/ais';
import { apiService } from '../services/api';

interface AISFiltersProps {
  filters: VesselFilter;
  onChange: (filters: VesselFilter) => void;
  vesselCount: number;
  visible: boolean;
}

export const AISFilters: React.FC<AISFiltersProps> = ({
  filters,
  onChange,
  vesselCount,
  visible,
}) => {
  const [shipTypes, setShipTypes] = useState<ShipType[]>([]);
  const [expanded, setExpanded] = useState(false);
  
  useEffect(() => {
    const loadShipTypes = async (): Promise<void> => {
      try {
        const data = await apiService.getShipTypes();
        setShipTypes(data.shipTypes);
      } catch (error) {
        console.error('Failed to load ship types:', error);
      }
    };
    
    if (visible) {
      loadShipTypes();
    }
  }, [visible]);
  
  if (!visible) return null;
  
  return (
    <div className="ais-filters">
      <div className="ais-filters-header" onClick={(): void => setExpanded(!expanded)}>
        <h4>AIS Filters</h4>
        <span className="vessel-count">{vesselCount} vessels</span>
        <button className="toggle-btn" type="button">{expanded ? '▼' : '▲'}</button>
      </div>
      
      {expanded && (
        <div className="ais-filters-content">
          <div className="filter-group">
            <label htmlFor="ship-name">Name:</label>
            <input
              id="ship-name"
              type="text"
              value={filters.name || ''}
              onChange={(e): void => {
                const newFilters = { ...filters };
                if (e.target.value) {
                  newFilters.name = e.target.value;
                } else {
                  delete newFilters.name;
                }
                onChange(newFilters);
              }}
              placeholder="Search vessel name..."
            />
          </div>
          
          <div className="filter-group">
            <label htmlFor="ship-type">Type:</label>
            <select
              id="ship-type"
              value={filters.shipType || ''}
              onChange={(e): void => {
                const newFilters = { ...filters };
                if (e.target.value) {
                  newFilters.shipType = e.target.value;
                } else {
                  delete newFilters.shipType;
                }
                onChange(newFilters);
              }}
            >
              <option value="">All Types</option>
              {shipTypes.map(type => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="filter-group">
            <label>Length (m):</label>
            <div className="range-inputs">
              <input
                type="number"
                placeholder="Min"
                value={filters.minLength || ''}
                onChange={(e): void => {
                  const newFilters = { ...filters };
                  if (e.target.value) {
                    newFilters.minLength = Number(e.target.value);
                  } else {
                    delete newFilters.minLength;
                  }
                  onChange(newFilters);
                }}
              />
              <span>to</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxLength || ''}
                onChange={(e): void => {
                  const newFilters = { ...filters };
                  if (e.target.value) {
                    newFilters.maxLength = Number(e.target.value);
                  } else {
                    delete newFilters.maxLength;
                  }
                  onChange(newFilters);
                }}
              />
            </div>
          </div>
          
          <div className="filter-group">
            <label>Speed (knots):</label>
            <div className="range-inputs">
              <input
                type="number"
                placeholder="Min"
                value={filters.minSpeed || ''}
                onChange={(e): void => {
                  const newFilters = { ...filters };
                  if (e.target.value) {
                    newFilters.minSpeed = Number(e.target.value);
                  } else {
                    delete newFilters.minSpeed;
                  }
                  onChange(newFilters);
                }}
              />
              <span>to</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxSpeed || ''}
                onChange={(e): void => {
                  const newFilters = { ...filters };
                  if (e.target.value) {
                    newFilters.maxSpeed = Number(e.target.value);
                  } else {
                    delete newFilters.maxSpeed;
                  }
                  onChange(newFilters);
                }}
              />
            </div>
          </div>
          
          <button 
            className="clear-filters-btn"
            onClick={(): void => onChange({})}
            type="button"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};

