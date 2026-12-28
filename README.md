# TurniMano · 0.1

[Pagina di prova](https://claudiopassari.github.io/TurniMano/) ·
[Roadmap](ROADMAP.md) · [Decisioni](DECISIONI.md) · [Collaudo](TEST.md)

## Architettura e dati

- index.html contiene la pagina accessibile con due reparti simulati.
- app/style.css dispone le istruzioni sotto la scheda su schermi piccoli.
- app/main.js governa la selezione, gli avvisi e il recupero degli errori.
- database/drafts.js è l'unico modulo che comunica con IndexedDB.
  openArchive apre TurniMano-demo, versione 1. access legge o aggiorna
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
Il numero di revisione serve al controllo di concorrenza. Non esiste ancora
un archivio storico.

## Limiti della prova

Usare solo dati fittizi. Il modulo non invia il testo in rete. Il database
appartiene all'origine web e al profilo del browser. Altre pagine della
stessa origine possono accedervi. La separazione per reparto è logica.
Nessuna autenticazione, sincronizzazione, copia esterna o garanzia di
riapertura offline. Pulizia del browser e navigazione privata possono
eliminare le note. Una chiusura prima della conferma può perdere modifiche.

## Manutenzione

Moduli JavaScript nativi senza compilazione. Mantenere righe brevi,
commenti italiani e accesso ai dati separato. Servire la radice via HTTP.
GitHub Pages pubblica main dalla radice. Per ritirare il rilascio ripristinare
la revisione Git precedente senza cancellare il database del browser.
