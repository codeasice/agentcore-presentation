import { useEffect, useRef } from 'preact/hooks';
import './styles/workshop.css';

export function WorkshopArchitectureOverlay({ onClose }) {
    const overlayRef = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    const handleOverlayClick = (e) => {
        if (e.target === overlayRef.current) onClose();
    };

    return (
        <div class="ws-overlay" ref={overlayRef} tabIndex={-1} onClick={handleOverlayClick}>
            <div class="ws-arch-panel">
                <div class="ws-arch-header">
                    <h2 class="ws-title">Architecture Overview</h2>
                    <button class="ws-close-btn" onClick={onClose}>✕</button>
                </div>
                <div class="ws-arch-body">
                    <img
                        class="ws-arch-image"
                        src="assets/scenes/6-workshop/world-architecture.png"
                        alt="AgentCore Demo Architecture"
                    />
                </div>
                <p class="ws-hint">↓ or Space to continue • Escape to close</p>
            </div>
        </div>
    );
}
