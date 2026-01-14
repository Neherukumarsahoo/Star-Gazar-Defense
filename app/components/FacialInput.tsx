'use client';

import React, { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { Results } from '@mediapipe/hands';

// Shared state
export const gameControlState = {
    aim: { x: 0, y: 0 },
    isShooting: false,
    faceDetected: false,
    cameraEnabled: true,
};

declare global {
    interface Window {
        Hands: any;
        Camera: any;
    }
}

export default function HandInput({ cameraEnabled, onToggle }: { cameraEnabled: boolean, onToggle: () => void }) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const cameraRef = useRef<any>(null);
    const [loaded, setLoaded] = useState({ hands: false, camera: false });
    const [error, setError] = useState('');
    const [fingerCount, setFingerCount] = useState(0);
    const [isModelLoading, setIsModelLoading] = useState(true);

    // Sync global state
    useEffect(() => {
        gameControlState.cameraEnabled = cameraEnabled;
        if (!cameraEnabled) {
            gameControlState.aim = { x: 0, y: 0 };
            gameControlState.isShooting = false;
            gameControlState.faceDetected = false;
        }
    }, [cameraEnabled]);

    // When both scripts are loaded, initialize
    useEffect(() => {
        if (!loaded.hands || !loaded.camera || !videoRef.current || !cameraEnabled) return;

        // Safety check
        if (!window.Hands || !window.Camera) {
            setError('Hand tracking libraries failed to initialize.');
            return;
        }

        const hands = new window.Hands({
            locateFile: (file: string) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            },
        });

        hands.setOptions({
            maxNumHands: 1,
            modelComplexity: 0, // Fastest
            minDetectionConfidence: 0.1, // SUPER EASY (was 0.3)
            minTrackingConfidence: 0.1, // SUPER EASY (was 0.3)
        });

        setIsModelLoading(false); // Model loaded!

        hands.onResults(onResults);

        const camera = new window.Camera(videoRef.current, {
            onFrame: async () => {
                if (videoRef.current && cameraEnabled) {
                    await hands.send({ image: videoRef.current });
                }
            },
            width: 640,
            height: 480,
        });

        camera.start();
        cameraRef.current = camera;

        return () => {
            if (cameraRef.current && cameraRef.current.stop) {
                try {
                    cameraRef.current.stop();
                } catch (e) { }
            }
        };
    }, [loaded, cameraEnabled]);

    const onResults = (results: Results) => {
        if (!cameraEnabled) return;

        if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
            gameControlState.faceDetected = false;
            setFingerCount(0);
            return;
        }

        gameControlState.faceDetected = true;
        const landmarks = results.multiHandLandmarks[0];

        // --- 1. LANE CONTROL (Hand Position Left/Right) ---
        const wrist = landmarks[0];
        const handX = wrist.x;
        const handY = wrist.y; // For jump detection

        // Map hand position to lanes (FIXED - no longer inverted)
        if (handX < 0.4) { // Hand on left
            gameControlState.aim.x = 0.7; // Move RIGHT (flipped)
        } else if (handX > 0.6) { // Hand on right
            gameControlState.aim.x = -0.7; // Move LEFT (flipped)
        } else {
            gameControlState.aim.x = 0; // Center lane
        }

        // --- 2. JUMP/DUCK (Finger Counting) ---
        // Count extended fingers
        const fingerTips = [8, 12, 16, 20]; // Index, middle, ring, pinky tips
        const fingerBases = [6, 10, 14, 18]; // Corresponding base joints
        const thumbTip = landmarks[4];
        const thumbBase = landmarks[2];

        let extendedFingers = 0;

        // Check thumb (different logic)
        if (thumbTip.x < thumbBase.x) {
            extendedFingers++;
        }

        // Check other fingers (tip higher than base = extended)
        for (let i = 0; i < fingerTips.length; i++) {
            if (landmarks[fingerTips[i]].y < landmarks[fingerBases[i]].y) {
                extendedFingers++;
            }
        }

        setFingerCount(extendedFingers);

        // Gesture controls (MORE FORGIVING):
        // Option 1: 4-5 fingers (open hand) = JUMP
        // Option 2: Raise hand UP (wrist above shoulder) = JUMP
        // 0-1 fingers (fist) = DUCK

        const handRaisedUp = handY < 0.3; // Hand is high (y is inverted)

        if (extendedFingers >= 4 || handRaisedUp) { // Jump with fingers OR raised hand
            gameControlState.aim.y = 0.8; // Jump
            gameControlState.isShooting = true;
        } else if (extendedFingers <= 1) { // Easier: 0 or 1 finger
            gameControlState.aim.y = -0.8; // Duck
        } else {
            gameControlState.aim.y = 0; // Normal
            gameControlState.isShooting = false;
        }
    };

    return (
        <>
            <Script
                src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js"
                onLoad={() => setLoaded(prev => ({ ...prev, hands: true }))}
            />
            <Script
                src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"
                onLoad={() => setLoaded(prev => ({ ...prev, camera: true }))}
            />

            <div style={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 200, display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-end' }}>
                {/* Camera Toggle Button */}
                <button
                    onClick={onToggle}
                    style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: cameraEnabled ? '#0891b2' : '#475569',
                        color: 'white',
                        border: '3px solid ' + (cameraEnabled ? '#06b6d4' : '#64748b'),
                        borderRadius: '0.75rem',
                        cursor: 'pointer',
                        fontFamily: 'monospace',
                        fontSize: '1.125rem',
                        fontWeight: 'bold',
                        pointerEvents: 'auto',
                        transition: 'all 0.3s',
                        boxShadow: '0 6px 12px rgba(0, 0, 0, 0.4)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = cameraEnabled ? '#06b6d4' : '#64748b';
                        e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = cameraEnabled ? '#0891b2' : '#475569';
                        e.currentTarget.style.transform = 'scale(1)';
                    }}
                >
                    ✋ {cameraEnabled ? 'HAND ON' : 'HAND OFF'}
                </button>

                {/* Video Feed */}
                {cameraEnabled && (
                    <div style={{
                        position: 'relative',
                        pointerEvents: 'none',
                        border: '4px solid #06b6d4',
                        borderRadius: '1rem',
                        overflow: 'hidden',
                        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
                        backgroundColor: '#000'
                    }}>
                        <video
                            ref={videoRef}
                            style={{
                                width: '320px',
                                height: '240px',
                                transform: 'scaleX(-1)',
                                display: 'block',
                                objectFit: 'cover'
                            }}
                            playsInline
                            autoPlay
                            muted
                        />

                        {/* Hand Detection Indicator */}
                        <div style={{
                            position: 'absolute',
                            top: '0.75rem',
                            left: '0.75rem',
                            padding: '0.5rem 0.75rem',
                            backgroundColor: gameControlState.faceDetected ? 'rgba(34, 197, 94, 0.9)' : 'rgba(239, 68, 68, 0.9)',
                            borderRadius: '0.5rem',
                            fontSize: '0.875rem',
                            color: 'white',
                            fontWeight: 'bold',
                            border: '2px solid ' + (gameControlState.faceDetected ? '#22c55e' : '#ef4444')
                        }}>
                            {isModelLoading ? '⌛ LOADING...' : gameControlState.faceDetected ? '✓ HAND FOUND' : '✗ SHOW HAND'}
                        </div>

                        {/* Finger Count Display */}
                        {gameControlState.faceDetected && (
                            <div style={{
                                position: 'absolute',
                                bottom: '0.75rem',
                                left: '0.75rem',
                                padding: '0.5rem 0.75rem',
                                backgroundColor: fingerCount >= 4 ? 'rgba(34, 197, 94, 0.9)' : fingerCount <= 1 ? 'rgba(239, 68, 68, 0.9)' : 'rgba(6, 182, 212, 0.9)',
                                borderRadius: '0.5rem',
                                fontSize: '1.5rem',
                                color: 'white',
                                fontWeight: 'bold'
                            }}>
                                {fingerCount >= 4 ? '🚀 JUMP' : fingerCount <= 1 ? '⬇️ DUCK' : `${fingerCount} 👆`}
                            </div>
                        )}

                        {/* Lane Indicator */}
                        {gameControlState.faceDetected && (
                            <div style={{
                                position: 'absolute',
                                bottom: '0.75rem',
                                right: '0.75rem',
                                padding: '0.5rem',
                                backgroundColor: 'rgba(6, 182, 212, 0.9)',
                                borderRadius: '0.5rem',
                                fontSize: '0.75rem',
                                color: 'white',
                                fontWeight: 'bold'
                            }}>
                                {gameControlState.aim.x < -0.3 ? '⬅️ LEFT' : gameControlState.aim.x > 0.3 ? 'RIGHT ➡️' : '⬆️ CENTER'}
                            </div>
                        )}

                        {error && (
                            <div style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                color: '#ef4444',
                                backgroundColor: 'rgba(0, 0, 0, 0.95)',
                                padding: '0.75rem',
                                fontSize: '0.875rem',
                                textAlign: 'center',
                                fontWeight: 'bold'
                            }}>
                                {error}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
