import { startSequencer } from "./harmonicEngine.js";
const FADE_SECONDS = 1.5;
export class AudioController {
    constructor(onWarning = console.warn) {
        this.onWarning = onWarning;
        this.context = null;
        this.current = null;
        this.revision = 0;
        this.buffers = new Map();
    }
    async enable() {
        if (!this.context)
            this.context = new AudioContext();
        await this.context.resume();
        if (this.context.state !== "running")
            throw new Error("Il browser non ha attivato l'audio.");
    }
    async play(track) {
        if (!this.context || this.context.state !== "running")
            throw new Error("Audio non attivato.");
        const context = this.context;
        const revision = ++this.revision;
        let buffer = null;
        if (track.url) {
            try {
                buffer = this.buffers.get(track.url) ?? null;
                if (!buffer) {
                    const response = await fetch(track.url);
                    if (!response.ok)
                        throw new Error(`Caricamento audio: HTTP ${response.status}`);
                    buffer = await context.decodeAudioData(await response.arrayBuffer());
                    this.buffers.set(track.url, buffer);
                }
            }
            catch (error) {
                if (revision !== this.revision)
                    return;
                this.onWarning(`Traccia ${track.title} non disponibile: uso il sequencer.`, error);
            }
        }
        if (!buffer) {
            // Keep audio unlock on the gesture, but yield before composing the sequencer.
            await new Promise(resolve => setTimeout(resolve, 0));
        }
        if (revision !== this.revision)
            return;
        const next = buffer
            ? this.startBuffer(context, buffer, track)
            : startSequencer(context, context.destination, track, FADE_SECONDS);
        this.current?.fadeOut(FADE_SECONDS);
        this.current = next;
    }
    stop() {
        this.revision++;
        this.current?.fadeOut(FADE_SECONDS);
        this.current = null;
    }
    startBuffer(context, buffer, track) {
        const bus = context.createGain();
        const source = context.createBufferSource();
        const now = context.currentTime;
        bus.gain.setValueAtTime(0, now);
        bus.gain.linearRampToValueAtTime(1, now + FADE_SECONDS);
        source.buffer = buffer;
        source.connect(bus).connect(context.destination);
        let stopped = false;
        let continuation = null;
        source.onended = () => {
            source.disconnect();
            bus.disconnect();
            if (!stopped)
                continuation = startSequencer(context, context.destination, track, FADE_SECONDS);
        };
        source.start();
        return {
            fadeOut(seconds) {
                if (stopped)
                    return;
                stopped = true;
                if (continuation) {
                    continuation.fadeOut(seconds);
                }
                else {
                    const time = context.currentTime;
                    bus.gain.cancelScheduledValues(time);
                    bus.gain.setValueAtTime(bus.gain.value, time);
                    bus.gain.linearRampToValueAtTime(0, time + seconds);
                    source.stop(time + seconds + 0.02);
                }
            },
        };
    }
}
