// Tennis Math non offre (per quanto verificato) dati strutturati: la pagina si carica via JavaScript.
// Qui si valida il link e si sceglie cosa mostrare. Un'eventuale API ufficiale va aggiunta in questo file.
export const HOST = "prod.server.sevencourts.com";
export function parseTennisMathUrl(raw: string): URL | null {
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" && u.hostname === HOST && !u.port && !u.username && u.pathname.startsWith("/tableau/") ? u : null;
  } catch { return null; }
}

export type TennisMatchData = {
  players: [string, string]; sets: [number, number][]; games: [number, number]; points: [string, string];
  server: 0 | 1 | null; lastPoints: { label: string; score: string }[];
};
// Restituisce null finché non esiste un accesso autorizzato ai dati: il sito mostra allora il tabellone originale.
// Nomi, punteggio, battitore, ultimi punti e correzioni vanno letti qui.
export async function readMatch(_url: URL): Promise<TennisMatchData | null> { return null; }
