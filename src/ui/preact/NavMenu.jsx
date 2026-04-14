import { useState, useEffect } from 'preact/hooks';
import { uiBridge } from '../../bridge/UIBridge';
import './styles/nav.css';

function getNavState(sceneKey) {
    const sm = window.sceneManager;
    if (!sm) return { index: 0, total: 0, canBack: false, canForward: false };
    const key = sceneKey ?? sm.getCurrentScene?.()?.scene?.key ?? '';
    const index = sm.sceneOrder.indexOf(key);
    const total = sm.sceneOrder.length - 1;
    return {
        index,
        total,
        canBack: index > 0,
        canForward: index >= 0 && index < total,
    };
}

export function NavMenu() {
    const [nav, setNav] = useState(() => getNavState(null));
    const [transitioning, setTransitioning] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const unsub = uiBridge.on('ui:scene-changed', ({ sceneKey }) => {
            setNav(getNavState(sceneKey));
            setTransitioning(false);
        });
        return () => unsub();
    }, []);

    const goBack = () => {
        if (transitioning || !nav.canBack) return;
        const ok = window.sceneManager?.previousScene();
        if (ok) setTransitioning(true);
    };

    const goForward = () => {
        if (transitioning || !nav.canForward) return;
        const ok = window.sceneManager?.nextScene();
        if (ok) setTransitioning(true);
    };

    const label = nav.index >= 0 ? `${nav.index}/${nav.total}` : '–';

    return (
        <div
            class="nav-menu"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            <div class={`nav-panel${open ? ' open' : ''}`}>
                <button
                    class={`nav-arrow${!nav.canBack || transitioning ? ' disabled' : ''}`}
                    onClick={goBack}
                    title="Previous scene"
                >◀</button>
                <span class="nav-counter">{label}</span>
                <button
                    class={`nav-arrow${!nav.canForward || transitioning ? ' disabled' : ''}`}
                    onClick={goForward}
                    title="Next scene"
                >▶</button>
            </div>
            <div class={`nav-indicator${open ? ' hidden' : ''}`} />
        </div>
    );
}
