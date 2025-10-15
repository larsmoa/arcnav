import React from 'react';
import { Risk } from '../types/report';

interface RiskAlertProps {
  risk: Risk;
}

const RiskAlert: React.FC<RiskAlertProps> = ({ risk }) => {
  const severityColor = risk.severity === 'critical' ? '#ef4444' : '#fbbf24';
  const severityIcon = risk.severity === 'critical' ? '⚠' : '⚠';

  return (
    <div className="risk-card" style={{ borderColor: severityColor }}>
      <div className="risk-header">
        <div className="risk-icon-title">
          <span className="risk-ship-icon">🚢</span>
          <h4>{risk.title}</h4>
        </div>
        {risk.severity === 'critical' && (
          <div className="risk-severity">
            <span className="severity-icon">{severityIcon}</span>
            <span className="severity-count">2</span>
          </div>
        )}
        {risk.severity === 'warning' && (
          <span className="warning-icon">{severityIcon}</span>
        )}
      </div>
      <p className="risk-description">{risk.description}</p>
    </div>
  );
};

export default RiskAlert;

