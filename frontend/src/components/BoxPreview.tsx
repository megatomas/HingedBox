'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BoxSettings } from '@/types';

interface BoxPreviewProps {
  modelUrl?: string | null;
  settings: BoxSettings;
}

export default function BoxPreview({ modelUrl, settings }: BoxPreviewProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [rotationSpeed] = useState(0.01);

  // Generate preview based on settings
  const width = settings.width;
  const height = settings.height;
  const depth = settings.depth;
  const wallThickness = settings.wallThickness;
  const bottomThickness = settings.bottomThickness;

  // Animated preview box
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += rotationSpeed;
    }
  });

  return (
    <group ref={meshRef}>
      {/* Base with walls */}
      <mesh position={[0, -height / 2 + bottomThickness / 2, 0]}>
        <boxGeometry args={[width, bottomThickness, depth]} />
        <meshStandardMaterial color="#3b82f6" transparent opacity={0.8} />
      </mesh>

      {/* Walls - hollow box */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[width, height - bottomThickness, depth]} />
        <meshStandardMaterial color="#3b82f6" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      {/* Lid */}
      {settings.lidType !== 'none' && (
        <mesh position={[0, height / 2 + settings.lidThickness / 2, 0]}>
          <boxGeometry args={[width + 2, settings.lidThickness, depth + 2]} />
          <meshStandardMaterial color="#60a5fa" transparent opacity={0.7} />
        </mesh>
      )}

      {/* Hinges visualization */}
      {settings.lidType === 'hinged' && (
        <>
          {[...Array(settings.hingeCount)].map((_, i) => {
            const x = -width / 2 + ((i + 1) * width) / (settings.hingeCount + 1);
            return (
              <mesh key={i} position={[x, 0, depth / 2 + wallThickness / 2]}>
                <cylinderGeometry args={[settings.hingeDiameter / 2, settings.hingeDiameter / 2, settings.hingeLength, 16]} rotation={[Math.PI / 2, 0, 0]} />
                <meshStandardMaterial color="#9ca3af" />
              </mesh>
            );
          })}
        </>
      )}

      {/* Grid helper for reference */}
      <gridHelper args={[Math.max(width, depth) * 1.5, 10, '#4b5563', '#374151']} position={[0, -height / 2 - 1, 0]} />

      {/* Axes */}
      <axesHelper args={[50]} />
    </group>
  );
}
