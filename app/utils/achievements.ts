/*
 * Achievement System
 * Track player milestones and unlocks
 */

export interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlocked: boolean;
    progress: number;
    target: number;
    reward?: string;
}

export const ACHIEVEMENTS: Achievement[] = [
    {
        id: 'first_coin',
        name: 'First Coin',
        description: 'Collect your first coin',
        icon: '🪙',
        unlocked: false,
        progress: 0,
        target: 1
    },
    {
        id: 'coin_collector',
        name: 'Coin Collector',
        description: 'Collect 100 coins total',
        icon: '💰',
        unlocked: false,
        progress: 0,
        target: 100
    },
    {
        id: 'survivor',
        name: 'Survivor',
        description: 'Reach score 1000',
        icon: '🏆',
        unlocked: false,
        progress: 0,
        target: 1000
    },
    {
        id: 'combo_master',
        name: 'Combo Master',
        description: 'Reach 10x combo',
        icon: '🔥',
        unlocked: false,
        progress: 0,
        target: 10
    },
    {
        id: 'untouchable',
        name: 'Untouchable',
        description: 'Dodge 50 obstacles in one run',
        icon: '⚡',
        unlocked: false,
        progress: 0,
        target: 50
    },
    {
        id: 'power_user',
        name: 'Power User',
        description: 'Use all 3 power-ups in one run',
        icon: '✨',
        unlocked: false,
        progress: 0,
        target: 3
    }
];

export class AchievementManager {
    private achievements: Achievement[];

    constructor() {
        this.achievements = this.load();
    }

    private load(): Achievement[] {
        const saved = localStorage.getItem('achievements');
        if (saved) {
            const savedData = JSON.parse(saved);
            return ACHIEVEMENTS.map(ach => {
                const savedAch = savedData.find((s: Achievement) => s.id === ach.id);
                return savedAch || ach;
            });
        }
        return [...ACHIEVEMENTS];
    }

    private save() {
        localStorage.setItem('achievements', JSON.stringify(this.achievements));
    }

    updateProgress(id: string, progress: number) {
        const ach = this.achievements.find(a => a.id === id);
        if (ach && !ach.unlocked) {
            ach.progress = Math.max(ach.progress, progress);
            if (ach.progress >= ach.target) {
                ach.unlocked = true;
                this.save();
                return true; // Achievement unlocked!
            }
            this.save();
        }
        return false;
    }

    getAll() {
        return this.achievements;
    }

    getUnlocked() {
        return this.achievements.filter(a => a.unlocked);
    }
}

export const achievementManager = new AchievementManager();
