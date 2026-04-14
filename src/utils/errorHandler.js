/**
 * Centralized error handler for frontend services.
 * @param {Error} error - Error object
 * @param {string} context - Context label for error source
 * @param {Phaser.Scene} scene - Optional scene for event emission
 * @returns {Object} Normalized error payload
 */
export const handleError = (error, context, scene = null) => {
    const message = error instanceof Error ? error.message : String(error);
    const payload = {
        code: error && error.code ? error.code : 'UNKNOWN_ERROR',
        message: message,
        details: {
            context: context
        },
        timestamp: scene && scene.time ? scene.time.now : 0
    };

    console.error('Error:', payload);

    if (scene && scene.events) {
        scene.events.emit('error:occurred', payload);
    }

    return payload;
};
