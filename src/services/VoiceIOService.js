import { handleError } from '../utils/errorHandler.js';

/**
 * VoiceIOService handles voice input using Web Speech API
 * Follows Service pattern: per-scene instantiation with scene and StateService references
 */
export class VoiceIOService {
    /**
     * @param {Phaser.Scene} scene - Phaser scene reference
     * @param {StateService} stateService - StateService reference
     * @param {ConfigManager|null} configManager - Optional ConfigManager for service configs
     */
    constructor(scene, stateService, configManager = null) {
        this.scene = scene;
        this.stateService = stateService;
        this.configManager = configManager || (typeof window !== 'undefined' ? window.configManager : null);

        // Web Speech API
        this.recognition = null;
        this.isListening = false;

        // Configuration (will be loaded from config file)
        this.config = {
            language: 'en-US',
            continuous: false,      // Single command mode
            interimResults: false,  // Final results only
            maxAlternatives: 1,
            confidenceThreshold: 0.9,
            fallback: {
                typedInputEnabled: true,
                autoActivateOnError: true
            },
            tts: {
                rate: 1.0,
                pitch: 1.0,
                volume: 1.0,
                voice: null
            }
        };

        this.initialize();
    }

    /**
     * Initialize service configuration and recognition
     */
    async initialize() {
        await this.loadConfig();
        this.initializeRecognition();
        this.initializeTTS();
    }

    /**
     * Load configuration from ConfigManager or config file
     */
    async loadConfig() {
        try {
            let config = null;

            if (this.configManager && this.configManager.loadServiceConfig) {
                config = await this.configManager.loadServiceConfig('voice-io-config');
            } else {
                const response = await fetch('./config/services/voice-io-config.json');
                if (response.ok) {
                    config = await response.json();
                }
            }

            if (config) {
                this.applyConfig(config);
            }
        } catch (error) {
            handleError(error, 'VoiceIOService.loadConfig', this.scene);
        }
    }

    /**
     * Apply configuration overrides
     * @param {Object} config - Loaded config values
     */
    applyConfig(config) {
        if (config.language) {
            this.config.language = config.language;
        }
        if (config.continuous !== undefined) {
            this.config.continuous = Boolean(config.continuous);
        }
        if (config.interimResults !== undefined) {
            this.config.interimResults = Boolean(config.interimResults);
        }
        if (Number.isFinite(config.maxAlternatives)) {
            this.config.maxAlternatives = config.maxAlternatives;
        }
        if (Number.isFinite(config.confidenceThreshold)) {
            this.config.confidenceThreshold = config.confidenceThreshold;
        }
        if (config.fallback) {
            this.config.fallback = {
                ...this.config.fallback,
                ...config.fallback
            };
        }
        if (config.tts) {
            this.config.tts = {
                ...this.config.tts,
                ...config.tts
            };
        }
    }

    /**
     * Initialize Web Speech API SpeechRecognition
     */
    initializeRecognition() {
        try {
            if (this.recognition) {
                return;
            }

            // Check for Web Speech API support (Chrome/Edge)
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

            if (!SpeechRecognition) {
                console.warn('Web Speech API not supported - voice input disabled');
                this.stateService.updateState({
                    voice: {
                        ...this.stateService.getState().voice,
                        error: 'Voice input not supported in this browser',
                        typedFallbackActive: true
                    }
                });
                return;
            }

            this.recognition = new SpeechRecognition();
            this.recognition.lang = this.config.language;
            this.recognition.continuous = this.config.continuous;
            this.recognition.interimResults = this.config.interimResults;
            this.recognition.maxAlternatives = this.config.maxAlternatives;

            // Event handlers
            this.recognition.onstart = () => this.handleStart();
            this.recognition.onresult = (event) => this.handleResult(event);
            this.recognition.onerror = (event) => this.handleError(event);
            this.recognition.onend = () => this.handleEnd();

            console.log('VoiceIOService initialized with Web Speech API');
        } catch (error) {
            console.error('Failed to initialize voice recognition:', error);
            handleError(error, 'VoiceIOService.initializeRecognition', this.scene);

            this.stateService.updateState({
                voice: {
                    ...this.stateService.getState().voice,
                    error: `Voice initialization failed: ${error.message}`,
                    typedFallbackActive: true
                }
            });
        }
    }

    /**
     * Start listening for voice commands
     */
    startListening() {
        try {
            if (!this.recognition) {
                console.warn('Voice recognition not available - use typed input');
                return false;
            }

            if (this.isListening) {
                console.warn('Already listening');
                return true;
            }

            this.recognition.start();
            return true;
        } catch (error) {
            console.error('Failed to start listening:', error);
            handleError(error, 'VoiceIOService.startListening', this.scene);

            this.stateService.updateState({
                voice: {
                    ...this.stateService.getState().voice,
                    error: `Failed to start listening: ${error.message}`,
                    typedFallbackActive: true
                }
            });

            return false;
        }
    }

