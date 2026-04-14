/**
 * UIBridge — lightweight pub/sub for Phaser ↔ Preact communication.
 *
 * Both Phaser scenes and Preact components emit/subscribe through
 * the singleton at window.uiBridge so neither layer references the other.
 */
class UIBridge {
    constructor() {
        this._listeners = {};
    }

    on(event, fn) {
        (this._listeners[event] ??= []).push(fn);
        return () => this.off(event, fn);
    }

    off(event, fn) {
        const arr = this._listeners[event];
        if (arr) this._listeners[event] = arr.filter(f => f !== fn);
    }

    emit(event, data) {
        const arr = this._listeners[event];
        if (arr) arr.forEach(fn => fn(data));
    }
}

const uiBridge = new UIBridge();
window.uiBridge = uiBridge;

export { uiBridge };
