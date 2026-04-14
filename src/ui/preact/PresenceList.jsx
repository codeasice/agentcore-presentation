import { useState, useEffect, useCallback } from 'preact/hooks';
import { uiBridge } from '../../bridge/UIBridge';

export function PresenceList() {
    const [users, setUsers] = useState([]);
    const [positions, setPositions] = useState({});

    useEffect(() => {
        const unsubPresence = uiBridge.on('ui:presence-update', (data) => {
            setUsers(data?.users || []);
            if (data?.positions) {
                setPositions(prev => ({ ...prev, ...data.positions }));
            }
        });
        const unsubPos = uiBridge.on('ui:robot-position', (data) => {
            if (data?.userId) {
                setPositions(prev => ({
                    ...prev,
                    [data.userId]: { x: data.x, y: data.y },
                }));
            }
        });
        return () => { unsubPresence(); unsubPos(); };
    }, []);

    if (users.length === 0) return null;

    const localUser = window.authService?.getUser?.();
    const localId = localUser?.sub || localUser?.email || localUser?.name || 'local';

    return (
        <div class="presence-list">
            <div class="presence-header">Connected Robots</div>
            {users.map((entry) => {
                const uid = typeof entry === 'string' ? entry : entry.userId;
                const name = typeof entry === 'string' ? null : entry.displayName;
                const isLocal = uid === localId;
                const display = isLocal ? 'You' : (name || uid.substring(0, 12));
                const pos = positions[uid];
                return (
                    <div key={uid} class={`presence-user${isLocal ? ' presence-local' : ''}`}>
                        <span class="presence-dot" />
                        <span class="presence-name">{display}</span>
                        {pos && (
                            <span class="presence-loc" title={`x: ${pos.x}  y: ${pos.y}`}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                     stroke="currentColor" stroke-width="2" stroke-linecap="round"
                                     stroke-linejoin="round">
                                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                                    <circle cx="12" cy="9" r="2.5" />
                                </svg>
                            </span>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
