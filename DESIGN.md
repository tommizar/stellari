# Stellari — il Mare dei Campi

Documento di progetto, prima versione: numeri e contenuti sono ipotesi da bilanciare giocando, non una promessa che siano già implementati. Per lo stato effettivo vedere il README.

## Pitch

In *Stellari* non si attraversa il vuoto: si naviga un oceano continuo di campi, in cui stelle, pianeti, navicelle e creature sono configurazioni coerenti e temporanee. Le zone più scure non sono nulla, ma potenziale poco eccitato. Il giocatore parte da Urania, pilota una navicella modificabile e impara a leggere il Mare dei Campi, passando dal paesaggio planetario alle correnti microscopiche e, più avanti, attraverso wormhole verso universi con leggi e faune differenti.

Ogni viaggio è un compromesso. La **Coerenza** misura quanto una struttura riesca a mantenere la propria forma; il **Flusso** è l'energia disponibile per lavorare; l'**Entropia locale** misura la dispersione accumulata nel settore. Mantenere o ricostruire ordine richiede energia e genera scie altrove. Un relitto o una creatura dispersa non sono cancellati: rimangono increspature e gradienti da leggere, raccogliere o usare come materiale per nuove strutture. Gli scanner ricostruiscono indizi sugli eventi passati, mai un riavvolgimento del tempo né una ricostruzione perfetta garantita.

Nelle esplorazioni si incontrano vortici viventi, dai batteri quantistici ai titani cosmici. In incontri a turni dall'interfaccia retro-moderna, una squadra di creature impiega quattro mosse ciascuna e risonanze differenti. Indebolire un essere permette di ancorarne il vortice, con un costo energetico e una scia entropica; l'Atlante ne conserva caratteristiche, habitat e attacchi. Boe e cavi armonici possono trattenere anche gocce rare, ma la loro scia altera il territorio e attira pericoli. La scelta non è fra distruggere e salvare senza conseguenze, bensì fra trasformazioni con costi leggibili.

La navigazione prevista unisce transizioni di scala fluide, lenti gravitazionali e wormhole da stabilizzare. A bordo, scafo, dissipatori, bobine, camere e laboratori crescono per gradi grazie alle tracce recuperate. Una direzione visiva di profondi neri astronomici, dischi di accrescimento, lensing e filamenti traslucidi incontra sprite e pannelli nitidi. Droni sub-bassi, battimenti e texture granulari evolvono dal ruggito oceanico alla quiete cristallina; gli scontri introducono ritmi chiptune/ambient. La fantascienza usa i concetti quantistici come linguaggio immaginativo, senza pretendere di essere una simulazione fisica.

## Tre cicli principali

1. **Esplorazione e wormhole.** Leggere correnti e lenti → scegliere una traiettoria o cambiare scala senza schermate di caricamento percepibili → raccogliere echi e individuare un'anomalia → spendere Flusso e regolare la fase del wormhole → attraversare se la stabilità resta sufficiente. Una perdita di stabilità espelle la nave nel lato di partenza, consuma energia e lascia una scia; non cancella progressi. All'inizio si resta nel settore di Urania; ogni nuovo universo introduce una regola ambientale comprensibile e fauna propria.
2. **Potenziamento nave.** Raccogliere tracce coerenti, scansionare relitti e ancorare gocce → riportarle a una stazione → scegliere un ramo e pagare materiali/Flusso → provare il modulo in un ambiente più esigente. Nessun carburante come limite di movimento ordinario; manovre speciali e ricostruzione consumano Flusso. Il recupero richiede lavoro e sposta Entropia, non inverte il tempo.
3. **Combattimento e cattura.** Individuare una creatura → scegliere una delle quattro mosse della creatura attiva, tenendo conto di campo, Flusso e Coerenza → indebolire senza disperdere → ancorare oppure lasciare andare → registrare scoperta/cattura e tornare a esplorare. Squadra prevista di sei creature, una attiva alla volta; le altre riposano nel Pozzo di Stasi. Le creature disperse lasciano tracce, non ricompaiono tramite riavvolgimento.

