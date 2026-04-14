import { ConfigurableScene } from './ConfigurableScene';

/**
 * Utopia Scene - Configurable from JSON
 */
export class UtopiaScene extends ConfigurableScene {
    constructor() {
        super({ sceneId: 'UtopiaScene', configKey: 'utopia' });
    }
}
