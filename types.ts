export interface SensorData {
  x: number;
  y: number;
  z: number;
  svm: number; // Signal Vector Magnitude
  timestamp: number;
}

export interface AppConfig {
  emergencyPhone: string;
  sensitivity: 'low' | 'medium' | 'high';
}

export enum AppStatus {
  IDLE = 'IDLE',
  MONITORING = 'MONITORING',
  WARNING = 'WARNING', // Potential fall detected, countdown active
  SOS_SENT = 'SOS_SENT',
}

export interface LocationData {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
}