## Campi e debolezze

Griglia proposta per il combattimento completo: **riga = campo della mossa**, **colonna = campo del bersaglio**; 1,5 = efficace, 0,5 = resistente, 1 = neutro. Una creatura ha un solo campo primario in questa prima versione. Nessuna immunità. Le mosse di supporto non applicano moltiplicatori. La griglia completa è una proposta di bilanciamento, non ancora attiva nel prototipo.

| Attacco ↓ / difesa → | Risonanza | Gravità | Luce | Biofase | Entropia | Plasma |
|---|---:|---:|---:|---:|---:|---:|
| Risonanza | 1 | 1,5 | 1 | 1 | 1 | 0,5 |
| Gravità | 0,5 | 1 | 1,5 | 1 | 1 | 1 |
| Luce | 1 | 0,5 | 1 | 1,5 | 1 | 1 |
| Biofase | 1 | 1 | 0,5 | 1 | 1,5 | 1 |
| Entropia | 1 | 1 | 1 | 0,5 | 1 | 1,5 |
| Plasma | 1,5 | 1 | 1 | 1 | 0,5 | 1 |

Risonanza disorganizza strutture gravitazionali; Gravità piega Luce; Luce disturba Biofase; Biofase riorganizza Entropia diffusa; Entropia disperde Plasma; Plasma rompe reticoli di Risonanza. Sono regole ludiche, non affermazioni scientifiche.

## Due luoghi contrastanti

### Vespera, giardino di lente (macro)

Un pianeta coperto da archi di detriti orbita una stella compatta. Lenti gravitazionali moltiplicano le immagini delle lune; dischi di accrescimento e filamenti caldi indicano correnti utili. Il giocatore sceglie traiettorie fra maree e raccoglie echi da un'antica stazione. Orbifero e Cindralga abitano gli anelli; la Chimera di Lente compare nelle zone più instabili. Ricompensa: tracce gravitazionali e progetto delle bobine di fase. Rischio: una boa lasciata attiva riscalda gli anelli e attira creature. Stazioni riparano la nave spendendo risorse, senza ripristinare il passato.

### Schiuma del Nucleo di Urania (micro)

Nel nucleo, bolle di campo, nodi coerenti e interferenze sostituiscono il paesaggio planetario. Le correnti periodiche spostano la nave: allineare la fase apre un passaggio stabile, mentre una manovra controcorrente costa Flusso. Fagocrono, Sporiglia, Quarzoide e Specchiola popolano nicchie differenti. Un'eco di un cristallo spezzato rivela una sequenza probabile, non una registrazione esatta. Ricompensa: tracce di risonanza per il laboratorio. Rischio: l'ancoraggio di una goccia rara crea una scia che rende più aggressivi i vortici vicini.

## Albero incrementale della navicella

Costi indicativi in **tracce**; ogni livello richiede il precedente. I rami sono cumulabili e la progressione non richiede acquisti reali.

| Ramo | Livello 1 | Livello 2 | Livello 3 |
|---|---|---|---|
| Scafo armonico | 2: −50% danno nave dopo sconfitta | 5: +20 Coerenza massima | 9: protezione dalle maree di Vespera |
| Dissipatori | 3: trasferire 20 Entropia per 10 Flusso | 6: trasferirne 30 allo stesso costo | 10: indirizzare la scia verso settori designati |
| Bobine di fase | 3: allineamento assistito delle correnti | 7: stabilizzare wormhole ordinari | 12: stabilizzare wormhole instabili verso nuovi universi |
| Camera di risonanza | 4: migliorare controllo ancoraggio | 8: boe e cavi su gocce rare | 12: mantenere due ancoraggi, con scie separate |
| Laboratorio micro | 3: leggere echi semplici | 6: accedere al nucleo risonante | 10: analizzare tracce complesse e habitat microscopici |

