# Stellari

Prototipo di esplorazione fantascientifica per browser, pensato per iPhone e Android. Il documento [DESIGN.md](DESIGN.md) raccoglie pitch, cicli di gioco, campi, luoghi, potenziamenti e Atlante proposti.

## Giocare

Nella cartella del progetto avvia un server web:

```sh
python3 -m http.server 8000
```

Apri <http://localhost:8000>. Non occorrono dipendenze. Per giocare da un telefono serve pubblicare il progetto oppure rendere il server raggiungibile sulla rete locale.

Muoviti con il joystick touch o frecce/WASD; avvicinati a Urania e premi **A** o **Invio** per atterrare. Sulla superficie torna alla navicella e premi **A** per ripartire.

Apri **Campo e nave** da qualsiasi posizione per esplorare una micro-anomalia e incontrare Fagocrono. Auralume ha quattro mosse; indebolisci Fagocrono fino a 25 Coerenza o meno e usa **Ancora vortice** prima che raggiunga zero. La cattura costa 8 Flusso e aumenta l'Entropia. Le tracce raccolte permettono di installare lo scafo armonico. **Ricostruisci** recupera Flusso e Coerenza producendo Entropia; **Trasferisci Entropia** sposta parte dell'Entropia locale fuori dal settore spendendo Flusso. A 80 Entropia locale i colpi nemici sono più forti. La navigazione ordinaria non consuma Flusso.

L'**Atlante** mostra 13 schede, comprese quelle ancora in progetto; solo Auralume e Fagocrono sono utilizzati nello scontro attuale. I combattimenti del prototipo sono semplificati: Fagocrono usa una sola mossa, la squadra non è modificabile e le tipologie non influenzano ancora i danni. Ritirarsi termina l'incontro; una creatura sconfitta si disperde e lascia tracce anziché essere catturata.

## Stato e salvataggi

Sono giocabili movimento, atterraggio su Urania, gestione risorse semplificata, un incontro a turni, ancoraggio, un potenziamento e consultazione dell'Atlante. La micro-anomalia si apre dal pannello: non c'è ancora una transizione di scala navigabile. Wormhole, altri universi, boe, echi, maggior parte delle creature, audio, account e multiplayer sono proposte future, non funzionalità implementate.

Il salvataggio è automatico **locale nel browser**, non legato a un account né sincronizzato. I vecchi salvataggi di posizione vengono mantenuti e ricevono le nuove risorse iniziali. Gli incontri in corso non vengono salvati: riaprendo la pagina si torna all'esplorazione con le risorse e i progressi già registrati. Cancellare i dati del browser può cancellare i progressi.

La grafica è originale e provvisoria.

## Verifica

Con Node.js installato, esegui `node --test`.
