"use client";
import { FormEvent, useEffect, useState } from "react";
import { supabase, Match } from "../../lib/supabase";
import { parseTennisMathUrl } from "../../lib/tennisMathAdapter";
const banners = ["Controllo del segno", "Chiamata sulla palla", "Pausa", "Cambio campo", "Medical time-out", "Toilet break", "Interruzione per pioggia", "Warning"];
export default function Admin() {
  const [ok, setOk] = useState(false), [msg, setMsg] = useState(""), [m, setM] = useState<Match | null>(null);
  const load = async () => {
    const { data } = await supabase.rpc("is_admin"); setOk(!!data);
    if (data) setM((await supabase.from("matches").select("*").eq("is_active", true).maybeSingle()).data);
  };
  useEffect(() => { load(); }, []);
  const values = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const d = new FormData(e.currentTarget); return (k: string) => String(d.get(k) ?? "").trim(); };
  async function login(e: FormEvent<HTMLFormElement>) {
    const g = values(e); const { error } = await supabase.auth.signInWithPassword({ email: g("email"), password: g("password") });
    setMsg(error ? "Accesso non riuscito" : ""); load();
  }
  async function start(e: FormEvent<HTMLFormElement>) {
    const g = values(e), url = parseTennisMathUrl(g("url"));
    if (!url) return setMsg("Link Tennis Math non valido");
    const [h, min] = g("time").split(":").map(Number), at = new Date(); at.setHours(h, min, 0, 0);
    const { error } = await supabase.rpc("go_live", { url: url.href, campo: g("court"), inizio: at.toISOString() });
    setMsg(error?.message ?? "Partita in diretta"); load();
  }
  async function update(v: object) {
    const { error } = await supabase.from("matches").update(v).eq("id", m!.id);
    setMsg(error?.message ?? "Fatto"); load();
  }
  async function verify(form: HTMLFormElement) {
    const { data } = await supabase.auth.getSession();
    const r = await fetch("/api/verify", { method: "POST", headers: { authorization: `Bearer ${data.session?.access_token}` }, body: JSON.stringify({ url: new FormData(form).get("url") }) });
    setMsg((await r.json()).message);
  }
  if (!ok) return <form onSubmit={login} className="space-y-3"><h1 className="text-3xl font-bold">Accesso</h1><input className="field" name="email" type="email" aria-label="Email" placeholder="Email" required /><input className="field" name="password" type="password" aria-label="Password" placeholder="Password" required /><button className="btn">Accedi</button><p role="alert">{msg}</p></form>;
  return <div className="space-y-5">
    <h1 className="text-3xl font-bold">Regia</h1>
    <form onSubmit={start} className="space-y-3">
      <label className="block">Link Tennis Math<input className="field" name="url" type="url" required /></label>
      <label className="block">Campo<input className="field" name="court" required /></label>
      <label className="block">Ora di inizio (oggi)<input className="field" name="time" type="time" required /></label>
      <button className="btn">Vai in diretta</button>
      <button type="button" className="btn2 w-full" onClick={e => verify(e.currentTarget.form!)}>Verifica collegamento</button>
    </form>
    <p role="status">{msg}</p>
    {m && <><h2 className="text-xl font-semibold">Banner ({m.court})</h2>
      <div className="grid grid-cols-2 gap-3">{banners.map(b => <button key={b} className="btn2" aria-pressed={m.banner === b} onClick={() => update({ banner: m.banner === b ? null : b })}>{b}</button>)}</div>
      <button className="btn2 w-full" onClick={() => update({ end_at: new Date().toISOString(), banner: null })}>Termina partita</button></>}
    <button className="underline" onClick={async () => { await supabase.auth.signOut(); setOk(false); }}>Esci</button>
  </div>;
}
