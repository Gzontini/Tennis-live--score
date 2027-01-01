"use client";
import { useEffect, useState } from "react";
import { supabase, Match } from "../lib/supabase";
import { parseTennisMathUrl, readMatch, TennisMatchData } from "../lib/tennisMathAdapter";
import Scoreboard from "../components/Scoreboard";
export default function Live() {
  const [m, setM] = useState<Match | null>(), [data, setData] = useState<TennisMatchData | null>(null);
  const [now, setNow] = useState(0), [offline, setOffline] = useState(false);
  useEffect(() => {
    const load = async () => {
      const r = await supabase.from("matches").select("*").eq("is_active", true).maybeSingle();
      setOffline(!!r.error); if (r.error) return;
      setM(r.data);
      const url = r.data && parseTennisMathUrl(r.data.tennis_math_url);
      setData(url ? await readMatch(url) : null);
    };
    load(); setNow(Date.now());
    const a = setInterval(load, 5000), b = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(a); clearInterval(b); };
  }, []);
  if (!m) return <p role="status" className="card">{offline ? "Connessione interrotta" : m === null ? "Nessuna partita in diretta" : "Caricamento"}</p>;
  const url = parseTennisMathUrl(m.tennis_math_url);
  const sec = Math.max(0, Math.floor(((m.end_at ? Date.parse(m.end_at) : now) - Date.parse(m.start_at)) / 1000));
  const two = (n: number) => String(n).padStart(2, "0");
  const waiting = !m.end_at && now < Date.parse(m.start_at);
  return <>
    <header className="mb-5 flex items-center justify-between"><div><h1 className="text-3xl font-bold tracking-tight">{m.end_at ? "Partita finita" : waiting ? "In programma" : "In diretta"}</h1><p className="muted">{m.court}, inizio {new Date(m.start_at).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}</p></div>
      <span className="pill" role="timer">{Math.floor(sec / 3600)}:{two(Math.floor(sec / 60) % 60)}:{two(sec % 60)}</span></header>
    {offline && <p role="alert" className="card">Connessione interrotta, riprovo</p>}
    <div aria-live="polite">{m.banner && <div key={m.banner} className="banner">{m.banner}</div>}</div>
    {data ? <Scoreboard d={data} /> : url && <><iframe key={url.href} src={url.href} title="Tabellone Tennis Math" sandbox="allow-scripts allow-same-origin" className="h-[70dvh] w-full rounded-3xl bg-white" />
      <a className="btn mt-4" href={url.href} target="_blank" rel="noreferrer">Apri il tabellone</a></>}
  </>;
}