    /**
     * Stop listening for voice commands
     */
    stopListening() {
        try {
            if (!this.recognition || !this.isListening) {
                return;
            }

            this.recognition.stop();
        } catch (error) {
            console.error('Failed to stop listening:', error);
            handleError(error, 'VoiceIOService.stopListening', this.scene);
        }
    }

    /**
     * Handle recognition start event
     */
    handleStart() {
        this.isListening = true;

        this.stateService.updateState({
            voice: {
                ...this.stateService.getState().voice,
                listening: true,
                error: null
            }
        });

        this.scene.events.emit('voice:listening-started', {
            type: 'voice:listening-started',
            data: {},
            timestamp: this.scene.time.now
        });

        console.log('Voice recognition started');
    }

    /**
     * Handle recognition result event
     * @param {SpeechRecognitionEvent} event - Speech recognition event
     */
    handleResult(event) {
        try {
            const result = event.results[0];
            const transcript = result[0].transcript;
            const confidence = result[0].confidence;
            const isLowConfidence = confidence < this.config.confidenceThreshold;

            console.log(`Voice command heard: "${transcript}" (confidence: ${confidence.toFixed(2)})`);

            // Check confidence threshold
            if (isLowConfidence) {
                console.warn(`Low confidence (${confidence.toFixed(2)}) - command rejected`);
            }

            // Update state
            const currentVoiceState = this.stateService.getState().voice;
            const commandHistory = [...(currentVoiceState.commandHistory || []), {
                text: transcript,
                confidence: confidence,
                timestamp: this.scene.time.now,
                source: 'voice',
                lowConfidence: isLowConfidence
            }];

            this.stateService.updateState({
                voice: {
                    ...currentVoiceState,
                    lastCommand: transcript,
                    commandHistory: commandHistory,
                    listening: false,
                    typedFallbackActive: isLowConfidence ? true : currentVoiceState.typedFallbackActive,
                    error: isLowConfidence ? 'Voice confidence below threshold' : null
                }
            });

            // Emit event with command
            this.scene.events.emit('voice:command-heard', {
                type: 'voice:command-heard',
                data: {
                    command: transcript,
                    confidence: confidence,
                    source: 'voice',
                    lowConfidence: isLowConfidence,
                    threshold: this.config.confidenceThreshold
                },
                timestamp: this.scene.time.now
            });

            if (isLowConfidence) {
                this.scene.events.emit('voice:error', {
                    type: 'voice:error',
                    data: {
                        error: 'low-confidence',
                        message: `Low confidence (${confidence.toFixed(2)})`
                    },
                    timestamp: this.scene.time.now
                });
            }

        } catch (error) {
            console.error('Failed to process voice result:', error);
            handleError(error, 'VoiceIOService.handleResult', this.scene);
        }
    }

    /**
     * Handle recognition error event
     * @param {SpeechRecognitionErrorEvent} event - Error event
     */
    handleError(event) {
        console.error('Voice recognition error:', event.error, event.message);

        this.stateService.updateState({
            voice: {
                ...this.stateService.getState().voice,
                listening: false,
                error: event.error,
                typedFallbackActive: true
            }
        });

        this.scene.events.emit('voice:error', {
            type: 'voice:error',
            data: {
                error: event.error,
                message: event.message
            },
            timestamp: this.scene.time.now
        });

        handleError(new Error(`Voice recognition: ${event.error}`), 'VoiceIOService.handleError', this.scene);
    }

    /**
     * Handle recognition end event
     */
    handleEnd() {
        this.isListening = false;

        this.stateService.updateState({
            voice: {
                ...this.stateService.getState().voice,
                listening: false
            }
        });

        this.scene.events.emit('voice:listening-stopped', {
            type: 'voice:listening-stopped',
            data: {},
            timestamp: this.scene.time.now
        });

        console.log('Voice recognition stopped');
    }

    /**
     * Get current listening state
     * @returns {boolean} True if currently listening
     */
    isCurrentlyListening() {
        return this.isListening;
    }

    /**
     * Get last command from state
     * @returns {string|null} Last command text
     */
    getLastCommand() {
        return this.stateService.getState().voice.lastCommand;
    }

    /**
     * Get command history from state
     * @returns {Array} Command history
     */
    getCommandHistory() {
        return this.stateService.getState().voice.commandHistory || [];
    }

    /**
     * Cleanup on scene shutdown
     */
    destroy() {
        this.stopListening();
        this.recognition = null;
        if (this.synthesis) {
            this.stopSpeaking();
            this.synthesis = null;
        }
    }

