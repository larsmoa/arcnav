import React, { useState, useEffect } from 'react';
import MapView from './components/MapView';
import SearchPanel from './components/SearchPanel';
import LayerControls from './components/LayerControls';
import { AISFilters } from './components/AISFilters';
import { SatelliteImage, SatelliteSearchParams } from './types/satellite';
import { Vessel, VesselFilter } from './types/ais';
import { apiService } from './services/api';

interface AppProps {}

const App: React.FC<AppProps> = () => {
  const [images, setImages] = useState<SatelliteImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOSM, setShowOSM] = useState(true);
  const [showSatellite, setShowSatellite] = useState(false);
  
  // AIS state
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [showAIS, setShowAIS] = useState(false);
  const [aisFilters, setAISFilters] = useState<VesselFilter>({});
  const [vesselCount, setVesselCount] = useState(0);
  const [aisConfigured, setAISConfigured] = useState(false);

  // Check AIS configuration on mount
  useEffect(() => {
    const checkAISHealth = async (): Promise<void> => {
      try {
        const health = await apiService.getAISHealth();
        setAISConfigured(health.status === 'configured');
      } catch (error) {
        console.error('Failed to check AIS health:', error);
        setAISConfigured(false);
      }
    };
    
    checkAISHealth();
  }, []);

  // Fetch vessels when AIS is enabled or filters change
  useEffect(() => {
    if (!showAIS || !aisConfigured) {
      setVessels([]);
      setVesselCount(0);
      return;
    }
    
    const fetchVessels = async (): Promise<void> => {
      try {
        // Default bounds for North Sea / Norwegian coast
        // In a more complete implementation, this would come from the map bounds
        const bounds = {
          north: 65,
          south: 55,
          east: 15,
          west: 0,
        };
        
        const data = await apiService.getVessels(bounds, aisFilters);
        setVessels(data.vessels);
        setVesselCount(data.count);
      } catch (error) {
        console.error('Failed to fetch vessels:', error);
        setError('Failed to fetch AIS vessel data. Please try again.');
      }
    };
    
    fetchVessels();
    // Auto-refresh every 60 seconds
    const interval = setInterval(fetchVessels, 60000);
    
    return (): void => clearInterval(interval);
  }, [showAIS, aisFilters, aisConfigured]);

  const handleSearch = async (params: SatelliteSearchParams): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.searchSatelliteImages(params);
      setImages(response.images);
      if (response.images.length > 0) {
        setShowSatellite(true);
      }
    } catch (err) {
      setError('Failed to search satellite images. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="app-header">
        <h1 className="app-title">Satellite Mapping Application</h1>
        <div>Copernicus/Sentinel Imagery</div>
      </header>
      <div className="app-content">
        <SearchPanel onSearch={handleSearch} loading={loading} />
        <LayerControls 
          showOSM={showOSM}
          showSatellite={showSatellite}
          showAIS={showAIS}
          onToggleOSM={(): void => setShowOSM(!showOSM)}
          onToggleSatellite={(): void => setShowSatellite(!showSatellite)}
          onToggleAIS={(): void => setShowAIS(!showAIS)}
        />
        <AISFilters
          filters={aisFilters}
          onChange={setAISFilters}
          vesselCount={vesselCount}
          visible={showAIS && aisConfigured}
        />
        <MapView 
          images={images}
          showOSM={showOSM}
          showSatellite={showSatellite}
          vessels={vessels}
          showAIS={showAIS}
        />
        {loading && (
          <div className="loading">Loading satellite imagery...</div>
        )}
        {error && (
          <div className="error">{error}</div>
        )}
      </div>
    </>
  );
};

export default App;

