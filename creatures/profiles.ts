import type { CreatureScale } from "./types.js";

export interface HabitatProfiles {
  readonly firstId: number;
  readonly scale: CreatureScale;
  readonly universe: string;
  readonly planet: string;
  readonly biome: string;
  readonly species: readonly (readonly [name: string, adaptation: string])[];
}

// Gli intervalli di ID sono espliciti: aggiungere un habitat non rinumera gli altri.
export const HABITATS: readonly HabitatProfiles[] = [
  {
    firstId: 1, scale: "micro", universe: "Cintura Primaria", planet: "Urania", biome: "Mare Rosso Quantico",
    species: [
      ["Faselio", "sincronizza la membrana con le maree di fase"],
      ["Rubispora", "accumula pigmenti nei vortici superficiali"],
      ["Vorticello", "nuota ruotando attorno a microbolle coerenti"],
      ["Algorif", "ancora colonie sottili ai cristalli sommersi"],
      ["Plasmide Roso", "scambia energia con le alghe circostanti"],
      ["Marettino", "regola la propria densità durante la marea"],
      ["Cilioprisma", "rifrange la luce attraverso ciglia mobili"],
      ["Quantobio", "mantiene due ritmi metabolici alternati"],
    ],
  },
  {
    firstId: 9, scale: "micro", universe: "Cintura Primaria", planet: "Europa", biome: "Crosta di Euridice",
    species: [
      ["Brinococco", "si ripara nelle fratture del ghiaccio"],
      ["Sottoeco", "risponde alle vibrazioni sotto la calotta"],
      ["Criovela", "usa sottili membrane per seguire le correnti fredde"],
      ["Glaciobio", "conserva sacche liquide nel proprio involucro"],
      ["Salinella", "concentra sali lungo il margine delle crepe"],
      ["Tremulino", "si orienta tramite pulsazioni della crosta"],
      ["Ialospora", "resta in sospensione nei canali trasparenti"],
      ["Nivofilo", "cresce lentamente sulle pareti ghiacciate"],
    ],
  },
  {
    firstId: 17, scale: "micro", universe: "Specchio di Ambra", planet: "Kepler-22b", biome: "Nebbia d'Ambra",
    species: [
      ["Aeroseta", "galleggia su filamenti carichi di aerosol"],
      ["Nebulillo", "condensa goccioline sulle membrane esterne"],
      ["Ambracolo", "trattiene particelle dorate nel proprio guscio"],
      ["Pulvison", "percepisce le variazioni di pressione dell'aria"],
      ["Gocciambra", "si divide sulle superfici umide"],
      ["Velospora", "attraversa la nebbia con ciglia polarizzate"],
      ["Radiorino", "segue gli echi deboli dei segnali dispersi"],
      ["Luminella", "converte la luce diffusa in energia cellulare"],
    ],
  },
  {
    firstId: 25, scale: "micro", universe: "Orlo di Nadir", planet: "Ross 128 b", biome: "Pianura Ferrica",
    species: [
      ["Ferricello", "lega ferro ionizzato alla parete cellulare"],
      ["Ruggispora", "sopravvive nei depositi delle tempeste"],
      ["Magnetilla", "allinea le ciglia al campo magnetico locale"],
      ["Scagliobio", "si nasconde sotto scaglie di minerale"],
      ["Ionuzzo", "neutralizza le cariche con un muco conduttivo"],
      ["Ematello", "conserva ossidi in piccole camere interne"],
      ["Piovifero", "si moltiplica dopo le precipitazioni metalliche"],
      ["Puntaccia", "si aggrappa ai granelli con uncini microscopici"],
    ],
  },
  {
    firstId: 33, scale: "micro", universe: "Giardino Riflesso", planet: "Kepler-186f", biome: "Foresta di Radici",
    species: [
      ["Radicillo", "trasporta nutrienti tra radici vicine"],
      ["Micelume", "segnala il nutrimento con lampi cellulari"],
      ["Simbionte Lento", "divide gli zuccheri con funghi ospiti"],
      ["Clorofilo Errante", "segue le pozze di luce nel sottobosco"],
      ["Nodulo", "immagazzina impulsi nei tessuti radicali"],
      ["Sottoscorza", "prospera nelle cavità della corteccia"],
      ["Terraciglio", "smuove il suolo con ciglia a spirale"],
      ["Membrina", "riconosce i vicini attraverso segnali chimici"],
    ],
  },
  {
    firstId: 41, scale: "meso", universe: "Cintura Primaria", planet: "Urania", biome: "Bosco dei Salici",
    species: [
      ["Salicorno", "mimetizza le corna tra i rami pendenti"],
      ["Fruscianto", "comunica agitando foglie cave"],
      ["Lumilupo", "illumina il sentiero con chiazze dorsali"],
      ["Muschialo", "coltiva muschio umido sul proprio carapace"],
      ["Piumargilla", "modella nidi con argilla e piume"],
      ["Ronzifoglia", "impollina i salici durante il crepuscolo"],
      ["Cervorlo", "ascolta il terreno con zoccoli sensibili"],
      ["Cortivelo", "dorme avvolto in strisce di corteccia"],
    ],
  },
  {
    firstId: 49, scale: "meso", universe: "Giardino Riflesso", planet: "Kepler-186f", biome: "Foresta di Radici",
    species: [
      ["Radivora", "riconosce le radici malate dal loro odore"],
      ["Sottocanto", "batte il terreno per cercare acqua"],
      ["Liantrice", "tesse ponti tra rami con fibre elastiche"],
      ["Gemmalio", "apre gemme luminose lungo il dorso"],
      ["Felcibro", "respinge i predatori con foglie urticanti"],
      ["Sporoncio", "diffonde funghi utili lungo i sentieri"],
      ["Tarchiradice", "scava tane senza spezzare le radici vive"],
      ["Pollenauta", "segue le correnti di polline nella volta"],
    ],
  },
  {
    firstId: 57, scale: "meso", universe: "Cintura Primaria", planet: "Titano", biome: "Mare di Kraken",
    species: [
      ["Metanatra", "galleggia grazie a camere piene di gas"],
      ["Criofoca", "isola il corpo con strati di fibre cerose"],
      ["Bordalga", "bruca depositi organici sulla riva"],
      ["Tidalino", "sincronizza la migrazione con le maree"],
      ["Guscioro", "raccoglie sedimenti in un guscio poroso"],
      ["Vaporcoda", "lascia una scia di gocce durante il salto"],
      ["Ondarno", "percepisce le correnti con pinne laterali"],
      ["Brumacchio", "si ripara sotto la foschia costiera"],
    ],
  },
  {
    firstId: 65, scale: "meso", universe: "Orlo di Nadir", planet: "Proxima b", biome: "Dune di Cenere Nera",
    species: [
      ["Cenericcio", "si arrotola sotto la sabbia magnetizzata"],
      ["Ventosco", "caccia seguendo le ombre delle dune"],
      ["Dunapode", "cammina su zampe larghe senza affondare"],
      ["Carbifero", "filtra granuli carboniosi per nutrirsi"],
      ["Nerofio", "raccoglie rugiada sulle creste del dorso"],
      ["Soffiasco", "scava rifugi con getti d'aria compressa"],
      ["Silicorno", "difende le uova con corna di silice"],
      ["Granfalco", "plana vicino al suolo durante le tempeste"],
    ],
  },
  {
    firstId: 73, scale: "meso", universe: "Specchio di Ambra", planet: "Gliese 667 Cc", biome: "Monolite di Silex",
    species: [
      ["Rifrangio", "confonde i predatori con scaglie specchianti"],
      ["Silettro", "si arrampica sulle superfici del monolite"],
      ["Prismacoda", "apre la coda in ventagli iridescenti"],
      ["Ritardello", "reagisce agli echi di luce della pietra"],
      ["Specchialo", "nasconde il nido tra superfici riflettenti"],
      ["Fendiluce", "attraversa le ombre con occhi adattabili"],
      ["Gemmavolo", "raccoglie frammenti lucidi per corteggiare"],
      ["Vetrosa", "depone uova traslucide nelle cavità"],
    ],
  },
  {
    firstId: 81, scale: "macro", universe: "Cintura Primaria", planet: "Urania", biome: "Deserto di Vetro",
    species: [
      ["Vetrodrago", "riposa sepolto sotto le lastre di silice"],
      ["Caravante", "trasporta acqua in sacche lungo i fianchi"],
      ["Orizzorco", "difende il branco dalle tempeste di vetro"],
      ["Dunaceronte", "frantuma croste minerali con il muso"],
      ["Lastragone", "usa placche trasparenti per dissipare calore"],
      ["Silicandra", "scivola tra le dune con membrane laterali"],
      ["Miravasto", "localizza le oasi grazie a occhi polarizzati"],
      ["Crestaluna", "emerge solo durante le notti più fredde"],
    ],
  },
  {
    firstId: 89, scale: "macro", universe: "Cintura Primaria", planet: "Europa", biome: "Oceano Sottoilghiaccio",
    species: [
      ["Abissalce", "percorre le correnti sotto la calotta"],
      ["Cetorison", "dialoga attraverso canti a bassa frequenza"],
      ["Criochimera", "protegge il branco con pinne corazzate"],
      ["Brinadraco", "sale alle fratture per respirare"],
      ["Ghiacciarco", "rompe canali nel ghiaccio con il dorso"],
      ["Profondorso", "trasporta colonie luminose sul carapace"],
      ["Cascafonda", "filtra plancton nelle acque profonde"],
      ["Euridonte", "si orienta ascoltando il canto della crosta"],
    ],
  },
  {
    firstId: 97, scale: "macro", universe: "Orlo di Nadir", planet: "TRAPPIST-1e", biome: "Campo dei Sassi Sospesi",
    species: [
      ["Gravimanto", "plana tra rocce sospese senza toccarle"],
      ["Orbitauro", "usa le corna per guidare detriti orbitanti"],
      ["Pietrachimera", "si copre di rocce contro i predatori"],
      ["Levitauro", "cambia quota seguendo le lenti gravitazionali"],
      ["Sassodrago", "costruisce nidi su isole galleggianti"],
      ["Pendolonte", "oscilla tra massi con arti prensili"],
      ["Bilancorvo", "calcola la rotta osservando i sassi più piccoli"],
      ["Ciclopeso", "protegge i piccoli nel proprio campo locale"],
    ],
  },
  {
    firstId: 105, scale: "macro", universe: "Specchio di Ambra", planet: "Kepler-22b", biome: "Nebbia d'Ambra",
    species: [
      ["Ambradrago", "condensa nebbia sulle ali durante il volo"],
      ["Nebuloide", "emette richiami che attraversano gli aerosol"],
      ["Foschianto", "individua prede dagli echi nel vapore"],
      ["Velachimera", "nasconde i piccoli sotto membrane dorate"],
      ["Nemboronte", "raccoglie acqua dalla nebbia con le corna"],
      ["Giallorso", "traccia percorsi sicuri nel banco di nebbia"],
      ["Ecolimero", "varia il richiamo per evitare gli echi falsi"],
      ["Brumavela", "scivola sulle correnti calde della valle"],
    ],
  },
  {
    firstId: 113, scale: "macro", universe: "Giardino Riflesso", planet: "Kepler-186f", biome: "Foresta di Radici",
    species: [
      ["Radicodonte", "sposta tronchi senza danneggiare i germogli"],
      ["Clorochimera", "condivide la pelle con una colonia fotosintetica"],
      ["Selvadrago", "riposa sopra la volta degli alberi"],
      ["Linforonte", "segue il flusso di linfa sotto il suolo"],
      ["Muscolosso", "protegge i funghi ospitati sul suo dorso"],
      ["Lianaconda", "caccia avvolgendosi tra rami e liane"],
      ["Germantide", "trasporta semi in sacche ventrali"],
      ["Frontebosco", "apre sentieri per le migrazioni stagionali"],
    ],
  },
  {
    firstId: 121, scale: "cosmic", universe: "Orlo di Nadir", planet: "Nadir", biome: "Soglia degli Abissi",
    species: [
      ["Nadirarca", "delimita il proprio territorio con anelli di polvere"],
      ["Vuotobalena", "migra lungo i confini dei campi rarefatti"],
      ["Ombrafonte", "assorbe radiazione e la rilascia in impulsi"],
      ["Sogliantica", "conserva un alone di detriti in rotazione"],
      ["Asterabisso", "segue gradienti impercettibili tra le stelle"],
      ["Nullivela", "distende membrane sottili nel mezzo interstellare"],
      ["Silenzarca", "modula il campo circostante senza emettere luce"],
      ["Penumbrale", "si raccoglie dove le ombre stellari si sovrappongono"],
    ],
  },
  {
    firstId: 129, scale: "cosmic", universe: "Corona Frattale", planet: "Helion", biome: "Corona di Plasma",
    species: [
      ["Eliodrago", "assorbe plasma dalle prominenze stellari"],
      ["Coronide", "migra lungo archi di campo magnetico"],
      ["Fornaceleste", "disperde calore in filamenti luminosi"],
      ["Brillarca", "protegge il nucleo con strati di plasma"],
      ["Solarimera", "intreccia getti caldi e correnti fredde"],
      ["Prominente", "cavalca le eruzioni della corona"],
      ["Termolungo", "dissipa energia estendendo il corpo"],
      ["Flareonte", "segnala la propria presenza con lampi ritmici"],
    ],
  },
  {
    firstId: 137, scale: "cosmic", universe: "Coro delle Maree", planet: "Cantoria", biome: "Anelli Risonanti",
    species: [
      ["Corogalassia", "accorda i propri richiami al moto degli anelli"],
      ["Armonarca", "raccoglie polvere in strutture vibranti"],
      ["Timbroceleste", "comunica con onde a lunghissima frequenza"],
      ["Anellodonte", "migra attraverso lacune tra gli anelli"],
      ["Risonavela", "usa sottili vele per amplificare le vibrazioni"],
      ["Accordrago", "modula il proprio campo in sequenze periodiche"],
      ["Ondarca", "percepisce perturbazioni tra i frammenti"],
      ["Cantalimite", "mantiene un coro stabile durante la migrazione"],
    ],
  },
  {
    firstId: 145, scale: "cosmic", universe: "Specchio di Ambra", planet: "Vespera", biome: "Nebulosa degli Specchi",
    species: [
      ["Prismarca", "rifrange la luce attraverso strati di polvere"],
      ["Spettradrago", "attraversa la nebulosa seguendo scie ultraviolette"],
      ["Iridevasta", "distribuisce pigmenti lungo veli interstellari"],
      ["Aurorimera", "intreccia filamenti di luce e gas"],
      ["Lenteluce", "concentra radiazione con membrane curve"],
      ["Riflessarca", "nasconde il nucleo tra immagini sovrapposte"],
      ["Cromovela", "cambia spettro attraversando nubi dense"],
      ["Velostella", "si alimenta ai margini delle stelle giovani"],
    ],
  },
  {
    firstId: 153, scale: "cosmic", universe: "Giardino Riflesso", planet: "Viridia", biome: "Culla delle Spore Stellari",
    species: [
      ["Sporagalassia", "disperde semi resistenti tra sistemi vicini"],
      ["Viridiarca", "protegge colonie simbiotiche su un guscio minerale"],
      ["Radicostella", "ancora filamenti a frammenti in orbita"],
      ["Giardidrago", "coltiva biofilm sulle membrane delle ali"],
      ["Florimera", "alterna fioriture e lunghi periodi dormienti"],
      ["Micelarca", "collega colonie lontane con filamenti conduttivi"],
      ["Germinante", "rilascia spore quando cambia il vento stellare"],
      ["Linfastro", "trasporta nutrienti attraverso reti ramificate"],
    ],
  },
];
