import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Center } from '@react-three/drei';
import { ParticleGroup } from '../types';
import InstancedMosaicLayer from './InstancedMosaicLayer';

interface Props {
  particleGroups: ParticleGroup[];
}

const MosaicScene: React.FC<Props> = ({ particleGroups }) => {
  return (
    <div className="w-full h-full absolute inset-0 bg-neutral-950">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 50 }}
        dpr={[1, 2]} // Handle high-DPI screens
      >
        <color attach="background" args={['#0a0a0a']} />
        
        {/* Orbit controls allow user to inspect the 3D structure */}
        <OrbitControls 
          enablePan={false} 
          minDistance={5} 
          maxDistance={40}
          autoRotate={false}
        />

        {/* Ambient light for basic visibility (though we use meshBasicMaterial) */}
        <ambientLight intensity={1} />

        <Center>
          <group>
            {particleGroups.map((group, idx) => (
              <InstancedMosaicLayer 
                key={`${group.texture.uuid}-${idx}`} 
                group={group} 
              />
            ))}
          </group>
        </Center>
      </Canvas>
    </div>
  );
};

export default MosaicScene;
