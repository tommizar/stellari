// Le schede sono materiale di progetto; solo Auralume e Fagocrono sono giocabili.
export const CREATURES = [
  {
    id: "auralume", name: "Auralume", field: "Risonanza", scale: "Meso",
    habitat: "Urania, universo d'origine", coherence: 70, entropy: "Bassa",
    description: "Piccolo esploratore di filamenti luminosi: cuce onde vicine in un involucro protettivo. Accompagna il pilota dall'inizio.",
    moves: ["Impulso armonico — colpo stabile", "Raggio coerente — colpo intenso, costa Flusso", "Sutura d'onda — recupera Coerenza", "Guscio armonico — attenua il prossimo colpo"],
  },
  {
    id: "fagocrono", name: "Fagocrono", field: "Biofase", scale: "Microscopica",
    habitat: "Schiuma quantistica, universo d'origine", coherence: 55, entropy: "Media",
    description: "Batterio iridescente che metabolizza scarti termici. Le sue membrane si dividono seguendo variazioni statistiche del campo.",
    moves: ["Scissione di Fase — attacco rapido", "Sifone Entropico — drena energia e cura Coerenza", "Spore di Decoerenza — riduce la difesa", "Collasso Statistico — forte danno, aumenta l'Entropia"],
  },
  {
    id: "chimera", name: "Chimera di Lente", field: "Gravità", scale: "Meso / planetaria",
    habitat: "Fasce di lente gravitazionale", coherence: 145, entropy: "Media",
    description: "Felino stellare mutaforma con ali di plasma e coda gravitazionale; piega la luce fino a moltiplicare la propria sagoma.",
    moves: ["Artiglio Gravitazionale — colpo di campo", "Rifrazione Illusoria — aumenta elusione", "Ruggito Armonico — può stordire", "Morsa Singolare — blocca la fuga e danneggia nel tempo"],
  },
  {
    id: "drago", name: "Drago d'Onda Stazionaria", field: "Plasma", scale: "Cosmica",
    habitat: "Orbite incandescenti e nuclei stellari", coherence: 300, entropy: "Alta",
    description: "Leviatano lungo quanto un'orbita: un nucleo ardente mantiene le sue scaglie di interferenza luminosa.",
    moves: ["Soffio di Plasma Coerente — alta potenza", "Onda d'Urto del Campo — colpisce gli stati attivi", "Ancora di Vortice — recupera Coerenza", "Supernova Entropica — devastante, lascia vulnerabili"],
  },
  {
    id: "sporiglia", name: "Sporiglia", field: "Biofase", scale: "Nanometrica",
    habitat: "Spume fredde del Mare dei Campi", coherence: 45, entropy: "Bassa",
    description: "Colonia di spore che forma temporanee reti di memoria; si ricompone attorno a scorie energetiche.",
    moves: ["Puntura di Membrana — colpo rapido", "Rete di Spore — riduce precisione", "Simbiosi — cura un alleato", "Fioritura Termica — danno e aumento Entropia"],
  },
  {
    id: "quarzoide", name: "Quarzoide", field: "Risonanza", scale: "Microscopica",
    habitat: "Nucleo risonante di Urania", coherence: 85, entropy: "Bassa",
    description: "Cristallo mobile il cui reticolo trattiene e restituisce ritmi del campo; diventa fragile quando cambia frequenza.",
    moves: ["Scheggia Armonica — colpo di risonanza", "Reticolo — aumenta difesa", "Eco Riflessa — restituisce parte del prossimo colpo", "Nota di Rottura — danno elevato, riduce difesa propria"],
  },
  {
    id: "velombra", name: "Velombra", field: "Luce", scale: "Meso",
    habitat: "Crateri in ombra di Urania", coherence: 65, entropy: "Bassa",
    description: "Creatura velata che raccoglie fotoni dispersi. La sua oscurità è una zona di campo poco eccitata, non assenza.",
    moves: ["Lampo Radente — colpo luminoso", "Velo Ottico — aumenta elusione", "Fotofago — assorbe Flusso", "Alba Diffusa — illumina e indebolisce la difesa"],
  },
  {
    id: "marevore", name: "Marevore", field: "Entropia", scale: "Meso",
    habitat: "Correnti turbolente ai margini di Urania", coherence: 90, entropy: "Alta",
    description: "Pesce di increspature che segue le scie calde. Non distrugge materia: la disperde in correnti più ampie.",
    moves: ["Morso Diffusivo — colpo entropico", "Scia Calda — danno nel tempo", "Raccolta di Calore — cura Coerenza", "Marea Dispersa — attacco ampio, aumenta Entropia"],
  },
  {
    id: "orbifero", name: "Orbifero", field: "Gravità", scale: "Planetaria",
    habitat: "Anelli di detriti di Vespera", coherence: 160, entropy: "Media",
    description: "Bestia corazzata che tiene in orbita frammenti di un antico satellite e li usa come organi di senso.",
    moves: ["Pioggia Orbitale — colpo multiplo", "Pozzo di Marea — rallenta", "Anello Scudo — aumenta difesa", "Caduta di Periastro — colpo forte, costa Flusso"],
  },
  {
    id: "cindralga", name: "Cindralga", field: "Plasma", scale: "Meso / planetaria",
    habitat: "Dischi di accrescimento di Vespera", coherence: 110, entropy: "Alta",
    description: "Alga di plasma che intreccia filamenti incandescenti; si nutre di gradienti termici fra anelli di polvere.",
    moves: ["Frusta di Plasma — colpo caldo", "Fotosintesi Stellare — recupera Flusso", "Cortina Incandescente — riduce precisione", "Fiore di Corona — forte danno e rinculo"],
  },
  {
    id: "specchiola", name: "Specchiola", field: "Luce", scale: "Microscopica",
    habitat: "Interfacce di bolle quantistiche", coherence: 50, entropy: "Bassa",
    description: "Essere sfaccettato che altera il percorso dei fotoni; le sue copie sono riflessi, non individui separati.",
    moves: ["Raggio Prismatico — colpo luminoso", "Riflesso Multiplo — aumenta elusione", "Bagliore Curativo — recupera Coerenza", "Interferenza Bianca — può stordire"],
  },
  {
    id: "nodo", name: "Nodo Errante", field: "Entropia", scale: "Cosmica",
    habitat: "Confini fra universi", coherence: 210, entropy: "Alta",
    description: "Aggregato di tracce di strutture dissipate che migra lungo gradienti informativi senza conservarne la coscienza.",
    moves: ["Eco Dispersiva — colpo entropico", "Corrente Residua — assorbe Flusso", "Nebbia di Tracce — riduce precisione", "Rimescolamento — redistribuisce Entropia e difesa"],
  },
  {
    id: "tessivora", name: "Tessivora", field: "Biofase", scale: "Planetaria",
    habitat: "Reti sotterranee di pianeti vivi", coherence: 175, entropy: "Media",
    description: "Enorme organismo a radici che ancora vortici dispersi per nutrire colonie minori, lasciando scie termiche.",
    moves: ["Radice di Fase — colpo biofase", "Ancoraggio Simbiotico — blocca la fuga", "Linfa Coerente — cura un alleato", "Germinazione Turbolenta — colpo ampio, aumenta Entropia"],
  },
];
