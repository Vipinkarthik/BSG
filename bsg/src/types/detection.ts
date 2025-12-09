export interface Camera {
  id: string;
  name: string;
  location: string;
  status: 'active' | 'inactive' | 'alert';
  streamUrl?: string;
}

export interface Detection {
  id: string;
  cameraId: string;
  cameraName: string;
  location: string;
  timestamp: Date;
  snapshotUrl: string;
  personDetails: PersonDetails | null;
  acknowledged: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface PersonDetails {
  faceId: string;
  confidence: number;
  name: string | null;
  age?: number;
  gender?: string;
  features?: string[];
}

export interface Alert {
  id: string;
  detectionId: string;
  cameraId: string;
  cameraName: string;
  location: string;
  timestamp: Date;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  acknowledged: boolean;
  snapshotUrl: string;
  personDetails: PersonDetails | null;
}

export interface Incident {
  id: string;
  alertId: string;
  cameraId: string;
  cameraName: string;
  location: string;
  timestamp: Date;
  responseTime: number; // in seconds
  detectionAccuracy: number | null; // percentage or null if N/A
  resolved: boolean;
  snapshotUrl: string;
}

export interface SettingsItem {
  id: string;
  category: string;
  label: string;
  value: string | number | boolean;
  type: 'text' | 'number' | 'toggle' | 'select';
  options?: string[];
  description?: string;
}
