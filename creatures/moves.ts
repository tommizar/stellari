import type { CreatureMove, CreatureType } from "./types.js";

type MoveSet = readonly [CreatureMove, CreatureMove, CreatureMove, CreatureMove];

export const MOVE_SETS: Readonly<Record<CreatureType, MoveSet>> = {
  Quantum: [
    { name: "Scintilla di fase", damage: 12, energyCost: 4, type: "Quantum", effect: "Disturba la coerenza del bersaglio." },
    { name: "Passo probabilistico", damage: 18, energyCost: 7, type: "Quantum", effect: "Lascia una traccia di fase instabile." },
    { name: "Nodo sovrapposto", damage: 25, energyCost: 11, type: "Quantum", effect: "Interferisce con il campo avversario." },
    { name: "Collasso mirato", damage: 34, energyCost: 16, type: "Quantum", effect: "Concentra la fluttuazione in un punto." },
  ],
  Entropy: [
    { name: "Polvere di decadimento", damage: 12, energyCost: 4, type: "Entropy", effect: "Deposita particelle disordinate." },
    { name: "Fessura entropica", damage: 19, energyCost: 7, type: "Entropy", effect: "Indebolisce la struttura superficiale." },
    { name: "Marea di scarto", damage: 26, energyCost: 11, type: "Entropy", effect: "Satura il campo circostante di residui." },
    { name: "Disgregazione", damage: 33, energyCost: 16, type: "Entropy", effect: "Accelera il decadimento della materia." },
  ],
  Gravity: [
    { name: "Urto gravitico", damage: 13, energyCost: 4, type: "Gravity", effect: "Sposta il baricentro del bersaglio." },
    { name: "Orbita stretta", damage: 18, energyCost: 7, type: "Gravity", effect: "Attira il bersaglio verso il punto d'impatto." },
    { name: "Pozzo locale", damage: 25, energyCost: 11, type: "Gravity", effect: "Piega le traiettorie attorno al bersaglio." },
    { name: "Massa critica", damage: 35, energyCost: 16, type: "Gravity", effect: "Comprime per un istante lo spazio locale." },
  ],
  "Bio-Field": [
    { name: "Spora sensibile", damage: 11, energyCost: 4, type: "Bio-Field", effect: "Rilascia spore reattive al contatto." },
    { name: "Viticcio di campo", damage: 18, energyCost: 7, type: "Bio-Field", effect: "Avvolge il bersaglio in filamenti biologici." },
    { name: "Impulso simbiotico", damage: 24, energyCost: 11, type: "Bio-Field", effect: "Trasferisce energia attraverso il bio-campo." },
    { name: "Fioritura difensiva", damage: 32, energyCost: 16, type: "Bio-Field", effect: "Diffonde una barriera di cellule attive." },
  ],
  Thermal: [
    { name: "Scaglia termica", damage: 13, energyCost: 4, type: "Thermal", effect: "Scalda la superficie colpita." },
    { name: "Soffio di brina", damage: 18, energyCost: 7, type: "Thermal", effect: "Sottrae calore al campo vicino." },
    { name: "Gradiente vivo", damage: 26, energyCost: 11, type: "Thermal", effect: "Crea uno sbalzo termico localizzato." },
    { name: "Corona di plasma", damage: 35, energyCost: 16, type: "Thermal", effect: "Avvolge il bersaglio in plasma rarefatto." },
  ],
  Harmonic: [
    { name: "Nota d'urto", damage: 11, energyCost: 4, type: "Harmonic", effect: "Trasmette una vibrazione breve." },
    { name: "Accordo di risonanza", damage: 18, energyCost: 7, type: "Harmonic", effect: "Amplifica le oscillazioni vicine." },
    { name: "Contrappunto", damage: 24, energyCost: 11, type: "Harmonic", effect: "Interferisce con la frequenza avversaria." },
    { name: "Coro frattale", damage: 32, energyCost: 16, type: "Harmonic", effect: "Sovrappone armoniche su più scale." },
  ],
  Void: [
    { name: "Scheggia d'ombra", damage: 12, energyCost: 4, type: "Void", effect: "Assorbe una parte della luce incidente." },
    { name: "Velo di assenza", damage: 18, energyCost: 7, type: "Void", effect: "Oscura temporaneamente il campo locale." },
    { name: "Eco del vuoto", damage: 25, energyCost: 11, type: "Void", effect: "Sottrae energia alla regione colpita." },
    { name: "Soglia silente", damage: 34, energyCost: 16, type: "Void", effect: "Apre una breve discontinuità di campo." },
  ],
  Spectral: [
    { name: "Lama di spettro", damage: 12, energyCost: 4, type: "Spectral", effect: "Devia la luce in un fascio sottile." },
    { name: "Riflesso cangiante", damage: 18, energyCost: 7, type: "Spectral", effect: "Altera lo spettro osservabile." },
    { name: "Prisma dispersivo", damage: 25, energyCost: 11, type: "Spectral", effect: "Divide l'impulso in frequenze distinte." },
    { name: "Aurora inversa", damage: 33, energyCost: 16, type: "Spectral", effect: "Rovescia il gradiente di radiazione locale." },
  ],
};
