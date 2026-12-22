export type InteractableCategory = "sign" | "relic" | "hazard_zone" | "anomaly" | "vast_biome";
export type InteractionTone = "adult_crude" | "philosophical" | "technical";
export type TonePreference = "full-spectrum" | "sci-fi-philosophical";

export interface InteractableNode {
  id: string;
  category: InteractableCategory;
  biome: string;
  tags: readonly string[];
  technicalNote: string;
  lines: Record<InteractionTone, readonly string[]>;
  position?: { x: number; y: number };
}

export interface InteractionReading {
  nodeId: string;
  tone: InteractionTone;
  line: string;
  technicalNote: string;
}

const lines = (
  adult_crude: readonly string[],
  philosophical: readonly string[],
  technical: readonly string[],
): InteractableNode["lines"] => ({ adult_crude, philosophical, technical });

export const INTERACTABLE_NODES: readonly InteractableNode[] = [
  {
    id: "urania-red-quantum-sea-sign",
    category: "sign",
    biome: "Urania · Mare Rosso Quantico",
    tags: ["mare", "quantico", "segnaletica"],
    technicalNote: "Shift spettrale verso il rosso e risonanza di campo attiva: densità elevata di vortici a bassa coerenza.",
    lines: lines(
      [
        "Dicono che sia rosso per via delle alghe quantistiche. Secondo me qualcuno si è grattato un'emorroide con troppo entusiasmo.",
        "Il mare è rosso, il cartello è serio e io ho già perso la voglia di chiedere quale dei due sanguini.",
      ],
      [
        "Il colore è una misura; il nome che gli diamo è il tentativo di non averne paura.",
        "Qui la luce torna indietro cambiata. Anche il mare sembra ricordare ciò che non è mai accaduto.",
      ],
      [
        "Shift spettrale verso il rosso e risonanza di campo attiva: densità elevata di vortici a bassa coerenza.",
        "La riflettanza locale varia con la fase del campo; il pigmento biologico non spiega l'intero spettro.",
      ],
    ),
    position: { x: 432, y: 310 },
  },
  {
    id: "urania-red-sea-hazard",
    category: "hazard_zone",
    biome: "Urania · Mare Rosso Quantico",
    tags: ["mare", "pericolo", "vortici"],
    technicalNote: "Interferenza di fase instabile: l'esposizione prolungata altera la telemetria inerziale.",
    lines: lines(
      [
        "Acqua rossa e correnti storte: se ci nuoti, almeno lascia scritto dove buttare le tue scarpe.",
        "Il mare ti guarda come un conto in sospeso. Non fare il fenomeno: lui ha più tentacoli.",
      ],
      [
        "La corrente non conduce altrove: consuma la distanza tra chi parte e ciò che resta.",
        "Ogni vortice conserva il centro che ha perduto.",
      ],
      [
        "Interferenza di fase instabile: l'esposizione prolungata altera la telemetria inerziale.",
        "Le correnti seguono gradienti di campo, non la topografia osservabile.",
      ],
    ),
    position: { x: 468, y: 346 },
  },
  {
    id: "urania-viscous-relic",
    category: "relic",
    biome: "Urania · Bosco dei Salici",
    tags: ["reliquia", "polimero", "adesivo"],
    technicalNote: "Polimero non-newtoniano a bassa entropia con adesione anomala ai rivestimenti.",
    lines: lines(
      [
        "Più appiccicoso di una caccola di troll. E il troll, a giudicare dall'odore, non si lava.",
        "L'ho toccato con un guanto. Ora il guanto ha una relazione più seria con la reliquia di quanto ne abbia mai avuta io.",
      ],
      [
        "La materia trattiene il contatto anche quando la mano ha già scelto di andarsene.",
        "Ciò che aderisce troppo a lungo finisce per sembrare una scelta.",
      ],
      [
        "Polimero non-newtoniano a bassa entropia con adesione anomala ai rivestimenti.",
        "La viscosità misurata cresce sotto taglio e non segue il decadimento termico previsto.",
      ],
    ),
    position: { x: 400, y: 350 },
  },
  {
    id: "urania-endless-glass-desert",
    category: "vast_biome",
    biome: "Urania · Deserto di Vetro",
    tags: ["deserto", "orizzonte", "silice"],
    technicalNote: "Orizzonte a bassa densità di gradienti; telemetria stabile oltre il limite di compensazione.",
    lines: lines(
      [
        "Cammina pure fino all'orizzonte. Se torna indietro prima di te, offrigli da bere.",
        "Un deserto senza fine: finalmente un posto dove anche le tue scuse possono perdersi.",
      ],
      [
        "L'infinito non è lontano: a volte è solo un'occhiata troppo insistente dentro la materia.",
        "Dopo abbastanza passi, il paesaggio smette di essere vasto e comincia a misurare chi lo guarda.",
      ],
      [
        "Orizzonte a bassa densità di gradienti; telemetria stabile oltre il limite di compensazione.",
        "La curvatura apparente resta sotto soglia nonostante la distanza superi il modello locale.",
      ],
    ),
  },
  {
    id: "urania-entropy-fumes",
    category: "hazard_zone",
    biome: "Urania · Fumarole Entropiche",
    tags: ["esalazioni", "entropia", "filtro"],
    technicalNote: "Gradiente chimico-entropico critico: saturazione accelerata dei filtri atmosferici.",
    lines: lines(
      [
        "Avviso ufficiale: piuttosto che attraversarla, mi siedo su questo palo e giro per il multiverso col cartello in culo.",
        "Puzza di uova marce e fine del mondo. Una delle due almeno si può filtrare.",
      ],
      [
        "Il disordine non irrompe: si accumula finché ogni uscita somiglia a un ingresso.",
        "L'aria consuma il tempo dei polmoni prima che il corpo se ne accorga.",
      ],
      [
        "Gradiente chimico-entropico critico: saturazione accelerata dei filtri atmosferici.",
        "Particolato reattivo rilevato; abbandonare l'area prima della perdita di pressione differenziale.",
      ],
    ),
    position: { x: 452, y: 382 },
  },
  {
    id: "europa-singing-ice",
    category: "anomaly",
    biome: "Europa · Crosta di Euridice",
    tags: ["ghiaccio", "risonanza", "oceano"],
    technicalNote: "La crosta trasmette armoniche a 11,4 Hz; la sorgente è localizzata sotto la calotta.",
    lines: lines(
      [
        "Il ghiaccio canta. Non è una serenata: probabilmente sta chiedendo di smettere di calpestarlo.",
        "Se senti il tuo nome sotto il ghiaccio, non rispondere. Magari è solo l'eco con pessime maniere.",
      ],
      [
        "Sotto ogni superficie immobile c'è qualcosa che ha imparato a chiamare.",
        "La profondità non tace: rende soltanto più costosa la risposta.",
      ],
      [
        "La crosta trasmette armoniche a 11,4 Hz; la sorgente è localizzata sotto la calotta.",
        "La frequenza resta coerente nonostante la fratturazione della lastra.",
      ],
    ),
  },
  {
    id: "titan-methane-tide",
    category: "vast_biome",
    biome: "Titano · Mare di Kraken",
    tags: ["idrocarburi", "marea", "litorale"],
    technicalNote: "Marea di metano liquido in fase con la risonanza orbitale; temperatura superficiale: 94 K.",
    lines: lines(
      [
        "Spiaggia stupenda, acqua tossica e freddo da congelare le bestemmie. Vacanza perfetta.",
        "Non fare il bagno. Non perché non sappia nuotare: perché il lago non è acqua, genio.",
      ],
      [
        "Un mare può avere un nome e non riconoscere nessuna delle nostre abitudini.",
        "La riva è il confine provvisorio tra ciò che scorre e ciò che non sa ancora farlo.",
      ],
      [
        "Marea di metano liquido in fase con la risonanza orbitale; temperatura superficiale: 94 K.",
        "La composizione dei sedimenti indica cicli di evaporazione e deposito ultralenti.",
      ],
    ),
  },
  {
    id: "kepler-186f-root-archive",
    category: "relic",
    biome: "Kepler-186f · Foresta di Radici",
    tags: ["archivio", "radici", "biosfera"],
    technicalNote: "Tracce di memoria elettrochimica distribuite nei nodi radicali; supporto biologico ancora attivo.",
    lines: lines(
      [
        "È un archivio vivente. Speriamo abbia cancellato la cronologia del capitano.",
        "Le radici archiviano tutto. Sì, anche quella volta che hai parlato con la pianta per venti minuti.",
      ],
      [
        "Ricordare non è conservare: è lasciare che la materia scelga cosa continua a crescere.",
        "La foresta non ha scaffali, solo radici abbastanza pazienti da non dimenticare.",
      ],
      [
        "Tracce di memoria elettrochimica distribuite nei nodi radicali; supporto biologico ancora attivo.",
        "Gli impulsi si propagano senza un centro di elaborazione individuabile.",
      ],
    ),
  },
  {
    id: "ross-128b-ferric-rain",
    category: "hazard_zone",
    biome: "Ross 128 b · Pianura Ferrica",
    tags: ["pioggia", "ferro", "tempesta"],
    technicalNote: "Precipitazione di particelle ferriche ionizzate; schermatura magnetica raccomandata.",
    lines: lines(
      [
        "Piove ferro. Finalmente un pianeta che ti tira addosso materiale da ferramenta senza mandare la fattura.",
        "La previsione dice grandine metallica. L'ombrello è inutile, ma almeno sembrerai impegnato.",
      ],
      [
        "Il cielo restituisce al suolo la materia che il suolo aveva creduto perduta.",
        "Anche la pioggia può essere una memoria che cade.",
      ],
      [
        "Precipitazione di particelle ferriche ionizzate; schermatura magnetica raccomandata.",
        "Il campo magnetico locale concentra il flusso di particelle nella fascia equatoriale.",
      ],
    ),
  },
  {
    id: "trappist-1e-orbiting-stones",
    category: "anomaly",
    biome: "TRAPPIST-1e · Campo dei Sassi Sospesi",
    tags: ["gravità", "detriti", "orbita"],
    technicalNote: "Micro-lenti gravitazionali persistenti sostengono i detriti a quota costante.",
    lines: lines(
      [
        "I sassi galleggiano. La gravità è andata in pausa caffè e nessuno sa la password.",
        "Non lanciare pietre: qui potrebbero tornare a chiederti spiegazioni.",
      ],
      [
        "La caduta è una regola, non una promessa.",
        "Quando la gravità sospende il gesto, il peso resta una domanda.",
      ],
      [
        "Micro-lenti gravitazionali persistenti sostengono i detriti a quota costante.",
        "Le masse sospese seguono orbite locali prive di un corpo centrale visibile.",
      ],
    ),
  },
  {
    id: "proxima-b-black-dune",
    category: "vast_biome",
    biome: "Proxima b · Dune di Cenere Nera",
    tags: ["dune", "cenere", "orizzonte"],
    technicalNote: "Granuli carboniosi magnetizzati; l'orientamento delle creste varia con il vento stellare.",
    lines: lines(
      [
        "Altra sabbia nera. Almeno non si vede quanto sono sporche le tue scarpe.",
        "Il vento ti riempie gli stivali di cenere. Un souvenir gratis, finalmente.",
      ],
      [
        "Un orizzonte vuoto non è assenza: è spazio che non ha ancora deciso cosa contenere.",
        "La vastità non promette risposte. Toglie soltanto le pareti da cui fuggire.",
      ],
      [
        "Granuli carboniosi magnetizzati; l'orientamento delle creste varia con il vento stellare.",
        "La granulometria suggerisce erosione eolica su scale temporali plurimillenarie.",
      ],
    ),
  },
  {
    id: "gliese-667cc-mirror-monolith",
    category: "relic",
    biome: "Gliese 667 Cc · Monolite di Silex",
    tags: ["monolite", "riflessione", "reliquia"],
    technicalNote: "La superficie riflette radiazioni incidenti con uno sfasamento temporale misurabile.",
    lines: lines(
      [
        "Il monolite riflette tutto tranne il buon senso di chi prova a leccarlo.",
        "Non è uno specchio. Se ci vedi la tua faccia, il problema resta comunque tuo.",
      ],
      [
        "La materia rimanda un'immagine, ma trattiene il tempo che l'ha prodotta.",
        "Ogni riflesso è una risposta arrivata dal passato di un istante.",
      ],
      [
        "La superficie riflette radiazioni incidenti con uno sfasamento temporale misurabile.",
        "Il ritardo ottico cresce con la lunghezza d'onda e non è compatibile con un rivestimento noto.",
      ],
    ),
  },
  {
    id: "kepler-22b-amber-fog",
    category: "anomaly",
    biome: "Kepler-22b · Nebbia d'Ambra",
    tags: ["nebbia", "rifrazione", "segnale"],
    technicalNote: "Aerosol ad alta rifrazione disperde i segnali radio in echi con ritardo variabile.",
    lines: lines(
      [
        "La nebbia ti rimanda la voce con un secondo di ritardo. Anche lei deve pensarci prima di risponderti.",
        "Se la radio ripete le tue battute, almeno qualcuno le ascolta.",
      ],
      [
        "Un'eco non è una voce: è il mondo che restituisce ciò che non ha saputo tenere.",
        "Nella nebbia, la distanza si misura in attese.",
      ],
      [
        "Aerosol ad alta rifrazione disperde i segnali radio in echi con ritardo variabile.",
        "Le riflessioni multiple impediscono una triangolazione stabile oltre i 300 metri.",
      ],
    ),
  },
  {
    id: "epsilon-erdani-singularity-sign",
    category: "sign",
    biome: "Epsilon Eridani · Soglia di Nadir",
    tags: ["soglia", "gravità", "segnaletica"],
    technicalNote: "La curvatura di campo supera la soglia di ritorno dei propulsori convenzionali.",
    lines: lines(
      [
        "Ultima uscita prima del buco nero. Se l'hai superata, complimenti: hai ignorato perfino un cartello cosmico.",
        "Qui finisce la strada. E pure il piano B, il C e la dignità.",
      ],
      [
        "Un limite esiste davvero solo quando smette di essere una linea sulla mappa.",
        "L'abisso non chiama: rende irrilevante la direzione da cui sei arrivato.",
      ],
      [
        "La curvatura di campo supera la soglia di ritorno dei propulsori convenzionali.",
        "La navigazione inerziale non garantisce un vettore di fuga oltre il perimetro segnalato.",
      ],
    ),
  },
];

