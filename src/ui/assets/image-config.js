/**
 * Image Configuration for Overlay UI Components
 *
 * Centralized configuration for AI-generated background images.
 * Components will use these paths, with graceful fallback if images don't exist.
 */

export const ImageConfig = {
    // Base path for UI assets
    basePath: 'assets/ui/',

    // Cache for image existence checks (prevents repeated HEAD requests)
    _imageCache: new Map(), // path -> { exists: boolean, promise: Promise }

    // Hardware panel backgrounds
    hardwarePanels: {
        standard: {
            base: 'hardware-panel-standard.png',
            retina: 'hardware-panel-standard@2x.png'
        },
        large: {
            base: 'hardware-panel-large.png',
            retina: 'hardware-panel-large@2x.png'
        },
        small: {
            base: 'hardware-panel-small.png',
            retina: 'hardware-panel-small@2x.png'
        }
    },

    // CRT monitor backgrounds
    crtMonitors: {
        standard: {
            base: 'crt-monitor-standard.png',
            retina: 'crt-monitor-standard@2x.png'
        },
        small: {
            base: 'crt-monitor-small.png',
            retina: 'crt-monitor-small@2x.png'
        }
    },

    // Gauge/dial backgrounds
    gauges: {
        runtime: {
            base: 'gauge-circular-runtime.png',
            retina: 'gauge-circular-runtime@2x.png'
        },
        identity: {
            base: 'gauge-circular-identity.png',
            retina: 'gauge-circular-identity@2x.png'
        },
        gateway: {
            base: 'gauge-circular-gateway.png',
            retina: 'gauge-circular-gateway@2x.png'
        },
        guardrails: {
            base: 'gauge-circular-guardrails.png',
            retina: 'gauge-circular-guardrails@2x.png'
        },
        linear: {
            base: 'gauge-linear.png',
            retina: 'gauge-linear@2x.png'
        }
    },

    /**
     * Get full path for an image
     * @param {string} category - Image category (hardwarePanels, crtMonitors, gauges)
     * @param {string} variant - Image variant name
     * @param {boolean} retina - Use retina version
     * @returns {string} - Full image path
     */
    getImagePath(category, variant, retina = false) {
        const categoryObj = this[category];
        if (!categoryObj || !categoryObj[variant]) {
            return null;
        }

        const imageName = retina ? categoryObj[variant].retina : categoryObj[variant].base;
        return imageName ? `${this.basePath}${imageName}` : null;
    },

    /**
     * Check if image exists (async)
     * Uses caching to prevent repeated HEAD requests
     * @param {string} path - Image path
     * @returns {Promise<boolean>} - True if image exists
     */
    async imageExists(path) {
        if (!path) return false;

        // Check cache first
        if (this._imageCache.has(path)) {
            const cached = this._imageCache.get(path);
            // If we have a cached result, return it
            if (cached.exists !== undefined) {
                return cached.exists;
            }
            // If there's a pending promise, wait for it
            if (cached.promise) {
                return await cached.promise;
            }
        }

        // Create promise for this check with timeout
        const checkPromise = (async () => {
            try {
                // Create abort controller for timeout
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout

                const response = await fetch(path, {
                    method: 'HEAD',
                    cache: 'no-cache',
                    signal: controller.signal
                });

                clearTimeout(timeoutId);
                const exists = response.ok;
                // Cache the result
                this._imageCache.set(path, { exists, promise: null });
                return exists;
            } catch (error) {
                // Cache failure as non-existent (timeout or network error)
                this._imageCache.set(path, { exists: false, promise: null });
                return false;
            }
        })();

        // Store promise in cache while checking
        this._imageCache.set(path, { promise: checkPromise });

        return await checkPromise;
    },

    /**
     * Get image path with retina detection
     * Optimized to check base version first if retina not available
     * @param {string} category - Image category
     * @param {string} variant - Image variant
     * @returns {Promise<string|null>} - Image path or null if not found
     */
    async getImagePathWithRetina(category, variant) {
        const isRetina = window.devicePixelRatio > 1;

        // Try retina version first if on retina display
        if (isRetina) {
            const retinaPath = this.getImagePath(category, variant, true);
            if (retinaPath && await this.imageExists(retinaPath)) {
                return retinaPath;
            }
        }

        // Fallback to base version
        const basePath = this.getImagePath(category, variant, false);
        if (basePath && await this.imageExists(basePath)) {
            return basePath;
        }

        return null;
    }
};
