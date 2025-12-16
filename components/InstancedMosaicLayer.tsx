import React, { useLayoutEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { ParticleGroup } from '../types';

interface Props {
  group: ParticleGroup;
}

const InstancedMosaicLayer: React.FC<Props> = ({ group }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Initialize positions
  useLayoutEffect(() => {
    if (!meshRef.current) return;
    
    group.points.forEach((point, i) => {
      // Set static position directly without Z-offset animation
      dummy.position.set(point.x, point.y, point.z);
      
      // Ensure rotation is reset to default (flat facing camera)
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);

      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [group, dummy]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, group.points.length]}
    >
      {/* 
        Using PlaneGeometry. 
        Size is roughly 0.35 world units. 
      */}
      <planeGeometry args={[0.35, 0.35]} />
      <meshBasicMaterial 
        map={group.texture} 
        side={THREE.DoubleSide} 
        transparent={true}
      />
    </instancedMesh>
  );
};

export default InstancedMosaicLayer;