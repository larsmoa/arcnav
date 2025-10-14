import React, { useState } from 'react';
import MapView from './components/MapView';
import SearchPanel from './components/SearchPanel';
import LayerControls from './components/LayerControls';
import { SatelliteImage, SatelliteSearchParams } from './types/satellite';
import { apiService } from './services/api';

interface AppProps {}

const App: React.FC<AppProps> = () => {
  const [images, setImages] = useState<SatelliteImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOSM, setShowOSM] = useState(true);
  const [showSatellite, setShowSatellite] = useState(false);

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
          onToggleOSM={(): void => setShowOSM(!showOSM)}
          onToggleSatellite={(): void => setShowSatellite(!showSatellite)}
        />
        <MapView 
          images={images}
          showOSM={showOSM}
          showSatellite={showSatellite}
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

