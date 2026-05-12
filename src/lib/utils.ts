// ============================================================
// Utility helpers
// ============================================================

import { SafetyLevel } from "@/types";

/** Format a date string to readable format */
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Format time from date string */
export function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Get color for safety level */
export function getSafetyColor(level: SafetyLevel): string {
  switch (level) {
    case "safe":
      return "#22c55e";
    case "moderate":
      return "#f59e0b";
    case "high_risk":
      return "#ef4444";
  }
}

/** Get CSS class for safety level */
export function getSafetyClass(level: SafetyLevel): string {
  switch (level) {
    case "safe":
      return "text-emerald-400";
    case "moderate":
      return "text-amber-400";
    case "high_risk":
      return "text-red-400";
  }
}

/** Get badge style for safety level */
export function getSafetyBadgeClass(level: SafetyLevel): string {
  switch (level) {
    case "safe":
      return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    case "moderate":
      return "bg-amber-500/20 text-amber-400 border-amber-500/30";
    case "high_risk":
      return "bg-red-500/20 text-red-400 border-red-500/30";
  }
}

/** Get label for safety level */
export function getSafetyLabel(level: SafetyLevel): string {
  switch (level) {
    case "safe":
      return "Safe";
    case "moderate":
      return "Moderate";
    case "high_risk":
      return "High Risk";
  }
}

/** Generate a simple unique ID */
export function uid(): string {
  return Math.random().toString(36).slice(2, 11);
}

/** Clamp a number between min and max */
export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
