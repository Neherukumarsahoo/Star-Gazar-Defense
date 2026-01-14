'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Sphere, Box } from '@react-three/drei';
import * as THREE from 'three';
import { gameControlState } from './FacialInput';
import CharacterModel from './CharacterModel';
import { ColorfulBackground } from './ColorfulBackground';

// --- CONSTANTS ---
const OBSTACLE_COUNT = 30;
const COIN_COUNT = 20;
const POWERUP_COUNT = 5;
const SPAWN_DISTANCE = -50;
const INITIAL_SPEED = 0.08;
const INITIAL_SPAWN_INTERVAL = 50;
const LANE_WIDTH = 3;

// --- TYPES ---
type GameState = 'intro' | 'playing' | 'gameover' | 'tutorial';
type PowerUpType = 'shield' | 'slowmo' | 'magnet';

// Sound manager
class SoundManager {
    private sounds: Map<string, HTMLAudioElement> = new Map();
    private enabled = true;

    load(name: string, url: string) {
        const audio = new Audio(url);
        audio.preload = 'auto';
        this.sounds.set(name, audio);
    }

    play(name: string, volume = 1.0) {
        if (!this.enabled) return;
        const sound = this.sounds.get(name);
        if (sound) {
            sound.currentTime = 0;
            sound.volume = volume;
            sound.play().catch(() => { });
        }
    }

    toggle() {
        this.enabled = !this.enabled;
    }
}

const soundManager = new SoundManager();

class PowerUpPool {
    count: number;
    positions: Float32Array;
    active: Uint8Array;
    types: Uint8Array; // 0=shield, 1=slowmo, 2=magnet
    collected: Uint8Array;
    meshRef: React.MutableRefObject<THREE.InstancedMesh | null>;
    dummy = new THREE.Object3D();

    constructor(count: number, meshRef: React.MutableRefObject<THREE.InstancedMesh | null>) {
        this.count = count;
        this.meshRef = meshRef;
        this.positions = new Float32Array(count * 3);
        this.active = new Uint8Array(count);
        this.types = new Uint8Array(count);
        this.collected = new Uint8Array(count);
    }

    spawn(lane: number, type: number, z: number) {
        for (let i = 0; i < this.count; i++) {
            if (this.active[i] === 0) {
                this.active[i] = 1;
                this.types[i] = type;
                this.collected[i] = 0;
                const x = (lane - 1) * LANE_WIDTH;
                this.positions[i * 3] = x;
                this.positions[i * 3 + 1] = 1.5;
                this.positions[i * 3 + 2] = z;
                return i;
            }
        }
        return -1;
    }

    updateMatrix() {
        if (!this.meshRef.current) return;

        for (let i = 0; i < this.count; i++) {
            if (this.active[i] && !this.collected[i]) {
                this.dummy.position.set(
                    this.positions[i * 3],
                    this.positions[i * 3 + 1] + Math.sin(Date.now() * 0.003) * 0.2,
                    this.positions[i * 3 + 2]
                );
                this.dummy.rotation.y += 0.05;
                this.dummy.scale.setScalar(0.6);
            } else {
                this.dummy.scale.setScalar(0);
            }
            this.dummy.updateMatrix();
            this.meshRef.current.setMatrixAt(i, this.dummy.matrix);
        }
        this.meshRef.current.instanceMatrix.needsUpdate = true;
    }
}

class CoinPool {
    count: number;
    positions: Float32Array;
    active: Uint8Array;
    collected: Uint8Array;
    meshRef: React.MutableRefObject<THREE.InstancedMesh | null>;
    dummy = new THREE.Object3D();

    constructor(count: number, meshRef: React.MutableRefObject<THREE.InstancedMesh | null>) {
        this.count = count;
        this.meshRef = meshRef;
        this.positions = new Float32Array(count * 3);
        this.active = new Uint8Array(count);
        this.collected = new Uint8Array(count);
    }

    spawn(lane: number, z: number) {
        for (let i = 0; i < this.count; i++) {
            if (this.active[i] === 0) {
                this.active[i] = 1;
                this.collected[i] = 0;
                const x = (lane - 1) * LANE_WIDTH;
                this.positions[i * 3] = x;
                this.positions[i * 3 + 1] = 1;
                this.positions[i * 3 + 2] = z;
                return i;
            }
        }
        return -1;
    }

