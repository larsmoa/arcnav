import React, { useState, useEffect } from 'react';
import { LatLngBounds } from 'leaflet';
import MapView from './components/MapView';
import Sidebar from './components/Sidebar';
import { SatelliteImage, SatelliteSearchParams } from './types/satellite';
import { Vessel, VesselFilter } from './types/ais';
import { DailyReport, Risk } from './types/report';
import { apiService } from './services/api';
import { useDebounce } from './hooks/useDebounce';

interface AppProps {}

const App: React.FC<AppProps> = () => {
  const [images, setImages] = useState<SatelliteImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOSM, setShowOSM] = useState(true);
  const [showSatellite, setShowSatellite] = useState(false);
  
  // AIS state - disabled by default
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [showAIS, setShowAIS] = useState(false);
  const [aisFilters, setAISFilters] = useState<VesselFilter>({});
  const [vesselCount, setVesselCount] = useState(0);
  const [aisConfigured, setAISConfigured] = useState(false);

  // Sentinel-1 overlay state
  const getDefaultDate = (): string => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return date.toISOString().split('T')[0];
  };

  const [sentinel1Enabled, setSentinel1Enabled] = useState(false);
  const [sentinel1Date, setSentinel1Date] = useState(getDefaultDate());
  const [sentinel1Images, setSentinel1Images] = useState<SatelliteImage[]>([]);
  const [sentinel1Opacity, setSentinel1Opacity] = useState(65);
  const [sentinel1Loading, setSentinel1Loading] = useState(false);
  const [mapBounds, setMapBounds] = useState<LatLngBounds | null>(null);

  // Debounce map bounds to avoid excessive API calls
  const debouncedBounds = useDebounce(mapBounds, 500);

  // Mock data for daily report
  const dailyReport: DailyReport = {
    date: '2024-10-27',
    vesselsTracked: 6,
    operationalOutlook: 'Routine maintenance scheduled.',
    routiner: 'Moderate state, åvestuleid.',
    focus: 'Heightneel vigilance regarding vessel seaill near.',
    monitor: 'for pipleine pending.',
  };

  const risks: Risk[] = [
    {
      id: '1',
      severity: 'warning',
      title: 'Possible dark ship nearby',
      description: 'Unidentified vessel detected 13 NM SW of Transporter Offline for 12 hours. Investigation pending.',
      icon: 'ship',
    },
    {
      id: '2',
      severity: 'critical',
      title: 'Reported fishing activity above',
      description: 'Above subsea assets observed near pipleine corus corridor. Potential anchor drag risk.',
      icon: 'ship',
    },
  ];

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

  // Auto-fetch Sentinel-1 imagery when enabled and bounds change
  useEffect(() => {
    if (!sentinel1Enabled || !debouncedBounds) {
      setSentinel1Images([]);
      return;
    }

    const fetchSentinel1 = async (): Promise<void> => {
      setSentinel1Loading(true);
      try {
        const sw = debouncedBounds.getSouthWest();
        const ne = debouncedBounds.getNorthEast();
        
        const params: SatelliteSearchParams = {
          bbox: [sw.lng, sw.lat, ne.lng, ne.lat],
          date: sentinel1Date,
          mission: 'sentinel-1',
        };

        const response = await apiService.searchSatelliteImages(params);
        setSentinel1Images(response.images);
      } catch (err) {
        console.error('Failed to fetch Sentinel-1 imagery:', err);
        setSentinel1Images([]);
      } finally {
        setSentinel1Loading(false);
      }
    };

    fetchSentinel1();
  }, [sentinel1Enabled, debouncedBounds, sentinel1Date]);

  const handleBoundsChange = (bounds: LatLngBounds): void => {
    setMapBounds(bounds);
  };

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
    <div className="app-container">
      <div className="app-content">
        <MapView 
          images={images}
          showOSM={showOSM}
          showSatellite={showSatellite}
          vessels={vessels}
          showAIS={showAIS}
          sentinel1Images={sentinel1Images}
          sentinel1Opacity={sentinel1Opacity}
          sentinel1Date={sentinel1Date}
          onBoundsChange={handleBoundsChange}
        />
        <Sidebar
          dailyReport={dailyReport}
          risks={risks}
          onSearch={handleSearch}
          loading={loading}
          showOSM={showOSM}
          showSatellite={showSatellite}
          showAIS={showAIS}
          onToggleOSM={(): void => setShowOSM(!showOSM)}
          onToggleSatellite={(): void => setShowSatellite(!showSatellite)}
          onToggleAIS={(): void => setShowAIS(!showAIS)}
          aisFilters={aisFilters}
          onAISFiltersChange={setAISFilters}
          vesselCount={vesselCount}
          aisVisible={showAIS && aisConfigured}
          sentinel1Enabled={sentinel1Enabled}
          sentinel1Date={sentinel1Date}
          sentinel1Opacity={sentinel1Opacity}
          sentinel1Loading={sentinel1Loading}
          sentinel1SceneCount={sentinel1Images.length}
          onSentinel1Toggle={setSentinel1Enabled}
          onSentinel1DateChange={setSentinel1Date}
          onSentinel1OpacityChange={setSentinel1Opacity}
        />
        {loading && (
          <div className="loading-overlay">Loading satellite imagery...</div>
        )}
        {error && (
          <div className="error-overlay">{error}</div>
        )}
      </div>
    </div>
  );
};

export default App;

