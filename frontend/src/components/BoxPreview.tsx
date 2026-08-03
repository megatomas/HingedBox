'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGLTFLoader } from '@react-three/drei';

interface BoxPreviewProps {
  modelUrl?: string | null;
  project?: any;
}

export default function BoxPreview({ modelUrl, project }: BoxPreviewProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [rotationSpeed] = useState(0.01);

  // Simple box placeholder when no model is loaded
  if (!modelUrl && !project) {
    return (
      <mesh ref={meshRef}>
        <boxGeometry args={[50, 30, 40]} />
        <meshStandardMaterial color="#4a9eff" transparent opacity={0.7} />
      </mesh>
    );
  }

  // When we have a real model URL, load it
  if (modelUrl) {
    try {
      // In production, this would load the actual STL file
      const loader = new THREE.STLLoader();
      // Loader implementation would go here
    } catch (e) {
      console.error('Failed to load model:', e);
    }
  }

  // Animated preview box
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += rotationSpeed;
    }
  });

  // Generate preview based on project parameters
  const width = project?.width || 100;
  const height = project?.height || 50;
  const depth = project?.depth || 70;

  return (
    <group>
      {/* Base */}
      <mesh position={[0, -height / 4, 0]}>
        <boxGeometry args={[width, height / 2, depth]} />
        <meshStandardMaterial color="#3b82f6" transparent opacity={0.8} />
      </mesh>

      {/* Lid */}
      <mesh position={[0, height / 4, 0]}>
        <boxGeometry args={[width + 2, height / 4, depth + 2]} />
        <meshStandardMaterial color="#60a5fa" transparent opacity={0.6} />
      </mesh>

      {/* Hinges visualization */}
      {project?.lid_type === 'hinged' && (
        <>
          {[...Array(project.hinge_count || 2)].map((_, i) => {
            const x = -width / 2 + ((i + 1) * width) / (project.hinge_count + 1);
            return (
              <mesh key={i} position={[x, 0, depth / 2]}>
                <cylinderGeometry args={[3, 3, 10, 16]} rotation={[Math.PI / 2, 0, 0]} />
                <meshStandardMaterial color="#9ca3af" />
              </mesh>
            );
          })}
        </>
      )}
    </group>
  );
}
