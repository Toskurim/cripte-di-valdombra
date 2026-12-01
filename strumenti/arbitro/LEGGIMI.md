# Arbitro di Hollowbell (Cloudflare Worker)

- `worker.js`: avvisi a gioco chiuso, sfida della settimana e arena (party contro party) giocate sull'arbitro.
- `motore.js`: le regole del gioco, **generate** da `index.html`. A ogni nuova versione del gioco va rigenerato:
  `python3 costruisci.py ../../index.html motore.js "$(cat extra.txt)"`
  (`extra.txt` elenca i pezzi di regole definiti fuori dalla sezione del motore; se Node segnala un nome mancante, va aggiunto lì).
- `genera.mjs`: prepara `sfide.txt` (mappa e stato iniziale delle prossime settimane) e `arene.txt` (le mappe dell'arena); lo esegue Cloudflare a ogni pubblicazione.
- Prova in locale: `node genera.mjs 60 sfide.txt && node server.mjs 8799`, poi `node prova_gara.mjs`, `node prova_fine.mjs` e `node prova_arena.mjs`.
- Pubblicazione: ogni modifica inviata al ramo `main` viene pubblicata da Cloudflare (Workers Builds).
