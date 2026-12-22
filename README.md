# Stellari — Campo Profondo

Avventura RPG locale per browser, senza dipendenze o servizi online. Avvia un server nella cartella del progetto:

```sh
python3 -m http.server 8000
```

Apri <http://localhost:8000>. Su telefono, pubblica il progetto o rendi il server raggiungibile sulla rete locale.

## Identità

Il gioco parte subito, senza accesso. Il browser non può leggere l'email dell'account o del dispositivo: puoi inserirla facoltativamente nelle impostazioni. Il nome viene cercato in `player-names.js`, ignorando maiuscole e minuscole; se non è presente si usa la parte prima di `@`, oppure `Esploratore` se non c'è un'email. Un nickname manuale prevale e può essere cancellato per tornare alla risoluzione automatica.

Puoi modificare la tabella, per esempio:

```js
export const PLAYER_NAMES = {
  "player@example.com": "Pilota",
};
```

La tabella fa parte dei file distribuiti: chiunque possa aprire il sito può leggerne gli indirizzi. Non inserirvi email reali senza il consenso delle persone interessate. L'email inserita nelle impostazioni resta nel browser e nei JSON esportati; non viene verificata e non costituisce un'autenticazione.

## Build e pubblicazione

```sh
npm run build
```

La cartella `dist/` contiene il sito statico, senza backend o dipendenze runtime. Pubblicala su un hosting statico con un URL stabile; tutti i percorsi sono relativi e funzionano anche sotto un sottopercorso. Per GitHub Pages configura la pubblicazione dal provider e dall'account abilitati; la disponibilità per repository privati dipende dal piano e dalle autorizzazioni. Una build si interrompe se `dist/` contiene file inattesi, per evitare di pubblicarli accidentalmente.

Il salvataggio del browser è legato all'origine del sito: passando dall'anteprima a un dominio permanente, esporta prima il JSON e importalo sul nuovo indirizzo. L'URL stabile rimane raggiungibile solo finché il servizio di hosting resta configurato e attivo.

## Comandi

Muoviti con D-pad, frecce o WASD. A/Invio interagisce vicino a una porta o a un cartello; B/Esc chiude i pannelli. SELECT apre la mappa, START il manuale. Nelle impostazioni puoi attivare lo schermo intero, se il browser lo supporta. Le creature visibili avviano un duello al contatto. Riduci la loro coerenza al 35% o meno per usare l'Aggancio di Fase. Se la squadra è piena, la forma passa al Pozzo di Stasi su Urania.

La mappa permette di visitare i pianeti nelle galassie scoperte e tornare gratuitamente su Urania. Il centro di cura ripristina coerenza, razioni e carburante. L'archivio di ogni pianeta conserva una reliquia; obiettivi e reliquie alimentano i potenziamenti dell'officina. La propulsione sblocca nuove galassie. Le forme guadagnano Dati di Risonanza nei duelli e possono raggiungere il livello 100.

La musica è sintetizzata nel browser: dieci arrangiamenti modulari senza durata fissa, più due sequenze di combattimento. Usa Play per iniziare; l'entropia del pianeta influenza il ritmo. Il browser può richiedere un'interazione prima di attivare l'audio.

## Salvataggi

Nome, squadra, stasi, atlante, reliquie, progressi, impostazioni e nebbia vengono salvati in `localStorage` sul dispositivo. Dalle impostazioni puoi esportare/importare JSON o effettuare un reset con conferma. Conserva una copia esportata: cancellare i dati del browser cancella anche il salvataggio. Un salvataggio non valido non viene sovrascritto automaticamente ed è esportabile dalle impostazioni. I salvataggi Campo Profondo versione 2 vengono migrati senza eliminare l'originale: il vecchio nome diventa un nickname manuale, che puoi cancellare nelle impostazioni. Il salvataggio del prototipo precedente rimane separato e non viene migrato automaticamente.

## Verifica e risorse

Esegui `npm test` con Node.js. Grafica e musica sono generate dal gioco. Il font Press Start 2P è distribuito con licenza SIL Open Font License, inclusa in `assets/OFL.txt`.
