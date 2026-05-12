// ============================================================
// Sensor Simulator — generates realistic driving data
// Uses simple thresholds, NOT ML, for violation detection
// ============================================================

import {
  SensorData,
  ViolationType,
  Violation,
  THRESHOLDS,
  PENALTIES,
} from "@/types";

let simulationInterval: ReturnType<typeof setInterval> | null = null;

/** Generate a single frame of simulated sensor data */
export function generateSensorFrame(elapsed: number): SensorData {
  // Speed follows a sine-ish pattern with noise to look realistic
  const baseSpeed = 35 + 20 * Math.sin(elapsed * 0.003) + (Math.random() - 0.5) * 15;
  const speed = Math.max(0, Math.min(90, baseSpeed));

  // Acceleration with occasional spikes
  const accelX = (Math.random() - 0.5) * 4;
  const accelY = (Math.random() - 0.5) * 4;
  // Simulate occasional harsh braking / sudden acceleration
  const spike = Math.random() < 0.05 ? (Math.random() > 0.5 ? 8 : -8) : 0;
  const accelZ = (Math.random() - 0.5) * 3 + spike;

  // Gyroscope — occasional sharp turns
  const gyroSpike = Math.random() < 0.04 ? (Math.random() > 0.5 ? 140 : -140) : 0;
  const gyroX = (Math.random() - 0.5) * 30 + gyroSpike;
  const gyroY = (Math.random() - 0.5) * 20;
  const gyroZ = (Math.random() - 0.5) * 25;

  // GPS wanders around Bengaluru center
  const lat = 12.9716 + (Math.random() - 0.5) * 0.01;
  const lng = 77.5946 + (Math.random() - 0.5) * 0.01;

  return {
    speed: Math.round(speed * 10) / 10,
    acceleration: {
      x: Math.round(accelX * 100) / 100,
      y: Math.round(accelY * 100) / 100,
      z: Math.round(accelZ * 100) / 100,
    },
    gyroscope: {
      x: Math.round(gyroX * 10) / 10,
      y: Math.round(gyroY * 10) / 10,
      z: Math.round(gyroZ * 10) / 10,
    },
    gps: { lat, lng },
    timestamp: Date.now(),
  };
}

/** Simple threshold-based violation detection */
export function detectViolations(
  data: SensorData,
  tripId: string,
  driverId: string
): Violation | null {
  const ts = new Date().toISOString();

  // Overspeeding check
  if (data.speed > THRESHOLDS.MAX_SPEED) {
    return {
      id: `v-${Date.now()}`,
      tripId,
      driverId,
      type: "overspeeding",
      timestamp: ts,
      value: data.speed,
      threshold: THRESHOLDS.MAX_SPEED,
      penalty: PENALTIES.overspeeding,
    };
  }

  // Harsh braking check (large negative Z acceleration)
  if (data.acceleration.z < THRESHOLDS.HARSH_BRAKE_DECEL) {
    return {
      id: `v-${Date.now()}`,
      tripId,
      driverId,
      type: "harsh_braking",
      timestamp: ts,
      value: data.acceleration.z,
      threshold: THRESHOLDS.HARSH_BRAKE_DECEL,
      penalty: PENALTIES.harsh_braking,
    };
  }

  // Sudden acceleration check
  if (data.acceleration.z > THRESHOLDS.SUDDEN_ACCEL) {
    return {
      id: `v-${Date.now()}`,
      tripId,
      driverId,
      type: "sudden_acceleration",
      timestamp: ts,
      value: data.acceleration.z,
      threshold: THRESHOLDS.SUDDEN_ACCEL,
      penalty: PENALTIES.sudden_acceleration,
    };
  }

  // Sharp turn check (gyroscope X axis)
  if (Math.abs(data.gyroscope.x) > THRESHOLDS.SHARP_TURN_GYRO) {
    return {
      id: `v-${Date.now()}`,
      tripId,
      driverId,
      type: "sharp_turn",
      timestamp: ts,
      value: Math.abs(data.gyroscope.x),
      threshold: THRESHOLDS.SHARP_TURN_GYRO,
      penalty: PENALTIES.sharp_turn,
    };
  }

  return null;
}

/** Start the simulation loop */
export function startSimulation(
  onData: (data: SensorData) => void,
  intervalMs = 500
): () => void {
  const startTime = Date.now();

  simulationInterval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    const frame = generateSensorFrame(elapsed);
    onData(frame);
  }, intervalMs);

  // Return cleanup function
  return () => {
    if (simulationInterval) {
      clearInterval(simulationInterval);
      simulationInterval = null;
    }
  };
}

/** Get violation label for display */
export function getViolationLabel(type: ViolationType): string {
  const labels: Record<ViolationType, string> = {
    overspeeding: "Overspeeding",
    harsh_braking: "Harsh Braking",
    sudden_acceleration: "Sudden Acceleration",
    sharp_turn: "Sharp Turn",
  };
  return labels[type];
}

/** Get violation color for UI */
export function getViolationColor(type: ViolationType): string {
  const colors: Record<ViolationType, string> = {
    overspeeding: "#ef4444",
    harsh_braking: "#f97316",
    sudden_acceleration: "#eab308",
    sharp_turn: "#8b5cf6",
  };
  return colors[type];
}
