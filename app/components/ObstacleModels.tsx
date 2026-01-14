/*
 * Realistic Obstacle Models
 * Detailed 3D obstacles for runner game
 */

import React from 'react';
import * as THREE from 'three';

interface ObstacleModelProps {
    type: number; // 0 = barrier, 1 = low barrier
    position: [number, number, number];
}

export function TrafficBarrier() {
    return (
        <group>
            {/* Orange and white striped barrier */}
            <mesh position={[0, 0.15, 0]}>
                <boxGeometry args={[2.4, 0.18, 0.75]} />
                <meshStandardMaterial color="#e67e22" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
                <boxGeometry args={[2.4, 0.18, 0.75]} />
                <meshStandardMaterial color="#ffffff" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.61, 0]}>
                <boxGeometry args={[2.4, 0.18, 0.75]} />
                <meshStandardMaterial color="#e67e22" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.84, 0]}>
                <boxGeometry args={[2.4, 0.18, 0.75]} />
                <meshStandardMaterial color="#ffffff" roughness={0.85} />
            </mesh>

            {/* Metal legs */}
            <mesh position={[-1, -0.35, 0.25]}>
                <boxGeometry args={[0.12, 0.7, 0.12]} />
                <meshStandardMaterial color="#34495e" roughness={0.6} metalness={0.4} />
            </mesh>
            <mesh position={[1, -0.35, 0.25]}>
                <boxGeometry args={[0.12, 0.7, 0.12]} />
                <meshStandardMaterial color="#34495e" roughness={0.6} metalness={0.4} />
            </mesh>
            <mesh position={[-1, -0.35, -0.25]}>
                <boxGeometry args={[0.12, 0.7, 0.12]} />
                <meshStandardMaterial color="#34495e" roughness={0.6} metalness={0.4} />
            </mesh>
            <mesh position={[1, -0.35, -0.25]}>
                <boxGeometry args={[0.12, 0.7, 0.12]} />
                <meshStandardMaterial color="#34495e" roughness={0.6} metalness={0.4} />
            </mesh>

            {/* Warning light */}
            <mesh position={[0, 1.1, 0]}>
                <cylinderGeometry args={[0.08, 0.08, 0.12, 12]} />
                <meshStandardMaterial color="#f39c12" emissive="#f39c12" emissiveIntensity={0.8} />
            </mesh>
        </group>
    );
}

export function WoodenCrate() {
    return (
        <group>
            {/* Main crate body */}
            <mesh>
                <boxGeometry args={[2, 2, 0.85]} />
                <meshStandardMaterial color="#8b4513" roughness={0.92} />
            </mesh>

            {/* Wooden planks on front */}
            {[-0.75, -0.25, 0.25, 0.75].map((x, i) => (
                <mesh key={i} position={[x, 0, 0.44]}>
                    <boxGeometry args={[0.14, 2, 0.06]} />
                    <meshStandardMaterial color="#654321" roughness={0.95} />
                </mesh>
            ))}

            {/* Horizontal supports */}
            <mesh position={[0, 0.85, 0.44]}>
                <boxGeometry args={[2, 0.12, 0.06]} />
                <meshStandardMaterial color="#654321" roughness={0.95} />
            </mesh>
            <mesh position={[0, -0.85, 0.44]}>
                <boxGeometry args={[2, 0.12, 0.06]} />
                <meshStandardMaterial color="#654321" roughness={0.95} />
            </mesh>

            {/* Metal corners */}
            {[
                [-0.95, 0.95, 0.4],
                [0.95, 0.95, 0.4],
                [-0.95, -0.95, 0.4],
                [0.95, -0.95, 0.4]
            ].map((pos, i) => (
                <mesh key={i} position={pos as [number, number, number]}>
                    <boxGeometry args={[0.08, 0.08, 0.1]} />
                    <meshStandardMaterial color="#7f8c8d" roughness={0.5} metalness={0.6} />
                </mesh>
            ))}
        </group>
    );
}

export function ConcretePillar() {
    return (
        <group>
            {/* Main concrete block */}
            <mesh>
                <boxGeometry args={[2.2, 2.2, 0.9]} />
                <meshStandardMaterial color="#95a5a6" roughness={0.96} />
            </mesh>

            {/* Dark grooves for detail */}
            <mesh position={[0, 0.95, 0.46]}>
                <boxGeometry args={[2, 0.08, 0.05]} />
                <meshStandardMaterial color="#7f8c8d" roughness={0.95} />
            </mesh>
            <mesh position={[0, -0.95, 0.46]}>
                <boxGeometry args={[2, 0.08, 0.05]} />
                <meshStandardMaterial color="#7f8c8d" roughness={0.95} />
            </mesh>
            <mesh position={[-0.95, 0, 0.46]}>
                <boxGeometry args={[0.08, 2, 0.05]} />
                <meshStandardMaterial color="#7f8c8d" roughness={0.95} />
            </mesh>
            <mesh position={[0.95, 0, 0.46]}>
                <boxGeometry args={[0.08, 2, 0.05]} />
                <meshStandardMaterial color="#7f8c8d" roughness={0.95} />
            </mesh>

            {/* Worn texture spots */}
            <mesh position={[0.3, 0.4, 0.47]}>
                <sphereGeometry args={[0.15, 12, 12]} />
                <meshStandardMaterial color="#a8b5b6" roughness={0.98} />
            </mesh>
            <mesh position={[-0.5, -0.3, 0.47]}>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshStandardMaterial color="#a8b5b6" roughness={0.98} />
            </mesh>
        </group>
    );
}

export function LowBarrier() {
    return (
        <group>
            {/* Police/construction tape barrier */}
            <mesh position={[0, 0, 0]}>
                <boxGeometry args={[2.8, 0.45, 0.08]} />
                <meshStandardMaterial color="#f1c40f" roughness={0.7} emissive="#f39c12" emissiveIntensity={0.3} />
            </mesh>

            {/* Black stripes */}
            {[-1, -0.3, 0.4, 1.1].map((x, i) => (
                <mesh key={i} position={[x, 0, 0.05]}>
                    <boxGeometry args={[0.25, 0.42, 0.02]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>
            ))}

            {/* Support poles */}
            <mesh position={[-1.3, -1, 0]}>
                <cylinderGeometry args={[0.06, 0.08, 2, 12]} />
                <meshStandardMaterial color="#e74c3c" roughness={0.6} />
            </mesh>
            <mesh position={[1.3, -1, 0]}>
                <cylinderGeometry args={[0.06, 0.08, 2, 12]} />
                <meshStandardMaterial color="#e74c3c" roughness={0.6} />
            </mesh>

            {/* Cone bases */}
            <mesh position={[-1.3, -2, 0]}>
                <cylinderGeometry args={[0.25, 0.3, 0.15, 12]} />
                <meshStandardMaterial color="#34495e" roughness={0.8} />
            </mesh>
            <mesh position={[1.3, -2, 0]}>
                <cylinderGeometry args={[0.25, 0.3, 0.15, 12]} />
                <meshStandardMaterial color="#34495e" roughness={0.8} />
            </mesh>
        </group>
    );
}

// Not used with instanced mesh, but kept for reference
export default function ObstacleModel({ type, position }: ObstacleModelProps) {
    return (
        <group position={position}>
            {type === 1 ? <LowBarrier /> : <TrafficBarrier />}
        </group>
    );
}
