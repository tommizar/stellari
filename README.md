# Stellari

Un primo prototipo di avventura spaziale per browser, pensato per iPhone e Android.

## Giocare

Serve Node.js. Configura sul server le variabili d'ambiente `STELLARI_PASSWORD` (la password condivisa, da non pubblicare nel codice) e `STELLARI_SESSION_SECRET` (almeno 32 caratteri casuali, da mantenere uguale tra i riavvii). Per esempio, sul computer:

```sh
read -rs -p "Password condivisa: " STELLARI_PASSWORD; echo
export STELLARI_PASSWORD
export STELLARI_SESSION_SECRET="$(openssl rand -hex 32)"
npm start
```

Poi apri <http://localhost:8000>. Conserva il valore di `STELLARI_SESSION_SECRET` in una configurazione privata e riutilizzalo ai riavvii: cambiarlo disconnette i dispositivi. Per la pubblicazione occorre un hosting che esegua Node.js e fornisca HTTPS; un hosting di soli file statici non è sufficiente. Se l'hosting richiede un indirizzo di ascolto diverso, imposta `HOST` (ad esempio `0.0.0.0`) e `PORT`.

Modifica `EMAIL_TO_NAME` in `identity.js` per aggiungere le email autorizzate e i nomi corrispondenti. L'email viene normalizzata. Al primo accesso servono un'email presente nella tabella e la password condivisa; la sessione resta sul dispositivo. In **Impostazioni** puoi personalizzare il nome o disconnetterti senza cancellare i progressi. Un nome personalizzato resta associato all'email su quel browser; svuota il campo per tornare al nome della tabella.

Questo accesso è adatto a un piccolo gruppo fidato: chi conosce la password condivisa può dichiarare qualsiasi email in elenco, perché la proprietà dell'email non viene verificata. Non usarlo per proteggere dati sensibili. Usa HTTPS fuori dal computer locale; il server non include limitazione dei tentativi di accesso.

Usa il joystick touch o i tasti freccia/WASD per muoverti. Avvicinati a Urania e premi **A** o **Invio** per atterrare; sulla superficie, torna alla navicella e premi di nuovo **A** per ripartire.

## Stato del prototipo

- Esplorazione dello spazio e di una piccola superficie di Urania.
- Salvataggio automatico **locale nel browser**, condiviso tra gli utenti dello stesso browser: non si sincronizza tra dispositivi. Cancellare i dati del browser può cancellare i progressi.
- Accesso con email autorizzata e password condivisa; non è una verifica individuale della proprietà dell'email.
- Multiplayer, combattimenti e pubblicazione online non sono ancora implementati.

La grafica è originale e provvisoria. Il progetto è ispirato ai giochi di ruolo retro, senza utilizzare personaggi o risorse di altri giochi.

## Direzione del gioco

L'obiettivo è un'avventura spaziale per telefono, giocabile da soli o con amici online. Ogni giocatore avrà un account e progressi personali. Gli elementi sotto descrivono idee future, non funzionalità già presenti:

- Esplorare galassie e pianeti, scendere a piedi su mappe con percorsi e ostacoli, scoprire aree e completare missioni. Urania è il pianeta base.
- Incontrare creature originali, affrontarle in combattimenti a turni e catturarle tramite l'**Aggancio di Fase**. Una squadra può avere fino a sei creature; le altre sono custodite nel **Pozzo di Stasi**.
- Consultare l'**Atlante Quantico**, inizialmente pensato per 50 creature, e una raccolta di reliquie. Le reliquie e le risorse potranno sbloccare potenziamenti della navicella.
- Visitare centri di cura e officine, consultare una mappa del multiverso con percentuali di esplorazione e incontrare pericoli spaziali. Il carburante non è previsto come limite di movimento.
- Usare grafica pixel art per il gioco, con una mappa del multiverso più dettagliata, e musica originale chiptune/pseudo-Goa. I comandi devono rimanere comodi e leggibili su schermi touch.

Il multiplayer, gli account personali verificati e i salvataggi sincronizzati richiederanno servizi online aggiuntivi; non sono inclusi in questo prototipo.

## Verifica

Con Node.js installato, esegui `node --test` per i test della logica di gioco.
