# Stellari — Campo Profondo

Avventura RPG locale per browser, senza dipendenze o servizi online. Avvia un server nella cartella del progetto:

```sh
python3 -m http.server 8000
```

Apri <http://localhost:8000>. Su telefono, pubblica il progetto o rendi il server raggiungibile sulla rete locale.

## Comandi

Muoviti con D-pad, frecce o WASD. A/Invio interagisce vicino a una porta o a un cartello; B/Esc chiude i pannelli. SELECT apre la mappa, START il manuale. Nelle impostazioni puoi attivare lo schermo intero, se il browser lo supporta. Le creature visibili avviano un duello al contatto. Riduci la loro coerenza al 35% o meno per usare l'Aggancio di Fase. Se la squadra è piena, la forma passa al Pozzo di Stasi su Urania.

La mappa permette di visitare i pianeti nelle galassie scoperte e tornare gratuitamente su Urania. Il centro di cura ripristina coerenza, razioni e carburante. L'archivio di ogni pianeta conserva una reliquia; obiettivi e reliquie alimentano i potenziamenti dell'officina. La propulsione sblocca nuove galassie. Le forme guadagnano Dati di Risonanza nei duelli e possono raggiungere il livello 100.

La musica è sintetizzata nel browser: dieci arrangiamenti modulari senza durata fissa, più due sequenze di combattimento. Usa Play per iniziare; l'entropia del pianeta influenza il ritmo. Il browser può richiedere un'interazione prima di attivare l'audio.

## Salvataggi

Nome, squadra, stasi, atlante, reliquie, progressi, impostazioni e nebbia vengono salvati in `localStorage` sul dispositivo. Dalle impostazioni puoi esportare/importare JSON o effettuare un reset con conferma. Conserva una copia esportata: cancellare i dati del browser cancella anche il salvataggio. Un salvataggio non valido non viene sovrascritto automaticamente ed è esportabile dalle impostazioni. Il vecchio salvataggio del prototipo rimane separato e non viene migrato automaticamente.

## Verifica e risorse

Esegui `npm test` con Node.js. Grafica e musica sono generate dal gioco. Il font Press Start 2P è distribuito con licenza SIL Open Font License, inclusa in `assets/OFL.txt`.
