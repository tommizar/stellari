export class AutoMusic {
    constructor(director, onChange) {
        this.director = director;
        this.onChange = onChange;
        this.wanted = false;
        this.state = "disabled";
        this.revision = 0;
    }
    enable() {
        this.wanted = true;
        this.attempt();
    }
    disable() {
        this.wanted = false;
        this.revision++;
        this.director.disable();
        this.setState("disabled");
    }
    retryOnGesture() {
        if (this.wanted && this.state === "waiting")
            this.attempt();
    }
    setState(state, error) {
        this.state = state;
        this.onChange(state, error);
    }
    attempt() {
        const revision = ++this.revision;
        this.setState("waiting");
        // Chiamare enable subito: il browser deve vedere il gesto che sblocca l'audio.
        this.director.enable().then(() => {
            if (this.wanted && revision === this.revision)
                this.setState("playing");
        }).catch((error) => {
            if (!this.wanted || revision !== this.revision)
                return;
            if (error instanceof Error && error.name === "NotAllowedError") {
                this.setState("waiting", error);
            }
            else {
                this.director.disable();
                this.setState("error", error);
            }
        });
    }
}
