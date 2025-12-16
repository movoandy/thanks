import { Texture } from 'three';
import { ParticleGroup, Point } from '../types';

/**
 * Renders text to a 2D canvas, scans pixels, and returns 3D coordinates.
 * It randomly assigns each point to one of the provided textures.
 */
export const generateParticlesFromText = (
  text: string,
  textures: Texture[],
  density: number = 4
): ParticleGroup[] => {
  if (textures.length === 0) return [];

  const fontMessage = text.toUpperCase();
  const fontSize = 100;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  if (!ctx) return [];

  // 1. Measure text to size canvas
  ctx.font = `900 ${fontSize}px sans-serif`; // Bold font
  const textMetrics = ctx.measureText(fontMessage);
  const width = Math.ceil(textMetrics.width);
  const height = fontSize * 1.2; // Add some padding

  canvas.width = width;
  canvas.height = height;

  // 2. Draw Text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fontMessage, width / 2, height / 2);

  // 3. Scan Pixels
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  
  // Initialize groups for each texture
  const groups: ParticleGroup[] = textures.map(tex => ({
    texture: tex,
    points: []
  }));

  const allPoints: Point[] = [];

  // Scan grid
  for (let y = 0; y < height; y += density) {
    for (let x = 0; x < width; x += density) {
      const index = (y * width + x) * 4;
      const alpha = data[index + 3];

      // If pixel is visible (part of the text)
      if (alpha > 128) {
        allPoints.push({
          x: x, 
          y: -y, // Invert Y for 3D coordinate system
          z: 0
        });
      }
    }
  }

  // 4. Center logic
  if (allPoints.length > 0) {
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    allPoints.forEach(p => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    // Distribute points into texture groups randomly
    allPoints.forEach(p => {
      const centeredPoint = {
        x: (p.x - centerX) * 0.1, // Scale down to world units
        y: (p.y - centerY) * 0.1,
        z: 0
      };

      const textureIndex = Math.floor(Math.random() * textures.length);
      groups[textureIndex].points.push(centeredPoint);
    });
  }

  return groups.filter(g => g.points.length > 0);
};
