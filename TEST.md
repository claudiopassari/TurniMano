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

## TM-025 · Versione 0.3

Eseguire `python tests/layout.py http://127.0.0.1:8781/`.
Usare lo stesso indirizzo base con check.py e backups.py, che aprono
backup.html. Provare la demo con dati fittizi e senza credenziali.
Chromium Linux a 320, 390, 768 e 1280 px. Controllare navigazione,
tastiera, calendario, cambio reparto, invito e creazione guidata.
Le verifiche automatiche non attestano conformità WCAG completa.
Restano i dispositivi fisici, lo zoom e le tecnologie assistive.

## TM-035 · Versione 0.4

Eseguire anche `python tests/units.py http://127.0.0.1:8781/`.
La prova usa Chromium e un profilo isolato. Verificare ricerca, recupero
del modulo, sigla, date sovrapposte, cambio nome, copia del modello,
separazione dei reparti, posizione della guida e conflitto tra schede.
I test precedenti per note, ripristino e navigazione restano applicabili.

## 0.5 · TM-039

Su Chromium con profili temporanei, eseguire tests/units.py,
tests/migration.py e tests/layout.py passando come argomento la URL
del server locale. Verificati riuso degli enti, sedi pregresse, qualifiche,
conflitto tra finestre e layout generale a 320, 390, 768 e 1280 px.
Restano le prove sugli altri browser e sui dispositivi reali.

## 0.6–0.7 · TM-065

Usare un profilo temporaneo, Playwright per Python, openpyxl e lo stesso
server locale. Le prove del personale si eseguono con questi comandi.

```sh
python tests/personnel.py http://127.0.0.1:8781/ chromium
python tests/personnel.py http://127.0.0.1:8781/ firefox
python tests/personnel.py http://127.0.0.1:8781/ webkit
node tests/periods.js
```

- A 360 px su Linux, Chromium 156, Firefox 153 e WebKit 26.5.
  Verificati quattro passi, qualifica, orario comune, criterio PS,
  affiancamento, foto e revoca, esonero, periodi sovrapposti, omonimo,
  ricerca e separazione fra reparti. Download del modello e importazione
  del primo foglio, matricola duplicata, qualifica assente, secondo
  caricamento e formula priva di risultato. Tutti i dati sono sintetici.
- Con Node 24, verifica dei giorni ai due estremi del periodo,
  sovrapposizione di un solo giorno e ritorno alle condizioni ordinarie.
- In Chromium ripetuti check, backups, layout, migration e units.
  La copia del modello citata nella prova storica 0.4 è stata rimossa.
  La prova attuale verifica anche il cambio dell'ente durante la creazione.
- Controllo automatico axe-core in Chromium su creazione, dashboard,
  qualifiche, elenco, nuova persona, impostazioni ed Excel a 390 px.
  Nessuna violazione segnalata nelle schermate iniziali esaminate.

Restano da provare Chrome, Edge, Firefox e Safari sui dispositivi reali.
La simulazione su Linux non certifica compatibilità o accessibilità completa.

## 0.7.1 · TM-066

Con il server locale e le dipendenze della 0.7 eseguire per ogni motore
sia il percorso TM-066 sia la suite del personale.

```sh
for browser in chromium firefox webkit
do
  python tests/feedback.py http://127.0.0.1:8781/ "$browser"
  python tests/personnel.py http://127.0.0.1:8781/ "$browser"
done
```

- Su Linux con Chromium 156, Firefox 153 e WebKit 26.5, verificato
  il percorso a 360 px con tocco simulato e tastiera. Ricerca per tre
  parole, modifica del testo dopo la scelta, presidi duplicati, due
  ruoli senza preselezione, primo medico direttamente dalla dashboard.
- Provate qualifiche con maiuscole diverse, annullamento della scheda,
  qualifica disattivata e importazione con righe escluse. Le nuove
  qualifiche sono riepilogate una volta ciascuna prima del salvataggio.
- Annullamento e successiva conferma di eliminazione del secondo di tre
  reparti. Una seconda finestra con conferma obsoleta rileva il conflitto.
  Riapertura, verifica delle schede nel primo reparto e della sede comune
  nel terzo. Il quarto reparto ottiene un nuovo identificativo.
- In Chromium ripetuti i test di archivio, copie, migrazione, creazione,
  modifica e layout. Controllo con Node dei periodi. Verifica visiva e
  axe-core a 320 e 390 px su ricerca, selezione, presidi, ruolo, dashboard,
  scheda personale, elenco reparti e conferma di eliminazione. Nessuna
  violazione automatica segnalata nelle schermate esaminate.

