/*
 * Background Environment Component
 * Scrolling buildings, clouds, and animated ground
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function MovingBackground() {
    const buildingsRef = useRef<THREE.Group>(null);
    const cloudsRef = useRef<THREE.Group>(null);
    const gridRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        const time = state.clock.getElapsedTime();

        // Move buildings backwards
        if (buildingsRef.current) {
            buildingsRef.current.children.forEach((building, i) => {
                building.position.z += 0.15;
                if (building.position.z > 20) {
                    building.position.z = -100;
                }
            });
        }

        // Move clouds slowly
        if (cloudsRef.current) {
            cloudsRef.current.children.forEach((cloud) => {
                cloud.position.z += 0.05;
                if (cloud.position.z > 30) {
                    cloud.position.z = -80;
                }
            });
        }

        // Animate grid
        if (gridRef.current && gridRef.current.material) {
            const material = gridRef.current.material as THREE.MeshBasicMaterial;
            if (material.map) {
                material.map.offset.y = (time * 0.5) % 1;
            }
        }
    });

    // Create grid texture
    const gridTexture = React.useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d')!;

        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, 512, 512);

        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.3;

        const gridSize = 64;
        for (let i = 0; i <= 512; i += gridSize) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, 512);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0, i);
            ctx.lineTo(512, i);
            ctx.stroke();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(4, 20);
        return texture;
    }, []);

    return (
        <>
            {/* Animated Grid Floor */}
            <mesh ref={gridRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
                <planeGeometry args={[50, 200]} />
                <meshBasicMaterial map={gridTexture} transparent opacity={0.3} />
            </mesh>

            {/* Buildings on Left Side */}
            <group ref={buildingsRef}>
                {Array.from({ length: 8 }).map((_, i) => {
                    const height = 8 + Math.random() * 15;
                    const width = 3 + Math.random() * 2;
                    const z = -i * 25;
                    const x = -12;

                    return (
                        <group key={`left-${i}`} position={[x, height / 2, z]}>
                            {/* Building body */}
                            <mesh>
                                <boxGeometry args={[width, height, 4]} />
                                <meshStandardMaterial
                                    color={`hsl(${200 + i * 10}, 50%, ${20 + Math.random() * 10}%)`}
                                    roughness={0.8}
                                />
                            </mesh>

                            {/* Windows */}
                            {Array.from({ length: Math.floor(height / 2) }).map((_, floor) => (
                                <React.Fragment key={floor}>
                                    {Array.from({ length: 3 }).map((_, window_i) => (
                                        <mesh
                                            key={window_i}
                                            position={[
                                                -width / 2 + (window_i + 1) * (width / 4),
                                                -height / 2 + floor * 2 + 1,
                                                2.01
                                            ]}
                                        >
                                            <boxGeometry args={[0.4, 0.6, 0.05]} />
                                            <meshBasicMaterial
                                                color={Math.random() > 0.7 ? '#ffff00' : '#1a1a2e'}
                                                emissive={Math.random() > 0.7 ? '#ffaa00' : '#000000'}
                                                emissiveIntensity={0.8}
                                            />
                                        </mesh>
                                    ))}
                                </React.Fragment>
                            ))}
                        </group>
                    );
                })}

                {/* Buildings on Right Side (mirror) */}
                {Array.from({ length: 8 }).map((_, i) => {
                    const height = 8 + Math.random() * 15;
                    const width = 3 + Math.random() * 2;
                    const z = -i * 25 - 12;
                    const x = 12;

                    return (
                        <group key={`right-${i}`} position={[x, height / 2, z]}>
                            <mesh>
                                <boxGeometry args={[width, height, 4]} />
                                <meshStandardMaterial
                                    color={`hsl(${200 + i * 10}, 50%, ${20 + Math.random() * 10}%)`}
                                    roughness={0.8}
                                />
                            </mesh>

                            {Array.from({ length: Math.floor(height / 2) }).map((_, floor) => (
                                <React.Fragment key={floor}>
                                    {Array.from({ length: 3 }).map((_, window_i) => (
                                        <mesh
                                            key={window_i}
                                            position={[
                                                -width / 2 + (window_i + 1) * (width / 4),
                                                -height / 2 + floor * 2 + 1,
                                                2.01
                                            ]}
                                        >
                                            <boxGeometry args={[0.4, 0.6, 0.05]} />
                                            <meshBasicMaterial
                                                color={Math.random() > 0.7 ? '#ffff00' : '#1a1a2e'}
                                                emissive={Math.random() > 0.7 ? '#ffaa00' : '#000000'}
                                                emissiveIntensity={0.8}
                                            />
                                        </mesh>
                                    ))}
                                </React.Fragment>
                            ))}
                        </group>
                    );
                })}
            </group>

            {/* Clouds */}
            <group ref={cloudsRef}>
                {Array.from({ length: 6 }).map((_, i) => {
                    const x = (i % 2 === 0 ? -8 : 8) + (Math.random() - 0.5) * 4;
                    const y = 15 + Math.random() * 5;
                    const z = -i * 20;

                    return (
                        <group key={i} position={[x, y, z]}>
                            <mesh>
                                <sphereGeometry args={[1.5, 12, 12]} />
                                <meshStandardMaterial color="#ffffff" transparent opacity={0.6} />
                            </mesh>
                            <mesh position={[1, 0, 0]}>
                                <sphereGeometry args={[1.2, 12, 12]} />
                                <meshStandardMaterial color="#ffffff" transparent opacity={0.6} />
                            </mesh>
                            <mesh position={[-1, 0, 0]}>
                                <sphereGeometry args={[1, 12, 12]} />
                                <meshStandardMaterial color="#ffffff" transparent opacity={0.6} />
                            </mesh>
                        </group>
                    );
                })}
            </group>

            {/* Lamp Posts */}
            {Array.from({ length: 10 }).map((_, i) => {
                const z = -i * 20;
                return (
                    <React.Fragment key={i}>
                        {/* Left side */}
                        <group position={[-6, 0, z]}>
                            <mesh position={[0, 2, 0]}>
                                <cylinderGeometry args={[0.08, 0.08, 4, 8]} />
                                <meshStandardMaterial color="#2c3e50" roughness={0.7} metalness={0.3} />
                            </mesh>
                            <mesh position={[0.5, 3.8, 0]}>
                                <boxGeometry args={[0.8, 0.3, 0.3]} />
                                <meshStandardMaterial color="#34495e" />
                            </mesh>
                            <pointLight position={[0.5, 3.8, 0]} color="#ffeecc" intensity={2} distance={8} />
                        </group>

                        {/* Right side */}
                        <group position={[6, 0, z]}>
                            <mesh position={[0, 2, 0]}>
                                <cylinderGeometry args={[0.08, 0.08, 4, 8]} />
                                <meshStandardMaterial color="#2c3e50" roughness={0.7} metalness={0.3} />
                            </mesh>
                            <mesh position={[-0.5, 3.8, 0]}>
                                <boxGeometry args={[0.8, 0.3, 0.3]} />
                                <meshStandardMaterial color="#34495e" />
                            </mesh>
                            <pointLight position={[-0.5, 3.8, 0]} color="#ffeecc" intensity={2} distance={8} />
                        </group>
                    </React.Fragment>
                );
            })}
        </>
    );
}
