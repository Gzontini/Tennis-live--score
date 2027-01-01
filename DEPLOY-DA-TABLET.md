# Pubblicare da tablet (solo browser)

## 1. Database (supabase.com)
1. Nuovo progetto, piano Free.
2. SQL Editor: incolla tutto `supabase/setup.sql` ed esegui (una sola volta, su progetto vuoto).
3. Authentication: disattiva le nuove registrazioni, poi Users > Add user (la tua email e password).
4. SQL Editor: `insert into admin_users select id from auth.users where email='TUA_EMAIL';`
5. Copia il Project URL e la chiave anon (o publishable). Non usare mai la chiave service_role o secret.

## 2. Codice (github.com)
1. New repository (privato), spunta "Add a README".
2. Add file > Upload files: carica `tennis-live-v2.zip`, poi Commit.
3. Code > Codespaces > Create codespace on main. Nel terminale incolla:

```
unzip -o tennis-live-v2.zip && cp -r tennis-performance-live/. . && rm -rf tennis-performance-live tennis-live-v2.zip && git add -A && git commit -m "Progetto" && git push
```

## 3. Sito (vercel.com)
1. Accedi con GitHub > Add New > Project > importa il repository.
2. Environment Variables: `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Deploy. Il pannello è su `/admin`.
4. Apri `/api/ping`: deve rispondere `{"ok":true}`.

## Aggiornamenti
Modifica un file su GitHub e fai Commit: Vercel ripubblica da solo.

## Limiti dei piani gratuiti
- Vercel Hobby: solo uso personale, non commerciale.
- Supabase Free: può mettere in pausa il progetto dopo una settimana di scarsa attività. Il ping giornaliero riduce il rischio ma non lo garantisce. Prima di una partita apri il sito; se è in pausa, riattivalo dalla dashboard Supabase.