export function findNearbyInteractable(
  biome: string,
  position: { x: number; y: number },
  radius = 64,
  nodes: readonly InteractableNode[] = INTERACTABLE_NODES,
): InteractableNode | null {
  let nearest: InteractableNode | null = null;
  let nearestDistance = radius;
  for (const node of nodes) {
    if (node.biome.split(" · ")[0].toLowerCase() !== biome.toLowerCase() || !node.position) continue;
    const distance = Math.hypot(node.position.x - position.x, node.position.y - position.y);
    if (distance <= nearestDistance) {
      nearest = node;
      nearestDistance = distance;
    }
  }
  return nearest;
}

export function createInteractionResolver(random: () => number = Math.random) {
  const previousLines = new Map<string, string>();

  return (node: InteractableNode, preference: TonePreference = "full-spectrum"): InteractionReading => {
    const preferredTone: InteractionTone = preference === "sci-fi-philosophical"
      ? (node.lines.philosophical.length ? "philosophical" : "technical")
      : (node.category === "vast_biome" && node.lines.philosophical.length
        ? "philosophical"
        : node.lines.adult_crude.length
          ? "adult_crude"
          : node.lines.philosophical.length
            ? "philosophical"
            : "technical");
    const options = node.lines[preferredTone];
    if (!options.length) throw new Error(`Nessuna variante ${preferredTone} per ${node.id}`);
    const key = `${node.id}:${preferredTone}`;
    const previous = previousLines.get(key);
    const available = options.length > 1 && previous
      ? options.filter(line => line !== previous)
      : options;
    const index = Math.min(available.length - 1, Math.floor(Math.max(0, random()) * available.length));
    const line = available[index];
    previousLines.set(key, line);
    return { nodeId: node.id, tone: preferredTone, line, technicalNote: node.technicalNote };
  };
}

export const resolveInteraction = createInteractionResolver();
