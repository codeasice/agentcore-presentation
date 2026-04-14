import { useState, useRef, useEffect, useCallback } from 'preact/hooks';
import { uiBridge } from '../../bridge/UIBridge';
import './styles/world.css';

function inlineFormat(text, keyPrefix = '') {
    const parts = [];
    const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g;
    let lastIndex = 0;
    let k = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index));
        }
        if (match[2]) {
            parts.push(<strong key={`${keyPrefix}b${k++}`}>{match[2]}</strong>);
        } else if (match[3]) {
            parts.push(<em key={`${keyPrefix}i${k++}`}>{match[3]}</em>);
        } else if (match[4]) {
            parts.push(<code key={`${keyPrefix}c${k++}`} class="cmd-md-code">{match[4]}</code>);
        }
        lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
    }
    return parts.length ? parts : [text];
}

function RenderMarkdown({ text }) {
    const lines = text.split('\n');
    const elements = [];
    let listItems = [];

    const flushList = (atIndex) => {
        if (listItems.length) {
            elements.push(<ul key={`ul-${atIndex}`} class="cmd-md-list">{listItems}</ul>);
            listItems = [];
        }
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const listMatch = line.match(/^[-*]\s+(.*)/);
        if (listMatch) {
            listItems.push(<li key={`li-${i}`}>{inlineFormat(listMatch[1], `${i}-`)}</li>);
        } else {
            flushList(i);
            if (line.trim() === '') {
                if (elements.length) elements.push(<br key={`br-${i}`} />);
            } else {
                elements.push(<span key={`p-${i}`}>{inlineFormat(line, `${i}-`)}</span>);
                if (i < lines.length - 1) elements.push(<br key={`brl-${i}`} />);
            }
        }
    }
    flushList(lines.length);
    return <>{elements}</>;
}

export function CommandInput({ autoFocus = false }) {
    const [value, setValue] = useState('');
    const [voiceState, setVoiceState] = useState('idle');
    const [agentResponse, setAgentResponse] = useState(null);
    const [processing, setProcessing] = useState(false);
    const inputRef = useRef(null);

    useEffect(() => {
        if (autoFocus && inputRef.current) {
            inputRef.current.focus();
        }
    }, [autoFocus]);

    useEffect(() => {
        const unsubs = [
            uiBridge.on('voice:listening-started', () => setVoiceState('listening')),
            uiBridge.on('voice:listening-stopped', () => setVoiceState('idle')),
            uiBridge.on('voice:error', () => setVoiceState('error')),
            uiBridge.on('ui:focus-command-input', () => inputRef.current?.focus()),
            uiBridge.on('ui:agent-response', ({ text, error }) => {
                setAgentResponse(text || '');
                setProcessing(false);
            }),
        ];
        return () => unsubs.forEach(fn => fn());
    }, []);

    const handleSubmit = useCallback(() => {
        const cmd = value.trim();
        if (!cmd) return;

        setProcessing(true);
        setAgentResponse(null);

        uiBridge.emit('command:typed', {
            type: 'command:typed',
            data: { command: cmd, confidence: 1.0, source: 'typed' },
            timestamp: Date.now(),
        });

        setValue('');
    }, [value]);

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSubmit();
    };

    const handleKeyDown = (e) => {
        e.stopPropagation();
    };

    const handleVoiceClick = () => {
        uiBridge.emit('voice:toggle-listening');
    };

    const voiceClass = `cmd-voice-btn${voiceState === 'listening' ? ' listening' : ''}${voiceState === 'error' ? ' error' : ''}`;

    return (
        <div class="cmd-wrapper">
            {agentResponse && (
                <div class="cmd-response"><RenderMarkdown text={agentResponse} /></div>
            )}
            {processing && !agentResponse && (
                <div class="cmd-response cmd-response--processing">Thinking...</div>
            )}
            <div class="cmd-container" id="command-input-container">
                <button class={voiceClass} onClick={handleVoiceClick} title="Voice input">
                    🎤
                </button>
                <input
                    ref={inputRef}
                    class="cmd-input"
                    id="command-input-field"
                    type="text"
                    placeholder="Type command or press voice button..."
                    value={value}
                    onInput={(e) => setValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    onKeyDown={handleKeyDown}
                />
                <button class="cmd-btn" onClick={handleSubmit}>Send</button>
            </div>
        </div>
    );
}
