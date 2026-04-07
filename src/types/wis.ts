export type StationStatus = "ONLINE" | "OFFLINE" | "HIBERNATING";

export interface Station {
  stationId: string;
  name: string;
  gpsLocation: string;
  batteryLevel: number;
  status: StationStatus;
  lastSeen: string;
  registeredAt?: string;
}

export interface WeatherReading {
  id?: number;
  stationId: string;
  gpsLocation?: string;
  temperatureC: number;
  humidity?: number;
  pressureHpa: number;
  windSpeedKmh: number;
  windDirection?: number;
  batteryLevel: number;
  capturedAt: string;
  receivedAt: string;
}

export type AlertSeverity = "CRITICAL" | "WARNING" | "INFO";
export type AlertType = "BATTERY_CRITICAL" | "BATTERY_WARNING" | "SENSOR_FAILURE" | "STATION_OFFLINE";

export interface Alert {
  alertId: string;
  stationId: string;
  type: AlertType;
  severity: AlertSeverity;
  message: string;
  timestamp: string;
}
