# Stellari

Un primo prototipo di avventura spaziale per browser, pensato per iPhone e Android.

## Giocare

Apri il gioco pubblicato su [GitHub Pages](https://tommizar.github.io/stellari/). A ogni push su `main` parte automaticamente il deploy.

Lo stato del deploy è nella scheda **Actions**, sotto **Deploy Stellari to GitHub Pages**. Se un'esecuzione richiede approvazione o fallisce, controlla il messaggio in GitHub prima di riprovare: il link continua a mostrare l'ultima versione pubblicata con successo.

Per provarlo localmente, nella cartella del progetto esegui:

```sh
python3 -m http.server 8000
```

Poi apri <http://localhost:8000>. Il progetto non richiede dipendenze da installare. Per provarlo su un telefono serve pubblicarlo su un servizio di hosting oppure rendere il server raggiungibile sulla rete locale.

Usa il joystick touch, il gamepad o i tasti freccia/WASD per muoverti. Avvicinati a un pianeta e premi **A**, **Invio** o **Spazio** per atterrare; sulla superficie esamina gli oggetti vicini con **A**, oppure torna alla navicella e premi **A** per ripartire. Nello spazio orienta la navicella verso un asteroide e usa **Impulso** due volte per raccogliere materiali. Con **Scanner** analizzi l'oggetto spaziale più vicino; **A** fa avanzare il dialogo e **B** lo chiude.

I varchi attivi collegano gli universi senza costi: avvicinati e premi **A**. I buchi neri attirano la navicella; installa l'**Iniettore di Antigravità** in **Modifiche Navicella** e usa Impulso nelle vicinanze per annullarne la curvatura. Il collasso fornisce nuclei entropici; l'iniettore può essere potenziato al livello 2.

### Start e Select

| Comando | Tastiera | Gamepad standard | Touch / UI |
| --- | --- | --- | --- |
| Start: apre/chiude il menu e sospende movimento e azioni | P | Start (pulsante 9) | START; Chiudi nel menu |
| Select: apre/chiude la mappa generale | Q | Select/Back (pulsante 8) | SELECT |
| B: chiude dialoghi, risale nella mappa o chiude il menu | B, Esc o Backspace | B (pulsante 1) | B / Chiudi |
| Movimento e azione | Frecce/WASD; Invio/Spazio | Stick/D-pad; A (pulsante 0) | Joystick; A |
| Scanner / Impulso | F / X | Y (pulsante 3) / X (pulsante 2) | SCANNER / IMPULSO |
| Sezioni del menu | Frecce | D-pad | Tocca la sezione |

In Opzioni, **Full Spectrum** (predefinito) include le letture adulte/sconce; **Sci-Fi/Filosofico** le filtra. La preferenza è salvata nel browser. I pulsanti gamepad usano la mappatura standard del browser.

### Mappa e minimappa

La minimappa nell'HUD segue la posizione nello spazio e sulla superficie; il pulsante alterna le viste completa, ridotta e nascosta. **Select** o **Start → Mappa Multiverso** apre la mappa vettoriale: seleziona un universo o pianeta per consultarne i dettagli e impostare un waypoint cartografico. Con la tastiera usa Tab, frecce e Invio; il pulsante Indietro risale di livello. La mappa e la minimappa condividono progressi e rotta, salvati localmente nel browser.

La scansione e l'atterraggio aggiornano i progressi planetari; l'Atlante riporta anche il rilievo degli oggetti spaziali e il collasso del buco nero. La mappa non teletrasporta: pilota la navicella fino alla destinazione o attraversa un varco. Le stazioni offrono per ora solo un contatto radio.

### Interazioni ambientali

`world/interactions.ts` definisce categorie, varianti di tono e note tecniche per reperti, pericoli, anomalie, cartelli e biomi. Le varianti vengono alternate senza ripetere subito la stessa battuta; il dataset include luoghi di pianeti e sistemi diversi, mentre solo i nodi posizionati su Urania sono attualmente interagibili sulla mappa.

### Catalogo creature

`creatures/catalog.ts` esporta `CREATURES` e i tipi, tra cui `CreatureDef`: 160 specie, 40 per scala, distribuite tra universi, pianeti e biomi. `profiles.ts` contiene nomi, adattamenti e intervalli di ID stabili; `moves.ts` definisce le mosse. Il catalogo è generato deterministicamente da questi dati, senza casualità: per espanderlo si aggiunge un habitat con un intervallo di ID non sovrapposto, senza riordinare o rimuovere specie già pubblicate. Statistiche e mosse sono dati iniziali indicativi, non ancora collegati a un sistema di combattimento.

`discovered` e `captured` sono sempre `false` nel seed; i progressi futuri dovranno essere salvati separatamente per giocatore, indicizzati per ID, senza modificare il catalogo condiviso. Dopo una modifica, `npm run build:creatures` rigenera il JavaScript distribuito in `creatures/generated/`.

In **Start → Atlante** è disponibile l'anteprima di tutte le creature, con miniature e viste animate. La pipeline `creatures/sprites/` genera immagini pixel art deterministiche per scala, tipo e bioma; un registro permette di sostituirle con PNG o sprite-sheet personalizzati. Le specifiche di formato e registrazione sono in `creatures/sprites/README.md`. Le animazioni sono anteprime: combattimento, incontri e catture non sono ancora collegati al gioco.

I 150 nuovi profili in `creatures/variants.ts` conservano anatomia, materiale e posa; sono separati dalle 160 specie esistenti, i cui ID non cambiano. Gli ID delle varianti dipendono dalla posizione nella famiglia: aggiungere nuove voci solo in coda, senza riordinare quelle esistenti. Le assegnazioni di universo e bioma sono dati iniziali modificabili e i pesi partono tutti da 1. Non sono ancora mostrati nell'Atlante né disponibili negli incontri: mancano sprite dedicati e il sistema di incontri. `creatures/validators.ts` rifiuta il riutilizzo di una sagoma anche con palette diverse; `creatures/spawnPool.ts` esclude profili senza identità visiva e seleziona per luogo e peso evitando la sagoma precedente. Il controllo delle etichette non dimostra da solo che due immagini siano visivamente diverse.

### Musica contestuale

La musica prova ad avviarsi automaticamente all'apertura. Se il browser blocca l'audio automatico, tocca lo schermo o premi un tasto per avviarla. In **Start → Musiche** puoi disattivarla, riattivarla e scegliere una traccia; la modalità automatica segue la scena. I cambi usano una dissolvenza incrociata di 1,5 secondi. Attualmente spazio e superficie usano `calm`; l'interfaccia del direttore prevede anche `orbit` → `calm`, `multiverse`/`wormhole` → `exploratory`, `battle` → `aggressive` e `chase`/`high-entropy` → `fast`. Questi ultimi stati non sono ancora presenti nel gioco e dovranno chiamare `AudioDirector.setContext` quando saranno implementati.

Senza risorse audio, il sequencer Web Audio genera dieci composizioni deterministiche di circa tre minuti, inclusa `psy_trance`, con sezioni, modulazioni e variazioni. Un eventuale URL `.ogg` o `.wav` può essere aggiunto a una traccia in `audio/playlist.ts`; se il caricamento fallisce viene segnalato e usato il sequencer. Dopo la fine del file esterno prosegue il sequencer. Non sono inclusi file audio.

I sorgenti TypeScript sono in `audio/`; i file JavaScript generati sono inclusi per giocare senza build. Dopo aver modificato i sorgenti, esegui `npm install` e `npm run build:audio` per rigenerarli.

### Architettura prevista

- `input/`: mappatura e stato dei comandi; `gamepad.js` rileva già le pressioni standard.
- `ui/`: menu e schermate, inclusi mappa e Atlante; `start-menu.js` gestisce già il menu provvisorio.
- `audio/`: direttore contestuale, sequencer armonico e loader di tracce esterne.
- `world/`: dati e risoluzione delle interazioni ambientali; `generated/` contiene il JavaScript distribuito.
- `creatures/`: catalogo dati delle creature; incontri, catture e progressi dell'Atlante sono futuri.

Il catalogo è visibile come anteprima nell'Atlante; non è ancora collegato a incontri o progressi.

## Stato del prototipo

- Esplorazione degli universi collegati e delle superfici planetarie provvisorie, che condividono ancora lo stesso tracciato con variazioni visive.
- Salvataggio automatico **locale nel browser**: non è legato a un account e non si sincronizza tra dispositivi. Cancellare i dati del browser può cancellare i progressi.
- Account, multiplayer, combattimenti e pubblicazione online non sono ancora implementati.

La grafica è originale e provvisoria. Il progetto è ispirato ai giochi di ruolo retro, senza utilizzare personaggi o risorse di altri giochi.

## Direzione del gioco

L'obiettivo è un'avventura spaziale per telefono, giocabile da soli o con amici online. Ogni giocatore avrà un account e progressi personali. Gli elementi sotto descrivono idee future, non funzionalità già presenti:

- Esplorare galassie e pianeti, scendere a piedi su mappe con percorsi e ostacoli, scoprire aree e completare missioni. Urania è il pianeta base.
- Incontrare creature originali, affrontarle in combattimenti a turni e catturarle tramite l'**Aggancio di Fase**. Una squadra può avere fino a sei creature; le altre sono custodite nel **Pozzo di Stasi**.
- Consultare l'**Atlante Quantico**, previsto per oltre 150 creature, e una raccolta di reliquie. Le reliquie e le risorse potranno sbloccare potenziamenti della navicella.
- Visitare centri di cura e officine, consultare una mappa del multiverso con percentuali di esplorazione e incontrare pericoli spaziali. Il carburante non è previsto come limite di movimento.
- Usare grafica pixel art per il gioco, con una mappa del multiverso più dettagliata, e musica originale chiptune/pseudo-Goa. I comandi devono rimanere comodi e leggibili su schermi touch.

Il multiplayer, gli account e i salvataggi sincronizzati richiederanno servizi online separati dal repository; non sono inclusi in questo prototipo.

## Verifica

Con Node.js installato, esegui `npm ci` e `npm test` per compilare i moduli TypeScript e verificare la logica di gioco e navigazione.
