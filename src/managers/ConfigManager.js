/**
 * Configuration Manager
 * Handles loading and managing scene configurations
 */
export class ConfigManager {
    constructor() {
        this.configs = {};
        this.basePath = './config/scenes/';
        this.serviceBasePath = './config/services/';
    }

    /**
     * Load a scene configuration file
     */
    async loadConfig(sceneId) {
        if (this.configs[sceneId]) {
            return this.configs[sceneId];
        }

        try {
            const response = await fetch(`${this.basePath}${sceneId}.json`);
            if (!response.ok) {
                console.warn(`Config file not found for ${sceneId}, using defaults`);
                return this.getDefaultConfig(sceneId);
            }
            const config = await response.json();
            this.configs[sceneId] = config;
            return config;
        } catch (error) {
            console.error(`Error loading config for ${sceneId}:`, error);
            return this.getDefaultConfig(sceneId);
        }
    }

    /**
     * Load a service configuration file
     */
    async loadServiceConfig(serviceId) {
        const cacheKey = `service:${serviceId}`;
        if (this.configs[cacheKey]) {
            return this.configs[cacheKey];
        }

        try {
            const response = await fetch(`${this.serviceBasePath}${serviceId}.json`);
            if (!response.ok) {
                console.warn(`Service config file not found for ${serviceId}`);
                return null;
            }
            const config = await response.json();
            this.configs[cacheKey] = config;
            return config;
        } catch (error) {
            console.error(`Error loading service config for ${serviceId}:`, error);
            return null;
        }
    }

    /**
     * Get default configuration for a scene
     */
    getDefaultConfig(sceneId) {
        return {
            sceneId: sceneId,
            sceneType: 'static',
            duration: 60,
            autoAdvance: false,
            background: {
                image: '',
                music: '',
                volume: 0.7
            },
            controls: {
                clickToAdvance: true,
                keyboardShortcuts: true,
                autoAdvance: false
            }
        };
    }

    /**
     * Save configuration (for runtime modifications)
     */
    saveConfig(sceneId, config) {
        this.configs[sceneId] = config;
    }

    /**
     * Get all loaded configurations
     */
    getAllConfigs() {
        return this.configs;
    }
}