Restano da verificare i dispositivi fisici, in particolare la tastiera
su Android e iOS, e i browser finali su Windows e macOS.

## 0.7.2 · TM-067, TM-068 e TM-069

Misure da Personale con 30 medici fittizi, Pini e CTO, 1212 × 799 px.
La base 0.7.1 è descritta in TM-069. La prova nuova conta gli eventi
di clic del mouse, compreso il primo ingresso nel campo. Esclude
tasti, scorrimento e creazione del reparto. I valori con tastiera e
incolla indicano solo i clic. Non misurano il tempo di digitazione.

| Azione | 0.7.1 | 0.7.2 |
|---|---|---|
| Inserire 30 persone manualmente | 120 clic | 61 clic |
| Inserire 30 persone con Tab e Invio | Non misurato | 1 clic |
| Incollare 30 righe | Non disponibile | 2 clic oltre all'incolla |
| Righe complete a schermo | 1 | 8 |
| Correggere il nome dopo una ricerca | 4 clic, filtro perso | 4 clic, filtro mantenuto |
| Escludere il CTO a una persona | 4 clic e una scelta | 3 clic |
| Impostare le ore comuni | 3 clic | 3 clic |

Prove eseguite su un server statico locale, archivi browser isolati.

- Chromium, Firefox e WebKit con Playwright. Superate le prove
  personnel.py, feedback.py e matrix.py. Inclusi due presidi,
  omonimia, annullamento, modifiche di gruppo con ordinamento,
  chiusura di una sede, orario temporaneo protetto, riapertura
  e scrittura concorrente con conservazione dei campi.
- Chromium. Superate speed.py, units.py, layout.py, migration.py,
  check.py e backups.py. Confermata l'assegnazione della stessa
  qualifica a 30 persone dopo ricarica. L'orario comune lascia
  intatta l'esclusione del CTO per una sola persona.
- Node. periods.js controlla anche le colonne invertite con intestazioni,
  il rifiuto della terza colonna e la conservazione di passato e futuro.
- axe-core in Chromium. Nessuna violazione segnalata nelle nove viste
  esaminate fra 360 e 1212 px. Questo controllo è parziale. Mancano
  il collaudo con tecnologie assistive e le prove su telefoni fisici,
  Safari ed Edge nelle rispettive piattaforme.

Per ripetere le prove con il server attivo, usare per esempio
`python tests/speed.py http://127.0.0.1:8797/` e
`python tests/matrix.py http://127.0.0.1:8797/ webkit`.

## 0.8.0 · TM-070 e TM-071

Ripetute le prove con dati fittizi nei reparti locali.

| Percorso a 1212 × 799 px | 0.7.2 | 0.8.0 |
|---|---|---|
| Inserire 30 medici con il mouse | 61 clic | 61 clic |
| Inserirli con Tab e Invio | 1 clic | 1 clic |
| Incollare da due colonne | 2 clic oltre all'incolla | 2 clic oltre all'incolla |
| Escludere il CTO e salvare | 3 clic | 2 clic |
| Righe complete a schermo | 8 | 8 |

- Chromium, Firefox e WebKit. Superati personnel.py, feedback.py,
  matrix.py e activities.py. Quest'ultimo verifica il filtro con «Tutti»,
  l'inserimento rapido con modifiche in attesa, il salvataggio,
  due sedi con fasce diverse, l'eccezione su una data, il festivo,
  l'assegnazione ricevuta, la presenza simultanea in due sedi
  e la protezione degli incarichi dopo ricarica.
- Chromium. Ripetuti speed.py, layout.py, migration.py, units.py,
  check.py e backups.py. In una prova separata con l'archivio della
  0.7.2 è stato aperto il vecchio collegamento alla griglia nella
  0.8.0, ritrovando nominativo, orario comune, attività e abilitazione.
- Node. Eseguire `node tests/periods.js` e `node tests/agenda.js`.
  Il secondo prova una notte fra gennaio e febbraio, una variazione
  puntuale, ricorrenze, sospensione, copertura, trasferimenti,
  sovrapposizioni e la perdita di autonomia durante un turno.
- axe-core in Chromium. Nessuna violazione segnalata nelle undici
  schermate esaminate fra 320 e 1212 px. Questa verifica automatica
  non copre lettori di schermo, dispositivi fisici, Safari o Edge reali.

Il collaudo usa la simulazione locale. Restano da validare limiti
normativi, regole individuali, gestione delle assenze e generazione.

## 0.9.0 · TM-072

- Chromium, Firefox e WebKit. Superati `tests/leave.py` e
  `tests/activities.py`. Provati il collegamento al calendario,
  le preferenze facoltative, la visibilità anonima e privata, i duplicati
  e la modifica della stessa richiesta da due finestre.
