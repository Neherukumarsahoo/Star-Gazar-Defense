/*
 * Analytics & Stats Tracking
 * Track gameplay statistics
 */

export interface GameStats {
    totalGamesPlayed: number;
    totalScore: number;
    totalCoins: number;
    totalDistance: number;
    bestScore: number;
    bestCombo: number;
    longestRun: number;
    totalCrashes: number;
    powerUpsCollected: number;
    averageScore: number;
    sessions: SessionData[];
}

export interface SessionData {
    date: string;
    score: number;
    coins: number;
    duration: number;
    mode: string;
}

class StatsManager {
    private stats: GameStats;

    constructor() {
        this.stats = this.load();
    }

    private load(): GameStats {
        const saved = localStorage.getItem('game_stats');
        if (saved) {
            return JSON.parse(saved);
        }
        return {
            totalGamesPlayed: 0,
            totalScore: 0,
            totalCoins: 0,
            totalDistance: 0,
            bestScore: 0,
            bestCombo: 0,
            longestRun: 0,
            totalCrashes: 0,
            powerUpsCollected: 0,
            averageScore: 0,
            sessions: []
        };
    }

    private save() {
        localStorage.setItem('game_stats', JSON.stringify(this.stats));
    }

    recordSession(score: number, coins: number, duration: number, mode: string) {
        this.stats.totalGamesPlayed++;
        this.stats.totalScore += score;
        this.stats.totalCoins += coins;
        this.stats.bestScore = Math.max(this.stats.bestScore, score);
        this.stats.averageScore = this.stats.totalScore / this.stats.totalGamesPlayed;

        this.stats.sessions.push({
            date: new Date().toISOString(),
            score,
            coins,
            duration,
            mode
        });

        // Keep only last 100 sessions
        if (this.stats.sessions.length > 100) {
            this.stats.sessions = this.stats.sessions.slice(-100);
        }

        this.save();
    }

    updateStat(stat: keyof GameStats, value: number) {
        if (typeof this.stats[stat] === 'number') {
            (this.stats[stat] as number) = Math.max(this.stats[stat] as number, value);
            this.save();
        }
    }

    getStats() {
        return { ...this.stats };
    }

    reset() {
        this.stats = {
            totalGamesPlayed: 0,
            totalScore: 0,
            totalCoins: 0,
            totalDistance: 0,
            bestScore: 0,
            bestCombo: 0,
            longestRun: 0,
            totalCrashes: 0,
            powerUpsCollected: 0,
            averageScore: 0,
            sessions: []
        };
        this.save();
    }
}

export const statsManager = new StatsManager();
