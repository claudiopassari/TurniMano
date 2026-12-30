# Quorum

Progetto per la pianificazione dei turni di Chirurgia della Mano e la consultazione delle variazioni da smartphone.

## Stato della progettazione

**Versione 0.20.0 · Quorum**

Per gli aggiornamenti di Quorum sul ramo `demo-prototipo`, il proprietario
ha richiesto che «Procedi» includa la pubblicazione della demo dopo il collaudo.
Aggiornare solo `/demo/` su GitHub Pages e verificare la versione online.
Non occorre una seconda conferma per questa pubblicazione.

TM-076 · Ramo demo-prototipo da de6edca.
TM-077 · Avviare il ramo con python -m http.server 8781 --bind 127.0.0.1
e aprire http://127.0.0.1:8781/?demo=20. Il selettore di ruolo è stato sostituito in TM-082. Nessuna autenticazione reale.
TM-078 · Aprire http://127.0.0.1:8781/ per iniziare dall’accesso.
Google ed email sono simulati. Villa, Riva e Conti condividono la prova
Pini–CTO. Villa conserva i reparti locali precedenti. Gli altri due profili
hanno archivi locali separati per i reparti creati in due passaggi.
Il cambio di account lascia invariata la titolarità dei reparti.
Usare una scheda alla volta per la simulazione. Solo dati fittizi.
TM-079 · Dalla home aprire il proprio nome. Foto, recapiti, matricole
per ente e tema sono salvati per account in localStorage. Usare dati fittizi.
In Personale aprire la scheda collegata o una nuova scheda locale,
scegliere Importa profilo, verificare e salvare. Nella prova Pini–CTO
il responsabile può importare i tre profili nelle corrispondenti schede.
I dati vuoti non cancellano quelli esistenti. Nessuna sincronizzazione
automatica. Presidi in sola lettura nel profilo, gestiti dal reparto.
Il ripristino del reparto di prova non cancella le preferenze personali.

TM-080 · Dalla home dei tre profili si entra nella prova con 30 medici
e 70 richieste. Accesso diretto con ?demo=30. Archivio distinto dalla
prova storica ?demo=20, ancora accessibile separatamente.
Data simulata 8 gennaio 2027. Novembre e dicembre 2026 completati,
gennaio pubblicato nella simulazione. Febbraio include le guardie
della Direzione. L’8 febbraio confrontare il giorno libero richiesto
da Villa con la guardia assegnata. L’8 marzo verificare le assenze al CTO.
Aprile è in raccolta. I mesi si aprono dalle schede o dalle frecce.
Il responsabile può simulare fasi indipendenti sui mesi futuri.
L’indicatore non certifica la copertura e non invia o pubblica turni.
Ripristina riporta allo stato iniziale solo la prova attiva.

TM-081 · Calendario → Storico di gennaio 2027 → Fase e versione.
Sola lettura. Il responsabile vede il reparto e il medico le proprie voci.
Le versioni precedenti alla prova e le fasi saltate sono ricostruzioni
dimostrative. Le revisioni successive registrano i dati di calendario
nel browser. Δ evidenzia modifiche rispetto alla stessa fase.
Ripristina azzera anche lo storico della prova selezionata.

TM-082 · Cambia account accanto a Esci mostra i due profili alternativi.
Nel reparto condiviso Villa è responsabile, Riva e Conti sono medici.
Le prove dirette senza account partono da Villa. Il cambio conserva la data,
le modifiche salvate e la vista Desiderata. Le pagine riservate rimandano
al calendario personale. Ripristina è disponibile solo al responsabile.
Non sono credenziali reali o controlli di accesso lato server.

