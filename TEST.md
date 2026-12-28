# TM-013 · Collaudo della versione 0.1

Da root avviare `python -m http.server 8781 --bind 127.0.0.1`.
In un secondo terminale eseguire `python tests/check.py` con Playwright
per Python e Chromium in /usr/bin/chromium. Il test usa profili temporanei.

Prove superate in Chromium Linux a 390 e 1280 pixel di larghezza.

1. Digitazione rapida in A e nota differente in B. Riapertura dopo conferma
   e verifica di entrambe le note. Nessun overflow orizzontale iniziale.
2. In Prova il recupero selezionare Simula errore di scrittura e modificare A.
   Una nuova scheda legge la nota precedente. Riprova salva la modifica.
3. Scrivere dalla scheda con revisione superata. La pagina mostra il conflitto
   e una nuova lettura conferma che la bozza aggiornata è intatta.

Da verificare su dispositivi reali Android, iOS, Windows e macOS.
La simulazione interrompe una transazione. Non esaurisce lo spazio reale.
