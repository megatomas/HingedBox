'use client';

import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader';
import type { Divider } from '@/types';

interface DividerEditorProps {
  dividers: Divider[];
  boxWidth: number;
  boxDepth: number;
  onDividerMove?: (id: string, position: [number, number]) => void;
  onDividerSelect?: (id: string) => void;
  selectedDividerId?: string | null;
}

export default function DividerEditor({
  dividers,
  boxWidth,
  boxDepth,
  onDividerMove,
  onDividerSelect,
  selectedDividerId,
}: DividerEditorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  // Create divider meshes
  const dividerMeshes = useMemo(() => {
    return dividers.map((divider) => {
      const isSelected = selectedDividerId === divider.id;
      
      let geometry: THREE.BufferGeometry;
      
      if (divider.type === 'vertical') {
        geometry = new THREE.BoxGeometry(
          divider.thickness,
          divider.height,
          divider.length
        );
      } else if (divider.type === 'horizontal') {
        geometry = new THREE.BoxGeometry(
          divider.length,
          divider.height,
          divider.thickness
        );
      } else {
        // Diagonal or custom
        geometry = new THREE.BoxGeometry(
          divider.thickness,
          divider.height,
          divider.length
        );
      }

      const material = new THREE.MeshStandardMaterial({
        color: divider.color || (isSelected ? '#fbbf24' : '#60a5fa'),
        transparent: true,
        opacity: isSelected ? 0.9 : 0.6,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(
        divider.position[0],
        divider.height / 2,
        divider.position[1]
      );
      mesh.rotation.y = (divider.rotation * Math.PI) / 180;
      mesh.userData = { id: divider.id, type: 'divider' };

      return mesh;
    });
  }, [dividers, selectedDividerId]);

  // Grid helper for reference
  const gridHelper = useMemo(() => {
    return (
      <gridHelper
        args={[Math.max(boxWidth, boxDepth), 10, '#4b5563', '#374151']}
        position={[0, 0.01, 0]}
      />
    );
  }, [boxWidth, boxDepth]);

  // Box outline
  const boxOutline = useMemo(() => {
    const points: [number, number, number][] = [
      [-boxWidth / 2, 0, -boxDepth / 2],
      [boxWidth / 2, 0, -boxDepth / 2],
      [boxWidth / 2, 0, boxDepth / 2],
      [-boxWidth / 2, 0, boxDepth / 2],
      [-boxWidth / 2, 0, -boxDepth / 2],
    ];

    const lineGeometry = new THREE.BufferGeometry().setFromPoints(
      points.map((p) => new THREE.Vector3(...p))
    );

    return (
      <line
        geometry={lineGeometry}
        position={[0, 0.02, 0]}
      >
        <lineBasicMaterial color="#4a9eff" linewidth={2} />
      </line>
    );
  }, [boxWidth, boxDepth]);

  // Handle click on divider
  const handleClick = (e: THREE.Event, mesh: THREE.Mesh) => {
    e.stopPropagation();
    if (onDividerSelect && mesh.userData.id) {
      onDividerSelect(mesh.userData.id);
    }
  };

  return (
    <group ref={groupRef}>
      {/* Grid */}
      {gridHelper}

      {/* Box outline */}
      {boxOutline}

      {/* Dividers */}
      {dividerMeshes.map((mesh, index) => (
        <primitive
          key={dividers[index].id}
          object={mesh}
          onClick={(e: any) => handleClick(e, mesh)}
        />
      ))}

      {/* Center axes */}
      <axesHelper args={[50]} position={[0, 0.01, 0]} />
    </group>
  );
}
