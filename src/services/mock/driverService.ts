// ============================================================
// Driver Service — mock data access for driver-related queries
// ============================================================

import { users } from "@/data/users";
import { trips } from "@/data/trips";
import { organizations } from "@/data/organizations";
import { mockFetch } from "@/services/api/mockApi";
import {
  User,
  Trip,
  Organization,
  DriveScoreBreakdown,
  DashboardStats,
  SAFETY_LEVELS,
  SafetyLevel,
} from "@/types";

/** Get safety level from score */
export function getSafetyLevel(score: number): SafetyLevel {
  if (score >= SAFETY_LEVELS.SAFE_MIN) return "safe";
  if (score >= SAFETY_LEVELS.MODERATE_MIN) return "moderate";
  return "high_risk";
}

/** Get all drivers */
export async function getAllDrivers(): Promise<User[]> {
  return mockFetch(users.filter((u) => u.role === "driver"));
}

/** Get drivers by organization */
export async function getDriversByOrg(orgId: string): Promise<User[]> {
  return mockFetch(users.filter((u) => u.role === "driver" && u.organizationId === orgId));
}

/** Get trips for a driver */
export async function getDriverTrips(driverId: string): Promise<Trip[]> {
  return mockFetch(trips.filter((t) => t.driverId === driverId));
}

/** Get all trips */
export async function getAllTrips(): Promise<Trip[]> {
  return mockFetch(trips);
}

/** Compute DriveScore breakdown for a driver */
export async function getDriverScore(driverId: string): Promise<DriveScoreBreakdown> {
  const driverTrips = trips.filter((t) => t.driverId === driverId);
  const allViolations = driverTrips.flatMap((t) => t.violations);

  const overspeeding = allViolations.filter((v) => v.type === "overspeeding").length;
  const harshBraking = allViolations.filter((v) => v.type === "harsh_braking").length;
  const suddenAcceleration = allViolations.filter((v) => v.type === "sudden_acceleration").length;
  const sharpTurns = allViolations.filter((v) => v.type === "sharp_turn").length;

  const totalPenalty =
    overspeeding * 10 + harshBraking * 15 + suddenAcceleration * 10 + sharpTurns * 10;
  const total = Math.max(0, 100 - totalPenalty);

  return mockFetch({
    total,
    overspeeding,
    harshBraking,
    suddenAcceleration,
    sharpTurns,
    level: getSafetyLevel(total),
  });
}

/** Get all organizations */
export async function getAllOrganizations(): Promise<Organization[]> {
  return mockFetch(organizations);
}

/** Get org dashboard stats */
export async function getOrgDashboardStats(orgId: string): Promise<DashboardStats> {
  const org = organizations.find((o) => o.id === orgId);
  const orgDrivers = users.filter((u) => u.role === "driver" && u.organizationId === orgId);
  const orgTrips = trips.filter((t) => orgDrivers.some((d) => d.id === t.driverId));
  const allViolations = orgTrips.flatMap((t) => t.violations);

  const scores = orgTrips.map((t) => t.score);
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  return mockFetch({
    totalDrivers: orgDrivers.length,
    avgFleetScore: org?.avgScore ?? avgScore,
    totalViolations: allViolations.length,
    totalTrips: orgTrips.length,
    highRiskDrivers: orgDrivers.filter((d) => {
      const dTrips = orgTrips.filter((t) => t.driverId === d.id);
      const avg = dTrips.length ? dTrips.reduce((a, t) => a + t.score, 0) / dTrips.length : 100;
      return avg < SAFETY_LEVELS.MODERATE_MIN;
    }).length,
    safeDrivers: orgDrivers.filter((d) => {
      const dTrips = orgTrips.filter((t) => t.driverId === d.id);
      const avg = dTrips.length ? dTrips.reduce((a, t) => a + t.score, 0) / dTrips.length : 100;
      return avg >= SAFETY_LEVELS.SAFE_MIN;
    }).length,
  });
}

/** Get RTO-level global stats */
export async function getRTODashboardStats(): Promise<DashboardStats & { totalOrgs: number }> {
  const allDrivers = users.filter((u) => u.role === "driver");
  const allViolations = trips.flatMap((t) => t.violations);
  const scores = trips.map((t) => t.score);
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  return mockFetch({
    totalOrgs: organizations.length,
    totalDrivers: allDrivers.length,
    avgFleetScore: avgScore,
    totalViolations: allViolations.length,
    totalTrips: trips.length,
    highRiskDrivers: allDrivers.filter((d) => {
      const dTrips = trips.filter((t) => t.driverId === d.id);
      const avg = dTrips.length ? dTrips.reduce((a, t) => a + t.score, 0) / dTrips.length : 100;
      return avg < SAFETY_LEVELS.MODERATE_MIN;
    }).length,
    safeDrivers: allDrivers.filter((d) => {
      const dTrips = trips.filter((t) => t.driverId === d.id);
      const avg = dTrips.length ? dTrips.reduce((a, t) => a + t.score, 0) / dTrips.length : 100;
      return avg >= SAFETY_LEVELS.SAFE_MIN;
    }).length,
  });
}