    updateMatrix() {
        if (!this.meshRef.current) return;

        for (let i = 0; i < this.count; i++) {
            if (this.active[i] && !this.collected[i]) {
                this.dummy.position.set(
                    this.positions[i * 3],
                    this.positions[i * 3 + 1],
                    this.positions[i * 3 + 2]
                );
                this.dummy.rotation.y += 0.05;
                this.dummy.scale.setScalar(0.5);
            } else {
                this.dummy.scale.setScalar(0);
            }
            this.dummy.updateMatrix();
            this.meshRef.current.setMatrixAt(i, this.dummy.matrix);
        }
        this.meshRef.current.instanceMatrix.needsUpdate = true;
    }
}

class ObstaclePool {
    count: number;
    positions: Float32Array;
    active: Uint8Array;
    lanes: Uint8Array;
    types: Uint8Array;
    meshRef: React.MutableRefObject<THREE.InstancedMesh | null>;
    dummy = new THREE.Object3D();

    constructor(count: number, meshRef: React.MutableRefObject<THREE.InstancedMesh | null>) {
        this.count = count;
        this.meshRef = meshRef;
        this.positions = new Float32Array(count * 3);
        this.active = new Uint8Array(count);
        this.lanes = new Uint8Array(count);
        this.types = new Uint8Array(count);
    }

    spawn(lane: number, type: number, z: number) {
        for (let i = 0; i < this.count; i++) {
            if (this.active[i] === 0) {
                this.active[i] = 1;
                this.lanes[i] = lane;
                this.types[i] = type;
                const x = (lane - 1) * LANE_WIDTH;
                this.positions[i * 3] = x;
                this.positions[i * 3 + 1] = type === 1 ? 2 : 1;
                this.positions[i * 3 + 2] = z;
                return i;
            }
        }
        return -1;
    }

    updateMatrix() {
        if (!this.meshRef.current) return;

        for (let i = 0; i < this.count; i++) {
            if (this.active[i]) {
                this.dummy.position.set(
                    this.positions[i * 3],
                    this.positions[i * 3 + 1],
                    this.positions[i * 3 + 2]
                );

                if (this.types[i] === 1) {
                    this.dummy.scale.set(2, 0.5, 1);
                } else {
                    this.dummy.scale.set(2, 2, 1);
                }
            } else {
                this.dummy.scale.setScalar(0);
            }
            this.dummy.updateMatrix();
            this.meshRef.current.setMatrixAt(i, this.dummy.matrix);
        }
        this.meshRef.current.instanceMatrix.needsUpdate = true;
    }
}

function ScreenShake({ intensity, onComplete }: { intensity: number, onComplete: () => void }) {
    const { camera } = useThree();
    const originalPos = useRef(new THREE.Vector3());
    const shakeTime = useRef(0);

    useEffect(() => {
        originalPos.current.copy(camera.position);
        shakeTime.current = 0.3;
    }, [intensity, camera]);

    useFrame((state, delta) => {
        if (shakeTime.current > 0) {
            shakeTime.current -= delta;
            const shake = shakeTime.current * intensity;
            camera.position.x = originalPos.current.x + (Math.random() - 0.5) * shake;
            camera.position.y = originalPos.current.y + (Math.random() - 0.5) * shake;

            if (shakeTime.current <= 0) {
                camera.position.copy(originalPos.current);
                onComplete();
            }
        }
    });

    return null;
}

