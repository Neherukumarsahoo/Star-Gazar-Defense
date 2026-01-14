'use client';

import * as THREE from 'three';
import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';

const PARTICLE_COUNT = 500;

export class ParticleSystem {
    count: number;
    position: Float32Array;
    velocity: Float32Array;
    life: Float32Array;
    color: Float32Array;
    meshRef: React.MutableRefObject<THREE.InstancedMesh | null>;
    dummy = new THREE.Object3D();

    constructor(count: number, meshRef: React.MutableRefObject<THREE.InstancedMesh | null>) {
        this.count = count;
        this.meshRef = meshRef;
        this.position = new Float32Array(count * 3);
        this.velocity = new Float32Array(count * 3);
        this.life = new Float32Array(count); // 0 = dead, >0 = alive (representing frames or time)
        this.color = new Float32Array(count * 3);
    }

    emit(x: number, y: number, z: number, count: number, color: [number, number, number]) {
        let emitted = 0;
        for (let i = 0; i < this.count && emitted < count; i++) {
            if (this.life[i] <= 0) {
                this.life[i] = 1.0; // Life starts at 1
                this.position[i * 3] = x;
                this.position[i * 3 + 1] = y;
                this.position[i * 3 + 2] = z;

                // Random spread velocity
                this.velocity[i * 3] = (Math.random() - 0.5) * 0.5;
                this.velocity[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
                this.velocity[i * 3 + 2] = (Math.random() - 0.5) * 0.5;

                this.color[i * 3] = color[0];
                this.color[i * 3 + 1] = color[1];
                this.color[i * 3 + 2] = color[2];

                emitted++;
            }
        }
    }

    update() {
        if (!this.meshRef.current) return;
        let activeCount = 0;

        for (let i = 0; i < this.count; i++) {
            if (this.life[i] > 0) {
                // Move
                this.position[i * 3] += this.velocity[i * 3];
                this.position[i * 3 + 1] += this.velocity[i * 3 + 1];
                this.position[i * 3 + 2] += this.velocity[i * 3 + 2];

                // Drag
                this.velocity[i * 3] *= 0.95;
                this.velocity[i * 3 + 1] *= 0.95;
                this.velocity[i * 3 + 2] *= 0.95;

                // Decay
                this.life[i] -= 0.02;

                // Update Instance
                this.dummy.position.set(
                    this.position[i * 3],
                    this.position[i * 3 + 1],
                    this.position[i * 3 + 2]
                );

                // Scale down as life fades
                const s = Math.max(0, this.life[i]);
                this.dummy.scale.setScalar(s * 0.5);

                this.dummy.updateMatrix();
                this.meshRef.current.setMatrixAt(i, this.dummy.matrix);
                this.meshRef.current.setColorAt(i, new THREE.Color(this.color[i * 3], this.color[i * 3 + 1], this.color[i * 3 + 2]));

                activeCount++;
            } else {
                this.dummy.scale.setScalar(0);
                this.dummy.updateMatrix();
                this.meshRef.current.setMatrixAt(i, this.dummy.matrix);
            }
        }

        this.meshRef.current.instanceMatrix.needsUpdate = true;
        if (this.meshRef.current.instanceColor) this.meshRef.current.instanceColor.needsUpdate = true;
    }
}

export function ExplosionSystem({ onMount }: { onMount: (sys: ParticleSystem) => void }) {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const system = useMemo(() => new ParticleSystem(PARTICLE_COUNT, meshRef), []);

    useEffect(() => {
        system.meshRef = meshRef;
        onMount(system);
    }, [system, onMount]);

    useFrame(() => {
        system.update();
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, PARTICLE_COUNT]}>
            <dodecahedronGeometry args={[0.2, 0]} />
            <meshBasicMaterial toneMapped={false} vertexColors />
        </instancedMesh>
    );
}
