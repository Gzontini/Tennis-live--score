import { createClient } from "@supabase/supabase-js";
import { parseTennisMathUrl } from "../../../lib/tennisMathAdapter";
export async function POST(req: Request) {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: req.headers.get("authorization") ?? "" } } });
  const { data: admin } = await sb.rpc("is_admin");
  if (!admin) return Response.json({ message: "Non autorizzato." }, { status: 401 });
  const url = parseTennisMathUrl((await req.json()).url ?? "");
  if (!url) return Response.json({ message: "Link non valido: serve un tabellone https di sevencourts.com." });
  try {
    const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(8000), cache: "no-store" });
    if (!r.ok) return Response.json({ message: `La pagina risponde con errore ${r.status}.` });
    const blocked = r.headers.get("x-frame-options") || /frame-ancestors/i.test(r.headers.get("content-security-policy") ?? "");
    return Response.json({ message: `Pagina raggiungibile. Incorporamento: ${blocked ? "limitato o bloccato" : "nessun blocco dichiarato"}. Dati strutturati: non supportati (nessuna sincronizzazione).` });
  } catch { return Response.json({ message: "Pagina non raggiungibile." }); }
}
