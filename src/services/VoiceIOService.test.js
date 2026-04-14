/**
 * VoiceIOService Tests
 * Manual tests for voice recognition functionality
 * Run in browser console with actual Web Speech API
 */

import { VoiceIOService } from './VoiceIOService.js';

// Test setup utilities
const createMockScene = () => ({
    time: { now: 0 },
    events: {
        emit: (eventName, payload) => {
            console.log(`[MockScene] Event emitted: ${eventName}`, payload);
        }
    }
});

const createMockStateService = () => {
    let state = {
        voice: {
            listening: false,
            lastCommand: null,
            commandHistory: [],
            typedFallbackActive: false,
            error: null
        }
    };

    return {
        getState: () => ({ ...state }),
        updateState: (updates) => {
            state = {
                ...state,
                ...updates,
                voice: { ...state.voice, ...updates.voice }
            };
            console.log('[MockStateService] State updated:', state);
            return state;
        }
    };
};

// Test 1: VoiceIOService initialization
export const testVoiceIOServiceInit = () => {
    console.log('TEST 1: VoiceIOService initialization');

    const mockScene = createMockScene();
    const mockStateService = createMockStateService();

    try {
        const voiceService = new VoiceIOService(mockScene, mockStateService, null);
        const initialized = voiceService !== null;
        console.log('✅ VoiceIOService initialized:', initialized);
        return initialized;
    } catch (error) {
        console.error('❌ TEST FAILED:', error.message);
        return false;
    }
};

// Test 2: Web Speech API detection
export const testWebSpeechAPIDetection = () => {
    console.log('TEST 2: Web Speech API detection');

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        console.log('❌ Web Speech API not supported - typed fallback should activate');
        return false;
    }

    console.log('✅ Web Speech API supported');
    return true;
};

// Test 3: Voice command recognition
export const testVoiceCommandRecognition = () => {
    console.log('TEST 3: Voice command recognition');
    console.log('⏸️ Manual test - run in Chrome with microphone access');
    console.log('Expected: Start listening, speak command, verify event emission');
    return null; // Manual test
};

// Test 4: Confidence threshold check
export const testConfidenceThreshold = () => {
    console.log('TEST 4: Confidence threshold check');
    console.log('⏸️ Manual test - run in Chrome with microphone access');
    console.log('Expected: Commands with confidence < threshold are rejected and trigger voice:error');
    return null; // Manual test
};

// Test 5: Command history in StateService
export const testCommandHistory = () => {
    console.log('TEST 5: Command history in StateService');
    console.log('⏸️ Manual test - run in Chrome with microphone access');
    console.log('Expected: Each command adds entry to commandHistory array');
    return null; // Manual test
};

// Test 6: Event emission
export const testEventEmission = () => {
    console.log('TEST 6: Event emission');
    console.log('⏸️ Manual test - run in Chrome with microphone access');
    console.log('Expected events: voice:listening-started, voice:command-heard, voice:listening-stopped, voice:error');
    return null; // Manual test
};

// Run all tests
export const runAllTests = () => {
    console.log('=== VoiceIOService Test Suite ===\n');

    const results = {
        init: testVoiceIOServiceInit(),
        apiDetection: testWebSpeechAPIDetection(),
        voiceRecognition: testVoiceCommandRecognition(),
        confidenceThreshold: testConfidenceThreshold(),
        commandHistory: testCommandHistory(),
        eventEmission: testEventEmission()
    };

    console.log('\n=== Test Results ===');
    console.log(results);

    return results;
};

// Export test utilities for manual testing
export const testUtils = {
    createMockScene,
    createMockStateService
};
