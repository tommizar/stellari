export type Mood = "calm" | "exploratory" | "aggressive" | "fast";
export type GameContext = "space" | "planet" | "orbit" | "multiverse" | "wormhole" | "battle" | "chase" | "high-entropy";

export interface Track {
  id: Mood;
  title: string;
  mood: Mood;
  bpm: number;
  bars: number;
  tonic: number;
  url?: string;
}

export const PLAYLIST: readonly Track[] = [
  { id: "calm", title: "Orbita di Urania", mood: "calm", bpm: 80, bars: 60, tonic: 57 },
  { id: "exploratory", title: "Orizzonti Quantici", mood: "exploratory", bpm: 96, bars: 72, tonic: 60 },
  { id: "aggressive", title: "Convergenza", mood: "aggressive", bpm: 112, bars: 84, tonic: 50 },
  { id: "fast", title: "Entropia", mood: "fast", bpm: 128, bars: 96, tonic: 55 },
];

export const CONTEXT_MOOD: Record<GameContext, Mood> = {
  space: "calm",
  planet: "calm",
  orbit: "calm",
  multiverse: "exploratory",
  wormhole: "exploratory",
  battle: "aggressive",
  chase: "fast",
  "high-entropy": "fast",
};

export function trackForMood(mood: Mood): Track {
  const track = PLAYLIST.find(item => item.mood === mood);
  if (!track) throw new Error(`Mood audio sconosciuto: ${mood}`);
  return track;
}

export interface AudioPlayer {
  enable(): Promise<void>;
  play(track: Track): Promise<void>;
  stop(): void;
}

export class AudioDirector {
  private context: GameContext;
  private override: Mood | null = null;
  private enabled = false;
  private requested: Mood | null = null;
  private revision = 0;

  constructor(private player: AudioPlayer, initialContext: GameContext) {
    this.context = initialContext;
  }

  get mood(): Mood {
    return this.override ?? CONTEXT_MOOD[this.context];
  }

  async enable(): Promise<void> {
    const revision = ++this.revision;
    await this.player.enable();
    if (revision !== this.revision) return;
    this.enabled = true;
    await this.sync();
  }

  disable(): void {
    this.revision++;
    this.enabled = false;
    this.requested = null;
    this.player.stop();
  }

  async setContext(context: GameContext): Promise<void> {
    this.context = context;
    await this.sync();
  }

  async setOverride(mood: Mood | null): Promise<void> {
    this.override = mood;
    await this.sync();
  }

  private async sync(): Promise<void> {
    const mood = this.mood;
    if (!this.enabled || this.requested === mood) return;
    this.requested = mood;
    try {
      await this.player.play(trackForMood(mood));
    } catch (error) {
      if (this.requested === mood) this.requested = null;
      throw error;
    }
  }
}
