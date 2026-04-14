import { useState, useEffect, useRef } from 'preact/hooks';
import { uiBridge } from '../../bridge/UIBridge';
import './styles/world.css';

export function PolicyToast() {
    const [denials, setDenials] = useState(null);
    const [dismissing, setDismissing] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        const unsub = uiBridge.on('ui:policy-violation', (data) => {
            if (!data?.denials?.length) return;
            setDenials(data.denials);
            setDismissing(false);

            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => dismiss(), 8000);
        });
        return () => {
            unsub();
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const dismiss = () => {
        setDismissing(true);
        setTimeout(() => { setDenials(null); setDismissing(false); }, 200);
    };

    if (!denials) return null;

    return (
        <div class={`policy-toast${dismissing ? ' dismissing' : ''}`}>
            <div class="policy-header">
                <span style={{ fontSize: '20px' }}>⚠</span>
                <span class="policy-title">POLICY VIOLATION</span>
                <button class="policy-close" onClick={dismiss}>×</button>
            </div>
            {denials.map((d, i) => (
                <div key={i} class="policy-card">
                    <div class="policy-blocked">
                        <strong>Blocked:</strong>{' '}
                        <code class="policy-tool">{d.toolName}</code>
                    </div>
                    <div class="policy-reason">{d.reason || 'You can only control your own robot.'}</div>
                    {d.policy && <div class="policy-name">Policy: {d.policy}</div>}
                </div>
            ))}
        </div>
    );
}
