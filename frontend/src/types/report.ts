export interface DailyReport {
  date: string;
  vesselsTracked: number;
  operationalOutlook: string;
  routiner: string;
  focus: string;
  monitor: string;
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

