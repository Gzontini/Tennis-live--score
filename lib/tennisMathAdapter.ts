export const HOST = "prod.server.sevencourts.com";

export function parseTennisMathUrl(raw: string): URL | null {
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" &&
      u.hostname === HOST &&
      !u.port &&
      !u.username &&
      !u.password &&
      /^\/tableau\/[A-Za-z0-9_-]+\/?$/.test(u.pathname)
      ? u
      : null;
  } catch {
    return null;
  }
}

export type TennisMatchData = {
  players: [string, string];
  sets: [number, number][];
  points: [string, string];
  server: 0 | 1 | null;
  lastPoints: { label: string; score: string }[];
};

export async function readMatch(url: URL): Promise<TennisMatchData | null> {
  try {
    const response = await fetch(
      `/api/tennis-math?url=${encodeURIComponent(url.href)}`,
      { cache: "no-store" }
    );
    if (!response.ok) return null;
    const data = (await response.json()) as TennisMatchData;
    if (
      !Array.isArray(data.players) ||
      !Array.isArray(data.sets) ||
      !Array.isArray(data.points)
    ) return null;
    return data;
  } catch {
    return null;
  }
}