Il costo energetico e la scia restano visibili prima di confermare. Un dissipatore **trasferisce**, non cancella Entropia. Nel prototipo attuale sono disponibili soltanto lo scafo livello 1 e un trasferimento manuale semplificato, accessibile senza modulo.

## Interfaccia e regole proposte

HUD sempre leggibile: **Coerenza nave / massimo**, **Flusso / massimo**, **Entropia locale / soglia**, con valori numerici oltre ai colori. Il pannello nave mostra anche tracce, Coerenza della creatura attiva, scia esportata e modulo installato. Oltre 80/100 di Entropia locale il pericolo aumenta; nelle versioni future la scia attirerà fauna e modificherà habitat. Le operazioni dichiarano costo e conseguenze prima dell'uso.

In caso di decoerenza la forma si disperde: si recuperano tracce e si spende energia per ricostruire una nuova configurazione, senza riportare indietro il tempo. Per evitare vicoli ciechi, un servizio base di ricostruzione è sempre accessibile e produce Entropia. Le azioni per trasferirla richiedono Flusso e registrano una scia esterna. Il prototipo usa valori interi 0–100, navigazione gratuita, ricostruzione semplificata e nessun timer.

**Schema di battaglia futuro per le schede:** Coerenza iniziale e Flusso individuale massimo 100; una mossa per turno, il costo è in Flusso. Potenza P indica danno base, moltiplicato per la griglia e arrotondato all'intero più vicino; cura ripristina Coerenza senza superare il massimo. Difesa ±25% cambia il danno ricevuto per 2 turni; elusione +20% dura 2 turni; precisione −20% dura 2 turni. Stordire salta il prossimo turno; blocco impedisce la fuga per 2 turni; danno continuo infligge 5 a fine turno per 2 turni. Gli effetti non si cumulano con copie di sé stessi. Salvo diversa indicazione le mosse offensive colpiscono un bersaglio e hanno precisione base 100%; l'eventuale percentuale è la probabilità dell'effetto aggiuntivo. Entropia indicata nelle schede è la tendenza dell'habitat, non un valore numerico di danno. I numeri sono ipotesi di design e non descrivono il combattimento semplificato già giocabile.

## Atlante: dieci nuove creature

Per ogni mossa: **c** = costo Flusso individuale; **P** = potenza base. La mossa usa il campo della creatura. I valori qui sotto sono proposte da bilanciare.

### 1. Auralume

**Risonanza · meso · Urania, universo d'origine · Coerenza 70 · Entropia bassa.** Piccolo esploratore di filamenti luminosi che cuce onde vicine in un involucro protettivo; diventa il primo compagno del pilota.

- Impulso armonico: c0, P14.
- Raggio coerente: c8, P20.
- Sutura d'onda: c6, cura 12.
- Guscio armonico: c4, difesa +25%.

### 2. Sporiglia

**Biofase · nanometrica · spume fredde del Mare, universo d'origine · Coerenza 45 · Entropia bassa.** Colonia di spore che forma reti di memoria transitorie e si raccoglie attorno a scorie energetiche.

- Puntura di Membrana: c0, P12.
- Rete di Spore: c6, precisione nemica −20%.
- Simbiosi: c8, cura 15 a sé o a un alleato.
- Fioritura Termica: c10, P22 e +6 Entropia locale.

### 3. Quarzoide

**Risonanza · microscopica · nucleo di Urania, universo d'origine · Coerenza 85 · Entropia bassa.** Cristallo mobile che trattiene ritmi del campo; quando cambia frequenza il reticolo diventa fragile.

- Scheggia Armonica: c0, P13.
- Reticolo: c5, difesa +25%.
- Eco Riflessa: c7, restituisce il 25% del prossimo danno ricevuto.
- Nota di Rottura: c10, P24 e difesa propria −25%.

