import { parseTennisMathUrl } from "../../../lib/tennisMathAdapter";

type Team = {
  name?: unknown;
  setScores?: unknown;
  serves?: unknown;
  gameScore?: unknown;
};

type TennisMathResponse = {
  team1?: Team;
  team2?: Team;
};

function validScores(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return value.map((n) => Number(n)).filter((n) => Number.isFinite(n));
}

function teamName(team: Team | undefined): string {
  return typeof team?.name === "string" && team.name.trim()
    ? team.name.trim()
    : "Giocatore";
}

function gamePoints(team: Team | undefined): string {
  const value = team?.gameScore;
  return value === null || value === undefined || value === ""
    ? "—"
    : String(value);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const matchUrl = parseTennisMathUrl(requestUrl.searchParams.get("url") ?? "");

  if (!matchUrl) {
    return Response.json({ message: "Link Tennis Math non valido." }, { status: 400 });
  }

  const matchId = matchUrl.pathname.replace(/^\/tableau\//, "").replace(/\/$/, "");
  const scoreUrl = new URL(`/score/${encodeURIComponent(matchId)}`, `https://${matchUrl.hostname}`);

  try {
    const upstream = await fetch(scoreUrl, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });

    if (!upstream.ok) {
      return Response.json(
        { message: `Tennis Math ha risposto con errore ${upstream.status}.` },
        { status: 502 }
      );
    }

    const raw = (await upstream.json()) as TennisMathResponse;
    if (!raw.team1 || !raw.team2) {
      return Response.json({ message: "Formato del punteggio non riconosciuto." }, { status: 502 });
    }

    const scores1 = validScores(raw.team1.setScores);
    const scores2 = validScores(raw.team2.setScores);
    const sets: [number, number][] = Array.from(
      { length: Math.min(scores1.length, scores2.length) },
      (_, index) => [scores1[index], scores2[index]]
    );

    const server: 0 | 1 | null =
      raw.team1.serves === true ? 0 :
      raw.team2.serves === true ? 1 :
      null;

    return Response.json(
      {
        players: [teamName(raw.team1), teamName(raw.team2)],
        sets,
        points: [gamePoints(raw.team1), gamePoints(raw.team2)],
        server,
        // L'endpoint verificato non espone lo storico degli ultimi punti.
        lastPoints: [],
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch {
    return Response.json(
      { message: "Non è stato possibile leggere il punteggio Tennis Math." },
      { status: 502 }
    );
  }
}
