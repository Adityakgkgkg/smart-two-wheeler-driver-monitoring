// ============================================================
// Core Type Definitions for Smart Driver Monitoring System
// ============================================================

export type UserRole = "driver" | "org_admin" | "rto_admin";

export type SafetyLevel = "safe" | "moderate" | "high_risk";

export type ViolationType =
  | "overspeeding"
  | "harsh_braking"
  | "sudden_acceleration"
  | "sharp_turn";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  organizationId?: string;
  licenseNumber?: string;
  vehicleNumber?: string;
  phone?: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  adminId: string;
  driverIds: string[];
  fleetSize: number;
  avgScore: number;
  totalViolations: number;
  city: string;
  createdAt: string;
}

export interface Trip {
  id: string;
  driverId: string;
  startTime: string;
  endTime: string;
  duration: number; // minutes
  distance: number; // km
  avgSpeed: number;
  maxSpeed: number;
  score: number;
  violations: Violation[];
  route?: string;
  status: "completed" | "in_progress";
}

export interface Violation {
  id: string;
  tripId: string;
  driverId: string;
  type: ViolationType;
  timestamp: string;
  value: number; // e.g., speed at violation
  threshold: number;
  penalty: number;
  location?: string;
}

export interface SensorData {
  speed: number; // km/h
  acceleration: { x: number; y: number; z: number }; // m/s²
  gyroscope: { x: number; y: number; z: number }; // deg/s
  gps: { lat: number; lng: number };
  timestamp: number;
}

export interface DriveScoreBreakdown {
  total: number;
  overspeeding: number;
  harshBraking: number;
  suddenAcceleration: number;
  sharpTurns: number;
  level: SafetyLevel;
}

export interface DashboardStats {
  totalDrivers: number;
  avgFleetScore: number;
  totalViolations: number;
  totalTrips: number;
  highRiskDrivers: number;
  safeDrivers: number;
}

// Violation thresholds (simple threshold-based detection)
export const THRESHOLDS = {
  MAX_SPEED: 60, // km/h - overspeeding above this
  HARSH_BRAKE_DECEL: -6.0, // m/s² - harsh braking
  SUDDEN_ACCEL: 5.0, // m/s² - sudden acceleration
  SHARP_TURN_GYRO: 120, // deg/s - sharp turn
} as const;

// Penalty values for each violation
export const PENALTIES: Record<ViolationType, number> = {
  overspeeding: 10,
  harsh_braking: 15,
  sudden_acceleration: 10,
  sharp_turn: 10,
} as const;

// Safety level boundaries
export const SAFETY_LEVELS = {
  SAFE_MIN: 80,
  MODERATE_MIN: 50,
} as const;
