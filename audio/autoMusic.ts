import type { AudioDirector } from "./playlist.js";

export type AutoMusicState = "waiting" | "playing" | "disabled" | "error";

export class AutoMusic {
  private wanted = false;
  private state: AutoMusicState = "disabled";
  private revision = 0;

  constructor(
    private readonly director: Pick<AudioDirector, "enable" | "disable">,
    private readonly onChange: (state: AutoMusicState, error?: unknown) => void,
  ) {}

  enable(): void {
    this.wanted = true;
    this.attempt();
  }

  disable(): void {
    this.wanted = false;
    this.revision++;
    this.director.disable();
    this.setState("disabled");
  }

  retryOnGesture(): void {
    if (this.wanted && this.state === "waiting") this.attempt();
  }

  private setState(state: AutoMusicState, error?: unknown): void {
    this.state = state;
    this.onChange(state, error);
  }

  private attempt(): void {
    const revision = ++this.revision;
    this.setState("waiting");
    // Chiamare enable subito: il browser deve vedere il gesto che sblocca l'audio.
    this.director.enable().then(() => {
      if (this.wanted && revision === this.revision) this.setState("playing");
    }).catch((error: unknown) => {
      if (!this.wanted || revision !== this.revision) return;
      if (error instanceof Error && error.name === "NotAllowedError") {
        this.setState("waiting", error);
      } else {
        this.director.disable();
        this.setState("error", error);
      }
    });
  }
}
