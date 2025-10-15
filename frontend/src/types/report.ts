export interface DailyReport {
  date: string;
  vesselsTracked: number;
  narrative: string;
}

export interface Risk {
  id: string;
  severity: 'warning' | 'critical';
  title: string;
  description: string;
  icon: string;
}

export interface VesselStatus {
  id: string;
  name: string;
  color: string;
}