function GameLoop({
    gameState,
    onScore,
    onGameOver,
    onCollectCoin,
    onCombo,
    onPowerUp
}: {
    gameState: GameState,
    onScore: (n: number) => void,
    onGameOver: () => void,
    onCollectCoin: () => void,
    onCombo: (combo: number) => void,
    onPowerUp: (type: PowerUpType) => void
}) {
    const obstaclesRef = useRef<THREE.InstancedMesh>(null);
    const coinsRef = useRef<THREE.InstancedMesh>(null);
    const powerupsRef = useRef<THREE.InstancedMesh>(null);
    const playerRef = useRef<THREE.Group>(null);

    const [playerLane, setPlayerLane] = useState(1);
    const [isJumping, setIsJumping] = useState(false);
    const [isDucking, setIsDucking] = useState(false);
    const [shake, setShake] = useState(0);
    const [hasShield, setHasShield] = useState(false);
    const [isSlowMo, setIsSlowMo] = useState(false);
    const [hasMagnet, setHasMagnet] = useState(false);

    const obstacles = useMemo(() => new ObstaclePool(OBSTACLE_COUNT, obstaclesRef), []);
    const coins = useMemo(() => new CoinPool(COIN_COUNT, coinsRef), []);
    const powerups = useMemo(() => new PowerUpPool(POWERUP_COUNT, powerupsRef), []);

    const gameData = useRef({
        distance: 0,
        speed: INITIAL_SPEED,
        spawnInterval: INITIAL_SPAWN_INTERVAL,
        lastObstacleSpawn: 0,
        lastCoinSpawn: 0,
        lastPowerUpSpawn: 0,
        lastScoreUpdate: 0,
        combo: 0,
        lastObstacleDodged: 0,
    });

    useFrame((state, delta) => {
        if (gameState !== 'playing') return;

        const speedMultiplier = isSlowMo ? 0.5 : 1;
        const currentSpeed = gameData.current.speed * speedMultiplier;

        // Progressive difficulty
        gameData.current.distance += currentSpeed;
        if (Math.floor(gameData.current.distance) % 10 === 0 &&
            Math.floor(gameData.current.distance) !== gameData.current.lastScoreUpdate) {
            onScore(1);
            gameData.current.lastScoreUpdate = Math.floor(gameData.current.distance);

            if (Math.floor(gameData.current.distance) % 50 === 0) {
                gameData.current.speed = Math.min(0.25, gameData.current.speed + 0.02);
                gameData.current.spawnInterval = Math.max(20, gameData.current.spawnInterval - 2);
            }
        }

        // Player controls
        if (gameControlState.aim.x < -0.3 && playerLane > 0) {
            setPlayerLane(0);
        } else if (gameControlState.aim.x > 0.3 && playerLane < 2) {
            setPlayerLane(2);
        } else if (Math.abs(gameControlState.aim.x) < 0.2) {
            setPlayerLane(1);
        }

        if ((gameControlState.aim.y > 0.5 || gameControlState.isShooting) && !isJumping && !isDucking) {
            setIsJumping(true);
            soundManager.play('jump', 0.3);
            setTimeout(() => setIsJumping(false), 600);
        }

        if (gameControlState.aim.y < -0.5 && !isJumping && !isDucking) {
            setIsDucking(true);
            soundManager.play('duck', 0.3);
            setTimeout(() => setIsDucking(false), 600);
        }

        // Update player position
        if (playerRef.current) {
            const targetX = (playerLane - 1) * LANE_WIDTH;
            playerRef.current.position.x = targetX; // Instant movement - no delay!

            if (isJumping) {
                const jumpProgress = Math.sin((Date.now() % 600) / 600 * Math.PI);
                playerRef.current.position.y = 0.5 + jumpProgress * 2;
            } else if (isDucking) {
                playerRef.current.position.y = 0.2;
            } else {
                playerRef.current.position.y = 0.5;
            }
        }

        // Spawn obstacles
        gameData.current.lastObstacleSpawn++;
        if (gameData.current.lastObstacleSpawn > gameData.current.spawnInterval) {
            const randomLane = Math.floor(Math.random() * 3);
            const randomType = Math.random() > 0.7 ? 1 : 0;
            obstacles.spawn(randomLane, randomType, SPAWN_DISTANCE);
            gameData.current.lastObstacleSpawn = 0;
        }

        // Spawn coins
        gameData.current.lastCoinSpawn++;
        if (gameData.current.lastCoinSpawn > 60) {
            const randomLane = Math.floor(Math.random() * 3);
            coins.spawn(randomLane, SPAWN_DISTANCE - 10);
            gameData.current.lastCoinSpawn = 0;
        }

        // Spawn power-ups
        gameData.current.lastPowerUpSpawn++;
        if (gameData.current.lastPowerUpSpawn > 200) {
            const randomLane = Math.floor(Math.random() * 3);
            const randomType = Math.floor(Math.random() * 3);
            powerups.spawn(randomLane, randomType, SPAWN_DISTANCE - 15);
            gameData.current.lastPowerUpSpawn = 0;
        }

        // Move obstacles
        for (let i = 0; i < obstacles.count; i++) {
            if (obstacles.active[i]) {
                obstacles.positions[i * 3 + 2] += currentSpeed * 2;

                const obstacleZ = obstacles.positions[i * 3 + 2];
                const obstacleLane = obstacles.lanes[i];

                if (obstacleZ > -1 && obstacleZ < 1 && playerRef.current) {
                    if (obstacleLane === playerLane) {
                        const obstacleType = obstacles.types[i];
                        let hit = false;

                        if (obstacleType === 1) {
                            hit = !isDucking;
                        } else {
                            hit = !isJumping;
                        }

                        if (hit) {
                            if (hasShield) {
                                setHasShield(false);
                                obstacles.active[i] = 0;
                                soundManager.play('coin', 0.4);
                            } else {
                                obstacles.active[i] = 0;
                                soundManager.play('crash', 0.5);
                                setShake(0.5);
                                gameData.current.combo = 0;
                                onGameOver();
                            }
                        }
                    } else {
                        // Dodged obstacle - increment combo
                        if (obstacleZ > 0 && obstacleZ < 2 && gameData.current.lastObstacleDodged !== i) {
                            gameData.current.combo++;
                            gameData.current.lastObstacleDodged = i;
                            onCombo(gameData.current.combo);
                            if (gameData.current.combo % 5 === 0) {
                                soundManager.play('coin', 0.2);
                            }
                        }
                    }
                }

                if (obstacleZ > 10) {
                    obstacles.active[i] = 0;
                }
            }
        }

        // Move coins with magnet effect
        for (let i = 0; i < coins.count; i++) {
            if (coins.active[i] && !coins.collected[i]) {
                coins.positions[i * 3 + 2] += currentSpeed * 2;

                const coinZ = coins.positions[i * 3 + 2];
                const coinX = coins.positions[i * 3];
                const coinLane = Math.round((coinX / LANE_WIDTH) + 1);

                const collectRadius = hasMagnet ? 5 : 1;

                if (coinZ > -collectRadius && coinZ < collectRadius && playerRef.current) {
                    if (hasMagnet || coinLane === playerLane) {
                        coins.collected[i] = 1;
                        soundManager.play('coin', 0.4);
                        onCollectCoin();
                    }
                }

                if (coinZ > 10) {
                    coins.active[i] = 0;
                }
            }
        }

        // Move power-ups
        for (let i = 0; i < powerups.count; i++) {
            if (powerups.active[i] && !powerups.collected[i]) {
                powerups.positions[i * 3 + 2] += currentSpeed * 2;

                const powerupZ = powerups.positions[i * 3 + 2];
                const powerupX = powerups.positions[i * 3];
                const powerupLane = Math.round((powerupX / LANE_WIDTH) + 1);

                if (powerupZ > -1 && powerupZ < 1 && playerRef.current) {
                    if (powerupLane === playerLane) {
                        powerups.collected[i] = 1;
                        soundManager.play('coin', 0.6);

                        const type = powerups.types[i];
                        if (type === 0) {
                            setHasShield(true);
                            onPowerUp('shield');
                            setTimeout(() => setHasShield(false), 10000);
                        } else if (type === 1) {
                            setIsSlowMo(true);
                            onPowerUp('slowmo');
                            setTimeout(() => setIsSlowMo(false), 5000);
                        } else if (type === 2) {
                            setHasMagnet(true);
                            onPowerUp('magnet');
                            setTimeout(() => setHasMagnet(false), 8000);
                        }
                    }
                }

                if (powerupZ > 10) {
                    powerups.active[i] = 0;
                }
            }
        }

        obstacles.updateMatrix();
        coins.updateMatrix();
        powerups.updateMatrix();
    });

    useEffect(() => {
        obstacles.meshRef = obstaclesRef;
        coins.meshRef = coinsRef;
        powerups.meshRef = powerupsRef;

        soundManager.load('jump', 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiN0/LQfzEGHWy57+SeUQ4FN5bV79iVSQ4OYqzp7qhYFgU3n97IjTcGHnK+7uCoYBgGP6Ln7qtzJQUrfM33zIk5CAU=');
        soundManager.load('duck', 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiN0/LQfzEGHWy57+SeUQ4FN5bV79iVSQ4OYqzp7qhYFgU3n97IjTcGHnK+7uCoYBgGP6Ln7qtzJQUrfM33zIk5CAU=');
        soundManager.load('crash', 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiN0/LQfzEGHWy57+SeUQ4FN5bV79iVSQ4OYqzp7qhYFgU3n97IjTcGHnK+7uCoYBgGP6Ln7qtzJQUrfM33zIk5CAU=');
        soundManager.load('coin', 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiN0/LQfzEGHWy57+SeUQ4FN5bV79iVSQ4OYqzp7qhYFgU3n97IjTcGHnK+7uCoYBgGP6Ln7qtzJQUrfM33zIk5CAU=');
    }, [obstacles, coins, powerups]);

    return (
        <>
            {shake > 0 && <ScreenShake intensity={shake} onComplete={() => setShake(0)} />}

            {/* Colorful Background - Enabled! */}
            <ColorfulBackground />

            {/* Ground */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <planeGeometry args={[20, 100]} />
                <meshStandardMaterial color="#2a2a2a" />
            </mesh>

            {/* Lane markers */}
            <mesh position={[-LANE_WIDTH, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.1, 100]} />
                <meshBasicMaterial color="#ffff00" />
            </mesh>
            <mesh position={[LANE_WIDTH, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.1, 100]} />
                <meshBasicMaterial color="#ffff00" />
            </mesh>

            {/* Player - Animated Procedural Character */}
            <group ref={playerRef} position={[0, 0, 0]}>
                <CharacterModel
                    position={[0, 0.5, 0]}
                    scale={0.8}
                    hasShield={hasShield}
                    isJumping={isJumping}
                    isDucking={isDucking}
                />
            </group>

            {/* Obstacles - Orange Traffic Barriers */}
            <instancedMesh ref={obstaclesRef} args={[undefined, undefined, OBSTACLE_COUNT]}>
                <boxGeometry />
                <meshStandardMaterial
                    color="#e67e22"
                    emissive="#d35400"
                    emissiveIntensity={0.25}
                    roughness={0.85}
                    metalness={0.1}
                />
            </instancedMesh>

            {/* Coins - Realistic Gold Coins */}
            <instancedMesh ref={coinsRef} args={[undefined, undefined, COIN_COUNT]}>
                <cylinderGeometry args={[0.35, 0.35, 0.08, 24]} />
                <meshStandardMaterial
                    color="#ffd700"
                    emissive="#ff9900"
                    emissiveIntensity={0.6}
                    metalness={1}
                    roughness={0.15}
                />
            </instancedMesh>

            {/* Power-ups */}
            <instancedMesh ref={powerupsRef} args={[undefined, undefined, POWERUP_COUNT]}>
                <octahedronGeometry args={[0.4, 0]} />
                <meshStandardMaterial color="#ff00ff" emissive="#ff00ff" emissiveIntensity={1} />
            </instancedMesh>
        </>
    );
}

export default function GameCanvas({
    gameState,
    onScore,
    onGameOver,
    onCollectCoin,
    onCombo,
    onPowerUp
}: {
    gameState: GameState,
    onScore: (n: number) => void,
    onGameOver: () => void,
    onCollectCoin: () => void,
    onCombo: (combo: number) => void,
    onPowerUp: (type: PowerUpType) => void
}) {
    return (
        <Canvas>
            <PerspectiveCamera makeDefault position={[0, 3, 8]} rotation={[-0.3, 0, 0]} />
            <color attach="background" args={['#1a1a2e']} />
            <fog attach="fog" args={['#1a1a2e', 10, 50]} />

            <ambientLight intensity={0.5} />
            <directionalLight position={[5, 10, 5]} intensity={2} />

            <GameLoop
                gameState={gameState}
                onScore={onScore}
                onGameOver={onGameOver}
                onCollectCoin={onCollectCoin}
                onCombo={onCombo}
                onPowerUp={onPowerUp}
            />
        </Canvas>
    );
}

export type { PowerUpType };
