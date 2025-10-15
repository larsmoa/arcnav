import React, { useState } from 'react';
import { DailyReport, Risk } from '../types/report';
import RiskAlert from './RiskAlert';
import Legend from './Legend';
import SearchPanel from './SearchPanel';
import LayerControls from './LayerControls';
import { AISFilters } from './AISFilters';
import { SatelliteSearchParams } from '../types/satellite';
import { VesselFilter } from '../types/ais';

interface SidebarProps {
  // Daily Report props
  dailyReport: DailyReport;
  risks: Risk[];
  
  // Search & Layers props
  onSearch: (params: SatelliteSearchParams) => Promise<void>;
  loading: boolean;
  showOSM: boolean;
  showSatellite: boolean;
  showAIS: boolean;
  onToggleOSM: () => void;
  onToggleSatellite: () => void;
  onToggleAIS: () => void;
  
  // AIS Filters props
  aisFilters: VesselFilter;
  onAISFiltersChange: (filters: VesselFilter) => void;
  vesselCount: number;
  aisVisible: boolean;
  
  // Sentinel-1 date control
  sentinel1Date: string;
  onSentinel1DateChange: (date: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  dailyReport,
  risks,
  onSearch,
  loading,
  showOSM,
  showSatellite,
  showAIS,
  onToggleOSM,
  onToggleSatellite,
  onToggleAIS,
  aisFilters,
  onAISFiltersChange,
  vesselCount,
  aisVisible,
  sentinel1Date,
  onSentinel1DateChange,
}) => {
  const [activeTab, setActiveTab] = useState<'report' | 'search'>('report');
  const [detailsExpanded, setDetailsExpanded] = useState(false);

  return (
    <div className="sidebar">
      <div className="sidebar-tabs">
        <button
          className={`tab-button ${activeTab === 'report' ? 'active' : ''}`}
          onClick={(): void => setActiveTab('report')}
        >
          Daily Report
        </button>
        <button
          className={`tab-button ${activeTab === 'search' ? 'active' : ''}`}
          onClick={(): void => setActiveTab('search')}
        >
          Search & Layers
        </button>
      </div>

      <div className="sidebar-content">
        {activeTab === 'report' ? (
          <div className="daily-report">
            <div className="vessels-tracked">
              <div className="vessels-label">VESSELS TRACKED</div>
              <div className="vessels-count">{dailyReport.vesselsTracked}</div>
            </div>

            <div className="report-section">
              <h3>Daily Report</h3>
              <div className="report-item">
                <span className="report-label">Date:</span>
                <span className="report-value">{dailyReport.date}</span>
              </div>
              <div className="report-item">
                <span className="report-label">Operational Outlook:</span>
                <span className="report-value">{dailyReport.operationalOutlook}</span>
              </div>
              <div className="report-item">
                <span className="report-label">Routiner:</span>
                <span className="report-value">{dailyReport.routiner}</span>
              </div>
              <div className="report-item">
                <span className="report-label">Focus:</span>
                <span className="report-value">{dailyReport.focus}</span>
              </div>
              <div className="report-item">
                <span className="report-label">Monitor:</span>
                <span className="report-value">{dailyReport.monitor}</span>
              </div>
            </div>

            <div className="risks-section">
              <h3>Risks</h3>
              {risks.map((risk) => (
                <RiskAlert key={risk.id} risk={risk} />
              ))}
            </div>

            <Legend />

            <div className="details-section">
              <button
                className="details-toggle"
                onClick={(): void => setDetailsExpanded(!detailsExpanded)}
              >
                Details
              </button>
              {detailsExpanded && (
                <div className="details-content">
                  <p>Additional operational details and vessel information will appear here.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="search-layers-tab">
            <SearchPanel onSearch={onSearch} loading={loading} />
            
            <div className="sentinel1-date-control">
              <label htmlFor="s1-date">Sentinel-1 Date:</label>
              <input
                id="s1-date"
                type="date"
                value={sentinel1Date}
                onChange={(e): void => onSentinel1DateChange(e.target.value)}
              />
            </div>
            
            <div className="layers-section">
              <LayerControls
                showOSM={showOSM}
                showSatellite={showSatellite}
                showAIS={showAIS}
                onToggleOSM={onToggleOSM}
                onToggleSatellite={onToggleSatellite}
                onToggleAIS={onToggleAIS}
              />
            </div>

            <div className="ais-filters-section">
              <AISFilters
                filters={aisFilters}
                onChange={onAISFiltersChange}
                vesselCount={vesselCount}
                visible={aisVisible}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;

