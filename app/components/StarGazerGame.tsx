'use client';

import React, { useState, useEffect } from 'react';
import HandInput, { gameControlState } from './FacialInput';
import GameCanvas, { type PowerUpType } from './GameCanvas';

export default function StarGazerGame() {
    const [score, setScore] = useState(0);
    const [coins, setCoins] = useState(0);
    const [health, setHealth] = useState(5);
    const [gameState, setGameState] = useState<'intro' | 'playing' | 'gameover' | 'tutorial'>('intro');
    const [cameraEnabled, setCameraEnabled] = useState(true);
    const [highScore, setHighScore] = useState(0);
    const [combo, setCombo] = useState(0);
    const [activePowerUps, setActivePowerUps] = useState<PowerUpType[]>([]);

    // Load high score from localStorage
    useEffect(() => {
        const saved = localStorage.getItem('faceRunnerHighScore');
        if (saved) setHighScore(parseInt(saved));
    }, []);

    // Save high score
    useEffect(() => {
        if (score > highScore) {
            setHighScore(score);
            localStorage.setItem('faceRunnerHighScore', score.toString());
        }
    }, [score, highScore]);

    // Keyboard controls (only when camera is OFF)
    useEffect(() => {
        if (cameraEnabled || gameState !== 'playing') return;

        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'ArrowLeft':
                    gameControlState.aim.x = -0.6;
                    break;
                case 'ArrowRight':
                    gameControlState.aim.x = 0.6;
                    break;
                case 'ArrowUp':
                case ' ':
                    gameControlState.aim.y = 0.8;
                    gameControlState.isShooting = true;
                    break;
                case 'ArrowDown':
                    gameControlState.aim.y = -0.8;
                    break;
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                gameControlState.aim.x = 0;
            }
            if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'ArrowDown') {
                gameControlState.aim.y = 0;
                gameControlState.isShooting = false;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [cameraEnabled, gameState]);

    const handleDamage = () => {
        setCombo(0); // Reset combo on damage
        setHealth(h => {
            const newHealth = h - 1;
            if (newHealth <= 0) {
                setGameState('gameover');
            }
            return Math.max(0, newHealth);
        });
    };

    const resetGame = () => {
        setScore(0);
        setCoins(0);
        setHealth(5);
        setCombo(0);
        setActivePowerUps([]);
        setGameState('playing');
    };

    const handleCollectCoin = () => {
        setCoins(c => c + 1);
        const comboBonus = Math.floor(combo / 5);
        setScore(s => s + (10 + comboBonus * 5)); // Bonus for combo
    };

    const handleCombo = (newCombo: number) => {
        setCombo(newCombo);
        if (newCombo % 10 === 0 && newCombo > 0) {
            setScore(s => s + newCombo); // Bonus every 10 combos
        }
    };

    const handlePowerUp = (type: PowerUpType) => {
        setActivePowerUps(prev => [...prev, type]);
        setTimeout(() => {
            setActivePowerUps(prev => prev.filter(p => p !== type));
        }, type === 'shield' ? 10000 : type === 'magnet' ? 8000 : 5000);
    };

    const powerUpIcons = {
        shield: '🛡️',
        slowmo: '⏱️',
        magnet: '🧲'
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            margin: 0,
            padding: 0,
            overflow: 'hidden',
            backgroundColor: '#000',
            fontFamily: 'monospace'
        }}>
            {/* 1. Vision Layer */}
            <HandInput cameraEnabled={cameraEnabled} onToggle={() => setCameraEnabled(c => !c)} />

            {/* 2. 3D Game Layer */}
            <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                <GameCanvas
                    gameState={gameState}
                    onScore={(n) => setScore(s => s + n)}
                    onGameOver={handleDamage}
                    onCollectCoin={handleCollectCoin}
                    onCombo={handleCombo}
                    onPowerUp={handlePowerUp}
                />
            </div>

            {/* 3. HUD Overlay */}
            <div style={{
                position: 'absolute',
                inset: 0,
                zIndex: 10,
                pointerEvents: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '1.5rem'
            }}>
                {/* HUD Top Left */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{
                        border: '1px solid rgba(6, 182, 212, 0.3)',
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        backdropFilter: 'blur(4px)',
                        padding: '1rem',
                        borderRadius: '0 0 1rem 0'
                    }}>
                        <h1 style={{
                            fontSize: '1.5rem',
                            fontWeight: 900,
                            fontStyle: 'italic',
                            letterSpacing: '0.05em',
                            background: 'linear-gradient(to right, #22d3ee, #2563eb)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text'
                        }}>
                            FACE RUNNER
                        </h1>
                        <div style={{
                            marginTop: '0.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.75rem',
                            color: '#a5f3fc'
                        }}>
                            <div style={{
                                width: '0.5rem',
                                height: '0.5rem',
                                backgroundColor: gameState === 'playing' ? '#22c55e' : '#fbbf24',
                                borderRadius: '9999px'
                            }}></div>
                            <span>
                                {cameraEnabled ? 'FACE TRACKING' : 'KEYBOARD MODE'}
                            </span>
                        </div>

                        {/* Health Bar */}
                        <div style={{ marginTop: '0.75rem' }}>
                            <div style={{ fontSize: '0.75rem', color: '#06b6d4', marginBottom: '0.25rem' }}>HULL INTEGRITY</div>
                            <div style={{ display: 'flex', gap: '0.25rem' }}>
                                {[...Array(5)].map((_, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            width: '2rem',
                                            height: '0.5rem',
                                            backgroundColor: i < health ? '#22c55e' : '#1e293b',
                                            border: '1px solid rgba(6, 182, 212, 0.3)',
                                            borderRadius: '0.125rem'
                                        }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Active Power-Ups */}
                        {activePowerUps.length > 0 && (
                            <div style={{ marginTop: '0.75rem' }}>
                                <div style={{ fontSize: '0.75rem', color: '#ff00ff', marginBottom: '0.25rem' }}>ACTIVE POWER-UPS</div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    {activePowerUps.map((powerUp, i) => (
                                        <div
                                            key={i}
                                            style={{
                                                padding: '0.25rem 0.5rem',
                                                backgroundColor: 'rgba(255, 0, 255, 0.2)',
                                                border: '1px solid #ff00ff',
                                                borderRadius: '0.25rem',
                                                fontSize: '1rem'
                                            }}
                                        >
                                            {powerUpIcons[powerUp]}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                        <div style={{ fontSize: '0.75rem', color: '#06b6d4', marginBottom: '0.25rem' }}>SCORE</div>
                        <div style={{
                            fontSize: '3rem',
                            fontWeight: 'bold',
                            color: 'white',
                            letterSpacing: '0.1em',
                            filter: 'drop-shadow(0 0 10px rgba(0, 255, 255, 0.5))'
                        }}>
                            {score.toString().padStart(6, '0')}
                        </div>
                        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '1rem', fontSize: '0.875rem' }}>
                            <span style={{ color: '#ffd700' }}>🪙 {coins}</span>
                            <span style={{ color: '#a5f3fc' }}>🏆 Best: {highScore}</span>
                        </div>

                        {/* Combo Counter */}
                        {combo > 0 && (
                            <div style={{
                                marginTop: '0.75rem',
                                padding: '0.5rem 1rem',
                                backgroundColor: combo >= 10 ? 'rgba(255, 165, 0, 0.3)' : 'rgba(34, 197, 94, 0.3)',
                                border: `2px solid ${combo >= 10 ? '#ffa500' : '#22c55e'}`,
                                borderRadius: '0.5rem',
                                fontSize: '1.25rem',
                                fontWeight: 'bold',
                                color: combo >= 10 ? '#ffa500' : '#22c55e',
                                textAlign: 'center'
                            }}>
                                {combo}x COMBO!
                                {combo >= 10 && <div style={{ fontSize: '0.75rem', color: '#fff' }}>🔥 ON FIRE!</div>}
                            </div>
                        )}
                    </div>
                </div>

                {/* Center UI (Intro / Game Over) - Same as before but with tutorial option */}
                <div style={{
                    pointerEvents: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1,
                    marginTop: '-5rem'
                }}>
                    {gameState === 'intro' && (
                        <div style={{
                            position: 'relative',
                            textAlign: 'center',
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            backdropFilter: 'blur(12px)',
                            padding: '2.5rem',
                            borderRadius: '1rem',
                            border: '1px solid rgba(6, 182, 212, 0.3)',
                            boxShadow: '0 0 50px rgba(0, 100, 200, 0.3)',
                            maxWidth: '32rem'
                        }}>
                            <h2 style={{
                                fontSize: '1.875rem',
                                fontWeight: 'bold',
                                marginBottom: '1.5rem',
                                color: 'white',
                                letterSpacing: '0.1em'
                            }}>
                                FACE RUNNER
                            </h2>

                            <div style={{
                                marginBottom: '2rem',
                                textAlign: 'left',
                                backgroundColor: 'rgba(8, 145, 178, 0.1)',
                                padding: '1rem',
                                borderRadius: '0.25rem',
                                border: '1px solid rgba(6, 182, 212, 0.1)',
                                fontSize: '0.875rem',
                                color: '#cffafe'
                            }}>
                                <p style={{ marginBottom: '0.75rem' }}>
                                    <strong>🏃 OBJECTIVE:</strong> Dodge obstacles, collect coins, and survive!
                                </p>
                                <p style={{ margin: '0.5rem 0' }}><strong>✋ Hand Gestures:</strong></p>
                                <p>• Move hand LEFT/RIGHT → Switch lanes</p>
                                <p>• Open hand (4-5 fingers) → JUMP 🚀</p>
                                <p>• OR raise hand UP → JUMP 🚀</p>
                                <p>• Make fist (0-1 fingers) → DUCK ⬇️</p>
                                <p style={{ marginTop: '0.75rem' }}><strong>✨ Features:</strong></p>
                                <p>• 🪙 Collect golden coins (+10 pts)</p>
                                <p>• 🛡️ Shield power-up (10s protection)</p>
                                <p>• ⏱️ Slow-Mo power-up (5s slower)</p>
                                <p>• 🧲 Magnet power-up (8s auto-collect)</p>
                                <p>• 🔥 Combo multiplier (dodge for bonuses!)</p>
                            </div>

                            <button
                                onClick={() => setGameState('playing')}
                                style={{
                                    padding: '1rem 2.5rem',
                                    backgroundColor: '#0891b2',
                                    color: 'white',
                                    fontWeight: 'bold',
                                    letterSpacing: '0.1em',
                                    borderRadius: '9999px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s',
                                    fontSize: '1rem'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#06b6d4';
                                    e.currentTarget.style.transform = 'scale(1.05)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = '#0891b2';
                                    e.currentTarget.style.transform = 'scale(1)';
                                }}
                            >
                                START GAME
                            </button>
                        </div>
                    )}

                    {gameState === 'gameover' && (
                        <div style={{
                            textAlign: 'center',
                            backgroundColor: 'rgba(0, 0, 0, 0.9)',
                            backdropFilter: 'blur(16px)',
                            padding: '3rem',
                            borderRadius: '1.5rem',
                            border: '2px solid rgba(239, 68, 68, 0.5)',
                            boxShadow: '0 0 100px rgba(255, 0, 0, 0.4)'
                        }}>
                            <h2 style={{
                                fontSize: '3.75rem',
                                fontWeight: 900,
                                background: 'linear-gradient(to bottom, #ef4444, #7f1d1d)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text',
                                marginBottom: '0.5rem'
                            }}>
                                GAME OVER
                            </h2>
                            <div style={{ height: '2px', width: '100%', backgroundColor: 'rgba(239, 68, 68, 0.5)', margin: '1.5rem 0' }}></div>
                            <p style={{ fontSize: '1.5rem', color: '#fecaca', marginBottom: '1rem', fontWeight: 300 }}>
                                FINAL SCORE <span style={{ fontWeight: 'bold', color: 'white', marginLeft: '0.5rem' }}>{score}</span>
                            </p>
                            {score === highScore && highScore > 0 && (
                                <p style={{ fontSize: '1.125rem', color: '#fbbf24', marginBottom: '1rem', fontWeight: 'bold' }}>
                                    🏆 NEW HIGH SCORE! 🏆
                                </p>
                            )}
                            <p style={{ fontSize: '0.875rem', color: '#cbd5e1', marginBottom: '2rem' }}>
                                Coins: {coins} | Best: {highScore}
                            </p>

                            <button
                                onClick={resetGame}
                                style={{
                                    padding: '1rem 2.5rem',
                                    backgroundColor: '#dc2626',
                                    color: 'white',
                                    fontWeight: 'bold',
                                    letterSpacing: '0.1em',
                                    borderRadius: '9999px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s',
                                    fontSize: '1rem',
                                    textTransform: 'uppercase'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#ef4444';
                                    e.currentTarget.style.boxShadow = '0 0 20px rgba(239, 68, 68, 0.5)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = '#dc2626';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                Play Again
                            </button>
                        </div>
                    )}
                </div>

                {/* Bottom Bar */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    fontSize: '0.75rem',
                    color: 'rgba(255, 255, 255, 0.3)',
                    textTransform: 'uppercase'
                }}>
                    <div>Face Tracking v2.0</div>
                    <div>Status: {gameState === 'playing' ? 'COMBAT ACTIVE' : 'IDLE'}</div>
                </div>
            </div>
        </div>
    );
}
