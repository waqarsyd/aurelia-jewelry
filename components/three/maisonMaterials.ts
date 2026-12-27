import * as THREE from 'three';
import {
  GEMSTONES,
  METALS,
  type GemstoneId,
  type MetalId,
} from '../../data/maison-reference';

export function createMetalMaterial(metalId: MetalId, isBrushed = false): THREE.MeshPhysicalMaterial {
  const spec = METALS[metalId];
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(spec.color),
    metalness: spec.metalness,
    roughness: isBrushed ? Math.min(0.42, spec.roughness + 0.16) : spec.roughness,
    clearcoat: isBrushed ? 0.1 : spec.clearcoat,
    clearcoatRoughness: spec.clearcoatRoughness,
    envMapIntensity: metalId === 'platinum' || metalId === 'white-gold' ? 1.85 : 1.75,
    reflectivity: 1.0,
  });
}

export function createGemstoneMaterial(gemId: GemstoneId): THREE.MeshPhysicalMaterial {
  const spec = GEMSTONES[gemId];
  const isDiamond = gemId === 'diamond';

  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isDiamond ? '#F8FBFF' : spec.color),
    metalness: isDiamond ? 0.14 : 0.1,
    roughness: spec.roughness,
    ior: spec.ior,
    transmission: isDiamond ? 0.88 : spec.transmission * 0.9,
    thickness: spec.thickness,
    attenuationColor: new THREE.Color(spec.attenuationColor),
    attenuationDistance: spec.attenuationDistance,
    dispersion: isDiamond ? 2.4 : spec.dispersion * 28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    reflectivity: 1.0,
    specularIntensity: 1.6,
    specularColor: new THREE.Color(spec.sparkleHex),
    iridescence: isDiamond ? 0.85 : 0.35,
    iridescenceIOR: isDiamond ? 2.42 : 1.77,
    envMapIntensity: isDiamond ? 3.2 : 2.6,
    flatShading: true,
    transparent: true,
    opacity: isDiamond ? 0.93 : 0.94,
  });
}

/**
 * Inner facet brilliance core guarantees authentic scintillation flashes even on
 * dark obsidian backgrounds and mobile/software WebGL renderers.
 */
export function createGemCoreMaterial(gemId: GemstoneId): THREE.MeshPhysicalMaterial {
  const spec = GEMSTONES[gemId];
  const isDiamond = gemId === 'diamond';

  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isDiamond ? '#E6EEFA' : spec.color),
    emissive: new THREE.Color(isDiamond ? '#222836' : spec.attenuationColor),
    emissiveIntensity: isDiamond ? 0.32 : 0.48,
    metalness: 0.95,
    roughness: 0.06,
    flatShading: true,
    transparent: true,
    opacity: isDiamond ? 0.46 : 0.56,
    envMapIntensity: 2.8,
  });
}

export function createMeleeDiamondMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F9FBFF'),
    emissive: new THREE.Color('#303848'),
    emissiveIntensity: 0.25,
    metalness: 0.88,
    roughness: 0.04,
    clearcoat: 1.0,
    flatShading: true,
    envMapIntensity: 2.8,
  });
}

/**
 * Generates a high-resolution crisp engraving texture wrapped around the inner circumference
 * of a ring band so the user sees their live custom text etched inside the gold/platinum.
 */
export function createEngravingTexture(text: string, metalId: MetalId): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const cleaned = text.trim();
  if (!cleaned) return null;

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle dark etched ink tone matched to the metal alloy
  const etchColor =
    metalId === 'yellow-gold'
      ? 'rgba(52, 34, 12, 0.88)'
      : metalId === 'rose-gold'
      ? 'rgba(64, 28, 22, 0.88)'
      : 'rgba(34, 38, 44, 0.85)';

  const highlightColor =
    metalId === 'yellow-gold'
      ? 'rgba(255, 232, 175, 0.45)'
      : metalId === 'rose-gold'
      ? 'rgba(255, 210, 195, 0.4)'
      : 'rgba(255, 255, 255, 0.5)';

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 600 108px Georgia, "Times New Roman", serif';

  // Micro bevel highlight beneath etched script
  ctx.fillStyle = highlightColor;
  ctx.fillText(cleaned, canvas.width / 2, canvas.height / 2 + 5);

  // Crisp engraved stroke
  ctx.fillStyle = etchColor;
  ctx.fillText(cleaned, canvas.width / 2, canvas.height / 2);

  // Tiny hallmark flank stars
  ctx.font = '400 40px Georgia, serif';
  ctx.fillStyle = etchColor;
  ctx.fillText('◇', canvas.width / 2 - Math.min(540, cleaned.length * 34 + 100), canvas.height / 2 + 2);
  ctx.fillText('◇', canvas.width / 2 + Math.min(540, cleaned.length * 34 + 100), canvas.height / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  // On our rotated open cylinder (BackSide lower inner arch), flipY=false keeps script upright
  texture.flipY = false;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  texture.anisotropy = 4;
  return texture;
}
