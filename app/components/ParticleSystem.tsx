/*
 * Enhanced Particle System
 * Coin bursts, character trails, lane change effects, collision explosions
 */

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Particle {
    position: THREE.Vector3;
    velocity: THREE.Vector3;
    life: number;
    maxLife: number;
    size: number;
    color: THREE.Color;
}

class ParticleManager {
    particles: Particle[] = [];
    dummy = new THREE.Object3D();

    emit(position: THREE.Vector3, count: number, config: {
        velocityRange?: number;
        lifeRange?: [number, number];
        sizeRange?: [number, number];
        color?: THREE.Color;
        spread?: number;
    } = {}) {
        const {
            velocityRange = 2,
            lifeRange = [0.5, 1],
            sizeRange = [0.1, 0.3],
            color = new THREE.Color(0xffd700),
            spread = 1
        } = config;

        for (let i = 0; i < count; i++) {
            this.particles.push({
                position: position.clone(),
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * velocityRange * spread,
                    Math.random() * velocityRange,
                    (Math.random() - 0.5) * velocityRange * spread
                ),
                life: 1,
                maxLife: lifeRange[0] + Math.random() * (lifeRange[1] - lifeRange[0]),
                size: sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]),
                color: color.clone()
            });
        }
    }

    update(deltaTime: number, meshRef: React.RefObject<THREE.InstancedMesh>) {
        if (!meshRef.current) return;

        // Update all particles
        this.particles = this.particles.filter(p => {
            p.life -= deltaTime / p.maxLife;
            if (p.life <= 0) return false;

            p.velocity.y -= 9.8 * deltaTime; // Gravity
            p.position.add(p.velocity.clone().multiplyScalar(deltaTime));

            return true;
        });

        // Update instance matrices
        for (let i = 0; i < Math.min(this.particles.length, meshRef.current.count); i++) {
            const p = this.particles[i];
            this.dummy.position.copy(p.position);
            this.dummy.scale.setScalar(p.size * p.life);
            this.dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, this.dummy.matrix);

            // Update color
            const color = p.color.clone().multiplyScalar(p.life);
            meshRef.current.setColorAt(i, color);
        }

        // Hide unused instances
        for (let i = this.particles.length; i < meshRef.current.count; i++) {
            this.dummy.scale.setScalar(0);
            this.dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, this.dummy.matrix);
        }

        meshRef.current.instanceMatrix.needsUpdate = true;
        if (meshRef.current.instanceColor) {
            meshRef.current.instanceColor.needsUpdate = true;
        }
    }
}

export default function EnhancedParticleSystem() {
    const particleRef = useRef<THREE.InstancedMesh>(null);
    const manager = useMemo(() => new ParticleManager(), []);

    useFrame((state, delta) => {
        manager.update(delta, particleRef);
    });

    // Expose manager globally for other components
    React.useEffect(() => {
        (window as any).particleManager = manager;
    }, [manager]);

    return (
        <instancedMesh ref={particleRef} args={[undefined, undefined, 500]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial transparent opacity={0.8} />
        </instancedMesh>
    );
}

// Trail Effect Component
export function CharacterTrail({ position }: { position: THREE.Vector3 }) {
    const trailRef = useRef<THREE.Points>(null);
    const positions = useRef<number[]>([]);
    const maxPoints = 30;

    useFrame(() => {
        if (!trailRef.current) return;

        // Add current position
        positions.current.push(position.x, position.y, position.z);

        // Keep only last maxPoints
        if (positions.current.length > maxPoints * 3) {
            positions.current = positions.current.slice(-maxPoints * 3);
        }

        const geometry = trailRef.current.geometry;
        const positionAttribute = new THREE.Float32BufferAttribute(positions.current, 3);
        geometry.setAttribute('position', positionAttribute);
    });

    return (
        <points ref={trailRef}>
            <bufferGeometry />
            <pointsMaterial
                color="#00ffff"
                size={0.15}
                transparent
                opacity={0.6}
                sizeAttenuation
            />
        </points>
    );
}


// Speed Lines Component
export function SpeedLines({ enabled }: { enabled: boolean }) {
    const linesRef = useRef<THREE.Group>(null);

    useFrame(() => {
        if (!linesRef.current || !enabled) return;

        linesRef.current.children.forEach((line, i) => {
            line.position.z += 0.5;
            if (line.position.z > 5) {
                line.position.z = -20;
            }
        });
    });

    if (!enabled) return null;

    return (
        <group ref={linesRef}>
            {Array.from({ length: 20 }).map((_, i) => {
                const angle = (i / 20) * Math.PI * 2;
                const radius = 15;
                return (
                    <mesh
                        key={i}
                        position={[
                            Math.cos(angle) * radius,
                            Math.sin(angle) * radius,
                            -i * 2
                        ]}
                        rotation={[0, -angle, 0]}
                    >
                        <boxGeometry args={[0.05, 0.05, 4]} />
                        <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
                    </mesh>
                );
            })}
        </group>
    );
}

// Coin Sparkle Effect
export function coinSparkle(position: THREE.Vector3) {
    const manager = (window as any).particleManager as ParticleManager;
    if (manager) {
        manager.emit(position, 15, {
            velocityRange: 3,
            lifeRange: [0.3, 0.6],
            sizeRange: [0.1, 0.2],
            color: new THREE.Color(0xffd700),
            spread: 1.5
        });
    }
}

// Collision Explosion
export function collisionExplosion(position: THREE.Vector3) {
    const manager = (window as any).particleManager as ParticleManager;
    if (manager) {
        manager.emit(position, 30, {
            velocityRange: 5,
            lifeRange: [0.4, 0.8],
            sizeRange: [0.15, 0.35],
            color: new THREE.Color(0xff4444),
            spread: 2
        });
    }
}

// Lane Change Dust
export function laneChangeDust(position: THREE.Vector3) {
    const manager = (window as any).particleManager as ParticleManager;
    if (manager) {
        manager.emit(position, 8, {
            velocityRange: 1.5,
            lifeRange: [0.2, 0.4],
            sizeRange: [0.2, 0.4],
            color: new THREE.Color(0xaaaaaa),
            spread: 0.8
        });
    }
}
