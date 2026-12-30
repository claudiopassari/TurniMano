# TurniMano · Registro dei brainstorming e delle decisioni

Revisione 75 · Versione 0.10.1 · Reparto dimostrativo

Le prime schede sintetizzano la conversazione. Le domande sono riformulate
per facilitarne la consultazione. Le misure di prevenzione e i test sono
proposte tecniche. Una scelta confermata non implica che sia già realizzata.

## Come aggiornare il registro

1. Prima di ogni confronto, assegnare alla domanda un codice TM progressivo.
   Usare lo stesso codice in chat e nella scheda, anche dopo la decisione.
2. Descrivere in una frase il comportamento atteso. Presentare alternative,
   consiglio motivato, possibili errori, regressioni e rimedi.
3. Alla risposta di Claudio, annotare subito data, scelta, motivazione
   ed eventuali riserve. Se manca una risposta, lasciare la domanda aperta.
4. Per cambiare una decisione, aggiungere una scheda e collegare le due
   in entrambe le direzioni. Conservare la precedente come superata.
5. Richiamare il codice nella roadmap, nei test e nello storico revisioni.
   Chiedere sempre il PROCEDI per la funzione prima di scrivere codice.

## Decisioni confermate

### TM-001 · Metodo di sviluppo

**Domanda.** Come mantenere il controllo sulle modifiche?

**Consiglio.** Esaminare una funzione per volta per isolare le regressioni.

**Decisione di Claudio.** Infrastruttura comune, poi moduli e singole funzioni.
Prima di ciascun intervento, breve brainstorming e analisi dei rischi.
Registrare le scelte e mantenere aggiornato un cronoprogramma separato.
Ogni intervento sul codice richiede un PROCEDI esplicito.

**Verifica e recupero.** Confrontare con la revisione precedente e prevedere
come tornare alla versione funzionante senza perdere dati.

### TM-002 · Struttura e compatibilità

**Domanda.** Come mantenere il gestionale leggero e modificabile?

**Consiglio.** Centralizzare l'accesso ai dati per sostituire l'archivio
senza riscrivere ogni schermata.

**Decisione di Claudio.** Moduli distinti, database separato, righe brevi,
commenti utili e codice leggibile. Supportare Chrome, Edge, Firefox e Safari
sulle combinazioni disponibili di Windows, macOS, Android e iOS.

**Verifica e recupero.** Provare salvataggio e riapertura su ogni piattaforma.
Se la scrittura fallisce, conservare la bozza e segnalare l'errore.

### TM-003 · Sequenza di avvio

**Domanda.** Attivare subito Firebase o partire su GitHub?

**Consiglio.** Provare prima i flussi con dati fittizi per evitare di esporre
informazioni personali durante la progettazione.

**Decisione di Claudio.** Iniziare su GitHub Pages e rinviare Firebase.

**Verifica e recupero.** Contrassegnare le simulazioni. Controllare i file
prima della pubblicazione. In caso di esposizione, sospendere la pubblicazione,
valutare la cronologia e revocare eventuali credenziali coinvolte.

### TM-004 · Registrazione

**Domanda.** Chiunque può registrarsi e creare un reparto?

**Consiglio.** Consentire la registrazione libera e verificare l'indirizzo
prima di abilitare l'account.

**Decisione di Claudio.** Registrazione libera con verifica email.
L'utente verificato può creare un reparto.

**Verifica e recupero.** Un link scaduto deve consentire un nuovo invio
senza generare un secondo account.

### TM-005 · Homepage multireparto

**Domanda.** L'account appartiene a un solo reparto o a più reparti?

**Consiglio.** Un account personale con permessi distinti per reparto
evita registrazioni duplicate.

**Decisione di Claudio.** La homepage elenca i reparti creati e quelli
di appartenenza. Consente di entrare, creare o chiedere di aderire.

**Verifica e recupero.** Cambiando reparto, azzerare la vista precedente
e ricaricare i permessi. Se la verifica fallisce, tornare alla homepage.

### TM-006 · Proprietà e deleghe

**Domanda.** Chi amministra un reparto e come si delegano i compiti?

**Consiglio.** Un proprietario unico trasferibile evita ambiguità.
Le deleghe consentono di distribuire le responsabilità operative.

**Decisione aggiornata da TM-034.** Il referente è l'unico
titolare del reparto attivo. Può delegare permessi da una pagina dedicata.
La proprietà può passare a un altro responsabile.

**Verifica e recupero.** Se il trasferimento si interrompe, mantenere
il precedente titolare. Testare che rimanga sempre un solo proprietario.

### TM-007 · Adesione

**Domanda.** Solo invito oppure anche codice reparto?

**Consiglio.** Offrire entrambe le modalità per facilitare l'ingresso
senza dare accesso automatico a chi conosce il codice.

**Decisione di Claudio.** Invito per email oppure richiesta mediante
codice con approvazione amministrativa.

**Verifica e recupero.** Una richiesta pendente non dà accesso ai dati.
Prevedere revoca e rinnovo degli inviti. Per i canali vedere TM-011.

### TM-008 · Super Admin

**Domanda.** Uno o più Super Admin di piattaforma?

**Consiglio.** Consentirne più di uno per garantire continuità se una persona
perde l'accesso.

**Decisione di Claudio.** Sono ammessi più Super Admin. Almeno uno deve
rimanere attivo. Per le cancellazioni vedere TM-012.

**Verifica e recupero.** Provare due revoche simultanee. Bloccare quella
che lascerebbe la piattaforma senza amministrazione.

### TM-009 · Consegna

**Domanda.** Chi mantiene il programma dopo la consegna?

**Consiglio.** Trasferire separatamente gestione applicativa, repository,
infrastruttura e fatturazione, evitando password condivise.

**Decisione di Claudio.** Il destinatario dovrà operare autonomamente,
senza obblighi permanenti di manutenzione per Claudio.

**Verifica e recupero.** Prima di rimuovere i precedenti accessi, far provare
al subentrante pubblicazione, ripristino e gestione utenti. Se una prova
fallisce, completare il passaggio mancante e ripeterla.

### TM-010 · Continuità del lavoro

**Domanda.** Il gestionale dovrà funzionare integralmente anche dopo
l'abbandono definitivo di Firebase?

**Consiglio.** Garantire almeno pianificazione, consultazione ed esportazione
locali. Un'autonomia completa richiede anche un'alternativa per le identità
e la distribuzione delle revisioni. Provare il ripristino su un altro
dispositivo prima di scegliere.

**Alternative.** A limita il lavoro offline alla lettura. B consente anche
di modificare bozze su una postazione autorizzata, fare backup e ripristini.
C prevede un servizio sostitutivo per mantenere anche gli account condivisi
e il portale se si lascia Firebase.

**Decisione di Claudio · 28 dicembre 2026 — B.** Su una postazione
autorizzata e già predisposta si potranno consultare i dati locali,
modificare e generare turni in bozza, esportare in Excel e PDF,
creare e ripristinare backup anche senza Internet. Autenticazione online,
sincronizzazione e portale condiviso richiedono il servizio remoto.

**Motivazione e gestione dei conflitti.** Il reparto può preparare i turni
senza gestire un secondo server. La pubblicazione online resta sospesa.
Alla riconnessione, se la revisione è cambiata, conservare entrambe le
versioni e chiedere al responsabile di confrontarle prima di pubblicare.

**Prova proposta.** Dopo il primo caricamento, scollegare la rete, salvare
una modifica, riaprire il gestionale e ripristinare il backup in un altro
profilo già predisposto. Verificare che la bozza sia identica e che il
calendario pubblicato sia rimasto invariato.

### TM-011 · Inviti e posta

**Domanda.** Serve un invio automatico degli inviti già al primo rilascio?

**Consiglio.** Partire con inviti visibili nella homepage e link condivisibili.
La verifica email dell'account è un flusso separato. Se il link arriva
alla persona sbagliata, vincolarlo all'email verificata e poterlo revocare.

**Decisione di Claudio · 28 dicembre 2026.** Adottare tutte e tre le modalità.

1. Invito nominativo associato all'email verificata, visibile nella homepage.
2. Link da condividere manualmente, legato allo stesso destinatario.
3. Codice reparto rigenerabile per chiedere l'adesione. L'amministratore
   esamina le richieste pendenti e approva l'ingresso.

Gli inviti scadono dopo sette giorni e si possono revocare e rinnovare.
L'amministratore può predisporre i permessi prima dell'accettazione.
Evitare inviti duplicati. Rinviare l'invio automatico per email per
evitare un servizio di posta aggiuntivo al primo rilascio.

**Prova proposta.** Controllare che un link inoltrato a un altro account,
scaduto o revocato non conceda accesso e che il rinnovo non crei duplicati.

### TM-012 · Poteri globali

**Domanda.** Quali modifiche e cancellazioni può effettuare un Super Admin
su account e reparti?

**Consiglio.** Privilegiare sospensione e ripristino rispetto alla cancellazione
immediata. Mostrare le conseguenze sugli altri reparti e registrare l'azione.
Definire chi autorizza la rimozione definitiva e i tempi di conservazione.

**Decisione di Claudio · 28 dicembre 2026.** Il Super Admin può modificare, sospendere e
ripristinare account e reparti. Prima della cancellazione definitiva,
prevedere 30 giorni di recupero e una seconda conferma esplicita.
Trasferire prima la proprietà dei reparti coinvolti e tutelare l'ultimo
Super Admin attivo. La rimozione da un reparto conserva gli altri accessi.

Il Super Admin può riattivare account e reparti, trasferire la proprietà,
nominare altri Super Admin e consultare il registro. Ogni operazione
amministrativa viene registrata. Le password non sono consultabili.
I dati operativi richiedono autorizzazioni specifiche. Eliminare un
reparto lascia intatti gli account dei membri.

**Prova proposta.** Ripristinare un reparto dal cestino e controllare che
gli accessi agli altri reparti siano rimasti invariati.

**TM-013 e TM-014 · Specifiche approvate il 28 dicembre 2026.**
TM-013 autorizzata con PROCEDI e realizzata nella versione 0.1.
TM-014 rimane in attesa di un distinto PROCEDI per lo sviluppo.

### TM-013 · Primo salvataggio locale

**Domanda.** Iniziamo con un modulo IndexedDB separato che salvi e rilegga
una bozza fittizia per reparto?

**Consiglio.** Rispetto a un unico file da salvare a mano, IndexedDB
permette aggiornamenti automatici e transazioni. I dati restano nel
profilo del browser. Servirà anche un backup esterno contro la perdita
del dispositivo o la cancellazione dei dati del sito.

**Decisione di Claudio.** Modulo IndexedDB separato e versionato, salvataggio
automatico per reparto e pagina di prova con dati fittizi.

**Prova proposta.** Salvare due bozze di reparti diversi, riaprire
la pagina e controllare che restino distinte. Simulare una scrittura
fallita. Conservare la versione precedente e mostrare un avviso con
possibilità di riprovare senza perdere le modifiche in memoria.

### TM-014 · Consultare un backup prima di ripristinarlo

**Domanda.** Adottiamo l’anteprima navigabile con confronto e doppia
conferma per sostituire la bozza principale del reparto?

**Richiesta di Claudio.** Aprire copie storiche o file salvati con nome
in sola lettura. Un banner fisso permette di tornare al lavoro corrente
o scegliere il backup come principale. Nessuna scrittura sul file aperto.

**Decisione di Claudio.** Salvare automaticamente il lavoro in IndexedDB (TM-013).
Conservare a rotazione 7 copie giornaliere,
4 settimanali e 12 mensili, quando il programma è attivo e ci sono modifiche.
Prevedere anche esportazioni indipendenti dal browser. La cancellazione
dei dati del sito può eliminare anche tutte le copie interne.

