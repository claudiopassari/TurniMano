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

## TM-014 · Versione 0.2

Con lo stesso server eseguire `python tests/backups.py http://127.0.0.1:8781/`.
Il test usa una pagina di testo dello stesso server per preparare IndexedDB v1.
Controlla migrazione e rotazione su 15 mesi sintetici. A 360 e 1280 pixel
prova copia manuale, download, riapertura, confronto, uscita e annullamento,
errore simulato, ripristino, ritorno, reparto errato, alterazione del file
e conflitto fra schede. Eseguire esclusivamente con profili di prova.
Prove TM-014 superate con Chromium su Linux. Verifiche sugli altri browser aperte.
