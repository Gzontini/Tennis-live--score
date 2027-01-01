# Tennis Performance Live
Pagina pubblica `/`, regia `/admin` (solo tu, con login). Pubblicazione: DEPLOY-DA-TABLET.md.

Attivi: link, campo e ora; cronometro dall'ora di inizio; banner (aggiornati ogni 5 secondi); tabellone Tennis Math incorporato (da provare col browser).
In attesa di un accesso autorizzato ai dati Tennis Math: nomi, punteggio e pallina con la grafica del sito, ultimi punti. Il componente è in `components/Scoreboard.tsx`, i dati vanno forniti da `readMatch` in `lib/tennisMathAdapter.ts`.
