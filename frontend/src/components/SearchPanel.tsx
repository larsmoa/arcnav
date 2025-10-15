import React, { useState } from 'react';
import { SatelliteSearchParams } from '../types/satellite';

interface SearchPanelProps {
  onSearch: (params: SatelliteSearchParams) => Promise<void>;
  loading: boolean;
}

const SearchPanel: React.FC<SearchPanelProps> = ({ onSearch, loading }) => {
  // Get date 7 days ago as default
  const getDefaultDate = (): string => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return date.toISOString().split('T')[0];
  };

  const [date, setDate] = useState(getDefaultDate());
  const [cloudCover, setCloudCover] = useState(30);
  const [mission, setMission] = useState<'sentinel-1' | 'sentinel-2' | 'sentinel-3'>('sentinel-1');
  const [west, setWest] = useState(-1.0);
  const [south, setSouth] = useState(51.0);
  const [east, setEast] = useState(1.0);
  const [north, setNorth] = useState(52.0);

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    
    const params: SatelliteSearchParams = {
      bbox: [west, south, east, north],
      date,
      cloudCover,
      mission,
    };
    
    onSearch(params);
  };

  return (
    <div className="search-panel">
      <h3>Search Satellite Imagery</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="mission">Mission</label>
          <select 
            id="mission"
            value={mission} 
            onChange={(e): void => setMission(e.target.value as typeof mission)}
          >
            <option value="sentinel-1">Sentinel-1 (SAR)</option>
            <option value="sentinel-2">Sentinel-2 (Optical)</option>
            <option value="sentinel-3">Sentinel-3 (Ocean/Land)</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input 
            id="date"
            type="date" 
            value={date} 
            onChange={(e): void => setDate(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="cloudCover">Max Cloud Cover: {cloudCover}%</label>
          <input 
            id="cloudCover"
            type="range" 
            min="0" 
            max="100" 
            value={cloudCover} 
            onChange={(e): void => setCloudCover(Number(e.target.value))}
          />
        </div>

        <div className="form-group">
          <label>Bounding Box</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <input 
              type="number" 
              placeholder="West" 
              value={west} 
              onChange={(e): void => setWest(Number(e.target.value))}
              step="0.1"
            />
            <input 
              type="number" 
              placeholder="South" 
              value={south} 
              onChange={(e): void => setSouth(Number(e.target.value))}
              step="0.1"
            />
            <input 
              type="number" 
              placeholder="East" 
              value={east} 
              onChange={(e): void => setEast(Number(e.target.value))}
              step="0.1"
            />
            <input 
              type="number" 
              placeholder="North" 
              value={north} 
              onChange={(e): void => setNorth(Number(e.target.value))}
              step="0.1"
            />
          </div>
        </div>

        <button 
          type="submit" 
          className="search-button" 
          disabled={loading}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>
    </div>
  );
};

export default SearchPanel;

