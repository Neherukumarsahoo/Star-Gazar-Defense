/*
 * Settings Manager
 * Centralized game settings
 */

export interface GameSettings {
    soundVolume: number;
    musicVolume: number;
    difficulty: 'easy' | 'normal' | 'hard';
    theme: 'city' | 'forest' | 'space' | 'desert';
    handTracking: boolean;
    showFPS: boolean;
    particlesEnabled: boolean;
    postProcessing: boolean;
    characterColor: string;
}

class SettingsManager {
    private settings: GameSettings;

    constructor() {
        this.settings = this.load();
    }

    private load(): GameSettings {
        const saved = localStorage.getItem('game_settings');
        if (saved) {
            return { ...this.getDefaults(), ...JSON.parse(saved) };
        }
        return this.getDefaults();
    }

    private getDefaults(): GameSettings {
        return {
            soundVolume: 0.5,
            musicVolume: 0.3,
            difficulty: 'normal',
            theme: 'city',
            handTracking: true,
            showFPS: false,
            particlesEnabled: true,
            postProcessing: true,
            characterColor: '#ef4444'
        };
    }

    private save() {
        localStorage.setItem('game_settings', JSON.stringify(this.settings));
    }

    get<K extends keyof GameSettings>(key: K): GameSettings[K] {
        return this.settings[key];
    }

    set<K extends keyof GameSettings>(key: K, value: GameSettings[K]) {
        this.settings[key] = value;
        this.save();
    }

    getAll() {
        return { ...this.settings };
    }

    reset() {
        this.settings = this.getDefaults();
        this.save();
    }
}

export const settingsManager = new SettingsManager();
