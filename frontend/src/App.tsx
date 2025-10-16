import React, { useState, useEffect } from 'react';
import { LatLngBounds } from 'leaflet';
import MapView from './components/MapView';
import Sidebar from './components/Sidebar';
import { SatelliteImage, SatelliteSearchParams } from './types/satellite';
import { Vessel, VesselFilter } from './types/ais';
import { DailyReport, Risk } from './types/report';
import { SARDetection } from './types/sarDetection';
import { TrackedVessel } from './types/trackedVessel';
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

  const [sentinel1Enabled] = useState(true); // Always enabled
  const [sentinel1Date, setSentinel1Date] = useState(getDefaultDate());
  const [sentinel1Images, setSentinel1Images] = useState<SatelliteImage[]>([{ id: 'dummy', title: '', date: '', cloudCover: 0, mission: '', bbox: [0,0,0,0] }]); // Dummy to trigger display
  const [sentinel1Opacity] = useState(100); // Full opacity
  const [mapBounds, setMapBounds] = useState<LatLngBounds | null>(null);
  const [sarDetections, setSarDetections] = useState<SARDetection[]>([]);

  // Debounce map bounds to avoid excessive API calls
  const debouncedBounds = useDebounce(mapBounds, 500);

  // Mock data for daily report
  const dailyReport: DailyReport = {
    date: '2025-10-15',
    vesselsTracked: 12,
    narrative: `Maritime conditions stable with moderate sea states. All FPSO systems operational.

Two unidentified vessels passed within 2nm of the restricted zone overnight (03:15, 04:47 UTC). Both departed without incident.

SAR imagery shows fishing vessel activity near pipeline corridor (~15km south). Recommend heightened vigilance for unusual vessel patterns.

Routine subsea inspection at 14:00 UTC. 500m exclusion zone will be active.`,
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

  // Mock tracked vessels with paths
  const trackedVessels: TrackedVessel[] = [
    {
      id: 'v1',
      name: 'Northern Star',
      latitude: 71.5,
      longitude: 23.5,
      speed: 12.3,
      heading: 135,
      type: 'Supply Vessel',
      historicalPath: [[71.75, 22.8], [71.7, 23.0], [71.65, 23.15], [71.6, 23.2], [71.55, 23.35], [71.5, 23.5]],
      projectedPaths: {
        hours3: [[71.5, 23.5], [71.45, 23.65], [71.4, 23.8]],
        hours6: [[71.4, 23.8], [71.35, 23.95], [71.3, 24.1]],
        hours12: [[71.3, 24.1], [71.2, 24.3], [71.1, 24.5]],
        hours24: [[71.1, 24.5], [70.9, 24.8], [70.7, 25.1]],
      },
    },
    {
      id: 'v2',
      name: 'Arctic Explorer',
      latitude: 72.2,
      longitude: 21.8,
      speed: 8.5,
      heading: 270,
      type: 'Research Vessel',
      historicalPath: [[72.2, 22.8], [72.2, 22.6], [72.2, 22.3], [72.2, 22.05], [72.2, 21.8]],
      projectedPaths: {
        hours3: [[72.2, 21.8], [72.2, 21.5], [72.2, 21.2]],
        hours6: [[72.2, 21.2], [72.2, 20.9], [72.2, 20.6]],
        hours12: [[72.2, 20.6], [72.2, 20.1], [72.2, 19.6]],
        hours24: [[72.2, 19.6], [72.2, 18.8], [72.2, 18.0]],
      },
    },
    {
      id: 'v3',
      name: 'Barents Hunter',
      latitude: 71.2,
      longitude: 24.8,
      speed: 6.2,
      heading: 45,
      type: 'Fishing Vessel',
      historicalPath: [[71.05, 24.3], [71.1, 24.45], [71.15, 24.6], [71.175, 24.7], [71.2, 24.8]],
      projectedPaths: {
        hours3: [[71.2, 24.8], [71.22, 24.9], [71.24, 25.0]],
        hours6: [[71.24, 25.0], [71.27, 25.15], [71.3, 25.3]],
        hours12: [[71.3, 25.3], [71.35, 25.5], [71.4, 25.7]],
        hours24: [[71.4, 25.7], [71.5, 26.0], [71.6, 26.3]],
      },
    },
    {
      id: 'v4',
      name: 'Nordkapp Trader',
      latitude: 70.5,
      longitude: 22.5,
      speed: 14.8,
      heading: 315,
      type: 'Cargo Ship',
      historicalPath: [[70.2, 23.2], [70.3, 23.0], [70.35, 22.85], [70.4, 22.7], [70.45, 22.6], [70.5, 22.5]],
      projectedPaths: {
        hours3: [[70.5, 22.5], [70.55, 22.35], [70.6, 22.2]],
        hours6: [[70.6, 22.2], [70.7, 22.0], [70.8, 21.8]],
        hours12: [[70.8, 21.8], [71.0, 21.5], [71.2, 21.2]],
        hours24: [[71.2, 21.2], [71.5, 20.8], [71.8, 20.4]],
      },
    },
    {
      id: 'v5',
      name: 'Viking Sentinel',
      latitude: 71.8,
      longitude: 24.2,
      speed: 10.5,
      heading: 180,
      type: 'Patrol Vessel',
      historicalPath: [[72.1, 24.2], [72.0, 24.2], [71.95, 24.2], [71.9, 24.2], [71.85, 24.2], [71.8, 24.2]],
      projectedPaths: {
        hours3: [[71.8, 24.2], [71.75, 24.2], [71.7, 24.2]],
        hours6: [[71.7, 24.2], [71.6, 24.2], [71.5, 24.2]],
        hours12: [[71.5, 24.2], [71.3, 24.2], [71.1, 24.2]],
        hours24: [[71.1, 24.2], [70.8, 24.2], [70.5, 24.2]],
      },
    },
    {
      id: 'v6',
      name: 'Lofoten Express',
      latitude: 70.9,
      longitude: 23.8,
      speed: 16.2,
      heading: 220,
      type: 'Fast Ferry',
      historicalPath: [[71.3, 24.5], [71.2, 24.3], [71.15, 24.15], [71.1, 24.0], [71.0, 23.9], [70.9, 23.8]],
      projectedPaths: {
        hours3: [[70.9, 23.8], [70.8, 23.65], [70.7, 23.5]],
        hours6: [[70.7, 23.5], [70.55, 23.3], [70.4, 23.1]],
        hours12: [[70.4, 23.1], [70.2, 22.8], [70.0, 22.5]],
        hours24: [[70.0, 22.5], [69.6, 22.0], [69.2, 21.5]],
      },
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
      }
    };

    fetchSentinel1();
  }, [sentinel1Enabled, debouncedBounds, sentinel1Date]);

  // Fetch SAR ship detections when bounds or date change
  useEffect(() => {
    if (!debouncedBounds) {
      return;
    }

    const fetchDetections = async (): Promise<void> => {
      try {
        const sw = debouncedBounds.getSouthWest();
        const ne = debouncedBounds.getNorthEast();
        
        const response = await apiService.getSARDetections(
          [sw.lng, sw.lat, ne.lng, ne.lat],
          sentinel1Date
        );
        
        setSarDetections(response.detections);
      } catch (err) {
        console.error('Failed to fetch SAR detections:', err);
        setSarDetections([]);
      }
    };

    fetchDetections();
  }, [debouncedBounds, sentinel1Date]);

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
          sarDetections={sarDetections}
          trackedVessels={trackedVessels}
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
          sentinel1Date={sentinel1Date}
          onSentinel1DateChange={setSentinel1Date}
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

