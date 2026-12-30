# Quorum · 0.20.0

[Pagina di prova](https://claudiopassari.github.io/TurniMano/demo/) ·
[Roadmap](ROADMAP.md) · [Decisioni](DECISIONI.md) · [Collaudo](TEST.md)

## Prova di Quorum

Scegli Andrea Villa per entrare come responsabile, Marta Riva o Luca Conti come medico.
Apri Chirurgia della Mano. Cambia account conserva la data selezionata.
Il pulsante Calendario apre i dodici mesi e il loro avanzamento.
Scegli un mese per aprirne la fase corrente. Le fasi precedenti sono consultabili
in sola lettura. Torna alla fase corrente con il collegamento sotto i sei numeri.

Nella prima fase scegli Ferie, Indisponibilità o Attività. Per un'attività
scegli anche «Voglio fare» o «Voglio evitare». Tocca il giorno per inviare.
Per cambiare una preferenza giornaliera in attesa, scegli il verso opposto
e tocca di nuovo il giorno. Ripetere la stessa scelta ritira la richiesta.
La priorità è indicativa.

Per provare una criticità usa lo stesso browser. Il 12 aprile 2027 inserisci
Ferie come Marta Riva. Passa a Luca Conti e inserisci Indisponibilità
per lo stesso giorno. Apri Criticità da risolvere e cerca il 12 aprile.
Puoi ritirare la richiesta o chiedere l'intervento del responsabile.

Le 30 persone sono fittizie. I dati della prova restano nel browser.
Il nome del repository e gli identificatori di archiviazione restano invariati.

## Prova storica della versione 0.10.1

[Apri il reparto dimostrativo](https://claudiopassari.github.io/TurniMano/demo/?demo=20).
Trovi 20 medici fittizi, due sedi, tre attività, 40 desiderata e 17 incarichi.
La data di riferimento della prova è l'8 gennaio 2027.

- L'8, accogliendo tutte le richieste, rimarrebbe un medico su due in sala.
- Il 12 trovi tre richieste compatibili e la copertura completa.
- Il 16 verifica la guardia notturna e i possibili sostituti.

Tocca **Cambia medico** e poi un nome. In **Desiderata** scegli Ferie
e tocca il 26. Torna in **Reparto** per vedere la nuova richiesta.
Le modifiche restano in questo browser. **Ripristina** chiede conferma
e riporta la sola demo alla situazione iniziale. **Esci** apre il portale.

### Prova in un reparto creato da te

Apri un reparto locale con personale da
[I miei reparti](https://claudiopassari.github.io/TurniMano/demo/#reparti).
Scegli una volta il profilo demo. Tocca Ferie, poi il 3, l'8 e il 15.
La scelta si salva subito nel browser. Tocca di nuovo lo stesso giorno
con lo stesso tipo per ritirare una richiesta giornaliera in attesa.
Ogni giorno selezionato conta come una richiesta. Le richieste di più
giorni come unico periodo restano disponibili in Richieste.

Scegli **Reparto** per vedere il mese e tocca una data. Il numero indica
le desiderata. Un punto esclamativo indica un possibile conflitto e un
punto interrogativo una copertura da verificare. Puoi concordare le
ferie, accogliere un giorno libero o rifiutare una richiesta. Una proposta
di data alternativa non sposta mai una richiesta. Tutte le decisioni
restano locali. Per provare un altro medico cambia il profilo demo.

### Primo reparto

Apri [Crea reparto](https://claudiopassari.github.io/TurniMano/demo/#crea).
Scrivi alcune parole, ad esempio «Gaetano Pini CTO». Scegli un risultato
con un tocco oppure con le frecce e Invio. Il campo mostra il nome scelto
e la conferma. Per cambiare ente modifica il testo e scegli di nuovo.
Indica solo i presidi in cui opera il reparto. Puoi riutilizzare i nomi
esistenti. In Modifica reparto potrai gestire le chiusure e le riaperture.
Inserisci il nome, l'eventuale acronimo e scegli fra Responsabile del reparto
e Delegato del reparto.

Alla creazione si apre Personale. Digita cognome e nome, poi premi + o Invio.
Con Tab passi da un campo all'altro. Dopo l'aggiunta puoi digitare
subito il cognome successivo. Se hai un elenco, incolla due colonne
da Excel nel primo campo, controlla l'anteprima e conferma.
L'ordine è Cognome e Nome. Per invertirlo includi le intestazioni.
Gli omonimi richiedono una conferma. Usa solo dati inventati.

Tocca un nome per aprire la scheda completa. Orario e sedi mostra una
volta ogni presidio attivo. Apri Periodi e variazioni per un'eccezione.
Per cambiare l'orario comune scegli Orari nell'elenco.

L'elenco è la griglia. Ordina per cognome, nome o qualifica e usa la
freccia per invertire l'ordine. «Tutti» riguarda le righe visibili.
Se cambi filtro, le modifiche già fatte restano in attesa. Seleziona le
righe, modifica una cella di una riga selezionata e salva per applicare
la modifica al gruppo. Una cella ore vuota eredita l'orario comune.
Ogni tocco sulla sede passa da Sì a No a Preferenziale e poi a Sì.
Le variazioni temporanee in corso proteggono ore e sedi dalle modifiche
di gruppo. I giorni fissi rimangono nella scheda. Le qualifiche mediche
proposte si aggiungono al reparto al primo utilizzo. Puoi creare altre
qualifiche nella scheda o gestirle in Impostazioni → Qualifiche.
Le unità di esempio restano dimostrative.

Per rimuovere un reparto locale, in I miei reparti scegli Elimina reparto.
Verifica il nome, l'ente e il numero di schede prima della conferma
definitiva. Le altre unità, l'ente e i presidi rimangono disponibili.
I reparti di esempio sono fissi e i backup delle note non recuperano
un reparto eliminato.

Per importare anche altri campi scarica il modello in Personale → Excel.
Usa il primo foglio .xlsx, entro 2 MB, 1.000 persone e 50 colonne.
Incolla valori senza formule. Conservali come testo per telefoni e
matricole. Controlla le nuove qualifiche nell'anteprima e conferma solo
le righe desiderate. Riattiva le qualifiche inattive prima di riutilizzarle. Gli omonimi sono deselezionati.
L'importazione aggiunge nuove schede in una transazione unica.

In Orari e abilitazioni scegli il valore comune, il criterio per le ore
di pronto soccorso e l'autonomia per attività e qualifica. La scheda
personale consente deroghe a termine. Le impostazioni servono per la
futura pianificazione. Generazione, inviti reali e deleghe restano da
implementare. Usare solo dati fittizi, anche nelle foto e nei file.

## Attività e calendario

1. In Attività scegli Nuova attività. Il nome suggerisce una sigla
   modificabile. Scegli colore e sedi. Per chi aveva attività salvate
   basta aprirle, completare la sigla e selezionare le sedi.
2. In ogni presidio aggiungi solo le fasce necessarie. Puoi scegliere
   una data, una settimana tipo, settimane alterne a partire dalla
   settimana della data iniziale o lo stesso giorno del mese. Un giorno
   mancante, ad esempio il 31 di aprile, viene saltato. Se la fine
   precede l'inizio il servizio termina il giorno dopo.
3. Il minimo iniziale è un medico, modificabile. Per ogni fascia puoi
   specificare una qualifica, un massimo e quanti autonomi occorrono.
   L'affiancamento è aggiuntivo finché non scegli di includerlo.
   I festivi sono contrassegnati manualmente nel calendario. Le
   sospensioni includono le due date indicate.
4. In Calendario apri il giorno. Puoi variare o saltare una sola
   occorrenza libera e ripristinarla. Le variazioni puntuali prevalgono
   sulle sospensioni e sulle regole per i festivi. Le chiusure di sede
   restano vincolanti. Le fasce notturne compaiono nel giorno di inizio.
5. Con Assegna medico scegli una persona e la provenienza. Direzione
   indica una disposizione trascritta manualmente dal reparto. Eventuali
   incompatibilità sono segnalate anche se la disposizione viene salvata.
   Per rettificarla servono due conferme. Gli incarichi non sono
   spostati dalle modifiche della serie. Configura i minuti fra presidi
   in Attività → Trasferimenti. I tempi sono simmetrici.
6. Il conteggio è indicativo. Verifica gli avvisi anche a minimo raggiunto.
   Le qualifiche e le abilitazioni dipendono dai dati del reparto. Per
   affiancare serve un autonomo assegnato alla medesima fascia.
   Il prototipo non verifica tutti i vincoli individuali o
   i limiti legali o contrattuali. Nessuna pubblicazione ufficiale.

## Richieste avanzate e assenze

Apri un reparto locale e scegli **Richieste**. In **Reparto** seleziona
un medico, il tipo e la data. Se serve attiva Più giorni o Fascia oraria.
Una fine anticipata indica il giorno dopo. Per ripetere una richiesta,
indica anche la fine del periodo e seleziona i giorni della settimana.

- **Da valutare** mostra le richieste in attesa e gli accordi interni.
  Puoi approvare solo alcuni giorni. Il riepilogo individuale in Storico
  confronta 1, 3, 6 o 12 mesi, inizialmente tre. Si basa sulla data di invio.
  Controlla copertura stimata ed eventuali sostituti per fascia prima
  di decidere. Una priorità non attribuisce precedenza automatica.
- **Ferie, permessi e recuperi** diventano vincolanti quando registri
  l'autorizzazione ricevuta. L'accordo interno è un passaggio intermedio.
  Per giorno libero e indisponibilità basta l'accoglimento. Il calendario
  conserva gli incarichi incompatibili e li segnala. Verifica la copertura
  prima di confermare una sostituzione. Le preferenze sono indicazioni.
- **Regole** permette di attivare preferenze, configurare limiti mensili,
  visibilità e convalida automatica per categoria. Con una possibile
  scopertura o un incarico in conflitto la richiesta resta al referente.
  I dati salvati sono separati per reparto.
- **Le mie** richiede una scheda collegata. In Personale apri un nome,
  poi Recapiti, profilo e foto e Collega al mio profilo demo. In questa
  vista puoi ritirare le richieste in attesa, controllare gli esiti e
  indicare saldi di partenza. Ogni collega vale una volta nel conteggio
  anonimo della data iniziale. I ruoli sono simulati. Chi ha accesso
  a questo browser può aprire la vista Reparto. Usa solo dati inventati.

I saldi non hanno valore amministrativo. Il calcolo considera i giorni
di calendario autorizzati e le ore civili di permesso o recupero, senza
maturazione automatica. Gli importi futuri e in attesa sono separati.
Non vengono inviati messaggi o richieste a persone o enti esterni.

## Architettura e dati

- database/trial.js genera il campione TM-075. Il parametro demo=20
  seleziona l'archivio IndexedDB TurniMano-prova-20. ui/trial.js gestisce
  uscita e ripristino. ui/doctor-picker.js gestisce la scelta del medico.
- index.html avvia la demo Quorum. ui/start.js gestisce gli indirizzi interni,
  ui/access.js il portale e ui/ward.js la navigazione. database/demo.js
  contiene dati fittizi. Account e ruoli simulati. Usare solo dati di prova.
- ui/month.js disegna il mese. ui/wishes.js gestisce i tocchi,
  ui/review.js mostra le alternative calcolate da database/review.js.
- ui/create.js gestisce il modulo, ui/entity-search.js la ricerca,
  ui/removal.js la conferma di eliminazione e ui/guide.js le impostazioni.
  ui/profiles.js gestisce le qualifiche, database/qualifications.js
  applica gli stessi criteri per schede individuali e importazioni.
  La bozza resta nella scheda fino a chiusura, annullamento o conferma.
  database/registry.js salva in IndexedDB (TurniMano-reparti) sul dispositivo.
  La cancellazione dei dati del sito elimina anche i reparti. Nessuna
  sincronizzazione o copia esterna dei reparti in questa versione.
- ui/staff.js apre elenco, griglia e schede. ui/directory.js e
  ui/quick-entry.js gestiscono ricerca, ordine e inserimento continuo.
  database/roster.js verifica i nomi. ui/matrix.js usa database/matrix.js
  e database/schedule.js per le modifiche di gruppo e la decorrenza.
  ui/person.js e ui/conditions.js
  gestiscono schede e regole con i controlli comuni di ui/fields.js.
  database/people.js contiene validazione, persistenza e calcoli per data.
- ui/activities.js e ui/bands.js gestiscono il catalogo e le fasce.
  ui/planning.js collega il calendario locale alle assegnazioni.
  database/activities.js salva le configurazioni, database/agenda.js
  calcola le ricorrenze e database/coverage.js verifica la copertura.
  Le modifiche condividono la transazione con controllo della revisione.
- ui/requests.js collega modulo e lista in ui/request-form.js e
  ui/request-list.js. database/availability.js gestisce intervalli e
  visibilità, database/requests.js esiti e stima, database/balances.js
  statistiche e saldi. I dati sono aggiunti solo al reparto interessato.
- ui/import.js legge le righe con database/workbook.js, eseguito in
  un worker temporaneo. [SheetJS CE 0.20.3](https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js)
  è incluso senza modifiche in vendor con [licenza Apache 2.0](vendor/SheetJS-LICENSE.txt).
  Il browser lo carica solo quando si richiede il modello o si apre un Excel.
- backup.html mantiene il collaudo 0.2 separato. Le istruzioni seguenti
  riguardano le sue note locali. Aprire il collaudo da Impostazioni.
- app/style.css dispone le istruzioni sotto la scheda su schermi piccoli.
- app/main.js governa la selezione, gli avvisi e il recupero degli errori.
- database/drafts.js apre IndexedDB e gestisce le transazioni.
  openArchive apre TurniMano-demo, versione 2. access legge o aggiorna
  una voce di drafts. La chiave id vale a oppure b. text è la nota,
  rev un intero progressivo e time l'istante di scrittura in millisecondi
  dall'epoca Unix. La prima lettura senza dati restituisce revisione zero.
  Per cambiare schema incrementare la versione e provare la migrazione
  su copie di prova preservando i record esistenti.

Ogni modifica avvia il salvataggio. Durante una transazione la pagina
raccoglie le ulteriori battute e salva il testo più recente al completamento.
Il cambio reparto resta bloccato finché ci sono modifiche da salvare.
In caso di errore lasciare aperta la pagina e riprovare. In caso di conflitto
copiare il proprio testo prima di rileggere la versione dell'altra scheda.
Il numero di revisione serve al controllo di concorrenza.

## Limiti della prova

Usare solo dati fittizi. Il modulo non invia il testo in rete. Il database
appartiene all'origine web e al profilo del browser. Altre pagine della
stessa origine possono accedervi. La separazione per reparto è logica.
Nessuna autenticazione, sincronizzazione o garanzia di
riapertura offline. Pulizia del browser e navigazione privata possono
eliminare le note. Una chiusura prima della conferma può perdere modifiche.

## Manutenzione

Moduli JavaScript nativi senza compilazione. Mantenere righe brevi,
commenti italiani e accesso ai dati separato. Servire la radice su localhost o HTTPS.
GitHub Pages pubblica main dalla radice. Per tornare alla UI precedente
mantenere il database v2 e la sua apertura compatibile con le copie.

## Backup della nota di reparto

- database/history.js aggiorna le copie giornaliere, settimanali e mensili
  ad ogni salvataggio. Si conservano gli ultimi 7, 4 e 12 periodi attivi
  secondo l'orologio locale. La settimana comincia il lunedì.
- La migrazione conserva ogni nota preesistente anche come copia 0.1.
  Salva copia manuale fissa una versione fino alla successiva conferma.
- app/files.js esporta la principale in JSON leggibile, massimo 8 MiB.
  Aprire solo file fidati. SHA-256 rileva danni accidentali.
- app/backups.js confronta le righe per posizione. In anteprima la nota
  è bloccata. Dopo due conferme il ripristino crea una nuova revisione.
  Per tornare indietro scegliere Prima del ripristino in Sfoglia le copie.
  Questo punto di ritorno viene sostituito al ripristino successivo.
- In caso di conflitto ricaricare e confrontare di nuovo. Se manca spazio
  la scrittura è annullata. Non cancellare i dati del sito per liberarlo.

## Catalogo dimostrativo 0.5

[AgID, IPA Enti](https://indicepa.gov.it/ipa-dati/dataset/enti)
([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), estrazione
28 dicembre 2026, risorsa d09adf99-dc10-4349-8c53-27b1e5aa97b6.
Categorie L7 e L8. Dei 234 record estratti, 18 in liquidazione esclusi.
Nessuna certificazione di attività o copertura completa degli enti.
Geografia della sede dell'ente da [ISTAT, Comuni](https://www.istat.it/storage/codici-unita-amministrative/Elenco-comuni-italiani.csv).
Per 14 codici sardi assenti nel CSV, provincia ricavata dal prefisso
e comune vuoto. Le sedi operative sono inserite localmente per reparto.
Per rigenerare enti.json usare dalla radice
`python tools/catalog.py IPA-L7-L8.json Elenco-comuni-italiani.csv`
con la lista JSON dei record IPA e il CSV ISTAT in codifica Latin-1.
Gli enti aggiunti sono utilizzabili in locale. La protezione
dai duplicati riguarda lo stesso archivio locale e i nomi normalizzati.
