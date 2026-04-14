/**
 * NarrationService — Optional TTS narration for presentation practice and web playback.
 *
 * OFF by default. Enable via:
 *   - URL param:  ?narrate=true
 *   - Keyboard:   N key toggles on/off at any time
 *   - API:        window.narrationService.toggle()
 *
 * Uses the Web Speech API (window.speechSynthesis) directly to stay
 * decoupled from VoiceIOService, which handles agent-driven TTS.
 */
export class NarrationService {
    constructor() {
        this._enabled = false;
        this._autoAdvance = false;
        this._synthesis = window.speechSynthesis || null;
        this._utterance = null;
        this._speaking = false;
        this._resolveSpeak = null;

        // TTS options (overridable per-call or globally)
        this.defaults = {
            rate: 1.0,
            pitch: 1.0,
            volume: 1.0,
            voice: null   // null = browser default
        };

        // Check URL param
        try {
            const params = new URLSearchParams(window.location.search);
            if (params.get('narrate') === 'true') {
                this._enabled = true;
            }
        } catch (_) { /* SSR or restricted context */ }

        // Global keyboard toggle (N key)
        this._keyHandler = (e) => {
            if (e.key === 'n' || e.key === 'N') {
                const active = document.activeElement;
                const isTyping = active && (
                    active.tagName === 'INPUT' ||
                    active.tagName === 'TEXTAREA' ||
                    active.isContentEditable
                );
                if (isTyping) return;
                this.toggle();
            }
        };
        window.addEventListener('keydown', this._keyHandler);

        if (!this._synthesis) {
            console.warn('NarrationService: Web Speech API not available');
        }
        console.log(`NarrationService: initialized (enabled=${this._enabled})`);
    }

    get enabled() { return this._enabled && !!this._synthesis; }
    get autoAdvance() { return this._autoAdvance; }

    /** Toggle narration on/off. Returns the new state. */
    toggle() {
        this._enabled = !this._enabled;
        console.log(`NarrationService: narration ${this._enabled ? 'ON' : 'OFF'}`);
        if (!this._enabled) this.stop();
        return this._enabled;
    }

    /** Toggle auto-advance on/off. Returns the new state. */
    toggleAutoAdvance() {
        this._autoAdvance = !this._autoAdvance;
        console.log(`NarrationService: auto-advance ${this._autoAdvance ? 'ON' : 'OFF'}`);
        return this._autoAdvance;
    }

    /**
     * Speak text. Resolves when speech finishes (or immediately if disabled).
     * Cancels any in-progress utterance before starting.
     *
     * @param {string} text
     * @param {Object} [options] - { rate, pitch, volume, voice }
     * @returns {Promise<void>}
     */
    speak(text, options = {}) {
        if (!this.enabled || !text) return Promise.resolve(false);

        this.stop();

        return new Promise((resolve) => {
            this._wasStopped = false;
            this._resolveSpeak = resolve;

            const utt = new SpeechSynthesisUtterance(text);
            utt.rate  = options.rate  ?? this.defaults.rate;
            utt.pitch = options.pitch ?? this.defaults.pitch;
            utt.volume = options.volume ?? this.defaults.volume;

            const voiceName = options.voice ?? this.defaults.voice;
            if (voiceName) {
                const match = this._synthesis.getVoices().find(v => v.name === voiceName);
                if (match) utt.voice = match;
            }

            utt.onend = () => this._onSpeechDone();
            utt.onerror = () => this._onSpeechDone();

            this._utterance = utt;
            this._speaking = true;
            this._synthesis.speak(utt);

            console.log(`NarrationService: speaking "${text.substring(0, 60)}…"`);
        });
    }

    /** Whether narration audio is currently playing. */
    get isSpeaking() { return this._speaking; }

    /** Cancel any in-progress speech. */
    stop() {
        this._wasStopped = true;
        if (this._synthesis) this._synthesis.cancel();
        this._onSpeechDone();
    }

    /** Clean up event listeners. */
    destroy() {
        this.stop();
        window.removeEventListener('keydown', this._keyHandler);
        this._synthesis = null;
    }

    // --- internals ---

    _onSpeechDone() {
        this._speaking = false;
        this._utterance = null;
        if (this._resolveSpeak) {
            const resolve = this._resolveSpeak;
            this._resolveSpeak = null;
            resolve(!this._wasStopped); // true = completed naturally, false = cancelled
        }
    }
}
