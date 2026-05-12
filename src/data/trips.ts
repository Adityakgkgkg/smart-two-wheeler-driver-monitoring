import { Trip, Violation } from "@/types";

// Pre-built violations for mock trips
const mockViolations: Violation[] = [
  { id: "v-001", tripId: "trip-001", driverId: "drv-001", type: "overspeeding", timestamp: "2025-05-10T09:15:00Z", value: 72, threshold: 60, penalty: 10, location: "MG Road" },
  { id: "v-002", tripId: "trip-001", driverId: "drv-001", type: "harsh_braking", timestamp: "2025-05-10T09:22:00Z", value: -7.2, threshold: -6.0, penalty: 15, location: "Brigade Road" },
  { id: "v-003", tripId: "trip-002", driverId: "drv-001", type: "sharp_turn", timestamp: "2025-05-09T14:10:00Z", value: 135, threshold: 120, penalty: 10, location: "Silk Board Junction" },
  { id: "v-004", tripId: "trip-003", driverId: "drv-002", type: "sudden_acceleration", timestamp: "2025-05-08T08:30:00Z", value: 6.1, threshold: 5.0, penalty: 10, location: "Whitefield Main Rd" },
  { id: "v-005", tripId: "trip-003", driverId: "drv-002", type: "overspeeding", timestamp: "2025-05-08T08:45:00Z", value: 68, threshold: 60, penalty: 10, location: "ITPL Road" },
  { id: "v-006", tripId: "trip-004", driverId: "drv-003", type: "harsh_braking", timestamp: "2025-05-07T17:20:00Z", value: -8.5, threshold: -6.0, penalty: 15, location: "Koramangala" },
  { id: "v-007", tripId: "trip-004", driverId: "drv-003", type: "overspeeding", timestamp: "2025-05-07T17:25:00Z", value: 75, threshold: 60, penalty: 10, location: "HSR Layout" },
  { id: "v-008", tripId: "trip-004", driverId: "drv-003", type: "sharp_turn", timestamp: "2025-05-07T17:30:00Z", value: 140, threshold: 120, penalty: 10, location: "BTM Layout" },
  { id: "v-009", tripId: "trip-005", driverId: "drv-004", type: "overspeeding", timestamp: "2025-05-06T10:05:00Z", value: 65, threshold: 60, penalty: 10, location: "Anna Salai" },
  { id: "v-010", tripId: "trip-006", driverId: "drv-005", type: "harsh_braking", timestamp: "2025-05-05T13:15:00Z", value: -6.8, threshold: -6.0, penalty: 15, location: "T Nagar" },
  { id: "v-011", tripId: "trip-007", driverId: "drv-001", type: "sudden_acceleration", timestamp: "2025-05-04T11:00:00Z", value: 5.5, threshold: 5.0, penalty: 10, location: "Indiranagar" },
  { id: "v-012", tripId: "trip-008", driverId: "drv-006", type: "overspeeding", timestamp: "2025-05-03T16:30:00Z", value: 80, threshold: 60, penalty: 10, location: "Outer Ring Road" },
  { id: "v-013", tripId: "trip-008", driverId: "drv-006", type: "harsh_braking", timestamp: "2025-05-03T16:35:00Z", value: -9.0, threshold: -6.0, penalty: 15, location: "Marathahalli" },
  { id: "v-014", tripId: "trip-008", driverId: "drv-006", type: "sudden_acceleration", timestamp: "2025-05-03T16:40:00Z", value: 7.2, threshold: 5.0, penalty: 10, location: "Bellandur" },
  { id: "v-015", tripId: "trip-008", driverId: "drv-006", type: "sharp_turn", timestamp: "2025-05-03T16:45:00Z", value: 150, threshold: 120, penalty: 10, location: "Sarjapur Road" },
];

export const trips: Trip[] = [
  {
    id: "trip-001", driverId: "drv-001", startTime: "2025-05-10T09:00:00Z", endTime: "2025-05-10T09:45:00Z",
    duration: 45, distance: 12.3, avgSpeed: 38, maxSpeed: 72, score: 75,
    violations: mockViolations.filter((v) => v.tripId === "trip-001"), route: "Koramangala → MG Road", status: "completed",
  },
  {
    id: "trip-002", driverId: "drv-001", startTime: "2025-05-09T14:00:00Z", endTime: "2025-05-09T14:30:00Z",
    duration: 30, distance: 8.7, avgSpeed: 34, maxSpeed: 55, score: 90,
    violations: mockViolations.filter((v) => v.tripId === "trip-002"), route: "HSR Layout → Silk Board", status: "completed",
  },
  {
    id: "trip-003", driverId: "drv-002", startTime: "2025-05-08T08:15:00Z", endTime: "2025-05-08T09:00:00Z",
    duration: 45, distance: 15.2, avgSpeed: 42, maxSpeed: 68, score: 80,
    violations: mockViolations.filter((v) => v.tripId === "trip-003"), route: "Whitefield → ITPL", status: "completed",
  },
  {
    id: "trip-004", driverId: "drv-003", startTime: "2025-05-07T17:00:00Z", endTime: "2025-05-07T17:50:00Z",
    duration: 50, distance: 18.5, avgSpeed: 44, maxSpeed: 75, score: 55,
    violations: mockViolations.filter((v) => v.tripId === "trip-004"), route: "Koramangala → BTM Layout", status: "completed",
  },
  {
    id: "trip-005", driverId: "drv-004", startTime: "2025-05-06T10:00:00Z", endTime: "2025-05-06T10:25:00Z",
    duration: 25, distance: 7.0, avgSpeed: 35, maxSpeed: 65, score: 90,
    violations: mockViolations.filter((v) => v.tripId === "trip-005"), route: "Anna Salai → T Nagar", status: "completed",
  },
  {
    id: "trip-006", driverId: "drv-005", startTime: "2025-05-05T13:00:00Z", endTime: "2025-05-05T13:40:00Z",
    duration: 40, distance: 11.0, avgSpeed: 33, maxSpeed: 52, score: 85,
    violations: mockViolations.filter((v) => v.tripId === "trip-006"), route: "T Nagar → Adyar", status: "completed",
  },
  {
    id: "trip-007", driverId: "drv-001", startTime: "2025-05-04T11:00:00Z", endTime: "2025-05-04T11:35:00Z",
    duration: 35, distance: 9.5, avgSpeed: 32, maxSpeed: 50, score: 90,
    violations: mockViolations.filter((v) => v.tripId === "trip-007"), route: "Indiranagar → Domlur", status: "completed",
  },
  {
    id: "trip-008", driverId: "drv-006", startTime: "2025-05-03T16:15:00Z", endTime: "2025-05-03T17:00:00Z",
    duration: 45, distance: 20.0, avgSpeed: 48, maxSpeed: 80, score: 45,
    violations: mockViolations.filter((v) => v.tripId === "trip-008"), route: "Marathahalli → Sarjapur", status: "completed",
  },
  {
    id: "trip-009", driverId: "drv-002", startTime: "2025-05-02T09:00:00Z", endTime: "2025-05-02T09:20:00Z",
    duration: 20, distance: 5.5, avgSpeed: 28, maxSpeed: 45, score: 100,
    violations: [], route: "Electronic City → Hosur Road", status: "completed",
  },
  {
    id: "trip-010", driverId: "drv-004", startTime: "2025-05-01T15:00:00Z", endTime: "2025-05-01T15:30:00Z",
    duration: 30, distance: 8.0, avgSpeed: 30, maxSpeed: 48, score: 100,
    violations: [], route: "Velachery → Guindy", status: "completed",
  },
];

export { mockViolations as violations };
