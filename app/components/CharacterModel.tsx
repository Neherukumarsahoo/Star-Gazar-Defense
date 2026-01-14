/*
 * Premium Human Character - Athletic Runner
 * Maximum detail and realism
 */

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface CharacterModelProps {
    position?: [number, number, number];
    rotation?: [number, number, number];
    scale?: number;
    hasShield?: boolean;
    isJumping?: boolean;
    isDucking?: boolean;
}

export default function CharacterModel({
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    scale = 1,
    hasShield = false,
    isJumping = false,
    isDucking = false
}: CharacterModelProps) {
    const groupRef = useRef<THREE.Group>(null);
    const leftLegRef = useRef<THREE.Group>(null);
    const rightLegRef = useRef<THREE.Group>(null);
    const leftArmRef = useRef<THREE.Group>(null);
    const rightArmRef = useRef<THREE.Group>(null);
    const torsoRef = useRef<THREE.Mesh>(null);
    const headGroupRef = useRef<THREE.Group>(null);

    // Premium color palette
    const skinColor = "#ffcba4";
    const shirtColor = hasShield ? "#22d3ee" : "#f97316"; // Orange or cyan
    const pantsColor = "#0f172a"; // Very dark blue
    const shoeColor = "#ffffff"; // White sneakers
    const hairColor = "#2d1b00";
    const beltColor = "#713f12";

    // Smooth athletic running animation
    useFrame((state) => {
        if (!groupRef.current) return;

        const time = state.clock.getElapsedTime();
        const speed = 5;

        if (isJumping) {
            if (leftLegRef.current) {
                leftLegRef.current.rotation.x = -1.1;
                const knee = leftLegRef.current.children[1] as THREE.Group;
                if (knee) knee.rotation.x = 1.5;
            }
            if (rightLegRef.current) {
                rightLegRef.current.rotation.x = -1.1;
                const knee = rightLegRef.current.children[1] as THREE.Group;
                if (knee) knee.rotation.x = 1.5;
            }
            if (leftArmRef.current) leftArmRef.current.rotation.x = -1.6;
            if (rightArmRef.current) rightArmRef.current.rotation.x = -1.6;
            if (torsoRef.current) torsoRef.current.rotation.x = -0.25;
            if (headGroupRef.current) headGroupRef.current.rotation.x = -0.15;

        } else if (isDucking) {
            if (leftLegRef.current) {
                leftLegRef.current.rotation.x = 0.9;
                const knee = leftLegRef.current.children[1] as THREE.Group;
                if (knee) knee.rotation.x = 1.6;
            }
            if (rightLegRef.current) {
                rightLegRef.current.rotation.x = 0.9;
                const knee = rightLegRef.current.children[1] as THREE.Group;
                if (knee) knee.rotation.x = 1.6;
            }
            if (leftArmRef.current) leftArmRef.current.rotation.x = 1.1;
            if (rightArmRef.current) rightArmRef.current.rotation.x = 1.1;
            if (torsoRef.current) torsoRef.current.rotation.x = 0.8;
            if (headGroupRef.current) headGroupRef.current.rotation.x = 0.4;
            if (groupRef.current) groupRef.current.scale.y = 0.62;

        } else {
            // Athletic running motion
            const legSwing = Math.sin(time * speed) * 0.9;
            const armSwing = Math.sin(time * speed + Math.PI) * 0.65;

            if (leftLegRef.current) {
                leftLegRef.current.rotation.x = legSwing;
                const knee = leftLegRef.current.children[1] as THREE.Group;
                const kneeAngle = Math.max(0.2, Math.max(0, -legSwing) * 1.5);
                if (knee) knee.rotation.x = kneeAngle;
            }
            if (rightLegRef.current) {
                rightLegRef.current.rotation.x = -legSwing;
                const knee = rightLegRef.current.children[1] as THREE.Group;
                const kneeAngle = Math.max(0.2, Math.max(0, legSwing) * 1.5);
                if (knee) knee.rotation.x = kneeAngle;
            }
            if (leftArmRef.current) {
                leftArmRef.current.rotation.x = armSwing;
                leftArmRef.current.rotation.z = 0.15;
            }
            if (rightArmRef.current) {
                rightArmRef.current.rotation.x = -armSwing;
                rightArmRef.current.rotation.z = -0.15;
            }
            if (torsoRef.current) {
                torsoRef.current.rotation.x = Math.sin(time * speed) * 0.05 + 0.08;
            }

            if (headGroupRef.current) {
                headGroupRef.current.position.y = 0.43 + Math.abs(Math.sin(time * speed * 2)) * 0.012;
                headGroupRef.current.rotation.x = 0.05;
            }

            if (groupRef.current) groupRef.current.scale.y = 1;
        }
    });

    return (
        <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
            {/* === LEGS === */}
            {/* Left Leg */}
            <group ref={leftLegRef} position={[-0.1, -0.09, 0]}>
                {/* Thigh */}
                <mesh position={[0, -0.18, 0]}>
                    <capsuleGeometry args={[0.095, 0.33, 16, 24]} />
                    <meshStandardMaterial color={pantsColor} roughness={0.75} metalness={0.1} />
                </mesh>
                {/* Knee joint */}
                <group position={[0, -0.35, 0]}>
                    <mesh position={[0, -0.17, 0]}>
                        <capsuleGeometry args={[0.08, 0.32, 16, 24]} />
                        <meshStandardMaterial color={pantsColor} roughness={0.75} metalness={0.1} />
                    </mesh>
                    {/* Ankle */}
                    <mesh position={[0, -0.34, 0]}>
                        <sphereGeometry args={[0.065, 12, 12]} />
                        <meshStandardMaterial color={skinColor} roughness={0.9} />
                    </mesh>
                    {/* Shoe - Athletic sneaker */}
                    <mesh position={[0, -0.38, 0.05]}>
                        <boxGeometry args={[0.14, 0.1, 0.26]} />
                        <meshStandardMaterial color={shoeColor} roughness={0.5} metalness={0.2} />
                    </mesh>
                    <mesh position={[0, -0.36, 0.12]}>
                        <boxGeometry args={[0.13, 0.06, 0.1]} />
                        <meshStandardMaterial color={shoeColor} roughness={0.5} />
                    </mesh>
                    {/* Shoe sole */}
                    <mesh position={[0, -0.43, 0.05]}>
                        <boxGeometry args={[0.15, 0.02, 0.28]} />
                        <meshStandardMaterial color="#1f2937" roughness={0.9} />
                    </mesh>
                </group>
            </group>

            {/* Right Leg */}
            <group ref={rightLegRef} position={[0.1, -0.09, 0]}>
                <mesh position={[0, -0.18, 0]}>
                    <capsuleGeometry args={[0.095, 0.33, 16, 24]} />
                    <meshStandardMaterial color={pantsColor} roughness={0.75} metalness={0.1} />
                </mesh>
                <group position={[0, -0.35, 0]}>
                    <mesh position={[0, -0.17, 0]}>
                        <capsuleGeometry args={[0.08, 0.32, 16, 24]} />
                        <meshStandardMaterial color={pantsColor} roughness={0.75} metalness={0.1} />
                    </mesh>
                    <mesh position={[0, -0.34, 0]}>
                        <sphereGeometry args={[0.065, 12, 12]} />
                        <meshStandardMaterial color={skinColor} roughness={0.9} />
                    </mesh>
                    <mesh position={[0, -0.38, 0.05]}>
                        <boxGeometry args={[0.14, 0.1, 0.26]} />
                        <meshStandardMaterial color={shoeColor} roughness={0.5} metalness={0.2} />
                    </mesh>
                    <mesh position={[0, -0.36, 0.12]}>
                        <boxGeometry args={[0.13, 0.06, 0.1]} />
                        <meshStandardMaterial color={shoeColor} roughness={0.5} />
                    </mesh>
                    <mesh position={[0, -0.43, 0.05]}>
                        <boxGeometry args={[0.15, 0.02, 0.28]} />
                        <meshStandardMaterial color="#1f2937" roughness={0.9} />
                    </mesh>
                </group>
            </group>

            {/* === TORSO === */}
            {/* Belt */}
            <mesh position={[0, -0.06, 0]}>
                <cylinderGeometry args={[0.205, 0.205, 0.04, 20]} />
                <meshStandardMaterial color={beltColor} roughness={0.6} metalness={0.3} />
            </mesh>
            {/* Belt buckle */}
            <mesh position={[0, -0.06, 0.2]}>
                <boxGeometry args={[0.06, 0.04, 0.02]} />
                <meshStandardMaterial color="#fbbf24" roughness={0.3} metalness={0.8} />
            </mesh>

            {/* Athletic torso */}
            <mesh ref={torsoRef} position={[0, 0.08, 0]}>
                <capsuleGeometry args={[0.19, 0.35, 16, 24]} />
                <meshStandardMaterial
                    color={shirtColor}
                    emissive={hasShield ? "#06b6d4" : "#a16207"}
                    emissiveIntensity={hasShield ? 0.3 : 0.02}
                    roughness={0.65}
                    metalness={0.05}
                />
            </mesh>

            {/* Shoulders */}
            <mesh position={[-0.22, 0.26, 0]}>
                <sphereGeometry args={[0.09, 16, 16]} />
                <meshStandardMaterial color={shirtColor} roughness={0.65} />
            </mesh>
            <mesh position={[0.22, 0.26, 0]}>
                <sphereGeometry args={[0.09, 16, 16]} />
                <meshStandardMaterial color={shirtColor} roughness={0.65} />
            </mesh>

            {/* === ARMS === */}
            {/* Left Arm */}
            <group ref={leftArmRef} position={[-0.26, 0.24, 0]}>
                <mesh position={[0, -0.14, 0]}>
                    <capsuleGeometry args={[0.064, 0.26, 14, 20]} />
                    <meshStandardMaterial color={shirtColor} roughness={0.65} />
                </mesh>
                <mesh position={[0, -0.27, 0]}>
                    <sphereGeometry args={[0.058, 12, 12]} />
                    <meshStandardMaterial color={skinColor} roughness={0.9} />
                </mesh>
                <mesh position={[0, -0.36, 0]}>
                    <capsuleGeometry args={[0.055, 0.24, 14, 20]} />
                    <meshStandardMaterial color={skinColor} roughness={0.88} />
                </mesh>
                <mesh position={[0, -0.51, 0]}>
                    <boxGeometry args={[0.08, 0.11, 0.065]} />
                    <meshStandardMaterial color={skinColor} roughness={0.9} />
                </mesh>
            </group>

            {/* Right Arm */}
            <group ref={rightArmRef} position={[0.26, 0.24, 0]}>
                <mesh position={[0, -0.14, 0]}>
                    <capsuleGeometry args={[0.064, 0.26, 14, 20]} />
                    <meshStandardMaterial color={shirtColor} roughness={0.65} />
                </mesh>
                <mesh position={[0, -0.27, 0]}>
                    <sphereGeometry args={[0.058, 12, 12]} />
                    <meshStandardMaterial color={skinColor} roughness={0.9} />
                </mesh>
                <mesh position={[0, -0.36, 0]}>
                    <capsuleGeometry args={[0.055, 0.24, 14, 20]} />
                    <meshStandardMaterial color={skinColor} roughness={0.88} />
                </mesh>
                <mesh position={[0, -0.51, 0]}>
                    <boxGeometry args={[0.08, 0.11, 0.065]} />
                    <meshStandardMaterial color={skinColor} roughness={0.9} />
                </mesh>
            </group>

            {/* === HEAD & NECK === */}
            <group ref={headGroupRef} position={[0, 0.43, 0]}>
                {/* Neck */}
                <mesh position={[0, -0.065, 0]}>
                    <cylinderGeometry args={[0.055, 0.067, 0.14, 16]} />
                    <meshStandardMaterial color={skinColor} roughness={0.88} />
                </mesh>

                {/* Head */}
                <mesh position={[0, 0.075, 0]}>
                    <sphereGeometry args={[0.16, 24, 24]} />
                    <meshStandardMaterial color={skinColor} roughness={0.87} />
                </mesh>

                {/* Ears */}
                <mesh position={[-0.15, 0.07, 0]} rotation={[0, 0, -0.3]}>
                    <sphereGeometry args={[0.035, 12, 12]} />
                    <meshStandardMaterial color={skinColor} roughness={0.9} />
                </mesh>
                <mesh position={[0.15, 0.07, 0]} rotation={[0, 0, 0.3]}>
                    <sphereGeometry args={[0.035, 12, 12]} />
                    <meshStandardMaterial color={skinColor} roughness={0.9} />
                </mesh>

                {/* Hair - styled */}
                <mesh position={[0, 0.165, 0]} scale={[1.08, 0.65, 1.08]}>
                    <sphereGeometry args={[0.165, 20, 20]} />
                    <meshStandardMaterial color={hairColor} roughness={0.92} />
                </mesh>
                <mesh position={[0, 0.195, 0.05]} scale={[0.9, 0.4, 0.8]}>
                    <sphereGeometry args={[0.16, 16, 16]} />
                    <meshStandardMaterial color={hairColor} roughness={0.92} />
                </mesh>

                {/* Eyes - detailed */}
                {[-0.058, 0.058].map((x, i) => (
                    <group key={i} position={[x, 0.085, 0.145]}>
                        <mesh>
                            <sphereGeometry args={[0.024, 16, 16]} />
                            <meshBasicMaterial color="#ffffff" />
                        </mesh>
                        <mesh position={[x > 0 ? 0.004 : -0.004, 0, 0.016]}>
                            <sphereGeometry args={[0.014, 14, 14]} />
                            <meshBasicMaterial color="#1a1a1a" />
                        </mesh>
                        <mesh position={[x > 0 ? 0.007 : -0.007, 0.003, 0.02]}>
                            <sphereGeometry args={[0.006, 10, 10]} />
                            <meshBasicMaterial color="#ffffff" />
                        </mesh>
                    </group>
                ))}

                {/* Eyebrows */}
                <mesh position={[-0.058, 0.115, 0.135]} rotation={[0, 0, -0.15]}>
                    <boxGeometry args={[0.04, 0.01, 0.012]} />
                    <meshBasicMaterial color={hairColor} />
                </mesh>
                <mesh position={[0.058, 0.115, 0.135]} rotation={[0, 0, 0.15]}>
                    <boxGeometry args={[0.04, 0.01, 0.012]} />
                    <meshBasicMaterial color={hairColor} />
                </mesh>

                {/* Nose */}
                <mesh position={[0, 0.058, 0.162]} rotation={[Math.PI, 0, 0]}>
                    <coneGeometry args={[0.02, 0.05, 10]} />
                    <meshStandardMaterial color={skinColor} roughness={0.88} />
                </mesh>

                {/* Smile */}
                <mesh position={[0, 0.028, 0.148]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.042, 0.008, 12, 24, Math.PI]} />
                    <meshBasicMaterial color="#a15c3e" />
                </mesh>
            </group>

            {/* === SHIELD === */}
            {hasShield && (
                <>
                    <mesh>
                        <sphereGeometry args={[0.85, 28, 28]} />
                        <meshBasicMaterial
                            color="#22d3ee"
                            transparent
                            opacity={0.18}
                            side={THREE.DoubleSide}
                        />
                    </mesh>
                    <mesh rotation={[0, Date.now() * 0.0012, 0]}>
                        <torusGeometry args={[0.91, 0.018, 16, 40]} />
                        <meshBasicMaterial color="#06b6d4" transparent opacity={0.95} />
                    </mesh>
                    <mesh rotation={[Math.PI / 2, 0, Date.now() * 0.0018]}>
                        <torusGeometry args={[0.91, 0.014, 16, 40]} />
                        <meshBasicMaterial color="#22d3ee" transparent opacity={0.8} />
                    </mesh>
                    <mesh rotation={[0.5, 0.5, Date.now() * 0.0015]}>
                        <torusGeometry args={[0.91, 0.011, 16, 40]} />
                        <meshBasicMaterial color="#67e8f9" transparent opacity={0.6} />
                    </mesh>
                </>
            )}
        </group>
    );
}