[Demo pubblicata del ramo principale](https://claudiopassari.github.io/TurniMano/?demo=20).
Il calendario parte dall'8 gennaio 2027. Mostra le richieste di 20 medici
fittizi e i possibili conflitti. Il ripristino agisce solo sulla prova.
Il cambio di medico richiede due tocchi.

La creazione termina dopo ente, presidi, nome e ruolo. I reparti vuoti
aprono Personale. Da I miei reparti, quelli locali con personale aprono
Desiderata. Il calendario conserva il profilo demo scelto. Si possono inserire nome e cognome in serie,
incollare due colonne o importare un file Excel. La griglia consente
di assegnare qualifiche, ore e sedi a più persone con un salvataggio.
La scheda raccoglie i dettagli facoltativi e le variazioni temporanee.
Per 30 medici la prova manuale scende da 120 a 61 clic. Con due colonne
bastano due clic oltre all'incolla. Vedi [collaudo](TEST.md).
Account simulati e dati fittizi nel solo browser. I backup di prova riguardano
solo le note. La generazione dei turni è ancora in progettazione.

Ogni attività può avere fasce e fabbisogni diversi per sede. Il
calendario registra manualmente assegnazioni e disposizioni, controlla
i conflitti fra sedi e mostra la copertura. I festivi sono manuali.

Richieste distingue giorni liberi, indisponibilità, ferie, permessi,
recuperi e preferenze facoltative. Le assenze confermate aggiornano la
copertura e segnalano eventuali incompatibilità. Le autorizzazioni
ufficiali vengono solo annotate. I saldi sono indicativi.
Il medico seleziona il tipo e tocca i giorni. Il responsabile vede anche
le richieste dei colleghi, confronta le alternative e decide nel calendario.
La stima vale per singola fascia. La raccolta da dispositivi diversi
richiede account reali e sincronizzazione. Prossimo confronto TM-053 sui turni
ricevuti dalla Direzione e sul PDF, prima della pianificazione residua.
Restano da sviluppare avvisi normativi, automazione e pubblicazione.
Restano da verificare i dispositivi fisici e la gestione con account reali.

Questa pagina documenta l’avanzamento del progetto. Per i turni in servizio valgono le comunicazioni ufficiali del reparto.

TM-083 · Vista Medico con Calendario e Colleghi. Il selettore annuale mostra l’avanzamento dei mesi. Ogni mese apre l’ultima fase raggiunta. Le fasi precedenti sono consultabili in sola lettura.

## 0.18.0 · TM-084 e TM-085

Aprire /?demo=30&account=1#3/attivita per la matrice di prova.
Otto postazioni comprese le due sale al Pini e Farmacia condivisa.
Orari e fabbisogni sono esempi. Ogni riga corrisponde a una squadra.
I nuovi reparti creati con gli account simulati adottano la stessa scheda.
Le modifiche alle serie decorrono dopo gli incarichi registrati.
Le prove precedenti senza personalizzazioni conservano le vecchie fasce
fino al 28 febbraio 2027. Le configurazioni personalizzate restano disponibili.

Per provare una criticità aprire marzo 2027 come Marta Riva.
Aprire Criticità, chiedere l'intervento e passare ad Andrea Villa.
I nomi dei colleghi dipendono dalla visibilità del reparto.
Le notifiche locali sono ricalcolate al cambio vista o dopo una modifica.
Le scadenze usano la data di prova dell'8 gennaio 2027.
Stima per qualifica e per attività esclusive simultanee. La compatibilità
tra attività si applica nella stessa sede. Verificare a mano i gruppi misti
con attività condivisibili. Non è un sistema di pianificazione certificato.

TM-086 · Quorum è il nome della demo sul ramo demo-prototipo.
GitHub Pages espone la copia statica in /TurniMano/demo/.
Restano invariati l'applicazione principale, i dati locali e il formato dei backup.

TM-087 · Quorum 0.19.0 sul ramo demo-prototipo.
Il pulsante Calendario e la scheda attiva aprono il menu annuale.
Selezionando il mese si torna alla fase più avanzata. Lo storico e i mesi
passati senza archivio sono in sola lettura. Il primo desiderata porta
un mese da programmare alla raccolta. Anteprima con dati simulati.

TM-088 · Quorum 0.20.0 sul ramo demo-prototipo.
Le fasi passano da sette a sei. Desiderata e coordinamento avvengono insieme.
Le versioni precedenti di richieste e accordi restano nello storico.
Nella prova da 30 medici si possono inserire Ferie, Indisponibilità
e preferenze sulle singole attività. Le priorità sono indicative.
Un punto esclamativo segnala i giorni a rischio di scopertura.
L'avviso non blocca l'invio. I dati e le notifiche restano locali.
