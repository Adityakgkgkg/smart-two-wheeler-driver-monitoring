// ============================================================
// Auth Service — mock authentication with localStorage
// ============================================================

import { User } from "@/types";
import { users } from "@/data/users";
import { fakeDelay } from "@/services/api/mockApi";

const AUTH_KEY = "sdm_auth_user";

export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
}

/** Simulate login — checks against hardcoded users */
export async function loginUser(
  email: string,
  password: string
): Promise<AuthResult> {
  await fakeDelay(600);

  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return { success: false, error: "Invalid email or password" };
  }

  // Store session (omit password from stored data)
  const safeUser = { ...user, password: "" };
  if (typeof window !== "undefined") {
    localStorage.setItem(AUTH_KEY, JSON.stringify(safeUser));
  }

  return { success: true, user: safeUser };
}

/** Get currently logged-in user from localStorage */
export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(AUTH_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as User;
  } catch {
    return null;
  }
}

/** Clear session */
export function logoutUser(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(AUTH_KEY);
  }
}
