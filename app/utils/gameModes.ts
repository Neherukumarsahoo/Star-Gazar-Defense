/*
 * Game Modes System
 * Endless, Time Trial, Coin Rush, Obstacle Course
 */

export type GameMode = 'endless' | 'timeattack' | 'coinrush' | 'obstacles';

export interface GameModeConfig {
    name: string;
    description: string;
    duration?: number; // seconds
    targetCoins?: number;
    difficulty: number;
    icon: string;
}

export const GAME_MODES: Record<GameMode, GameModeConfig> = {
    endless: {
        name: 'Endless Mode',
        description: 'Survive as long as you can!',
        difficulty: 1,
        icon: '∞'
    },
    timeattack: {
        name: 'Time Attack',
        description: 'Score maximum in 2 minutes',
        duration: 120,
        difficulty: 1.5,
        icon: '⏱️'
    },
    coinrush: {
        name: 'Coin Rush',
        description: 'Collect 100 coins as fast as possible',
        targetCoins: 100,
        difficulty: 1.2,
        icon: '🪙'
    },
    obstacles: {
        name: 'Obstacle Course',
        description: 'Navigate preset obstacle patterns',
        difficulty: 2,
        icon: '🚧'
    }
};

export function getGameModeMultiplier(mode: GameMode): number {
    return GAME_MODES[mode].difficulty;
}
