import { useState, useEffect } from 'preact/hooks';
import { uiBridge } from '../../bridge/UIBridge';
import { WorkshopDetailOverlay } from './WorkshopDetailOverlay';
import { WorkshopArchitectureOverlay } from './WorkshopArchitectureOverlay';
import { CommandInput } from './CommandInput';

import { PolicyToast } from './PolicyToast';
import { PresenceList } from './PresenceList';
import { SettingsMenu } from './SettingsMenu';
import { NavMenu } from './NavMenu';
import { UrlBanner } from './UrlBanner';
import { ImageOverlay } from './ImageOverlay';

export function UIShell() {
    const [activeScene, setActiveScene] = useState(null);
    const [worldReady, setWorldReady] = useState(false);
    const [workshopState, setWorkshopState] = useState(null);
    const [showArchitecture, setShowArchitecture] = useState(false);

    useEffect(() => {
        const unsubs = [
            uiBridge.on('ui:scene-changed', ({ sceneKey }) => {
                setActiveScene(sceneKey);
                setWorkshopState(null);
                setShowArchitecture(false);
                if (sceneKey !== 'WorldScene') setWorldReady(false);
            }),
            uiBridge.on('ui:world-ready', () => {
                setWorldReady(true);
            }),
            uiBridge.on('ui:workshop-expand', ({ component, index, tabIndex }) => {
                setWorkshopState({
                    component,
                    cardIndex: index,
                    tabIndex: tabIndex ?? 0,
                });
            }),
            uiBridge.on('ui:workshop-collapse', () => {
                setWorkshopState(null);
            }),
            uiBridge.on('ui:workshop-architecture-show', () => {
                setShowArchitecture(true);
            }),
            uiBridge.on('ui:workshop-architecture-hide', () => {
                setShowArchitecture(false);
            }),
        ];
        return () => unsubs.forEach(fn => fn());
    }, []);

    const isWorkshop = activeScene === 'WorkshopScene';
    const showWorldUI = activeScene === 'WorldScene' && worldReady;

    return (
        <>
            {isWorkshop && showArchitecture && (
                <WorkshopArchitectureOverlay
                    onClose={() => {
                        setShowArchitecture(false);
                        uiBridge.emit('ui:workshop-architecture-closed');
                    }}
                />
            )}

            {isWorkshop && workshopState && (
                <WorkshopDetailOverlay
                    key={workshopState.cardIndex}
                    component={workshopState.component}
                    initialTabIndex={workshopState.tabIndex}
                    onClose={() => {
                        setWorkshopState(null);
                        uiBridge.emit('ui:workshop-closed');
                    }}
                />
            )}

            {showWorldUI && (
                <>
                    <CommandInput autoFocus={true} />
                    <PresenceList />
                </>
            )}

            <PolicyToast />
            <UrlBanner />
            <SettingsMenu />
            <NavMenu />
            <ImageOverlay />
        </>
    );
}
