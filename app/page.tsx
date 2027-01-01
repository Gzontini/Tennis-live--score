"use client";

import { useEffect, useRef, useState } from "react";
import { supabase, Match } from "../lib/supabase";
import { parseTennisMathUrl, readMatch, TennisMatchData } from "../lib/tennisMathAdapter";
import Scoreboard from "../components/Scoreboard";

export default function Live() {
  const [m, setM] = useState<Match | null>(), [data, setData] = useState<TennisMatchData | null>(null);
  const [now, setNow] = useState(0), [offline, setOffline] = useState(false);
  const [history, setHistory] = useState<{ id: number; time: string; text: string; score: string }[]>([]);
  const previousScore = useRef<TennisMatchData | null>(null);
  const historyMatch = useRef("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      const r = await supabase.from("matches").select("*").eq("is_active", true).maybeSingle();
      if (!active) return;
      setOffline(!!r.error);
      if (r.error) return;
      setM(r.data);
      const url = r.data && parseTennisMathUrl(r.data.tennis_math_url);
      const nextData = url ? await readMatch(url) : null;
      if (!active) return;

      const matchKey = url?.href ?? "";
      if (historyMatch.current !== matchKey) {
        historyMatch.current = matchKey;
        previousScore.current = null;
        setHistory([]);
      }

      if (nextData) {
        const previous = previousScore.current;

        if (previous) {
          const pointsChanged = previous.points.some((v, i) => v !== nextData.points[i]);
          const setsChanged = JSON.stringify(previous.sets) !== JSON.stringify(nextData.sets);

          if (pointsChanged || setsChanged) {
            const rank = (v: string) => {
              const scores: Record<string, number> = { "0": 0, "15": 1, "30": 2, "40": 3, "AD": 4 };
              return scores[v.toUpperCase()] ?? -1;
            };

            const advanced = ([0, 1] as const).filter(
              i => rank(nextData.points[i]) > rank(previous.points[i])
            );

            const text = pointsChanged && advanced.length === 1
              ? `${nextData.players[advanced[0]]} ha conquistato il punto`
              : "Punteggio aggiornato";

            const score = `${nextData.points[0]} – ${nextData.points[1]}`;

            setHistory(items => [
              { id: Date.now(), time: new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", second: "2-digit" }), text, score },
              ...items
            ].slice(0, 30));
          }
        }

        previousScore.current = nextData;
      }

      setData(nextData);
    };
    void load();
    setNow(Date.now());
    const a = setInterval(() => void load(), 5000);
    const b = setInterval(() => setNow(Date.now()), 1000);
    return () => { active = false; clearInterval(a); clearInterval(b); };
  }, []);

  if (!m) return (
    <main className="live-shell">
      <section className="live-hero live-waiting">
        <div className="live-topline">
          <span className="live-brand">TENNIS PERFORMANCE <b>LIVE</b></span>
          <span className={`live-indicator ${offline ? "is-offline" : ""}`}><i />{offline ? "CONNESSIONE INTERROTTA" : "IN ATTESA"}</span>
        </div>
        <div className="live-wait-content">
          <span className="live-eyebrow">MATCH CENTER</span>
          <div className="live-tennis-ball" aria-hidden="true">🎾</div>
          <h1>{offline ? "Stiamo ripristinando il collegamento" : "Il campo è pronto."}</h1>
          <p role="status">{offline ? "La connessione è momentaneamente interrotta. Riproveremo automaticamente." : "La prossima partita in diretta apparirà qui automaticamente."}</p>
        </div>
      </section>
    </main>
  );

  const url = parseTennisMathUrl(m.tennis_math_url);
  const sec = Math.max(0, Math.floor(((m.end_at ? Date.parse(m.end_at) : now) - Date.parse(m.start_at)) / 1000));
  const two = (n: number) => String(n).padStart(2, "0");
  const waiting = !m.end_at && now < Date.parse(m.start_at);
  const state = m.end_at ? "PARTITA CONCLUSA" : waiting ? "IN PROGRAMMA" : "IN DIRETTA";

  return (
    <main className="live-shell">
      <section className="live-hero">
        <div className="live-topline">
          <span className="live-brand">TENNIS PERFORMANCE <b>LIVE</b></span>
          <span className={`live-indicator ${offline ? "is-offline" : ""}`}><i />{offline ? "RICONNESSIONE" : state}</span>
        </div>

        <div className="live-heading">
          <div>
            <span className="live-eyebrow">CENTRO PARTITE · {m.court || "CAMPO"}</span>
            <h1>{m.end_at ? "Match concluso" : waiting ? "Prossima partita" : "Match Center"}</h1>
            <p>Inizio {new Date(m.start_at).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}</p>
          </div>
          <div className="live-clock" role="timer" aria-label="Durata della partita">
            <span>TEMPO DI GIOCO</span>
            <strong>{Math.floor(sec / 3600)}:{two(Math.floor(sec / 60) % 60)}:{two(sec % 60)}</strong>
          </div>
        </div>

        {offline && <p role="alert" className="live-alert">Connessione interrotta, nuovo tentativo in corso.</p>}
        <div aria-live="polite">{m.banner && <div key={m.banner} className="live-banner">{m.banner}</div>}</div>
      </section>

      <section className="live-score-section">
        <div className="live-section-heading">
          <div><span className="live-eyebrow">PUNTEGGIO UFFICIALE</span><h2>La partita</h2></div>
          <span className="live-refresh"><i /> AGGIORNAMENTO AUTOMATICO</span>
        </div>

        {data ? (
          <>
            <Scoreboard d={data} />
            <div className="point-history" aria-live="polite">
              <h2>Storico punti</h2>
              {history.length === 0 ? (
                <p className="history-empty">In attesa del prossimo aggiornamento del punteggio.</p>
              ) : (
                <ul>
                  {history.map(item => (
                    <li key={item.id}>
                      <span><small>{item.time}</small><br />{item.text}</span>
                      <strong>{item.score}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        ) : url ? (
          <div className="live-no-score">
            <span>🎾</span>
            <h2>Collegamento al punteggio in corso</h2>
            <p>Il tabellone nativo si aggiorna automaticamente. Se i dati Tennis Math non sono disponibili, riproveremo tra pochi secondi.</p>
            <a className="live-open-link" href={url.href} target="_blank" rel="noreferrer">Apri tabellone Tennis Math ↗</a>
          </div>
        ) : (
          <div className="live-no-score"><span>🎾</span><h2>Punteggio in preparazione</h2><p>Il tabellone comparirà appena saranno disponibili i dati della partita.</p></div>
        )}
      </section>
    </main>
  );
}
