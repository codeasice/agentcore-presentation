import { useState, useEffect, useRef } from 'preact/hooks';

const POLL_INTERVAL = 10_000;
const FETCH_TIMEOUT = 3_000;

/**
 * Polls GET /health on the backend every 10s.
 * Returns { status: 'unknown' | 'connected' | 'disconnected', details: object | null }
 */
export function useBackendStatus() {
    const [status, setStatus] = useState('unknown');
    const [details, setDetails] = useState(null);
    const timerRef = useRef(null);

    useEffect(() => {
        const backendUrl = window.authService?._backendUrl || 'http://localhost:8000';

        const check = async () => {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT);
            try {
                const resp = await fetch(`${backendUrl}/health`, { signal: controller.signal });
                if (resp.ok) {
                    const data = await resp.json();
                    setStatus('connected');
                    setDetails(data);
                } else {
                    setStatus('disconnected');
                    setDetails(null);
                }
            } catch {
                setStatus('disconnected');
                setDetails(null);
            } finally {
                clearTimeout(timeout);
            }
        };

        check();
        timerRef.current = setInterval(check, POLL_INTERVAL);
        return () => clearInterval(timerRef.current);
    }, []);

    return { status, details };
}
