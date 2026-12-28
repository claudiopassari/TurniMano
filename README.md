# TurniMano · 0.3

[Pagina di prova](https://claudiopassari.github.io/TurniMano/) ·
[Roadmap](ROADMAP.md) · [Decisioni](DECISIONI.md) · [Collaudo](TEST.md)

## Architettura e dati

- index.html avvia la demo 0.3. ui/start.js gestisce gli indirizzi interni,
  ui/access.js il portale e ui/ward.js le dieci sezioni. database/demo.js
  contiene dati fittizi. Nessun accesso reale, invio o scrittura delle scelte.
  La creazione guidata usa esempi precompilati. Ricaricando si azzera la demo.
- backup.html mantiene il collaudo 0.2 separato. Le istruzioni seguenti
  riguardano le sue note locali. Aprire Archivio dal menu del reparto.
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
