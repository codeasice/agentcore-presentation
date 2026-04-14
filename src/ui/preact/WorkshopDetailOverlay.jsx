import { useState, useEffect, useRef } from 'preact/hooks';
import { uiBridge } from '../../bridge/UIBridge';
import './styles/workshop.css';

const TABS = [
    { id: 'cli', label: 'CLI Commands' },
    { id: 'code', label: 'Code Snippet' },
    { id: 'output', label: 'Sample Output' },
    { id: 'cost', label: 'Cost' },
];

const DIFF_COLORS = {
    'Easy': '#7CFC00',
    'Medium': '#FFD700',
    'Medium-Hard': '#FFA500',
    'Hard': '#FF6347',
};

export function WorkshopDetailOverlay({ component, initialTabIndex = 0, onClose }) {
    const [activeTab, setActiveTab] = useState(TABS[initialTabIndex]?.id || 'cli');
    const overlayRef = useRef(null);

    useEffect(() => {
        const unsub = uiBridge.on('ui:workshop-tab', ({ tabIndex }) => {
            const tab = TABS[tabIndex];
            if (tab) setActiveTab(tab.id);
        });
        return unsub;
    }, []);

    useEffect(() => {
        const handler = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    const handleTabClick = (tabId, tabIndex) => {
        setActiveTab(tabId);
        uiBridge.emit('ui:workshop-tab-clicked', { tabIndex });
    };

    const handleOverlayClick = (e) => {
        if (e.target === overlayRef.current) onClose();
    };

    const dc = DIFF_COLORS[component.demoDifficulty] || '#FFD700';

    return (
        <div class="ws-overlay" ref={overlayRef} tabIndex={-1} onClick={handleOverlayClick}>
            <div class="ws-panel">
                <div class="ws-header">
                    <div>
                        <h2 class="ws-title">{component.name}</h2>
                        <span class="ws-difficulty" style={{ color: dc }}>
                            {component.demoDifficulty}
                        </span>
                        {component.localDev
                            ? <span style={{ color: '#7CFC00' }}>✓ Local Dev</span>
                            : <span style={{ color: '#aaa' }}>☁ AWS Only</span>
                        }
                    </div>
                    <button class="ws-close-btn" onClick={onClose}>✕</button>
                </div>

                <p class="ws-description">{component.description}</p>

                <div class="ws-tab-bar">
                    {TABS.map((tab, i) => (
                        <button
                            key={tab.id}
                            class={`ws-tab-btn${activeTab === tab.id ? ' active' : ''}`}
                            onClick={() => handleTabClick(tab.id, i)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div class="ws-tab-content">
                    {activeTab === 'cli' && <CliPane commands={component.cliCommands} />}
                    {activeTab === 'code' && <CodePane snippet={component.codeSnippet} />}
                    {activeTab === 'output' && <OutputPane output={component.sampleOutput} />}
                    {activeTab === 'cost' && <CostPane info={component.costInfo} />}
                </div>

                <p class="ws-hint">↑↓ Cycle through all cards and tabs • Escape to close</p>
            </div>
        </div>
    );
}

function CliPane({ commands }) {
    if (!commands || commands.length === 0) return <p class="ws-empty">No CLI commands.</p>;
    return commands.map((cmd, i) => {
        if (cmd.startsWith('#')) {
            return <div key={i} class="ws-cli-header">{cmd.replace(/^#+\s*/, '')}</div>;
        }
        if (cmd === '') return <div key={i} class="ws-cli-spacer" />;
        return <div key={i} class="ws-cli-line"><code>{cmd}</code></div>;
    });
}

function CodePane({ snippet }) {
    if (!snippet) return <p class="ws-empty">No code snippet available.</p>;

    const lines = snippet.split('\n');
    const segments = [];
    let codeLines = [];

    const flushCode = () => {
        if (!codeLines.length) return;
        while (codeLines.length && codeLines[codeLines.length - 1].trim() === '') codeLines.pop();
        if (codeLines.length) segments.push({ type: 'code', content: codeLines.join('\n') });
        codeLines = [];
    };

    for (const line of lines) {
        const trimmed = line.trimStart();
        const isComment = /^(#|\/\/)/.test(trimmed);
        const isBlank = trimmed === '';

        if (isComment) {
            flushCode();
            const text = trimmed.replace(/^#+\s?/, '').replace(/^\/\/\s?/, '');
            segments.push(text ? { type: 'header', text } : { type: 'spacer' });
        } else if (isBlank && codeLines.length === 0) {
            segments.push({ type: 'spacer' });
        } else {
            codeLines.push(line);
        }
    }
    flushCode();

    return segments.map((seg, i) => {
        if (seg.type === 'header') return <div key={i} class="ws-code-header">{seg.text}</div>;
        if (seg.type === 'spacer') return <div key={i} class="ws-code-spacer" />;
        return <pre key={i} class="ws-code-block">{seg.content}</pre>;
    });
}

function OutputPane({ output }) {
    if (!output) return <p class="ws-empty">No sample output available.</p>;
    return <pre class="ws-output-block">{output}</pre>;
}

function CostPane({ info }) {
    return (
        <div class="ws-cost-card">
            <span class="ws-cost-title">💰 Cost Info</span>
            <p class="ws-cost-text">{info || 'No cost data.'}</p>
        </div>
    );
}