- Su tre giorni di ferie richiesti, due accolti. Il solo accordo interno
  lascia invariata la copertura. Registrata l'autorizzazione, il saldo
  passa da 15 a 14 giorni con un altro giorno futuro. Il turno di PS
  resta visibile con il conflitto. La revoca ripristina saldo e copertura.
- Chromium. Ripetuti i test di personale, griglia, correzioni, velocità,
  migrazione, reparti, backup e impaginazione. Per inserire 30 medici da
  due colonne bastano ancora due clic oltre all'incolla.
- Node. Superati `tests/periods.js`, `tests/agenda.js` e
  `tests/availability.js`.
- axe-core in Chromium. Nessuna violazione segnalata nelle sette viste
  esaminate fra 320 e 1212 px. Restano da provare i dispositivi fisici,
  Safari ed Edge reali e i lettori di schermo.

Le prove usano dati fittizi e profili simulati nel browser. Non verificano
autorizzazioni reali, conteggi contrattuali o conformità normativa.

## 0.10.0 · TM-073 e TM-074

- Su Chromium, Firefox e WebKit, `tests/wishes.py` conta cinque clic
  dal calendario di reparto per tre ferie non consecutive con profilo
  già collegato. Da Desiderata bastano il tipo e i tre giorni.
  Verificati sette tocchi consecutivi, cambio mese, ricarica, ritiro,
  protezione dell'accordo, permesso notturno, cambio profilo e regole.
- Con tre medici e minimo due, il secondo assente genera l'avviso.
  Il test controlla la proposta in base alla priorità, il rifiuto
  e l'accordo interno nello stesso calendario. Senza fasce si indica
  che la copertura resta da verificare.
- Ripetuti `tests/activities.py` e `tests/leave.py` sui tre motori.
  In Chromium anche `tests/feedback.py` e `tests/layout.py`.
- Node. `tests/review.js` copre anche parità, ordine di arrivo,
  storico, data alternativa, notte e protezione degli esiti acquisiti.
  Ripetuti periods.js, agenda.js e availability.js.
- axe-core in Chromium. Nessuna violazione segnalata nelle cinque
  viste controllate fra 320 e 1240 px. La simulazione non sostituisce
  prove su telefoni fisici, Edge, Safari o account reali.

## 0.10.1 · TM-075

Eseguire con server locale attivo, ripetendo per chromium, firefox e webkit.

- `python tests/trial.py http://127.0.0.1:8781/ chromium`
- `python tests/wishes.py http://127.0.0.1:8781/ chromium`

Superati su tutti e tre i motori in Linux. Apertura diretta a 390 px,
20 medici, tre attività, 40 richieste di cui 23 in attesa. Quattro date
con conflitto. Verificate le proposte dell'8 e del 22, la copertura
del 12 e i sostituti del 16. A 1280 px, cambio di profilo in due tocchi,
ferie il 26, ricarica, annullamento e ripristino con conferma.
La seconda finestra obsoleta non può sovrascrivere la prima. Il reparto
creato nel portale conserva il suo medico e non viene duplicato.
Con profilo già scelto, tre giorni di ferie dal calendario di reparto
richiedono cinque tocchi, compresa l'apertura di Desiderata.

Superati anche i test JavaScript e, in Chromium, layout, leave e units.
Da verificare su dispositivi fisici, in Edge e in Safari.

## 0.11.0 · TM-077

Linux, Chromium locale, dati fittizi. Con server locale eseguire
`python tests/roles.py http://127.0.0.1:8781/`.
Prima della modifica mancava il selettore. Ora a 390 e 1280 px il cambio
richiede un tocco, conserva il giorno e limita la vista Medico anche sui
link gestionali diretti. Verificati ricarica e ritorno al responsabile.
Superati anche trial.py e wishes.py in Chromium dopo ripetizione per
timeout di avvio. Restano da verificare altri motori e dispositivi fisici.

## 0.12.0 · TM-078

Con server locale eseguire `python tests/accounts.py http://127.0.0.1:8781/`.
Prima della modifica mancavano i tre profili selezionabili. In Chromium
Linux a 390 e 1280 px superati gli accessi simulati con i tre profili,
la preferenza compatta dopo ricarica, la vista del ruolo nel reparto demo,
il ritorno alla home e la separazione dei reparti creati. Verificata la
creazione in due passaggi con uno e sette presidi e la ripresa della bozza.
Nessuna prova su dispositivi fisici o autenticazione esterna.
Layout verificato da tests/layout.py a 320, 390, 768 e 1280 px in Chromium.

