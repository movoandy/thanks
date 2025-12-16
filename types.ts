import { Texture } from 'three';

export interface Point {
  x: number;
  y: number;
  z: number;
}

export interface ParticleGroup {
  texture: Texture;
  points: Point[];
}

export interface MosaicState {
  status: 'idle' | 'processing' | 'ready';
  particleGroups: ParticleGroup[];
}
