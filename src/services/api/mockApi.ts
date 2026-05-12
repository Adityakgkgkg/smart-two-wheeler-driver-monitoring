// ============================================================
// Mock API Service — simulates network delays for realism
// ============================================================

/** Simulate API latency (300–800ms) */
export async function fakeDelay(ms?: number): Promise<void> {
  const delay = ms ?? 300 + Math.random() * 500;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/** Wrap any data in a fake API response */
export async function mockFetch<T>(data: T): Promise<T> {
  await fakeDelay();
  return structuredClone(data);
}