    /**
     * Initialize Web Speech API SpeechSynthesis for TTS
     */
    initializeTTS() {
        try {
            // Check for Web Speech API SpeechSynthesis support
            if (!window.speechSynthesis) {
                console.warn('Web Speech API SpeechSynthesis not supported - TTS disabled');
                return;
            }

            this.synthesis = window.speechSynthesis;
            this.utterance = null;
            this.isSpeaking = false;

            console.log('TTS initialized with Web Speech API SpeechSynthesis');
        } catch (error) {
            console.error('Failed to initialize TTS:', error);
            handleError(error, 'VoiceIOService.initializeTTS', this.scene);
        }
    }

    /**
     * Speak text using TTS
     * @param {string} text - Text to speak
     * @param {Object} options - TTS options (voice, rate, pitch, volume)
     * @returns {boolean} True if speak started successfully
     */
    speak(text, options = {}) {
        try {
            if (!this.synthesis) {
                console.warn('TTS not available - cannot speak');
                return false;
            }

            const ttsOptions = {
                ...this.config.tts,
                ...options
            };

            // Stop any current speech
            if (this.isSpeaking) {
                this.stopSpeaking();
            }

            // Create utterance
            this.utterance = new SpeechSynthesisUtterance(text);
            this.utterance.lang = this.config.language;

            // Set options
            this.utterance.rate = Number.isFinite(ttsOptions.rate) ? ttsOptions.rate : 1.0;    // Speech rate (0.1 to 10)
            this.utterance.pitch = Number.isFinite(ttsOptions.pitch) ? ttsOptions.pitch : 1.0;  // Pitch (0 to 2)
            this.utterance.volume = Number.isFinite(ttsOptions.volume) ? ttsOptions.volume : 1.0; // Volume (0 to 1)

            // Select voice if specified
            if (ttsOptions.voice) {
                const voices = this.synthesis.getVoices();
                const selectedVoice = voices.find(v => v.name === ttsOptions.voice);
                if (selectedVoice) {
                    this.utterance.voice = selectedVoice;
                }
            }

            // Event handlers
            this.utterance.onstart = () => this.handleSpeakStart();
            this.utterance.onend = () => this.handleSpeakEnd();
            this.utterance.onerror = (event) => this.handleSpeakError(event);

            // Speak
            this.synthesis.speak(this.utterance);

            console.log(`TTS speaking: "${text.substring(0, 50)}..."`);
            return true;

        } catch (error) {
            console.error('Failed to speak:', error);
            handleError(error, 'VoiceIOService.speak', this.scene);
            return false;
        }
    }

    /**
     * Stop speaking
     */
    stopSpeaking() {
        try {
            if (this.synthesis && this.isSpeaking) {
                this.synthesis.cancel();
                this.isSpeaking = false;

                this.stateService.updateState({
                    agentResponse: {
                        ...this.stateService.getState().agentResponse,
                        speaking: false
                    }
                });
            }
        } catch (error) {
            console.error('Failed to stop speaking:', error);
            handleError(error, 'VoiceIOService.stopSpeaking', this.scene);
        }
    }

    /**
     * Handle speak start event
     */
    handleSpeakStart() {
        this.isSpeaking = true;

        this.stateService.updateState({
            agentResponse: {
                ...this.stateService.getState().agentResponse,
                speaking: true
            }
        });

        this.scene.events.emit('tts:speaking-started', {
            type: 'tts:speaking-started',
            data: {},
            timestamp: this.scene.time.now
        });

        console.log('TTS speaking started');
    }

    /**
     * Handle speak end event
     */
    handleSpeakEnd() {
        this.isSpeaking = false;

        this.stateService.updateState({
            agentResponse: {
                ...this.stateService.getState().agentResponse,
                speaking: false
            }
        });

        this.scene.events.emit('tts:speaking-complete', {
            type: 'tts:speaking-complete',
            data: {},
            timestamp: this.scene.time.now
        });

        console.log('TTS speaking complete');
    }

    /**
     * Handle speak error event
     * @param {SpeechSynthesisErrorEvent} event - Error event
     */
    handleSpeakError(event) {
        console.error('TTS error:', event.error);
        this.isSpeaking = false;

        this.stateService.updateState({
            agentResponse: {
                ...this.stateService.getState().agentResponse,
                speaking: false,
                error: event.error
            }
        });

        handleError(new Error(`TTS error: ${event.error}`), 'VoiceIOService.handleSpeakError', this.scene);
    }

    /**
     * Get available TTS voices
     * @returns {Array} Available voices
     */
    getVoices() {
        if (!this.synthesis) {
            return [];
        }
        return this.synthesis.getVoices();
    }
}