### 4. Velombra

**Luce · meso · crateri in ombra di Urania, universo d'origine · Coerenza 65 · Entropia bassa.** Essere velato che raccoglie fotoni dispersi; la sua oscurità è potenziale poco eccitato.

- Lampo Radente: c0, P13.
- Velo Ottico: c6, elusione +20%.
- Fotofago: c4, P8 e sottrae 8 Flusso al bersaglio, trasferendolo a sé.
- Alba Diffusa: c9, P15 e difesa nemica −25%.

### 5. Marevore

**Entropia · meso · correnti ai margini di Urania, universo d'origine · Coerenza 90 · Entropia alta.** Pesce di increspature attirato dalle scie calde, disperde configurazioni in correnti più ampie.

- Morso Diffusivo: c0, P14.
- Scia Calda: c6, P7 e danno continuo.
- Raccolta di Calore: c8, cura 16.
- Marea Dispersa: c12, P24 e +8 Entropia locale.

### 6. Orbifero

**Gravità · planetaria · anelli di Vespera, universo d'origine · Coerenza 160 · Entropia media.** Bestia corazzata che mantiene frammenti di un satellite in orbita e li usa per percepire le maree.

- Pioggia Orbitale: c0, P7 due volte.
- Pozzo di Marea: c6, P9 e 25% di stordire.
- Anello Scudo: c6, difesa +25%.
- Caduta di Periastro: c12, P25.

### 7. Cindralga

**Plasma · meso/planetaria · disco di Vespera, universo d'origine · Coerenza 110 · Entropia alta.** Alga di plasma che intreccia filamenti incandescenti e vive sui gradienti di temperatura.

- Frusta di Plasma: c0, P15.
- Fotosintesi Stellare: c0, recupera 15 Flusso, fino al massimo.
- Cortina Incandescente: c6, precisione nemica −20%.
- Fiore di Corona: c12, P28 e 7 danni a sé.

### 8. Specchiola

**Luce · microscopica · bolle quantistiche di Urania, universo d'origine · Coerenza 50 · Entropia bassa.** Corpo sfaccettato che altera il percorso dei fotoni; le copie sono riflessi, non individui separati.

- Raggio Prismatico: c0, P12.
- Riflesso Multiplo: c6, elusione +20%.
- Bagliore Curativo: c8, cura 14.
- Interferenza Bianca: c10, P17 e 25% di stordire.

### 9. Nodo Errante

**Entropia · cosmica · confini fra universi · Coerenza 210 · Entropia alta.** Aggregato di tracce di strutture dissipate che segue gradienti informativi senza conservarne la coscienza.

- Eco Dispersiva: c0, P16.
- Corrente Residua: c5, P9 e trasferisce fino a 10 Flusso dal bersaglio.
- Nebbia di Tracce: c6, precisione nemica −20%.
- Rimescolamento: c10, P18, difesa nemica −25% e +5 Entropia locale.

### 10. Tessivora

**Biofase · planetaria · reti sotterranee di pianeti vivi, universo d'origine · Coerenza 175 · Entropia media.** Organismo a radici che ancora vortici dispersi per nutrire colonie minori, lasciando scie termiche.

- Radice di Fase: c0, P15.
- Ancoraggio Simbiotico: c7, P8 e blocco della fuga.
- Linfa Coerente: c9, cura 18 a sé o a un alleato.
- Germinazione Turbolenta: c12, P24 e +7 Entropia locale.

Le tre creature fornite nell'idea originale — Fagocrono, Chimera di Lente e Drago d'Onda Stazionaria — sono anch'esse presenti nell'Atlante consultabile, con scala, habitat e quattro mosse. Le loro meccaniche complete, come quelle delle dieci schede sopra, sono ancora da sviluppare; nel prototipo Fagocrono usa solo Scissione di Fase.
