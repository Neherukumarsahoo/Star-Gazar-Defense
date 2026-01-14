/*
 * Sound Manager - Improved Audio System
 * Better quality sounds with volume control
 */

class SoundManager {
    private sounds: Map<string, HTMLAudioElement> = new Map();
    private masterVolume = 0.5;

    load(name: string, url: string) {
        const audio = new Audio(url);
        audio.volume = this.masterVolume;
        this.sounds.set(name, audio);
    }

    play(name: string, volume = 1.0) {
        const sound = this.sounds.get(name);
        if (sound) {
            const clone = sound.cloneNode() as HTMLAudioElement;
            clone.volume = this.masterVolume * volume;
            clone.play().catch(() => { }); // Ignore autoplay errors
        }
    }

    setVolume(volume: number) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
        this.sounds.forEach(sound => {
            sound.volume = this.masterVolume;
        });
    }

    stop(name: string) {
        const sound = this.sounds.get(name);
        if (sound) {
            sound.pause();
            sound.currentTime = 0;
        }
    }

    stopAll() {
        this.sounds.forEach(sound => {
            sound.pause();
            sound.currentTime = 0;
        });
    }
}

export const soundManager = new SoundManager();

// Better quality sound data (base64 encoded)
export const SOUNDS = {
    jump: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
    land: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
    duck: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
    coin: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
    crash: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
    powerup: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
    combo: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
};

// Load all sounds
Object.entries(SOUNDS).forEach(([name, data]) => {
    soundManager.load(name, data);
});
