/*
 * Enhanced Colorful Background
 * More interesting visuals with movement and variety
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function ColorfulBackground() {
    const starsRef = useRef<THREE.Points>(null);
    const ringsRef = useRef<THREE.Group>(null);
    const particlesRef = useRef<THREE.Points>(null);

    useFrame((state) => {
        const time = state.clock.getElapsedTime();

        // Rotate stars slowly
        if (starsRef.current) {
            starsRef.current.rotation.y += 0.0002;
        }

        // Rotate rings
        if (ringsRef.current) {
            ringsRef.current.rotation.z = time * 0.1;
        }

        // Animate particles
        if (particlesRef.current) {
            particlesRef.current.rotation.y = time * 0.05;
        }
    });

    // Create starfield
    const starPositions = React.useMemo(() => {
        const positions = new Float32Array(200 * 3);
        for (let i = 0; i < 200; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 1] = Math.random() * 50;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
        }
        return positions;
    }, []);

    // Create floating particles
    const particlePositions = React.useMemo(() => {
        const positions = new Float32Array(100 * 3);
        for (let i = 0; i < 100; i++) {
            const angle = (i / 100) * Math.PI * 2;
            const radius = 20 + Math.random() * 10;
            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = Math.random() * 30;
            positions[i * 3 + 2] = Math.sin(angle) * radius;
        }
        return positions;
    }, []);

    return (
        <>
            {/* Layered Sky Gradients */}
            <mesh position={[0, 30, -60]}>
                <planeGeometry args={[200, 60]} />
                <meshBasicMaterial color="#1a0033" transparent opacity={0.9} />
            </mesh>

            <mesh position={[0, 20, -50]}>
                <planeGeometry args={[180, 40]} />
                <meshBasicMaterial color="#2d0066" transparent opacity={0.7} />
            </mesh>

            <mesh position={[0, 10, -40]}>
                <planeGeometry args={[160, 30]} />
                <meshBasicMaterial color="#4a148c" transparent opacity={0.5} />
            </mesh>

            {/* Stars */}
            <points ref={starsRef}>
                <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        count={200}
                        array={starPositions}
                        itemSize={3}
                    />
                </bufferGeometry>
                <pointsMaterial
                    size={0.4}
                    color="#ffffff"
                    transparent
                    opacity={0.9}
                    sizeAttenuation
                />
            </points>

            {/* Floating Particles */}
            <points ref={particlesRef}>
                <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        count={100}
                        array={particlePositions}
                        itemSize={3}
                    />
                </bufferGeometry>
                <pointsMaterial
                    size={0.6}
                    color="#00ffff"
                    transparent
                    opacity={0.4}
                    sizeAttenuation
                />
            </points>

            {/* Rotating Rings in Background */}
            <group ref={ringsRef} position={[0, 8, -30]}>
                {[5, 7, 9].map((radius, i) => (
                    <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[radius, 0.1, 16, 100]} />
                        <meshBasicMaterial
                            color={`hsl(${i * 60 + 180}, 80%, 60%)`}
                            transparent
                            opacity={0.3}
                        />
                    </mesh>
                ))}
            </group>

            {/* Rainbow Light Pillars on Sides */}
            {Array.from({ length: 12 }).map((_, i) => {
                const z = -i * 12;
                const hue = (i * 30) % 360;

                return (
                    <React.Fragment key={i}>
                        {/* Left pillar */}
                        <mesh position={[-10, 6, z]}>
                            <boxGeometry args={[0.6, 12, 0.6]} />
                            <meshStandardMaterial
                                color={`hsl(${hue}, 100%, 60%)`}
                                emissive={`hsl(${hue}, 100%, 50%)`}
                                emissiveIntensity={0.6}
                                transparent
                                opacity={0.8}
                            />
                        </mesh>
                        <pointLight
                            position={[-10, 6, z]}
                            color={`hsl(${hue}, 100%, 60%)`}
                            intensity={3}
                            distance={18}
                        />

                        {/* Right pillar */}
                        <mesh position={[10, 6, z]}>
                            <boxGeometry args={[0.6, 12, 0.6]} />
                            <meshStandardMaterial
                                color={`hsl(${(hue + 180) % 360}, 100%, 60%)`}
                                emissive={`hsl(${(hue + 180) % 360}, 100%, 50%)`}
                                emissiveIntensity={0.6}
                                transparent
                                opacity={0.8}
                            />
                        </mesh>
                        <pointLight
                            position={[10, 6, z]}
                            color={`hsl(${(hue + 180) % 360}, 100%, 60%)`}
                            intensity={3}
                            distance={18}
                        />
                    </React.Fragment>
                );
            })}

            {/* Floating Crystal Orbs */}
            {Array.from({ length: 10 }).map((_, i) => {
                const x = (i % 2 === 0 ? -8 : 8) + (Math.random() - 0.5) * 2;
                const y = 4 + Math.sin(i * 0.5) * 4;
                const z = -i * 15;
                const hue = (i * 36) % 360;

                return (
                    <group key={`orb-${i}`} position={[x, y, z]}>
                        <mesh>
                            <octahedronGeometry args={[0.7, 0]} />
                            <meshStandardMaterial
                                color={`hsl(${hue}, 100%, 60%)`}
                                emissive={`hsl(${hue}, 100%, 50%)`}
                                emissiveIntensity={1}
                                transparent
                                opacity={0.7}
                            />
                        </mesh>
                        {/* Glow sphere */}
                        <mesh scale={1.5}>
                            <sphereGeometry args={[0.7, 16, 16]} />
                            <meshBasicMaterial
                                color={`hsl(${hue}, 100%, 50%)`}
                                transparent
                                opacity={0.2}
                            />
                        </mesh>
                    </group>
                );
            })}

            {/* Energy Beams */}
            {Array.from({ length: 8 }).map((_, i) => {
                const z = -i * 18;
                const hue = (i * 45) % 360;

                return (
                    <mesh key={`beam-${i}`} position={[0, 15, z]} rotation={[0, 0, Math.PI / 4]}>
                        <boxGeometry args={[0.3, 30, 0.3]} />
                        <meshBasicMaterial
                            color={`hsl(${hue}, 100%, 70%)`}
                            transparent
                            opacity={0.15}
                        />
                    </mesh>
                );
            })}

            {/* Neon Grid Floor (below road) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
                <planeGeometry args={[50, 200]} />
                <meshBasicMaterial
                    color="#050510"
                    transparent
                    opacity={0.8}
                />
            </mesh>

            {/* Glowing Grid Lines */}
            {Array.from({ length: 25 }).map((_, i) => (
                <React.Fragment key={`grid-${i}`}>
                    {/* Vertical lines */}
                    <mesh
                        position={[-25 + i * 2, -1.4, 0]}
                        rotation={[-Math.PI / 2, 0, 0]}
                    >
                        <planeGeometry args={[0.08, 200]} />
                        <meshBasicMaterial
                            color="#00ffff"
                            transparent
                            opacity={0.4}
                        />
                    </mesh>
                </React.Fragment>
            ))}

            {/* Horizontal grid lines (perspective effect) */}
            {Array.from({ length: 40 }).map((_, i) => (
                <mesh
                    key={`h-grid-${i}`}
                    position={[0, -1.4, -i * 5]}
                    rotation={[-Math.PI / 2, 0, 0]}
                >
                    <planeGeometry args={[50, 0.08]} />
                    <meshBasicMaterial
                        color="#ff00ff"
                        transparent
                        opacity={0.3}
                    />
                </mesh>
            ))}

            {/* Atmospheric fog spheres */}
            {Array.from({ length: 6 }).map((_, i) => {
                const x = (Math.random() - 0.5) * 20;
                const y = 8 + Math.random() * 8;
                const z = -20 - i * 20;

                return (
                    <mesh key={`fog-${i}`} position={[x, y, z]}>
                        <sphereGeometry args={[3, 16, 16]} />
                        <meshBasicMaterial
                            color="#6a0dad"
                            transparent
                            opacity={0.1}
                        />
                    </mesh>
                );
            })}
        </>
    );
}
