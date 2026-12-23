const READINGS = {
  planet: ["La superficie presenta firme mineralogiche e atmosferiche misurabili.", "Da qui un mondo sembra piccolo. Da vicino, non finisce più.", "Sembra accogliente. Speriamo che non provi a mangiare gli stivali."],
  nebula: ["Gas rarefatto e polveri ionizzate diffondono la radiazione stellare.", "Una nube può nascondere una nascita senza promettere un futuro.", "Una nuvola cosmica: tutta scena e niente parcheggio."],
  station: ["Il segnale di navigazione della stazione è stabile.", "Una voce nello spazio vale quanto una coordinata affidabile.", "Risponde qualcuno: speriamo non voglia venderci un'assicurazione."],
  anomaly: ["Il gradiente di fase supera il rumore di fondo locale.", "Uno scarto nella misura è un invito a osservare meglio.", "Le letture fanno i capricci. Ottimo momento per non toccare niente."],
  echo: ["Il segnale residuo contiene una sequenza coerente ma incompleta.", "Un'eco conserva la distanza, non chi l'ha percorsa.", "Qualcuno ha lasciato la radio accesa nel vuoto. Complimenti."],
  field: ["Il campo mostra fluttuazioni entropiche periodiche.", "Un confine invisibile può comunque cambiare la rotta.", "La telemetria balla. Stavolta non è colpa del pilota."],
  wormhole: ["Il varco è stabile: attraversamento disponibile senza moduli.", "Una distanza può diventare una soglia.", "Scorciatoia cosmica. Nessuno garantisce il panorama."],
  "black-hole": ["La curvatura attira la navicella; l'iniettore può annullarne tre livelli.", "Anche un pozzo gravitazionale ha un margine da cui tornare.", "Quel buco ha fame. Non mettiamogli la navicella nel piatto."],
};

export function spaceReading(object, preference = "full-spectrum") {
  const reading = READINGS[object.kind];
  if (!reading) throw new Error(`Lettura scanner sconosciuta: ${object.kind}`);
  return {
    tag: object.kind === "echo" ? "ECHO" : "SCAN",
    pages: [`${object.name}: ${preference === "sci-fi-philosophical" ? reading[1] : reading[2]}`, reading[0]],
  };
}
