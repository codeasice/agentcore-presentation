import posthog from 'posthog-js';

/**
 * AnalyticsService
 * Thin PostHog wrapper. No-ops silently if VITE_POSTHOG_KEY is not set.
 */
class AnalyticsService {
    constructor() {
        this._initialized = false;
    }

    init() {
        const key = import.meta.env.VITE_POSTHOG_KEY;
        if (!key) {
            console.warn('AnalyticsService: VITE_POSTHOG_KEY not set — analytics disabled');
            return;
        }

        posthog.init(key, {
            api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com',
            capture_pageview: true,
            capture_pageleave: true,
            autocapture: false, // Phaser canvas events aren't useful for autocapture
        });

        this._initialized = true;
        console.log('AnalyticsService: PostHog initialized');
    }

    capture(event, properties = {}) {
        if (!this._initialized) return;
        try {
            posthog.capture(event, properties);
        } catch (e) {
            console.warn('AnalyticsService: capture failed', e);
        }
    }

    captureError(message, source, properties = {}) {
        this.capture('js_error', { message, source, ...properties });
    }
}

export const analyticsService = new AnalyticsService();