## 0.13.0 · TM-079

Avviare il server locale e lanciare
`python tests/preferences.py http://127.0.0.1:8795/` sulla porta indicata.
Prima mancava il modulo personale. Chromium Linux, 390 px, prova superata
per foto PNG, persistenza al ricaricamento, nome, presidi, matricola,
importazione e salvataggio in Personale, separazione dei profili e
modalità scura, chiara e automatica con sistema scuro simulato.
Restano da verificare altri motori, dispositivi fisici e contrasto completo.
Superata anche la regressione tests/accounts.py sui tre account demo.

## 0.14.0 · TM-080

Prima dell’estensione sample(30) restituiva 20 persone. Con Node 24
eseguire node tests/months.js. Verificati 30 codici univoci e tutti
i medici presenti in ciascuno dei tre mesi completi. Nessuna carenza
o incompatibilità segnalata dal controllo di copertura iniziale.
Conflitti verificati l’8 febbraio e l’8 marzo. Superati i test JS esistenti.
Con server locale eseguire python tests/months.py http://127.0.0.1:8781/.
In Chromium Linux verificati cambio mese, persistenza della fase,
separazione dei ruoli, desiderata in mesi distinti e ripristino.
Larghezze emulate 320, 390 e 1280 px. Restano da verificare dispositivi
fisici e altri motori. La rotazione fittizia non verifica norme o contratti.
Superati anche accounts.py, preferences.py e trial.py per la demo storica.

## 0.15.0 · TM-081

Con server locale eseguire python tests/history.py http://127.0.0.1:8781/.
Chromium Linux a 390 px, sette fasi di gennaio, filtro medico, sola lettura,
persistenza di marzo e confronto dopo rimozione di un incarico superati.
Superati tests/months.py e i test JS con Node 24, incluso tests/history.js
per immutabilità delle versioni passate, ricostruzioni e assenza di doppioni.
Non provato su dispositivo fisico.

## 0.16.0 · TM-082

Avviare il server locale e lanciare python tests/switch.py http://127.0.0.1:8781/.
Prima erano presenti due pulsanti ruolo e un selettore di medico. Ora il
cambio offre solo i due account alternativi. Chromium Linux, 320 px,
verificati giorno del calendario, ultima data toccata nei desiderata e
richiesta salvata visibile soltanto al medico corretto nella vista personale.
Superati anche roles.py (390 e 1280 px), months.py, history.py, accounts.py
e trial.py. Test JS months e history superati. Nessun dispositivo fisico.

TM-083 · Superati calendar83.py, months.py, history.py e switch.py. Verificati selettore annuale, sette fasi, desiderata, storico, cambio account e visibilità dei recapiti.

## 0.18.0 · TM-084 e TM-085

- Node · tests/posts.js copre i due presidi, i posti distinti, la sostituzione
  per qualifica, i turni simultanei e la conservazione delle assegnazioni.
  Eseguiti anche gli altri sette script JS in tests.
- Chromium · tests/posts.py verifica l'editor, due turni, i colori nei due temi,
  filtro, agenda, preferenze, avvisi e cambio ruolo. Prova con dati fittizi.
- Regressioni Chromium · months, history, calendar83, switch, roles, accounts.
  Dimensioni simulate da 320 a 1280 pixel. Nessuna prova su telefoni fisici.

TM-086 · tests/quorum.py verifica in Chromium a 360 px il nome e la versione, accesso medico, sette fasi, cambio account e otto postazioni del responsabile. Prova locale superata.

## 0.19.0 · TM-087

tests/calendar87.py verifica l'apertura del menu annuale da entrambi i comandi,
lo stato dei dodici mesi, il cambio anno, i mesi senza archivio, il ritorno
alla fase più avanzata e il primo desiderata in un mese nuovo.
Prove Chromium sulle viste medico e responsabile. Larghezze simulate
da 320 a 1280 px. Controllo visivo sui temi chiaro e scuro.

## 0.20.0 · TM-088

- Node · Superati i nove script JavaScript. `tests/cycle88.js` verifica
  il passaggio da sette a sei fasi, la conservazione dello storico,
  le priorità e i tipi di richiesta ammessi.
- Chromium · `tests/cycle88.py` verifica i tre pulsanti, l'inversione
  di una preferenza, il salvataggio, il modulo avanzato e il 12 aprile
  con Riva e Conti. L'avviso compare per entrambi e sparisce dopo il ritiro.
- Superati anche months, history, calendar87, posts, switch, quorum
  e calendar83. Larghezze simulate da 320 a 1280 px.
