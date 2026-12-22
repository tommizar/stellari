# Stellari

Un primo prototipo di avventura spaziale per browser, pensato per iPhone e Android.

## Giocare

Apri il progetto tramite un server web. Per provarlo sul computer, nella cartella del progetto esegui:

```sh
python3 -m http.server 8000
```

Poi apri <http://localhost:8000>. Il progetto non richiede dipendenze da installare. Per provarlo su un telefono serve pubblicarlo su un servizio di hosting oppure rendere il server raggiungibile sulla rete locale.

Usa il joystick touch o i tasti freccia/WASD per muoverti. Avvicinati a Urania e premi **A** o **Invio** per atterrare; sulla superficie, torna alla navicella e premi di nuovo **A** per ripartire.

## Stato del prototipo

- Esplorazione dello spazio e di una piccola superficie di Urania.
- Salvataggio automatico **locale nel browser**: non è legato a un account e non si sincronizza tra dispositivi. Cancellare i dati del browser può cancellare i progressi.
- Account, multiplayer, combattimenti e pubblicazione online non sono ancora implementati.

La grafica è originale e provvisoria. Il progetto è ispirato ai giochi di ruolo retro, senza utilizzare personaggi o risorse di altri giochi.

## Direzione del gioco

L'obiettivo è un'avventura spaziale per telefono, giocabile da soli o con amici online. Ogni giocatore avrà un account e progressi personali. Gli elementi sotto descrivono idee future, non funzionalità già presenti:

- Esplorare galassie e pianeti, scendere a piedi su mappe con percorsi e ostacoli, scoprire aree e completare missioni. Urania è il pianeta base.
- Incontrare creature originali, affrontarle in combattimenti a turni e catturarle tramite l'**Aggancio di Fase**. Una squadra può avere fino a sei creature; le altre sono custodite nel **Pozzo di Stasi**.
- Consultare l'**Atlante Quantico**, inizialmente pensato per 50 creature, e una raccolta di reliquie. Le reliquie e le risorse potranno sbloccare potenziamenti della navicella.
- Visitare centri di cura e officine, consultare una mappa del multiverso con percentuali di esplorazione e incontrare pericoli spaziali. Il carburante non è previsto come limite di movimento.
- Usare grafica pixel art per il gioco, con una mappa del multiverso più dettagliata, e musica originale chiptune/pseudo-Goa. I comandi devono rimanere comodi e leggibili su schermi touch.

Il multiplayer, gli account e i salvataggi sincronizzati richiederanno servizi online separati dal repository; non sono inclusi in questo prototipo.

## Verifica

Con Node.js installato, esegui `node --test` per i test della logica di gioco.
