import { useState, useEffect, useRef } from 'preact/hooks';
import { uiBridge } from '../../bridge/UIBridge';
import { useBackendStatus } from './useBackendStatus';
import './styles/settings.css';

const DEFAULT_STATE = {
    sound: true,
    fps: false,
    letterbox: false,
    narration: false,
    autoAdvance: false,
    syncBroadcast: false,
    showUrl: false,
};

export function SettingsMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const [settings, setSettings] = useState(DEFAULT_STATE);
    const [userEmail, setUserEmail] = useState(null);
    const panelRef = useRef(null);
    const { status: backendStatus, details: backendDetails } = useBackendStatus();

    useEffect(() => {
        const check = () => {
            const user = window.authService?.getUser?.();
            setUserEmail(user?.email || user?.name || null);
        };
        check();
        const id = setInterval(check, 2000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        const unsub = uiBridge.on('settings:state', (data) => {
            setSettings(s => ({ ...s, ...data }));
        });
        return () => unsub();
    }, []);

    // Close panel on outside click
    useEffect(() => {
        if (!isOpen) return;
        const handler = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [isOpen]);

    const emit = (event) => uiBridge.emit(event);

    const Row = ({ label, settingKey, actionEvent }) => (
        <div class="settings-row">
            <span class="settings-label">{label}</span>
            <button
                class={`settings-toggle ${settings[settingKey] ? 'on' : 'off'}`}
                onClick={() => emit(actionEvent)}
            >
                {settings[settingKey] ? 'ON' : 'OFF'}
            </button>
        </div>
    );

    return (
        <div class="settings-menu" ref={panelRef}>
            {backendStatus !== 'unknown' && (
                <span class={`settings-status-dot ${backendStatus}`} />
            )}
            {userEmail && <span class="settings-user-label">{userEmail}</span>}
            <button class="settings-trigger" onClick={() => setIsOpen(o => !o)} title="Settings">
                ⚙
            </button>

            {isOpen && (
                <div class="settings-panel">
                    <div class={`settings-row settings-backend-row ${backendStatus}`}>
                        <span class="settings-label">Backend:</span>
                        <span class={`settings-backend-value ${backendStatus}`}>
                            {backendStatus === 'connected'
                                ? (backendDetails?.mock_mode ? 'MOCK' : 'LIVE')
                                : backendStatus === 'disconnected' ? 'OFFLINE' : '...'}
                        </span>
                    </div>
                    <Row label="Sound:"        settingKey="sound"       actionEvent="settings:sound" />
                    <Row label="FPS Display:"  settingKey="fps"         actionEvent="settings:fps" />
                    <Row label="Letterbox:"    settingKey="letterbox"   actionEvent="settings:letterbox" />
                    <Row label="Narration:"    settingKey="narration"   actionEvent="settings:narration" />
                    <Row label="Auto-Advance:" settingKey="autoAdvance" actionEvent="settings:auto-advance" />
                    <Row label="Sync Broadcast:" settingKey="syncBroadcast" actionEvent="settings:sync-broadcast" />
                    <Row label="Show URL:"      settingKey="showUrl"        actionEvent="settings:show-url" />
                    <div class="settings-row">
                        <span class="settings-label">Scene Picker:</span>
                        <button
                            class="settings-toggle action"
                            onClick={() => { emit('settings:scene-picker'); setIsOpen(false); }}
                        >
                            OPEN
                        </button>
                    </div>
                    {window.authService?.isAuthenticated() && (
                        <div class="settings-row settings-logout-row">
                            <span class="settings-label">
                                {window.authService.getUser()?.email || window.authService.getUser()?.name || 'Signed in'}
                            </span>
                            <button
                                class="settings-toggle settings-logout"
                                onClick={() => { setIsOpen(false); window.authService.logout(); window.location.reload(); }}
                            >
                                LOGOUT
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
