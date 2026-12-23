export const PLAYLIST = [
    { id: "calm", title: "Orbita di Urania", mood: "calm", bpm: 80, bars: 60, tonic: 57 },
    { id: "exploratory", title: "Orizzonti Quantici", mood: "exploratory", bpm: 96, bars: 72, tonic: 60 },
    { id: "aggressive", title: "Convergenza", mood: "aggressive", bpm: 112, bars: 84, tonic: 50 },
    { id: "fast", title: "Entropia", mood: "fast", bpm: 128, bars: 96, tonic: 55 },
    { id: "psy_trance", title: "Transito Psichedelico", mood: "psy_trance", bpm: 140, bars: 105, tonic: 52 },
    { id: "nebula", title: "Nebulosa Lenta", mood: "nebula", bpm: 84, bars: 63, tonic: 53 },
    { id: "crystalline", title: "Risonanza di Cristallo", mood: "crystalline", bpm: 88, bars: 66, tonic: 64 },
    { id: "noctis", title: "Ombre di Noctis", mood: "noctis", bpm: 76, bars: 57, tonic: 48 },
    { id: "discovery", title: "Segnali Lontani", mood: "discovery", bpm: 100, bars: 75, tonic: 62 },
    { id: "orbit", title: "Anelli Orbitali", mood: "orbit", bpm: 104, bars: 78, tonic: 59 },
];
export const CONTEXT_MOOD = {
    space: "calm",
    planet: "calm",
    orbit: "calm",
    multiverse: "exploratory",
    wormhole: "exploratory",
    battle: "aggressive",
    chase: "fast",
    "high-entropy": "fast",
};
export function trackForMood(mood) {
    const track = PLAYLIST.find(item => item.mood === mood);
    if (!track)
        throw new Error(`Mood audio sconosciuto: ${mood}`);
    return track;
}
export class AudioDirector {
    constructor(player, initialContext) {
        this.player = player;
        this.override = null;
        this.enabled = false;
        this.requested = null;
        this.revision = 0;
        this.context = initialContext;
    }
    get mood() {
        return this.override ?? CONTEXT_MOOD[this.context];
    }
    async enable() {
        const revision = ++this.revision;
        await this.player.enable();
        if (revision !== this.revision)
            return;
        this.enabled = true;
        await this.sync();
    }
    disable() {
        this.revision++;
        this.enabled = false;
        this.requested = null;
        this.player.stop();
    }
    async setContext(context) {
        this.context = context;
        await this.sync();
    }
    async setOverride(mood) {
        this.override = mood;
        await this.sync();
    }
    async sync() {
        const mood = this.mood;
        if (!this.enabled || this.requested === mood)
            return;
        this.requested = mood;
        try {
            await this.player.play(trackForMood(mood));
        }
        catch (error) {
            if (this.requested === mood)
                this.requested = null;
            throw error;
        }
    }
}
