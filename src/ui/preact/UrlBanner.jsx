import { useState, useEffect } from 'preact/hooks';
import { uiBridge } from '../../bridge/UIBridge';

export function UrlBanner() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const unsub = uiBridge.on('ui:show-url', ({ visible: v }) => setVisible(v));
        return () => unsub();
    }, []);

    if (!visible) return null;

    const url = window.location.origin;

    return (
        <div class="url-banner">
            <span class="url-banner-text">{url}</span>
        </div>
    );
}
