/**
 * PracticeNarrationProvider — Fetches narration text from the practice-tool
 * backend so the .md files are the single source of truth for spoken script.
 *
 * Falls back to reading the raw .md files from the frontend's static assets
 * when the backend API is unavailable (e.g. deployed without the backend).
 *
 * Usage:
 *   const provider = window.practiceNarrationProvider;
 *   const text = await provider.getStepScript('VisionScene', 3);
 */

const SCENE_KEY_TO_PRACTICE = {
    OpeningScene:           '01-opening',
    AboutScene:             '02-about',
    AgentPrimerScene:       '03-agent-primer',
    VisionScene:            '04-vision',
    AgentCoreOverviewScene: '05-agentcore-overview',
    WorkshopScene:          '06-workshop',
    WorldScene:             '07-world',
    ConclusionScene:        '08-conclusion',
};

export { SCENE_KEY_TO_PRACTICE };

export class PracticeNarrationProvider {
    constructor(backendUrl = 'http://localhost:8000') {
        this._backendUrl = backendUrl.replace(/\/+$/, '');
        this._cache = {};
        this._inflight = {};
    }

    practiceIdFor(sceneKey) {
        return SCENE_KEY_TO_PRACTICE[sceneKey] || null;
    }

    async fetchScene(sceneKey) {
        const practiceId = this.practiceIdFor(sceneKey);
        if (!practiceId) return null;

        if (this._cache[practiceId]) return this._cache[practiceId];

        if (this._inflight[practiceId]) return this._inflight[practiceId];

        this._inflight[practiceId] = this._doFetch(practiceId);
        try {
            const data = await this._inflight[practiceId];
            return data;
        } finally {
            delete this._inflight[practiceId];
        }
    }

    async getStepScript(sceneKey, stepIndex) {
        const scene = await this.fetchScene(sceneKey);
        return scene?.steps?.[stepIndex]?.script || null;
    }

    async getStepScriptById(sceneKey, stepId) {
        const scene = await this.fetchScene(sceneKey);
        if (!scene?.steps) return null;
        const step = scene.steps.find(s => s.id === stepId);
        return step?.script || null;
    }

    invalidate(sceneKey) {
        if (sceneKey) {
            const practiceId = this.practiceIdFor(sceneKey);
            if (practiceId) delete this._cache[practiceId];
        } else {
            this._cache = {};
        }
    }

    async _doFetch(practiceId) {
        // Try static .md file first (works both locally via Vite and deployed)
        try {
            const resp = await fetch(
                `./practice-tool/scenes/${encodeURIComponent(practiceId)}.md`,
                { signal: AbortSignal.timeout(4000) }
            );
            if (resp.ok) {
                const md = await resp.text();
                if (md && md.startsWith('#')) {
                    const data = parseSceneMd(md);
                    if (data?.steps?.length) {
                        this._cache[practiceId] = data;
                        return data;
                    }
                }
            }
        } catch { /* fall through to backend API */ }

        // Fallback: try backend API (has write support, richer data)
        try {
            const resp = await fetch(
                `${this._backendUrl}/practice/scenes/${encodeURIComponent(practiceId)}`,
                { signal: AbortSignal.timeout(4000) }
            );
            if (!resp.ok) return null;
            const data = await resp.json();
            if (data?.steps?.length) {
                this._cache[practiceId] = data;
                return data;
            }
            return null;
        } catch (err) {
            console.warn(`PracticeNarrationProvider: failed to fetch ${practiceId}:`, err.message);
            return null;
        }
    }
}

/**
 * Client-side markdown parser matching backend's PracticeService.parse_scene_md.
 */
function parseSceneMd(content) {
    const lines = content.split('\n');
    const data = { title: '', duration: '', sceneNotes: '', steps: [] };
    let currentStep = null;
    let section = null;
    let recordingBuf = null;
    let buf = [];

    function flushSection() {
        const text = buf.join('\n').trim();
        if (currentStep === null) {
            if (section === 'sceneNotes') data.sceneNotes = text;
        } else {
            if (section === 'script') currentStep.script = text;
            else if (section === 'directions') currentStep.stageDirections = text;
            else if (section === 'notes') currentStep.notes = text;
            else if (section === 'recordings' && recordingBuf) {
                recordingBuf.transcript = text;
                if (text) currentStep.recordings.push(recordingBuf);
                recordingBuf = null;
            }
        }
        buf = [];
    }

    for (const rawLine of lines) {
        const line = rawLine.replace(/\r$/, '');

        if (line.startsWith('# ') && !line.startsWith('## ')) {
            data.title = line.slice(2).trim();
            continue;
        }

        const durMatch = line.match(/^>\s*Duration:\s*(.+)/);
        if (durMatch) {
            data.duration = durMatch[1].trim();
            continue;
        }

        if (line.startsWith('## ')) {
            flushSection();
            const heading = line.slice(3).trim();
            if (heading.toLowerCase() === 'scene notes') {
                section = 'sceneNotes';
                currentStep = null;
            } else {
                const parts = heading.split(' — ', 2);
                const stepId = parts[0].trim();
                const stepLabel = parts.length > 1 ? parts[1].trim() : stepId;
                currentStep = {
                    id: stepId,
                    label: stepLabel,
                    script: '',
                    stageDirections: '',
                    notes: '',
                    recordings: [],
                };
                data.steps.push(currentStep);
                section = null;
            }
            buf = [];
            continue;
        }

        if (line.startsWith('### ') && currentStep !== null) {
            flushSection();
            const h = line.slice(4).trim().toLowerCase();
            if (h === 'script') section = 'script';
            else if (h === 'stage directions' || h === 'stagedirections') section = 'directions';
            else if (h === 'notes') section = 'notes';
            else if (h === 'recordings') section = 'recordings';
            else section = null;
            buf = [];
            continue;
        }

        if (line.startsWith('#### ') && section === 'recordings' && currentStep !== null) {
            if (recordingBuf) {
                const text = buf.join('\n').trim();
                recordingBuf.transcript = text;
                if (text) currentStep.recordings.push(recordingBuf);
            }
            recordingBuf = { timestamp: line.slice(5).trim(), transcript: '' };
            buf = [];
            continue;
        }

        if (/^---+\s*$/.test(line)) continue;

        buf.push(line);
    }

    flushSection();
    return data;
}