Il banner fisso offre Torna al principale, Confronta e Usa come principale.
Mostrare il dettaglio delle differenze, reparto, data della copia, ultima modifica, periodo, turni cambiati
e scoperture. In anteprima escludere salvataggio, sincronizzazione e invii.
Prima conferma sulla scelta della copia, seconda sul riepilogo delle
differenze. Verificare permessi, formato, reparto e revisione corrente.
Conservare una copia di sicurezza recuperabile e attivare la nuova bozza
in modo atomico. Lasciare invariati calendario pubblicato, account e ruoli.

**Collaudo proposto.** Uscire senza ripristinare, annullare alla seconda
conferma, provare un file corrotto, spazio insufficiente e una modifica
concorrente. In ogni caso mantenere il lavoro corrente. Dopo un ripristino
riuscito verificare il ritorno alla versione precedente.

## Creazione e configurazione del reparto

Confronto del 28 dicembre 2026. Fonti pubbliche consultate direttamente
[Modulo di creazione](https://turnicare.it/crea-reparto) e
[presentazione](https://turnicare.it/). Nessun modulo inviato.
Le osservazioni interne provengono dal dossier v1.0, sezioni 17.2–17.5.
Aggiornamento autenticato nella sezione TM-020 e seguenti. Le proposte seguenti restano aperte.

### TM-015 · Unità organizzativa e sedi · Approvata

**Decisione di Claudio · 28 dicembre 2026.** Organizzazione → reparto →
sedi → attività → turni. Pini e CTO sono due sedi dello stesso reparto.
Anagrafica unica, competenze individuali, permessi e fabbisogni per sede,
calendario comune filtrabile e controlli tra sedi.

**Domanda.** Pini e CTO saranno due sedi dello stesso reparto, con una
sola anagrafica del personale e pianificatori abilitabili per sede?

**Evidenza.** Il modulo pubblico distingue reparto, struttura e tipo di
struttura. Non è visibile un campo multisede in questa fase. Nel test
precedente i presidi erano simulati con codici turno distinti.

**Consiglio.** Mantenere la homepage multireparto TM-005. Raccogliere
nome reparto, struttura, tipo facoltativo e prima sede. Consentire altre
sedi subito o dopo. Usare identificativi stabili e separare sede, attività
e fascia oraria. Due reparti autonomi complicherebbero i controlli comuni.

**Prova.** Un medico abilitato su entrambe le sedi compare una sola volta.
Segnalare sovrapposizioni e tempi di trasferimento insufficienti secondo
regole validate, senza rivelare dati riservati all'altro pianificatore.
Rinominare o disattivare una sede deve preservare lo storico.

### TM-016 · Profilo, deleghe e organico · Approvata

**Domanda.** Chi crea il reparto entra anche tra i medici assegnabili?

**Evidenza.** TurniCare chiede nome, cognome e ruolo di coordinatore o
facente funzione. Indica che si possono aggiungere altri coordinatori.
Nel test precedente il coordinatore compariva anche nella griglia.

**Decisione.** Separare account, permessi TM-006 e scheda professionale.
Chi crea il reparto sceglie se creare la propria scheda, collegarne una
esistente o restare solo amministratore. La scelta è modificabile.

**Controlli proposti.** Per il facente funzione valutare una delega a termine.
Verificare che revocarla conservi turni e storico e che un amministratore
senza scheda operativa non entri nel conteggio delle coperture.

### TM-017 · Attivazione e identità · Approvata

**Domanda.** Come gestire verifica interrotta e documenti di accesso?

**Evidenza.** Il modulo mostra due conferme separate per termini e privacy,
Google o email con conferma password, verifica, reinvio e prosecuzione.
Presenta un avviso sui domini istituzionali. Portata effettiva non testata.

**Decisione.** Registrazione con email e password oppure Google.
Registrare separatamente accettazione delle condizioni e presa visione
dell'informativa privacy, con data e versione di ciascun documento.
Firebase Authentication gestirà verifica email e recupero password.
Per creare o accedere a un reparto serve un indirizzo verificato.
Di base sono ammessi tutti i domini. Ogni reparto potrà limitare
l'accesso ai domini istituzionali consentiti.

**Recupero e prove.** Riprendere automaticamente la registrazione interrotta
e consentire il reinvio del link scaduto. Verificare che il doppio invio
non duplichi account o reparti e che i limiti valgano per il solo reparto
che li ha impostati.

### TM-018 · Configurazione guidata e controlli · Approvata

**Domanda.** Creare subito il reparto e completare la configurazione
in più sessioni prima di abilitare la generazione?

**Evidenza.** Il modulo rimanda al gestionale per turni e inviti. Il dossier
documenta qualifiche personalizzate, fasce, giorni, minimi e massimi per
qualifica, limiti di assenza e pesi. Riporta incoerenze nel test sintetico
tra ore individuali e generali, qualifiche e classificazione delle notti.

**Decisione.** Reparto subito accessibile. I sette passaggi sono struttura
e sedi, qualifiche, personale e competenze, attività e turni, orari e
fabbisogni, regole e deroghe, verifica finale. Salvare ogni modifica,
mostrare la percentuale completata e consentire di saltare, riprendere
e modificare ogni passaggio. Distinguere configurazione completa, avvisi
e incompatibilità, spiegando la causa e offrendo un pulsante per correggerla.
Solo la generazione automatica resta bloccata se mancano requisiti essenziali.

**Controlli proposti.** Mostrare valori ereditati e deroghe.
Distinguere limite mensile e consecutivo. Verificare che una notte a cavallo
di due date conservi durata e classificazione dopo la riapertura. Un minimo
senza candidati deve indicare sede, fascia, causa e collegamento alla
correzione. Conservare il lavoro già completato.

### TM-019 · Priorità del primo avvio · Approvata

**Domanda.** Quali strumenti servono al primo avvio operativo?

**Evidenza.** Nel dossier sono visibili import storico Excel con associazione
nomi, annullamento della generazione, report di equità e archivio stampe.
Il sito presenta anche suggerimenti per sostituzioni. Efficacia non verificata.

**Decisione.** Prevedere fin dal primo avvio l'importazione dello storico
da Excel e il controllo dei riposi tra mesi consecutivi. Annullare la
generazione automatica deve conservare tutti i turni inseriti manualmente.
Discutere separatamente statistiche di equità, archivio delle stampe
e suggerimenti per le sostituzioni.

**Prove proposte.** Confermare gli omonimi prima di importare. Verificare
il riposo dopo una notte a fine mese e la conservazione dei turni manuali
inseriti sia prima sia dopo la generazione.

## Integrazione al confronto · Verifica del 28 dicembre 2026

Consultate in sola lettura Dashboard, Config, Operatori e Istruzioni
del [gestionale TurniCare](https://turnicare.it/app/). Reparto già attivo.
Nessuna riconfigurazione, creazione, prova di invio o importazione.

- TM-015. Nella configurazione esaminata le sedi compaiono nei nomi
  dei turni. Non ho individuato un elenco di sedi autonomo in questa vista.
- TM-018. La configurazione distingue turni e giustificativi con ore proprie.
  Confermati minimi e massimi per qualifica e limiti di ferie e riposi.
  Le ore impostate e il testo di aiuto differiscono. Verificare sempre
  regole e contratto applicabili prima di proporre valori predefiniti.
- TM-019. La scheda attuale offre desiderata XLS e turni PDF NeMo per
  infermieri o OSS. L'import storico citato nel dossier resta da verificare.
  Non è dimostrata la compatibilità con i file PS dei due presidi.

### TM-020 · Calendario locale e giustificativi · Approvata

**Domanda.** Prevedere festività ricorrenti ed eccezioni per singola sede?

**Evidenza.** Festività locale annuale e logo per PDF a livello di reparto.

**Decisione.** Partire da un calendario nazionale precompilato, aggiungere
festività locali ricorrenti e personalizzare le chiusure per sede e attività.
Conteggiare separatamente le ore riconosciute per ferie, malattia e permessi
e le ore di presenza effettiva.

**Prove proposte.** Verificare che il pronto soccorso resti attivo quando
chiude l'ambulatorio e che le ore di ferie non coprano un turno.

### TM-021 · Abilitazioni e scadenze

**Domanda.** Quali requisiti individuali producono avvisi o blocchi?

**Decisione approvata.** Ogni reparto configura liberamente competenze,
attività consentite, certificazioni ed esoneri, con relative validità,
avvisi e vincoli. Antincendio e movimentazione carichi sono escluse
dalle voci iniziali. Gli utenti autorizzati possono aggiungerle a mano.
Verificare che l'aggiunta in un reparto lasci invariati gli altri.

**Approfondimento aperto.** Quali dati mostrare, quali attività richiedono
autonomia o affiancamento e quali attestati condizionano i turni?
Nel modulo nuovo operatore di TurniCare compaiono cognome, nome, qualifica,
ore settimanali, email e turno preferito. La scheda demo aggiunge matricola,
ferie, incarichi, turni per sede, ciclo breve e massimo mensile di notti.
Indica BLS-D (2 anni), antincendio (5) e movimentazione carichi (3).
Sono valori della demo da verificare con l'ente. Le qualifiche disponibili
in creazione e modifica differiscono.

**Proposta.** Due campi per nome e cognome anche composti, titolo facoltativo
e sigla univoca in griglia. Distinguere competenza, autonomia per attività
e sede, esonero con decorrenza e fine eventuale, certificazione richiesta.
Controllare che una persona in affiancamento non copra da sola un turno.

**Evidenza.** Operatori mostra part-time, incarichi, turni abilitati
e certificazioni. La dashboard mostra avvisi di scadenza. La guida
descrive esoneri notturni e limiti sulla seconda notte.

**Consiglio.** Consentire requisiti con validità temporale. Distinguere
dato mancante da scadenza accertata. Verificare alla data del turno,
senza registrare motivi sanitari. Applicare blocchi solo se convalidati.
Provare una scadenza a metà mese e un rinnovo senza alterare lo storico.

### TM-022 · Approvazioni e avvisi · Approvata

**Domanda.** Quali regole di approvazione e promemoria delegare al reparto?

**Evidenza.** Sono visibili esito con riserva, automatismi per desiderata
e scambi, email per categoria e riepilogo mattutino. Invio non testato.

**Decisione.** Per ferie, desiderata e scambi di turno l'amministratore
del reparto sceglie quali richieste approvare automaticamente e quali
sottoporre a convalida. Per modificare i turni di pronto soccorso serve
sempre l'autorizzazione istituzionale. Notifiche interne ed email sono
configurabili per categoria, con un unico riepilogo giornaliero facoltativo.

**Prove proposte.** Verificare che un accordo tra colleghi o una regola
automatica non modifichi il turno ufficiale di PS senza autorizzazione.
Un rifiuto deve conservare assegnazione e fonte. Controllare che il
riepilogo includa una sola volta ogni avviso delle categorie selezionate.

## Direzione grafica e scelta del prodotto

### TM-023 · Identità visiva · Approvata

**Obiettivo.** Interfaccia clinica pulita, a schede, con ampie superfici
bianco perla, verde menta da studio dentistico, azzurro e rosa pastello.
TurniCare come riferimento organizzativo e Theme Hospital per la palette.

**Decisione.** Schede bianche #FFFFFF arrotondate con ombre leggere su
fondo perla #F5F8F7. Menta #AFE8D2 per selezioni e conferme, acqua #48B9A5
per accenti, azzurro #CDE8FA per informazioni, rosa #F8D8E3 per variazioni
e crema #FFF0C2 per avvisi. Testi e icone petrolio #23464E.
Quattro livelli di luminosità. Distinguere gli stati anche con etichette.
Verificare contrasto e leggibilità su telefono e griglia mensile.

### TM-024 · Collaborazione o sviluppo indipendente · Approvata

**Domanda.** A quali condizioni adottare una soluzione esterna?

**Decisione.** Sviluppare autonomamente il nucleo locale, mantenendo
aperta la collaborazione con TurniCare. Prima di investire nel
generatore, confrontare entrambe le strade su un mese fittizio multisede
con PS fissi, notti, sale con requisiti e variazione pubblicata.
Verificare conflitti, scoperture esplicite, agenda aggiornata e ripristino
su una seconda postazione. Chiarire costi, portabilità, autorizzazioni e
chi assicura assistenza e manutenzione dopo la consegna.

### TM-025 · Struttura navigabile · Impostazione approvata

**Domanda.** Come valutare la navigazione prima di sviluppare ogni modulo?

**Decisione.** Prototipo su GitHub Pages con accesso simulato, dati
fittizi, scelta del reparto e dieci sezioni. Menu laterale su computer
e navigazione a una mano su smartphone. Mantenere la palette TM-023.
Segnalare i moduli in progettazione. Nessuna credenziale reale.

**Mappa proposta per la 0.3.** Dall'accesso si raggiungono registrazione,
verifica e recupero simulati. I miei reparti mostra ruolo e sedi per ogni
scheda, inviti, creazione guidata TM-018 e adesione. Dal profilo si
gestiscono preferenze e uscita. Avvisi e cambio reparto sempre accessibili.

| Scheda | Contenuto previsto |
|---|---|
| Dashboard | Prossimo turno, scoperture e richieste in attesa |
| Calendario | I miei turni, reparto, sedi, bozza e pubblicato |
| Personale | Organico, scheda individuale, competenze ed esoneri |
| Attività | Fasce orarie, sedi, requisiti e coperture minime |
| Assenze | Ferie, permessi, richieste e relativo esito |
| Desiderata | Preferenze e scadenze |
| Scambi | Proposte, risposta e autorizzazione del PS |
| Statistiche | Ore, notti, festivi ed equità |
| Archivio | Storico, esportazioni e accesso al collaudo backup 0.2 |
| Impostazioni | Reparto, regole, festività, inviti, deleghe e notifiche |

**Consiglio.** Su telefono usare Oggi, Calendario, Richieste e Altro.
Riunire assenze, desiderata e scambi sotto Richieste. Mostrare l'agenda
giornaliera con passaggio al mese. Su computer privilegiare il mese.
Nel portale personale evidenziare i turni pubblicati. Separare le azioni
del Super Admin dal menu del reparto.

**Rischi e prove.** Distinguere bozza e pubblicato con testo e icona.
Al cambio reparto azzerare i filtri incompatibili. Provare reparto vuoto,
nomi lunghi, ritorno indietro, tastiera, zoom 200%, contrasto WCAG AA e
comandi tattili di almeno 44 px. Verificare che il prototipo non alteri
le bozze locali. Le viste simulate per ruolo non garantiscono permessi reali.

**Strumenti.** Componenti web modulari nel repository, Playwright per
percorsi e schermate, Cloud Desktop per verifiche manuali. Visualize per
eventuali confronti in chat. Figma facoltativo per bozze condivise.

### TM-026 · Skill per l'interfaccia · Installazione autorizzata

**Domanda.** Quali skill aiutano a progettare e verificare la 0.3?

**Consiglio.** Usare [Interface Design](https://github.com/Dammyjay93/interface-design)
per gerarchia, griglie, menu e componenti coerenti con TM-023.
Affidare a [Impeccable](https://github.com/pbakaus/impeccable)
la revisione di usabilità, testi, errori e adattamento agli schermi.
Usare [Accessibility](https://github.com/addyosmani/web-quality-skills)
per tastiera, contrasto e lettori di schermo. Mantenere Playwright
per i percorsi ripetibili. La libreria è già usata nei test.

**Decisione.** Installate localmente in .agents/skills di TurniMano.
Le copie sono escluse da Git e vanno reinstallate su un nuovo clone.
Frontend Design e Web Design Guidelines restano alternative.

| Origine GitHub | Revisione | Verifica |
|---|---|---|
| Dammyjay93/interface-design | 2f9be3206855 | Metadati |
| nextlevelbuilder/ui-ux-pro-max-skill | 336a501bafa5 | Ricerca dashboard |
| pbakaus/impeccable | 5b8a57f563a2 | SHA-256 e avvio motore 0.1.57 |
| addyosmani/web-quality-skills | afa8da942115 | Metadati accessibility |
| openai/skills | 49f948faa925 | Avvio Playwright CLI 0.1.27 |

File leggibili direttamente. Rilevamento automatico nella sessione
non confermato. Lo sviluppo della 0.3 richiede un PROCEDI separato.

**Prova proposta.** Trovare il prossimo turno pubblicato e riconoscere
sede e orario a 360 px, con zoom e da tastiera. Verificare che un cambio
reparto non lasci visibili dati precedenti. Confermare su dispositivi reali.

### TM-027 · Account nella barra superiore · Richiesta confermata

**Domanda.** Come riconoscere chi è collegato e dove sta operando?
Claudio approva il layout 0.3 e chiede il nome accanto al reparto.
TurniCare mostra cognome e ruolo. In TurniMano 0.3 si legge Profilo.

**Proposta.** Usare nome e cognome come collegamento al profilo.
Tenere il ruolo accanto al reparto. Su telefono permettere due righe.
Provare nomi composti, zoom e passaggio tra reparti con ruoli diversi.
L'identità resta stabile, sede e ruolo cambiano. Attesa PROCEDI.

**Confronto.** TurniCare offre al coordinatore dettagli su ore, ferie,
turni abilitati ed equità. In TurniMano sono ancora anteprime.
Mantenere l'agenda personale e valutare una vista mensile per chi pianifica
con sedi distinte, coperture per qualifica e turni PS ufficiali protetti.
Verificare su un mese fittizio prima di scegliere il generatore (TM-024).

### TM-028 · Creazione rapida e configurazione progressiva · Flusso approvato

**Decisione.** Creazione al primo passo e sei passi successivi riprendibili.
Prevedere nome completo e acronimo del reparto. Consentire di partire da
zero, da un modello o dalla configurazione di un proprio reparto senza dati
personali. Personale inseribile a mano, tramite Excel o tramite invito.
Restano da precisare obbligatorietà e collocazione dei campi.

**Domanda.** Quali dati chiedere prima di aprire il reparto?

**Confronto.** Il modulo pubblico TurniCare raccoglie dati del coordinatore,
reparto, struttura e tipo. Seguono documenti e account. Rimanda turni e
inviti al gestionale. Verifica senza invio. La demo TurniMano 0.3 richiede
di percorrere sette schermate precompilate prima della creazione simulata.

**Consiglio.** Con account verificato chiedere in una schermata nome
reparto, struttura e prima sede. Tipo facoltativo, altre sedi aggiungibili.
Riutilizzare il profilo e offrire la scelta TM-016. Creare al passo uno.
Proporre i sei passi restanti dalla dashboard con ripresa automatica TM-018.
Usare gli stessi moduli che serviranno per le modifiche successive.

**Prove.** Evitare duplicazioni al doppio clic. Dopo un'interruzione
ritrovare il reparto e riprendere dal primo punto incompleto. Verificare
che un amministratore senza scheda operativa non copra turni e che il
generatore spieghi cosa manca. Nessuna modifica applicativa autorizzata.

### TM-029 · Ente sanitario condiviso e Direzione

**Requisito.** Ogni ente ha una sola anagrafica condivisa dai suoi reparti.
Uno stesso reparto può operare in più presidi, ciascuno condivisibile tra
reparti. Predisporre la futura gestione dei turni da parte della Direzione.

**Domanda.** Come evitare duplicati e collegamenti impropri?
**Consiglio.** Cercare l'ente prima di proporne uno nuovo. Verificare
identità e collegamento prima di concedere accessi. Usare identificativi
stabili, indipendenti da nomi e acronimi. Distinguere consultazione e
pianificazione per le sole unità autorizzate. Tipo di struttura facoltativo
sul presidio. Chiedere al passo Personale se il creatore svolge turni.

**Prove.** Due reparti condividono il presidio senza accessi reciproci.
Verificare omonimie, rinomina e revoca delle deleghe della Direzione.

### TM-030 · Logo del reparto · Ritirata

**Correzione.** Escluso il logo di reparto. Restano nome e acronimo
facoltativo. SICM indica la Società Italiana di Chirurgia della Mano
e non identifica la singola unità operativa.

### TM-031 · Presidi condivisi e variazioni nel tempo

**Requisiti.** Ordine di compilazione Ente → Presidi → Unità operativa.
Ogni ente compare una sola volta. Si censiscono progressivamente i presidi
necessari. Un reparto può operare in più presidi e un presidio ospitare
più reparti. Aggiungere una sede all'ente lascia invariati gli altri reparti.
Questa relazione precisa la gerarchia indicata in TM-015.

**Domanda.** Come evitare duplicati anche con richieste simultanee?
**Verifica centralizzata approvata (TM-032).** Usare regione e provincia come filtri. Selezionare da un
registro centrale con identificativo ufficiale verificato e vincolo di
unicità applicato dal server in una sola transazione. Varianti del nome
rimandano alla stessa scheda. Se l'ente manca o l'identità è incerta,
salvare una richiesta da verificare e tenere il reparto in bozza.
Nessuna registrazione definitiva offline. Accorpare richieste concorrenti.

**Proposta.** Datare separatamente apertura e chiusura del presidio e
inizio e fine di ogni periodo di attività del reparto nella sede.
Conservare lo storico alla riapertura. Prima di chiudere mostrare i turni
coinvolti, incluse le notti a cavallo della data. Bloccare assegnazioni
fuori validità e segnalare quelle da correggere senza cancellarle.

**Prove.** Due utenti richiedono lo stesso ente con nomi diversi.
Un reparto passa da una a due sedi e un altro da tre a due. Verificare
riapertura, storico, permessi e assenza di modifiche alle altre unità.

## Modello per ogni nuova scheda

- Codice, data, modulo, funzione e stato
- Domanda posta a Claudio e comportamento atteso
- Alternative, consiglio di Codex e motivazione
- Errori possibili, impatto sulle funzioni esistenti, prevenzione e recupero
- Risposta di Claudio, decisione, motivazione e data
- Prova di accettazione e riferimenti a roadmap, test e revisione
- Eventuale decisione sostituita e autorizzazione al codice

### TM-014 · Piano tecnico 0.2 prima dello sviluppo

**Obiettivo.** Recuperare la nota di un solo reparto senza perdere la
principale. PROCEDI ricevuto per copie, confronto e ripristino.
**Scelte tecniche.** Conservare l'ultima revisione di ogni periodo locale
con modifiche, settimana dal lunedì. Offrire un punto manuale sostituibile
e l'ultimo stato prima del ripristino separati dalla rotazione.
**Rischi e rimedi.** Aggiornare lo schema senza cancellare le bozze.
Se manca spazio annullare tutta la transazione. Verificare reparto,
formato e integrità del file prima della lettura. Il controllo di integrità
non autentica l'autore. Bloccare la scrittura se la revisione è cambiata.
Confrontare le note per riga, rinviando permessi reali, turni e scoperture
ai relativi moduli. Provare anche il ritorno dopo il ripristino.

### TM-025 · Piano tecnico prima del codice 0.3

**Accesso e reparti.** Provare il percorso senza raccogliere credenziali.
Usare identità fittizie, un invito e una creazione guidata di esempio.
Le scelte durano nella pagina. In caso di ricarica tornare a un percorso
valido senza recuperare dati di un reparto diverso.

**Navigazione e agenda.** Usare indirizzi interni per tornare indietro,
dati dimostrativi separati, selezione del giorno e vista personale.
Controllare date a cavallo dei mesi, reparto vuoto e permessi simulati.
Le altre schede illustrano il contenuto futuro senza invii o approvazioni.

**Continuità.** Spostare la pagina 0.2 senza cambiare origine né database.
Ripetere le prove di recupero e verificare sia tastiera sia schermi stretti.

**Esito 0.3.** Prototipo navigabile autorizzato con PROCEDI.
Accesso senza credenziali, reparti e invito fittizi, sette passaggi
precompilati. In calendario si cambia giorno, mese e vista personale.
Le altre schede anticipano i moduli futuri. Le date sono relative al
giorno corrente. Dati del prototipo in memoria. Archivio collega alla
pagina separata backup.html sullo stesso dominio. Nessun collegamento
a Firebase, nessuna gestione reale di utenti o autorizzazioni.

### TM-032 · Caricamento iniziale e verifica centralizzata · Approvata

**Decisione.** Priorità al popolamento massivo prima della consegna.
Il database centrale garantisce l'unicità. Il Super Admin verifica ogni
nuovo ente tramite identificativo ufficiale. Le richieste successive
assenti in archivio seguono il percorso nuovo ente. La gestione passa
al responsabile subentrante, senza dipendenze dall'account di Claudio.

**Ricerca iniziale.** [IPA, Enti](https://indicepa.gov.it/ipa-dati/dataset/enti)
del 28 dicembre 2026, categorie L7 e L8. Estratti 133 e 101 record.
234 codici IPA e 234 codici fiscali distinti. Presente asstgp.
18 in liquidazione separati. I 216 residui richiedono verifica di attività.
Estrazione preliminare locale. Nessun caricamento in produzione.

**Controlli proposti.** Integrare fonti ministeriali e regionali per enti
mancanti e privati. Distinguere enti da presidi, rinomine e fusioni.
Ripetere il caricamento senza duplicati, conservare storico e produrre
un rapporto delle eccezioni. Verificare che il subentrante possa
aggiornare il registro e convalidare richieste senza l'account originario.

### TM-033 · Account collegati direttamente all'ente

**Ambito confermato fino alla 1.0 inclusa.** Solo predisposizione del
modello dati. Nessuna voce, schermata, scelta di ruolo o funzione di
Direzione, inclusa la creazione per conto altrui descritta in TM-034.
Ogni reparto gestisce i propri turni anche su più presidi. Un utente
può passare tra i reparti autorizzati mantenendo separate le gestioni.

**Requisito.** Prevedere nel modello degli account incarichi di Direzione
e Amministrazione a livello di ente, indipendenti dall'appartenenza a un
reparto. La gestione dei turni di tutti i reparti dell'ente è futura.

**Proposta.** Collegare ogni account personale all'ente con incarico,
ambito, validità e revoca. Distinguere consultazione e pianificazione.
Il solo collegamento non concede accessi. Al cambio di direttore revocare
l'incarico precedente e conservarne lo storico. Verificare che restino
invariati gli eventuali ruoli di reparto e gli accessi ad altri enti.

### TM-034 · Responsabili, delegati e creazione del reparto

**Confermato.** La Direzione dell'ente e il reparto hanno ciascuno
un responsabile e possono avere più amministratori con funzioni delegate.
Gli incarichi di Direzione restano una predisposizione futura (TM-033).

**Domanda.** Chi può creare un reparto e chi ne diventa titolare?

**Decisione aggiornata.** Con email verificata, chi si dichiara responsabile
o amministratore di reparto può creare subito il reparto. Per la futura
Direzione dell'ente vale la stessa regola per chi si dichiara direttore
o amministratore della Direzione. Nessuna verifica manuale dell'incarico,
attivazione provvisoria o attesa del Super Admin. Resta separata la
verifica anagrafica di un nuovo ente (TM-032).

**Creazione per conto altrui.** Questo percorso resta facoltativo.
In futuro la Direzione o un suo amministratore con delega esplicita potrà
predisporlo per il referente. Attivarlo dopo accettazione del titolare.
La qualifica medica e le deleghe su altri reparti non bastano.
Chi prepara la bozza per conto della Direzione non acquisisce la titolarità.

**Prove.** L'autodichiarazione vale solo per un nuovo spazio. Se esiste già,
proporre l'adesione secondo TM-007. Verificare che creare la Direzione non
apra i dati dei reparti esistenti. Nel solo percorso su invito, rifiuto
o scadenza non devono trasferire la titolarità.

### TM-035 · Piano di sviluppo 0.4 · PROCEDI ricevuto

**Obiettivo.** Creare subito il reparto con ente, presidi, nome, sigla
facoltativa e ruolo dichiarato. Mostrare l'account nella barra. Riprendere
la configurazione dal reparto, mantenendo separate le anteprime successive.

**Archivio.** Usare un database locale separato per reparti e presidi,
un catalogo IPA di prova e identificativi stabili. Tenere le richieste
di enti mancanti fuori dal catalogo ufficiale. Nessuna autorizzazione
reale, nessuna interfaccia di Direzione, nessun logo di reparto.

**Rischi e recupero.** Validare date e nomi prima della conferma.
Impedire che una modifica di sede in un reparto cambi gli altri.
Se due schede scrivono insieme, rifiutare la revisione superata.
Un errore di scrittura deve conservare il modulo e il salvataggio precedente.
Verificare nomi lunghi, caratteri speciali, doppio invio, riapertura,
duplicazione senza persone, isolamento e regressioni dei backup.

**Esito locale.** Primo passaggio operativo su dati di prova. La bozza
temporanea sopravvive alla ricarica nella stessa scheda. La conferma
persiste i reparti in IndexedDB. I passaggi 2–7 conservano la posizione
di lettura. Il modello ambulatoriale precompila attività, orario e minimo.
Duplicazione limitata a queste impostazioni. Catalogo e limiti in README.
Test Chromium superati. Nessun aggiornamento dello schema delle note.

### TM-036 · Copertura del catalogo e creazione delle sedi

**Riscontro.** San Raffaele assente dai 216 enti IPA selezionati.
Nella 0.4 solo Pini e CTO vengono precaricati anche nell'archivio locale.

**Requisito.** Nessun presidio precompilato, inclusi Pini e CTO.
Creare le sedi necessarie al primo utilizzo e riutilizzarle nello stesso
ente. Conservare sedi già associate, periodi storici e reparti esistenti.
Tenere gli esempi separati. Soglia per la selezione da catalogo nazionale
pari ad almeno il 90% degli enti italiani interessati.

**Proposta.** Confrontare gli enti gestori attivi pubblici e privati con
un elenco ufficiale datato, contando una sola volta ciascun gestore.
Verificare la ricerca anche per nomi di uso comune e denominazioni
precedenti. Se la soglia è incerta, consentire l'inserimento manuale
locale con controllo duplicati senza bloccare la creazione del reparto.
Tenere distinta la convalida dell'anagrafica centrale prevista da TM-032.

**Prove.** Cercare San Raffaele di Milano, verificare archivio iniziale
vuoto per Pini, aggiungere due sedi e riusarne una in un secondo reparto.
Nella migrazione non eliminare presidi usati né riutilizzare i loro codici.

### TM-037 · Catalogo iniziale e qualifiche

**Decisione.** Usiamo subito i 216 enti disponibili. Per quelli mancanti
si procede manualmente con controllo duplicati. Il 90% resta un obiettivo
e cessa di essere un prerequisito di TM-036. Sedi manuali per tutti.

**Domanda.** A cosa serve la qualifica e come la usa TurniCare?
La scheda operatore la raccoglie e i turni prevedono minimi e massimi
per qualifica. Vedi le osservazioni su TM-018.

**Proposta da discutere.** Un elenco configurabile per reparto, condiviso
tra creazione e modifica. Verificare anche autonomia e abilitazioni
prima di contare una persona nella copertura del turno.

### TM-038 · Abilitazioni e vincoli operativi

**Domande.** Quali dati servono ai turni? Chi li modifica e chi li vede?
Come evitare giudizi personali?

**Decisione.** Nella guida si configurano le qualifiche. Nella scheda
personale si possono aggiungere incarichi, competenze, autonomia per
attività, certificazioni ed esoneri. Incidono sui turni solo attraverso
regole esplicite. Registrare condizioni operative documentabili,
senza giudizi, punteggi o motivazioni sanitarie.

Il responsabile e gli amministratori espressamente delegati gestiscono
le schede del reparto. Ogni medico vede la propria e può chiedere
rettifiche soggette ad approvazione. I colleghi vedono solo i dati
professionali necessari per consultare i turni. Tracciare autore,
data della modifica, decorrenza ed eventuale scadenza.

**Verifiche previste.** Controllare accessi dopo revoca della delega,
riservatezza nelle esportazioni e validità alla data del turno.
Una richiesta pendente lascia invariati i dati approvati.

### TM-039 · Versione unica 0.5

**Domanda.** Servono specializzazioni o distretti anatomici?
**Scelta.** Rinviarli finché una copertura lo richiederà. Le future
competenze saranno indipendenti dalle qualifiche. Unire sedi e qualifiche.
**Rischi e rimedi.** Conservare i riferimenti alle sedi usate, riservare
i vecchi codici e verificare i duplicati prima della scrittura. Conservare
le revisioni delle qualifiche per reparto. In caso di conflitto tra schede
interrompere il salvataggio e richiedere il ricaricamento.

### TM-040 · Creazione in quattro domande

**Domanda.** Quando si può creare il reparto?
**Decisione.** Dopo ente, presidi, nome con eventuale acronimo e ruolo
del creatore, mostrare «Crea reparto». Si apre la dashboard.
Le qualifiche avviano la configurazione della struttura. L'elenco può
essere incompleto e si può integrare manualmente in più sessioni.
**Verifica.** Creare senza qualifiche, riaprire dalla dashboard e
aggiungere una figura in un secondo momento conservando le precedenti.

### TM-041 · Personale e account

**Decisione.** Un calendario per reparto, con gruppi separati rinviati.
Inserimento manuale, importazione Excel o invito email. Si può assegnare
un turno senza account e collegare in seguito la scheda alla persona
registrata, conservando lo storico.

**Rischio e proposta.** In caso di omonimia evitare collegamenti automatici
basati sul nome. Verificare che un secondo import non duplichi le schede.

**Domanda aperta.** Cosa serve per salvare una scheda? Si propongono
nome e cognome, sigla univoca suggerita e modificabile, qualifica
completabile in seguito. Email necessaria per l'invito.

### TM-042 · Scheda personale 6.1 approvata

**Decisione.** Per salvare bastano nome e cognome, anche composti.
Sigla automatica univoca nel reparto e modificabile. Qualifica integrabile
in seguito. Titolo, matricola, telefono e foto facoltativi. In assenza
di foto mostrare le iniziali. Email necessaria per invitare il collega.
Telefono visibile ai colleghi solo con il consenso dell'interessato.
Esclusi codice fiscale, residenza, sesso e data di nascita.

**Prove previste.** Distinguere omonimi e verificare che la revoca
del consenso nasconda il numero anche nelle viste condivise.

**6.2 in discussione.** Quante ore deve pianificare il reparto per
ogni medico? Proposta di un valore settimanale comune modificabile
per persona e periodo, con sedi ammesse e date di partecipazione.
Chiarire come conteggiare i turni PS già assegnati per evitare doppi conteggi.

### TM-043 · Ore e sedi individuali, 6.2

**Riscontro.** Alcuni medici potrebbero avere assegnazioni specifiche.
Resta da verificare se il monte ore è comune e se comprende le ore di PS.
**Proposta.** Ore di reparto modificabili per persona. I turni PS
ufficiali occupano la fascia assegnata. Conteggiarli una sola volta nel
monte ore se previsto, lasciando il saldo provvisorio fino alla conferma.
**Domanda.** Una sede specifica è obbligatoria o preferenziale?
Distinguere i due casi per evitare assegnazioni incompatibili o
esclusioni inutili. Verificare anche la decorrenza delle variazioni.

**TM-043 approvata.** Monte ore comune modificabile per persona. Il PS
occupa sempre la fascia e il reparto configura se includerlo nel monte
ore. Restano da verificare i valori e il criterio effettivo del reparto.
Tutte le sedi sono consentite di base. Per persona e sede si può indicare
consentita, preferenziale o esclusa, con decorrenza e scadenza facoltativa.

### TM-044 · Abilitazioni e vincoli individuali, 6.3 · Approvata

**Domanda.** Quando serve confermare l'autonomia del singolo medico?
Per attività ordinarie proporre regole per qualifica ed eccezioni
individuali. Se l'attività richiede abilitazione esplicita, un dato
mancante impedisce l'assegnazione automatica e richiede verifica.
Controllare affiancamento ed esoneri alla data del turno. Segnalare
eventuali conflitti con il PS ufficiale senza modificare il turno.

**Decisione.** Sezione facoltativa limitata alle attività configurate.
Regole per qualifica con eccezioni individuali. Stati ammessi autonomo,
solo in affiancamento, non abilitato e da verificare. Per tutta la durata
dell'affiancamento serve almeno un medico autonomo nella stessa sede
e attività. Esoneri e limiti personalizzabili per notti, festivi,
reperibilità e quantità mensili, con decorrenza e scadenza facoltativa.
Nessuna motivazione sanitaria. Provare una sovrapposizione solo parziale.

### TM-045 · Indisponibilità e preferenze, 6.4 · Proposta

**Domanda.** Consentire anche richieste ricorrenti? Proporre data singola
o ricorrenza con scadenza, per giornata o fascia. L'indisponibilità
approvata blocca nuove assegnazioni incompatibili. La preferenza orienta
la scelta a parità di copertura e nel rispetto dei vincoli. Applicare
TM-022 e segnalare conflitti con il PS senza modifiche automatiche.

### TM-046 · Preferenze di turno facoltative

**Decisione.** Includere nella 1.0 le preferenze per svolgere o evitare
turni specifici. Ogni reparto può disattivarle mantenendo disponibili
assenze ufficiali, indisponibilità e richieste di tempo libero.

**Proposta da confermare.** Partire con preferenze disattivate. Quando
sono disattivate, impedirne l'inserimento e ignorarle nella generazione,
conservando lo storico e i turni pubblicati. Verificare che un cambio
di impostazione non interferisca con le altre richieste o gli altri reparti.

### TM-047 · Visibilità dei desiderata, 6.5

**Decisione.** Il responsabile sceglie per reparto tra privata,
anonima (predefinita) e condivisa. In modalità anonima ogni medico
vede le proprie richieste e il numero di colleghi che hanno chiesto
libera la giornata, senza nomi né motivazioni.
**Verifica.** Contare ogni collega una volta per giorno. Nei piccoli
gruppi il conteggio può comunque permettere di intuire l'identità.
**Domanda aperta.** In caso di possibile carenza di personale,
avvisare e consentire l'invio per valutazione del referente?

### TM-048 · Conflitti tra desiderata, 6.6

**Decisione.** Avvisare il medico di una possibile carenza consentendo
comunque l'invio. Segnalare il conflitto al responsabile con la copertura
stimata, possibili soluzioni e storico individuale di richieste ed esiti.
Il responsabile decide senza priorità automatica per ordine di arrivo.
La vista dei colleghi mantiene le regole TM-047.

**Proposta.** Mostrare gli ultimi tre mesi con periodo modificabile.
Distinguere numero di richieste, rifiuti e giornate richieste e concesse.
Separare gli accoglimenti parziali. Escludere ritiri e richieste pendenti
dai rifiuti. Provare una richiesta di tre giorni accolta per due.

### TM-049 · Priorità dei desiderata, 6.7

**Decisione.** Priorità ordinaria, importante o indispensabile, con
limiti configurabili e senza richiedere motivazioni personali.
Storico confrontabile su 1, 3, 6 o 12 mesi, con 3 mesi iniziali.

**Domanda.** Quando le ferie rendono indisponibile un medico?
**Proposta.** Distinguere richiesta, accordo interno e autorizzazione
ufficiale. La priorità non autorizza le ferie. Aggiornare la stessa
voce alla conferma, bloccando le assegnazioni incompatibili senza
duplicare l'assenza. Un riposo concordato non consuma ferie.

### TM-050 · Saldo ferie indicativo, 6.8

**Indirizzo condiviso.** Promemoria facoltativo per il medico, privo
di valore amministrativo. Il saldo non determina approvazioni o rifiuti.

**Proposta.** Il medico inserisce il residuo ufficiale con data di
riferimento. Sottrarre solo i giorni fruiti successivi non già conteggiati.
Mostrare a parte ferie future autorizzate e richieste in attesa.
Consentire il riallineamento al saldo ufficiale, senza duplicare addebiti.
Verificare annullamenti e ferie a cavallo della data di aggiornamento.
**Domanda.** Partire dal saldo aggiornabile dal medico o stimare anche
la maturazione mensile secondo regole da verificare?

### TM-051 · Contatori personali approvati

**Decisione.** Ferie, permessi, recuperi orari e straordinari sono
facoltativi, indipendenti e visibili solo al medico interessato.
Saldi indicativi aggiornati dai movimenti registrati e riallineabili
manualmente. Nessun blocco delle richieste. Nella prima versione
si esclude il calcolo automatico delle maturazioni contrattuali.

**Questione aperta.** Come registrare uno straordinario convertito
in recupero? Proposta di un unico movimento confermato dal medico,
con aggiornamento simultaneo dei due saldi e storico delle ore svolte.
Verificare che un doppio invio non accrediti due volte le stesse ore.

### TM-052 · Straordinari rinviati

**Revisione di TM-051.** Rimuovere dalla pianificazione attuale il
contatore degli straordinari, la retribuzione e la conversione in recuperi.
L'applicabilità al reparto resta da verificare. Restano previsti ferie,
permessi e recuperi orari indipendenti. Nessun credito automatico per
eventuali eccedenze delle ore pianificate.

### TM-053 · Direttive ricevute e pianificazione del reparto

**Decisione.** La provenienza riguarda la singola disposizione e può
variare nel tempo anche per la stessa attività. Il reparto registra
le voci di calendario disposte dalla direzione manualmente o, se possibile,
da PDF. Una funzione separata pianifica quanto resta da assegnare.
Se la direzione ha già disposto tutto, non generare ulteriori turni.
Resta escluso il portale della direzione nella 1.0.

**Verifica proposta.** Controllare le voci importate prima di confermarle,
segnalare codici sconosciuti e duplicati e proteggere le assegnazioni
ufficiali. Vedi TM-054 per il glossario.

### TM-054 · Glossario del calendario

**Decisione.** Voce di calendario è il termine generale per gli elementi
importati o inseriti a mano. La fonte della disposizione (direzione o
reparto) è indipendente dal metodo di inserimento.

- Attività — servizio da svolgere, come ambulatorio o guardia.
- Turno — periodo di servizio con data, orario e sede.
- Assegnazione — abbinamento di un medico a un turno e alla sua attività.
- Riposo — periodo libero previsto dalla turnazione.
- Assenza — periodo di assenza dal servizio, come ferie o permesso.
- Giustificativo — causale o documento che giustifica un'assenza.
- Desiderata — richieste da valutare, distinte dalle voci confermate.

**Proposta 7.1.** Definire ogni attività una sola volta e configurare
orari e fabbisogni per sede. Verificare che due sedi possano avere
orari diversi per la stessa attività.

### TM-055 · Attività per sede, 7.1 approvata

**Decisione.** Ogni attività ha nome completo, sigla, colore personalizzabile
e una o più sedi. Giorni, orari e fabbisogni si definiscono per sede.
Nella stessa sede possono coesistere più ambulatori distinti, ciascuno
con organizzazione propria. La provenienza segue TM-053.

**Verifica.** Cambiare gli orari di un ambulatorio in una sede lasciando
invariati quelli delle altre sedi e degli altri ambulatori.

**Proposta 7.2.** Per ciascuna sede indicare giorni e una o più fasce
con inizio e fine, anche il giorno successivo. Prevedere una settimana
tipo modificabile per singola data. Come gestire gli orari variabili?
Verificare che un'eccezione sostituisca la fascia prevista senza
duplicarla o modificare le assegnazioni ufficiali.

### TM-056 · Orari delle attività, 7.2 approvata

**Decisione.** Per attività e sede sono possibili sia la programmazione
libera su date scelte sia le ricorrenze settimanali, quindicinali e mensili.
La settimana tipo ammette più fasce al giorno e turni oltre mezzanotte.
Prevedere variazioni su singole date, periodi di sospensione e regole
specifiche per i festivi. Gli orari degli esempi restano illustrativi.

**Verifica.** Spostare una sola fascia di una serie e controllare che le
altre restino invariate. Segnalare conflitti con direttive confermate
senza sovrascriverle. Verificare turni notturni a cavallo di due mesi.

**Proposta 7.3.** Per ogni fascia indicare minimo di presenze, eventuale
massimo e requisiti di qualifica e autonomia. Contare una sola volta
ogni medico già assegnato, anche dalla direzione. Chi è in affiancamento
può concorrere al minimo o deve essere aggiuntivo? Rendere la scelta
configurabile per attività, rispettando sempre TM-044.

### TM-057 · Fabbisogni, 7.3 approvata

**Decisione.** Per attività, sede e fascia oraria indicare il minimo
di medici, il massimo facoltativo e gli eventuali requisiti di qualifica,
abilitazione e autonomia. Contare una volta i medici già assegnati
dalla direzione. Per ogni attività scegliere se chi è in affiancamento
concorre al minimo o è aggiuntivo. Resta obbligatoria la presenza
di un medico autonomo per l'intero affiancamento secondo TM-044.

**Verifica.** Con minimo due e almeno un autonomo, un autonomo e un
medico in affiancamento coprono il minimo solo se la regola lo consente.

**Proposta 7.4.** Escludere sovrapposizioni automatiche per lo stesso
medico salvo coppie di attività espressamente compatibili. Escludere
sempre la presenza fisica simultanea in sedi diverse. Segnalare
conflitti tra direttive ufficiali senza alterarle. Quali eccezioni
sono effettivamente previste in reparto?

### TM-058 · Compatibilità e trasferimenti, 7.4 approvata

**Decisione.** Bloccare le sovrapposizioni per lo stesso medico salvo
compatibilità esplicite tra attività. Vietare comunque la presenza fisica
simultanea in sedi diverse. Prevedere tempi configurabili di trasferimento
tra presidi. Gli esempi di compatibilità restano da validare.

**Requisito.** Rispettare i limiti legali e contrattuali applicabili.
Una compatibilità organizzativa non autorizza deroghe.

**Proposta 7.5.** Verificare anche turni importati, modifiche e scambi,
includendo i periodi adiacenti. Segnalare i conflitti ufficiali senza
alterare la fonte. Proposta di blocco della pubblicazione superata da TM-059.
Esplicitare controlli incompleti e gestire solo eccezioni
documentate applicabili, con relativi recuperi.

**Fonti da validare per ciascun profilo.** D.Lgs. 66/2003, artt. 4, 7,
8, 9, 13 e 17. Per la dirigenza del SSN consultare il
[CCNL 23 gennaio 2024](https://www.aranagenzia.it/documento_pubblico/contratto-collettivo-nazionale-di-lavoro-dellarea-sanita-triennio-2019-2021/),
art. 27 e norme su guardia e pronta disponibilità, con il
[rinnovo 2022–2024](https://www.aranagenzia.it/documento_pubblico/contratto-collettivo-nazionale-di-lavoro-dellarea-sanita-triennio-2022-2024/).
Verificare il testo vigente e gli accordi applicabili prima di codificare.
Provare una chiamata durante il riposo a cavallo del mese e una
prestazione continuativa suddivisa tra attività differenti.

### TM-059 · Avvisi sui limiti di legge, 7.5

**Decisione.** Un possibile superamento di un limite di legge genera
un messaggio senza impedire generazione, modifica, salvataggio, scambio
o pubblicazione. Restano validi gli obblighi di legge. Proseguire
non costituisce autorizzazione a derogare. Restano distinti i vincoli
tecnici e organizzativi e la protezione delle direttive ricevute.

**Proposta.** Indicare medico, turni, valore rilevato, soglia e fonte.
Distinguere dati insufficienti da anomalie rilevate. Verificare che
l'avviso resti consultabile dopo la pubblicazione e si aggiorni quando
si correggono gli orari. Applicare lo stesso criterio ai limiti del CCNL?

### TM-060 · Regole organizzative interne, 7.6

**Decisione.** Estendere ai limiti contrattuali gli avvisi non bloccanti
di TM-059. Per ciascuna regola interna l'amministratore sceglie tra
vincolante (esclude l'assegnazione automatica incompatibile), avviso
(segnala e consente di procedere) e disattivata (nessun controllo interno).
Disattivare una regola interna lascia attivi gli avvisi di legge e CCNL.

**Verifica.** Provare le tre modalità su una stessa sequenza a cavallo
di due mesi. Se un turno ufficiale crea un conflitto, conservarlo e
segnalarlo secondo TM-053 e TM-058.

**Proposta 7.7.** Quali regole includere nella prima versione?
Giorni di lavoro consecutivi, notti consecutive, numero mensile di
guardie e reperibilità conteggiate separatamente, fine settimana
consecutivi lavorati e successioni tra attività. Nessuna soglia presunta.

### TM-061 · Regole di reparto e confronto con TurniCare, 7.7

**Orientamento favorevole.** Ereditare le regole del reparto con
personalizzazioni per medico. Considerare giorni consecutivi, ore al
giorno e alla settimana, turni giornalieri, frequenza e distanza tra
guardie e reperibilità, weekend lavorati o liberi, rotazione dei festivi,
successioni e riposi aggiuntivi. Soglie da definire con il reparto.

**Confronto.** La [presentazione di TurniCare](https://turnicare.it/)
descrive vincoli obbligatori in generazione, controlli sulle modifiche
manuali e punteggi per ore, weekend, festivi, distanza dall'ultimo turno
uguale e desiderata. Nella demo esaminata risultano ore settimanali,
turni abilitati e massimo mensile di notti per operatore. Da verificare
se ogni regola sia personalizzabile singolarmente. Resta valida TM-060.

**Proposta 7.8.** Confrontare i carichi tra medici abilitati tenendo
conto di monte ore e periodo di servizio. Includere le assegnazioni
ufficiali una sola volta e valutare separatamente notti, weekend e festivi.
Considerare anche i mesi precedenti per evitare squilibri a ogni cambio mese?

### TM-062 · Equità nella generazione automatica, 7.8 approvata

**Decisione.** Confrontare i carichi dei medici abilitati su un periodo
mobile configurabile, inizialmente di tre mesi. Considerare il monte ore
individuale e il periodo di servizio. Includere una sola volta i turni
assegnati dalla direzione. Distinguere ore, notti, fine settimana,
festività e singole attività, comprese sala operatoria e ambulatorio.

**Verifica.** Provare il cambio di mese, un medico appena entrato e
una guardia ufficiale già presente in calendario. Evitare di attribuire
al nuovo medico un arretrato relativo a mesi in cui era assente dal reparto.

**Proposta 7.9.** A parità di copertura e nel rispetto dei vincoli,
dare peso alto a equilibrio delle ore, notti, weekend e festivi,
medio alla rotazione delle attività e basso alle preferenze facoltative.
Tenere fuori dal punteggio le indisponibilità confermate. Consentire
al responsabile di modificare i pesi e mostrare le ragioni della scelta.

### TM-063 · Pesi e spiegazione delle assegnazioni, 7.9 approvata

**Decisione.** Il responsabile può impostare ogni peso su disattivato,
basso, medio o alto. Peso iniziale alto per equilibrio delle ore pianificate,
notti, fine settimana e festivi. Medio per rotazione delle attività e
distanza dall'ultima attività analoga. Basso per preferenze personali
se abilitate. I vincoli obbligatori restano separati dal punteggio.
Restano validi gli avvisi non bloccanti di TM-059 e TM-060.

**Verifica.** «Perché questa assegnazione?» mostra al responsabile
i criteri che hanno influito sulla scelta. Verificare che un criterio
disattivato non incida e che i turni ufficiali siano riconoscibili.

**Proposta 7.10.** Una prima bozza e, su richiesta, una seconda alternativa
con gli stessi dati e vincoli. Confrontare scoperture, avvisi, distribuzione
dei carichi e desiderata accolti. Evidenziare le assegnazioni diverse.
Conservare la prima bozza se non si trova un'alternativa. La scelta
della bozza da modificare resta separata dalla pubblicazione.

### TM-064 · Confronto e rigenerazione parziale, 7.10 approvata

**Decisione.** Generare una bozza modificabile e conservare la precedente
quando si richiede un'alternativa. Confrontare scoperture, desiderata,
avvisi ed equità. Evidenziare le differenze prima della pubblicazione.
Selezionare singole assegnazioni o filtrare per giorni, medici e attività.
Si può mantenere la selezione e rigenerare il resto oppure rigenerare
solo la selezione e mantenere il resto. Le direttive ufficiali confermate
restano protette in entrambi i casi.

**Verifica.** Controllare i vincoli sull'intero calendario e verificare
che le assegnazioni escluse dal ricalcolo rimangano invariate.
Se non emerge un'alternativa, conservare la bozza originale.

**Proposta 7.11.** Quando serve ampliare la selezione per trovare una
soluzione, spiegare il conflitto e suggerire quali altri turni includere.
Chiedere conferma prima di estendere il ricalcolo.

### TM-065 · Lotto unico 0.6–0.7 · Piano di sviluppo

**Mandato.** Un solo rilascio. Prima della scrittura del codice, queste
sono le scelte tecniche e le prove per le funzioni approvate.

- TM-040. Come ridurre l'iscrizione? Quattro domande con ritorno e bozza.
  Geografia facoltativa solo per enti nuovi. Evitare di trascinare una sede
  quando cambia l'ente. Svuotare la selezione conservando la bozza per ente.
  Separare le impostazioni dal modulo. Mantenere i dati precedenti.
- TM-038, TM-041 e TM-042. Come riconoscere una persona senza account?
  Identificativo stabile per reparto, sigla modificabile e univoca.
  Disambiguare gli omonimi e impedire doppie matricole o email.
  Collegamento del solo profilo simulato, revocabile. Non esporre telefoni
  nell'elenco. Foto facoltativa ridotta localmente, dati esclusivamente fittizi.
- TM-043 e TM-044. Come evitare regole divergenti? Ereditare le ore,
  le sedi e le abilitazioni. Datare le eccezioni e conservarne le revisioni.
  Evitare intervalli contraddittori. Consentire l'anagrafica incompleta.
  I nomi delle attività configurate per le abilitazioni anticipano il
  catalogo 0.8. Nessuna generazione di turni in questo lotto.
- TM-041. Come correggere un Excel errato? Lettura locale, anteprima
  prima del salvataggio, errori per riga. Evitare sovrascritture e
  importazioni parziali involontarie. Verificare anche la seconda importazione.
- Come proteggere i dati? Usare la transazione con revisione di TM-035.
  In caso di conflitto fermare la scrittura e conservare la versione recente.
  Gli inviti reali e i permessi centralizzati restano legati a Firebase.

**Esito tecnico 0.7.** La creazione termina al ruolo. Il nuovo reparto
si apre senza attività precompilate. Nella guida si contano le sezioni
avviate tramite qualifiche attive e persone registrate. Le sezioni
successive sono anteprime. I vecchi dati di configurazione restano
nell'archivio. I reparti di esempio rimangono separati.

Per ogni intervallo contano sia il primo sia l'ultimo giorno. Per due
orari con decorrenze diverse prevale il più recente fra quelli validi,
poi si torna al periodo ancora valido o all'orario comune. La stessa
decorrenza ripetuta e le eccezioni incompatibili generano un errore
prima del salvataggio. Gli orari e i criteri PS sono impostazioni.
Il calcolo dei saldi e la verifica degli affiancamenti richiedono turni.

La scheda si salva esplicitamente. Nell'elenco compare la situazione
odierna. Recapiti e foto non sono duplicati nello storico. La lettura
Excel richiede solo valori. Anche una formula senza risultato va segnalata
per evitare che sia interpretata come cella vuota. I test sono in TEST.md.

**Prossimo confronto.** TM-055, attività per sede. Riutilizzare gli
identificativi delle attività già indicate per le abilitazioni e provare
due sedi con fasce diverse senza perdere le eccezioni individuali.

### TM-066 · Prova della 0.7 da smartphone

Osservazioni ricevute. Le soluzioni proposte sono da confermare prima
dello sviluppo. Priorità suggerita prima delle attività per presidio.

**Dove vanno i reparti e come eliminarne uno?** La 0.7 li salva in
IndexedDB nel profilo del browser. Manca l'eliminazione singola.
Proposta per la demo locale in «I miei reparti» con nome del reparto,
numero di schede coinvolte e conferma esplicita. Conservare ente,
presidi condivisi e altri reparti. Evitare il riuso degli identificativi
e la riapertura di bozze obsolete. Provare la cancellazione del secondo
di tre reparti e la successiva creazione di un quarto.

**Come riconoscere l'ente selezionato?** Richiesto un solo campo con
ricerca per più parole ed elenco a discesa. Proposta di scelta esplicita
anche con un solo risultato, denominazione completa nel campo e conferma
visibile. Modificare il testo annulla la selezione. Provare nomi simili,
tastiera, tocco e ritorno al passo precedente.

**Servono le date per aggiungere un presidio?** Richiesto un elenco
con aggiunta e rimozione durante la creazione. Proposta di considerare
le sedi iniziali operative senza attribuire una data di apertura ignota.
Gestire chiusure, riaperture e variazioni in modifica. Conservare le
date già registrate e verificare una sede condivisa fra due reparti.

**Chi crea il reparto?** Richieste due sole scelte. Propongo due opzioni
visibili, «Responsabile del reparto» e «Delegato del reparto», senza
preselezione. Il ruolo indica la funzione gestionale e resta distinto
dalla professione. Verificare che i permessi esistenti restino invariati.

**Perché configurare prima le qualifiche?** Richiesto di iniziare dalle
persone. Qualifica facoltativa con suggerimenti e possibilità di crearla
nella scheda. Al salvataggio aggiungerla all'elenco del reparto. Nessuna
creazione se si annulla. Mantenere la gestione avanzata nelle impostazioni.
Per Excel proporre le nuove qualifiche una sola volta in anteprima.
Controllare duplicati, voci disattivate e regole associate alle precedenti.

**Criterio di collaudo proposto.** Su smartphone partire da «Crea reparto»
e arrivare al primo medico senza passare dalle impostazioni. Verificare
che ogni scelta sia riconoscibile e correggibile anche tornando indietro.

**TM-066 approvata · 0.7.1.** Il mandato riguarda la revisione in un
unico lotto. Conservare il valore interno del ruolo per i reparti esistenti.
Usare un progressivo persistente per i nuovi reparti. Altrimenti, dopo
la cancellazione, il conteggio dei reparti può produrre un ID già in uso.
Controllare la revisione anche in eliminazione. Inserire le nuove qualifiche
nella stessa transazione delle schede per evitare voci orfane se il
salvataggio fallisce. In caso di qualifica inattiva mantenere lo storico
e richiedere la riattivazione esplicita per nuovi utilizzi.

**Esito 0.7.1.** Implementate la selezione esplicita dell'ente con
conferma nel campo, la creazione senza date per i presidi iniziali,
le due scelte di ruolo e l'aggiunta delle qualifiche al salvataggio.
La dashboard apre direttamente l'inserimento o l'importazione.
La gestione delle qualifiche rimane in Personale. La cancellazione
locale richiede una conferma che mostra ente, reparto e numero di schede.
I presidi iniziali senza decorrenza sono considerati attivi fino a
eventuale chiusura. Le decorrenze già registrate rimangono invariate.
Prove e limiti in TEST.md. Prossimo confronto previsto su TM-055.

### TM-067 · Inserimento rapido dell’organico e date

**Richiesta.** Inserire prima tutti i nominativi, poi assegnare qualifiche
e orari da una matrice ordinabile per cognome, nome o qualifica. Conservare
la scheda completa per l’inserimento individuale.

**Come organizzare trenta medici?** Propongo di consentire l’incolla da
Excel di nome e cognome oltre all’importazione del file. Una riga per
persona, una colonna per qualifica e una scelta per riga. Un tocco su
un’altra qualifica sposta la scelta. Ore settimanali comuni ereditate
e modificabili per singolo o gruppo. Colonne per i giorni fissi se utili.
Tenere visibili i nomi e le intestazioni durante lo scorrimento.

**A cosa servono le date?** Nella 0.7.1 la partecipazione continuativa
ammette date vuote. Per orari, sedi ed eccezioni la decorrenza proposta
è oggi e la fine è facoltativa. Propongo di nascondere le date nella
configurazione iniziale. Mostrare «Imposta periodo» solo per ingressi,
uscite e variazioni con decorrenza o scadenza. Rendere visibili i periodi
già programmati e preservare lo storico.

**Rischi e prove.** Ordinare durante la modifica senza scambiare i dati
di omonimi. Applicare una modifica ai soli selezionati con riepilogo,
annullamento prima della conferma e protezione delle eccezioni esistenti.
Verificare il ritorno alle ore ordinarie dopo una riduzione temporanea.

**Domanda aperta.** Nella griglia iniziale servono solo le ore settimanali
e i giorni fissi o anche le fasce orarie individuali? Le proposte
attendono conferma. Nessuna modifica applicativa in questa revisione.

### TM-068 · Orari e sedi nella scheda medico

**Chiarimento su TM-067.** Il problema segnalato è la moltiplicazione
dei moduli. La domanda sulle fasce individuali può attendere.
In 0.7.1 ogni pressione su «Personalizza orario e sedi» aggiunge un
periodo completo con decorrenza odierna e ripete tutte le sedi.
Il controllo delle decorrenze duplicate avviene solo al salvataggio.

**Come modificare solo una sede?** Propongo una configurazione ordinaria
per medico. Mostrare in una riga le ore ereditate e le sedi operative.
«Modifica» apre sempre la stessa configurazione. Ogni sede compare
una volta. Cambiare il CTO lascia invariati Pini, orario e altri dati.
Le modifiche temporanee hanno un comando separato con le sole date
necessarie. Conservare le eccezioni presenti e le decorrenze storiche.

**Prove prima della consegna.** Con trenta medici e due sedi, inserire
i nomi senza ripetere dati comuni. Aprire e richiudere la stessa scheda
più volte, anche con tocchi ripetuti. Modificare una sede, annullare,
salvare e riaprire. Controllare che la griglia e la scheda coincidano
e che restino intatti i periodi già programmati.

### TM-069 · Quanti clic servono per gestire trenta medici?

**Richiesta.** Rendere prioritario vedere e inserire nome e cognome.
Mantenere le funzioni utili senza imporle durante il lavoro ordinario.

**Prova eseguita.** Versione 0.7.1, commit f544019, archivio locale
di prova vuoto. Chrome con area visibile di 1212 × 799 pixel, trenta
medici fittizi, due presidi. Contati i clic sui comandi e nei campi.
Digitazione, scorrimento automatico e ricaricamento esclusi.
Misure del percorso manuale provato, senza scorciatoie da tastiera.

| Operazione | Riscontro |
|---|---|
| Entrare nella demo | 1 clic |
| Da I miei reparti alla dashboard di un nuovo reparto | 11 clic, con Pini e CTO e senza acronimo |
| Aggiungere una persona dal pulsante disponibile | 4 clic, per aprire, entrare nei due campi e salvare |
| Ripetere l'inserimento manuale per 30 medici | 120 clic, 30 schede ritrovate al ricaricamento |
| Dall'elenco cercare, aprire, modificare il nome e salvare | 4 clic, poi il filtro si azzera |
| Dall'elenco impostare un orario comune | 3 clic, valore applicato alle 30 schede senza perdere la restrizione di sede individuale |
| Dall'elenco escludere il CTO per una persona | 4 clic e una scelta nel menu della sede |

**Ostacoli riprodotti.** Una sola riga completa visibile in alto
nell'organico. La prima inizia a circa 662 pixel. «Qualifica da completare»
è ripetuto trenta volte per un dato facoltativo. Il pulsante di salvataggio
inizia a 1.600 pixel in una nuova scheda. Cinque pressioni su «Personalizza»
creano cinque copie di ciascuna delle due sedi. Il conflitto di date emerge
solo al salvataggio.

**Altre verifiche.** Dashboard e Impostazioni ripetono gli stessi comandi.
Attività, Assenze, Desiderata, Scambi e Statistiche sono anteprime.
Il calendario locale è consultabile senza turni. L'archivio di collaudo
copre solo note. Ripetute con esito positivo le sette suite esistenti in
Chromium e il controllo sui periodi in Node. Nessuna misura su telefono
fisico. Le prove funzionali non misuravano la fatica di utilizzo.

**Proposta da approvare prima dello sviluppo.** Aprire Personale con
elenco compatto e riga di inserimento già visibile. Mostrare nome e
cognome, distinguere gli omonimi solo quando serve. Lasciare disponibili
scheda, griglia, Excel e impostazioni. Conservare il filtro e la posizione
dopo una correzione. Separare le anteprime dal lavoro quotidiano.

**Obiettivi da misurare sullo stesso percorso.** Primo salvataggio
visibile senza scorrere. Al massimo tre clic per il primo nominativo,
due per ogni successivo con ritorno automatico al nome. Consentire
Tab e Invio e l'incolla di due colonne con anteprima e conferma.
Per trenta righe incollate puntare a due clic, uno nel campo e uno per
confermare, oltre al comando di incolla. Provare nomi composti, omonimi,
annullamento, errore di scrittura e riapertura. Mantenere le conferme
per azioni distruttive. Nessuna modifica applicativa in questa revisione.

**Mandato 0.7.2 · TM-067–069.** Lavorare sulla rapidità di inserimento
e sulla consultazione. Un unico rilascio, senza migrazioni distruttive.

- Come evitare clic prima dei nomi? Aprire l'elenco nel reparto locale,
  anche dai vecchi collegamenti alla dashboard. Separare le impostazioni.
  Conservare l'esplorazione delle anteprime nei reparti dimostrativi.
- Come evitare righe doppie o invertite? Mostrare Cognome e Nome,
  riconoscere le intestazioni incollate, proporre l'anteprima e lasciare
  gli omonimi da confermare. Non svuotare i campi se il salvataggio fallisce.
- Come evitare danni nella griglia? Identificare i medici per ID, mantenere
  le modifiche durante l'ordinamento e confermarle insieme. Proteggere
  i periodi temporanei e le variazioni future. Differenziare l'orario
  ereditato da quello personale. Provare due sedi e la chiusura di una sede.
- Come conservare le informazioni secondarie? Un solo pannello ripiegabile
  per l'orario abituale, periodi separati e dati facoltativi nella scheda.
  Verificare annullamento, riapertura, filtri, concorrenza e misure TM-069.

**Decisione ed esito del 29 dicembre 2026 · TM-067, TM-068, TM-069.**
Approvato un unico intervento su inserimento, griglia e scheda. Nei
reparti locali l'elenco sostituisce la dashboard iniziale descritta
in TM-040 e TM-066. I vecchi collegamenti aprono l'elenco. Le anteprime
restano nei reparti dimostrativi. Nessuna cancellazione di dati.

Per aggiungere una persona bastano cognome e nome. Le sigle distinguono
gli omonimi. La griglia propone le due qualifiche mediche già previste
e quelle attive. Il primo utilizzo confermato registra la qualifica.
Una persona ha una qualifica alla volta. Ore e sedi possono essere
modificate per gruppo. I giorni fissi restano nella scheda.
Le fasce individuali sono rinviate al confronto sugli orari.

L'orario ordinario decorre da oggi quando lo si cambia. Le date servono
solo a programmare un periodo o consultare la storia. Una variazione
temporanea in corso si modifica nella scheda. In griglia sono protette
le relative ore e sedi. Le sedi chiuse non compaiono fra quelle attive.

Misurati 61 clic manuali per 30 medici, 1 con Tab e Invio e 2 oltre
all'incolla per due colonne. Otto righe intere visibili. Il filtro rimane
dopo una correzione. Vedi TEST.md per metodo, casi limite e piattaforme.

### TM-070 · Un unico Personale · 29 dicembre 2026

**Domanda e decisione.** Come inserire e distribuire i medici senza
cambiare schermata? Claudio chiede la grafica della griglia e una sola
scheda. Riunire ricerca, creazione, ordinamento e modifiche di gruppo.
Il collegamento precedente deve continuare a funzionare.

**Rischi e rimedi.** «Tutti» riguarda solo le righe filtrate. Togliere
la selezione nascosta, conservare le modifiche in attesa, indicarne il
numero e consentire di annullarle. Aggiungere una persona non deve
salvare o perdere le modifiche della griglia. Controllare riapertura,
ricerca, tempi di inserimento, tastiera e scorrimento su telefono.

### TM-071 · Attività, calendario e coperture locali · 29 dicembre 2026

**Mandato.** Proseguire con il lotto successivo della roadmap, TM-053
a TM-058. Nessuna utenza di direzione. Prima della scrittura del codice
sono previsti questi comportamenti e controlli.

- Come riutilizzare le attività esistenti? Conservare ID, regole e
  abilitazioni. Permettere nome, sigla, colore e scelta di più sedi.
  Un cambiamento delle ore comuni non deve cancellare le fasce.
- Come evitare duplicazioni? Ogni sede ha le proprie fasce, con una
  data singola oppure una serie. Una variazione sostituisce una sola
  ricorrenza. Provare cambio mese, notte, festività e sospensioni.
- Come rendere visibili i posti mancanti? Nel calendario mostrare
  orari, sede, minimo e copertura. Distinguere le disposizioni ricevute
  dalle scelte di reparto. Un medico conta una volta. Segnalare le
  incompatibilità delle disposizioni senza sovrascriverle.
- Come evitare errori fra sedi? Verificare chiusure, trasferimenti,
  abilitazioni e affiancamento. Richiedere compatibilità esplicita per
  sovrapposizioni nella stessa sede. Preservare gli incarichi registrati.
  Provare modifiche concorrenti e dati parziali.
- Non presumere soglie di legge, regole contrattuali, ferie o disponibilità.
  Il calendario locale serve per prove manuali. Generazione, verifica
  normativa, import PDF e pubblicazione ufficiale richiedono altri moduli.

**Esito TM-070.** Una tabella con aggiunta rapida, importazione, ricerca
e ordinamento. La vecchia voce Griglia lascia spazio ad Attività.
Le righe escluse dal filtro sono deselezionate, le bozze conservate
fino al salvataggio o all'annullamento. Cambiare sede per una persona
richiede due clic. Titoli e nomi restano fermi durante lo scorrimento.

**Esito TM-071.** Attività è il punto unico di creazione. L'orario
comune conserva la modifica collettiva delle abilitazioni. Le attività
preesistenti rimangono senza sede fino alla scelta dell'utente.
Il calendario del reparto usa i dati locali e conserva le direttive
trascritte manualmente. Un incarico già registrato protegge l'orario
e la sede. Una rettifica della direzione richiede doppia conferma.

**Scelte da validare sul campo.** Minimo iniziale di uno, affiancamento
aggiuntivo per impostazione iniziale, autonomia richiesta nella medesima
fascia, trasferimenti simmetrici, festivi contrassegnati dall'utente.
La ricorrenza mensile salta i mesi privi del giorno richiesto. Le
variazioni su data prevalgono su festivi e sospensioni, mai su chiusure.
I conflitti delle direttive ricevute rimangono segnalati. Il conteggio
non certifica l'idoneità. Da verificare vincoli, indisponibilità e
limiti applicabili prima di usare la pianificazione in servizio.

### TM-072 · Richieste del reparto · 29 dicembre 2026

TM-073 aggiorna il percorso di inserimento e valutazione. Restano
valide le distinzioni fra richiesta, accordo e autorizzazione.

**Mandato e confronto prima del codice.** Dopo la 0.8.0 Claudio ha
autorizzato il modulo indisponibilità, ferie e desiderata. Un solo
ingresso per TM-022 e TM-045–052, con dati fittizi in IndexedDB.

- Come chiedere un giorno libero? Una data, un tipo e il medico se
  inserisce il referente. Mostrare fine, fascia e ripetizione solo
  quando utili. Consentire più giorni e ricorrenze settimanali finite.
  Una fascia oltre mezzanotte deve controllare anche la notte precedente.
- Che effetto ha l'invio? All'inizio convalida manuale. Un riposo o
  un'indisponibilità accolti escludono nuove assegnazioni di reparto.
  Ferie, permessi e recuperi prevedono accordo interno e autorizzazione
  registrata a parte sulla stessa voce. Solo quest'ultima è vincolante.
  L'automatismo per categoria non concede autorizzazioni ufficiali.
  In caso di possibile scopertura lasciare la richiesta al referente.
- Come evitare dati superflui? Nessuna motivazione. Preferenze a favore
  o contro un turno inizialmente disattivate e sempre facoltative.
  La disattivazione conserva lo storico. Nella vista personale contare
  ogni collega una volta per giorno in modalità anonima. Nessun nome
  in modalità privata. Le viste demo non costituiscono controllo accessi.
- Come aiutare chi decide? Indicare conflitti, possibili sostituti e
  stima per fascia. Nessuna precedenza cronologica. Mostrare storico
  su 1, 3, 6 o 12 mesi, esiti parziali e limiti di priorità configurabili.
  Conservare le assegnazioni esistenti, comprese quelle della direzione.
- Come mantenere il saldo? Base manuale con data, giorni ferie e ore di
  permesso o recupero autorizzati. Niente maturazione o straordinari.
  Evitare addebiti duplicati dopo conferma, revoca o riallineamento.
- Prove previste. Nuovo reparto e reparto preesistente, accoglimento di
  due giorni su tre, doppio invio, conflitti tra finestre, turno notturno,
  preferenza disattivata, riservatezza della vista medico e riapertura.

**Scelte della 0.9.0 da verificare nella prova di reparto.** La nuova
scheda Richieste contiene Reparto, Le mie e Regole. L'inserimento
per conto di un medico usa la vista Reparto. Il medico simulato è quello
collegato in Personale. La vista Le mie applica la visibilità TM-047.
Chiunque usi la stessa demo può aprire Reparto. Non esiste ancora
isolamento fra utenti, invio di email o autorizzazione istituzionale.

- Le regole partono con convalida manuale, vista anonima, preferenze
  spente e nessun limite. Ogni limite si applica al numero di richieste
  attive della stessa priorità per medico e per mese interessato.
  Una richiesta plurimensile conta una sola volta in ogni mese. Disattivare
  le preferenze conserva gli esiti e ne sospende le indicazioni sui turni.
- La richiesta ammette fino a 366 giorni per invio. Le ripetizioni
  selezionano giorni della settimana entro la data finale. Le ferie
  sono giornaliere. Permessi e recuperi richiedono gli orari. Confrontare
  anche con le fasce iniziate il giorno precedente.
- Le date accolte restano nella richiesta originale. Il referente
  registra le autorizzazioni già ricevute. Gli incarichi in conflitto
  restano visibili ma l'assente non copre il minimo. La stima preventiva
  considera indisponibili anche i richiedenti in attesa. È per singola
  fascia e non risolve contemporaneamente tutte le scoperture.
- Saldi di prova aggiornabili solo nella vista personale, separati per
  tipo. Si usano giorni di calendario per ferie e ore civili riferite
  al giorno iniziale per permessi e recuperi. Il saldo base include la
  data di riferimento. Le quantità future non sono già sottratte.
- Prossimo confronto TM-059–064. Quali regole del reparto applicare
  al generatore e con quale priorità? Proposta di distinguere vincoli
  operativi, avvisi normativi e preferenze, con spiegazione per medico.
  Prima di implementare servono conferma delle soglie e nuovo PROCEDI.

### TM-073 · Desiderata dal calendario · 29 dicembre 2026

TM-074 precisa il doppio ruolo del responsabile e la sequenza operativa.

**Da dove si parte per programmare il mese?** Claudio indica come primo
passo la raccolta delle desiderata dei medici, anche a calendario vuoto.
Segue la valutazione del responsabile. Questa modifica precede TM-059–064.

- Il medico apre Desiderata nel proprio calendario, sceglie una volta
  il tipo e tocca i giorni, anche non consecutivi. Ogni data prende
  subito il colore del tipo scelto. Il profilo identifica il medico.
  Nessuna selezione del nominativo o trascrizione delle date.
- Il responsabile vede sul calendario dell'unità le richieste di tutti,
  i conflitti e il loro effetto sulla copertura. Da lì programma i turni.

**Scelta approvata.** Mantenere attivo il tipo fino al cambio,
salvare al tocco e consentire di annullare una selezione ancora in attesa.
Rispetto a un invio finale si evita un passaggio e si vede subito l'esito.
Chiedere l'orario solo per le richieste a ore. Distinguere con una sigla
ferie, indisponibilità e preferenze di lavoro o riposo, se abilitate.
Mostrare lo stato separatamente. Un tocco non cancella ferie autorizzate.
Se il salvataggio fallisce, indicare il giorno da riprovare.

**Prova prevista.** Dal calendario, cinque tocchi per chiedere ferie
il 3, 8 e 15. Mostrare al responsabile le richieste coincidenti.
Segnalare un rischio di scopertura solo se i dati lo consentono.
Toccando la data si vedono nomi, fasce interessate e azioni disponibili.
Conservare la riservatezza fra colleghi e gli incarichi già assegnati.
Sviluppo autorizzato insieme a TM-074. I profili restano simulati.

### TM-074 · Dal calendario personale alle disposizioni · 29 dicembre 2026

**Quale risultato deve funzionare per primo?** Il responsabile inserisce
le proprie desiderata come ogni medico, poi risolve i conflitti dell'unità
prima di trasmettere le richieste alla Direzione.

1. Ogni medico usa il proprio account e seleziona i giorni come in TM-073.
   La demo locale può simulare questo passaggio. Per raccogliere richieste
   da dispositivi diversi servono account reali e dati condivisi.
2. Sul calendario dell'unità il programma cerca una soluzione che preservi
   la copertura. Mostra le alternative, le priorità e lo storico degli esiti
   secondo TM-048 e TM-049. Decide il responsabile. L'ordine di arrivo
   non dà precedenza.
3. Il reparto trascrive le desiderata concordate sul foglio della Direzione.
   Il passaggio resta cartaceo.
4. Al ritorno si registrano i turni disposti a mano o da PDF, previa
   verifica delle voci riconosciute. Solo dopo si pianifica quanto resta
   scoperto, come stabilito in TM-053.

**Prova proposta.** Su tre medici idonei ne servono due. Il responsabile
e un collega chiedono lo stesso giorno libero. Mostrare che accogliendo
entrambe le richieste mancherebbe un medico, proporre alternative e
registrare la scelta. Con tre medici disponibili e un solo posto da
coprire, le stesse richieste sono compatibili. In assenza del fabbisogno,
segnalare che la copertura è da verificare.

**PROCEDI ricevuto per i punti 1 e 2 · 29 dicembre 2026.**
Obiettivo di prova TM-073 e TM-074 in un unico rilascio. Salvataggio
al tocco, ritiro al secondo tocco della stessa richiesta giornaliera
pendente, protezione delle scelte già accolte e dei periodi. Nella demo
si può scegliere il proprio profilo dal calendario. Il responsabile
valuta le proposte nello stesso giorno. La simulazione non modifica
gli incarichi. Verificare anche più tocchi rapidi, parità, fasce notturne,
giorni senza fabbisogno e modifiche concorrenti.

**Esito 0.10.0.** I reparti locali con personale aprono Desiderata
dal portale. Il profilo demo scelto una volta resta collegato al reparto.
Ogni giorno toccato è una richiesta distinta anche per i limiti mensili.
Il modulo avanzato conserva i periodi. Le preferenze di lavoro e riposo
per l'intera giornata seguono l'opzione di reparto prevista da TM-046.

**Come scegliere fra soluzioni equivalenti?** Criterio di prova della
demo da verificare con il reparto. Simulare una rinuncia alla volta.
Privilegiare la soluzione che elimina il conflitto, poi quella che
migliora maggiormente la copertura. A parità suggerire di spostare la
richiesta meno prioritaria, poi quella di chi ha ricevuto meno rifiuti
e infine di chi ha ottenuto più giorni nei tre mesi precedenti.
In caso di ulteriore parità mostrare tutte le opzioni equivalenti.
Per ferie e giorni liberi singoli cercare una data nei sette giorni
seguenti, solo fra le fasce configurate senza rischi rilevati.
Se è già presente un incarico, mostrare eventuali sostituti.

I suggerimenti non spostano richieste o incarichi. Il calcolo considera
una fascia alla volta e non garantisce la copertura simultanea di più
servizi. Il cambio di profilo simula più medici nello stesso archivio.
Per account distinti e sincronizzazione servirà la fase Firebase.
Prossimo confronto TM-053 sulle disposizioni ricevute dalla Direzione.

### TM-075 · Reparto di prova pronto all'uso · 29 dicembre 2026

**Come valutare le funzioni senza configurare un reparto?** Claudio
richiede una demo già popolata con circa venti medici e le loro desiderata.
Prediligere scelte dirette con un tocco ai menu a tendina.

**Prova effettuata nella 0.10.0.** Creato in Chrome condiviso il reparto
locale Chirurgia della Mano · Demo 20. Gennaio 2027 contiene 20 medici
fittizi, due presidi, tre attività, 40 richieste e 17 incarichi. Verificati
dopo ricarica i conflitti dell'8, del 16–17 e del 22, con il 12 come
confronto senza conflitti. Il profilo iniziale è Andrea Villa.

**Come renderlo accessibile da qualsiasi telefono?** Proposta da
autorizzare. Un collegamento diretto apre la demo con il mese già
selezionato. Permettere di cambiare profilo toccando il nome nella griglia.
Usare un archivio separato e un comando di ripristino con conferma per
la sola demo. Verificare che due aperture non duplichino il reparto e
che il ripristino non modifichi gli altri archivi. La versione pubblica
attuale mantiene i dati esclusivamente nel browser di creazione.

**PROCEDI ricevuto per TM-075.** La prova pubblica si apre direttamente
sull'8 gennaio 2027, con dati fittizi e una data di riferimento fissa.
Un archivio IndexedDB dedicato evita collisioni con reparti omonimi.
Il ripristino richiede conferma e conserva il controllo sulle revisioni
per non sovrascrivere cambiamenti effettuati da un'altra finestra.
Verificare il ritorno al portale, il cambio di medico con pulsanti,
il salvataggio al tocco e il rientro senza duplicazioni.

**Esito 0.10.1.** Il collegamento diretto e il comando Prova reparto demo
aprono il calendario di reparto. La griglia dei medici e i pulsanti
della priorità sono disponibili anche in Desiderata nei reparti locali.
Il cambio di profilo simula l'identità nella prova. Non concede diritti
di accesso reali. Con due finestre, una revisione superata impedisce
il ripristino e suggerisce di ricaricare. Il collaudo TM-075 è in TEST.md.
