import * as THREE from 'three';

export const matTitanium = () => new THREE.MeshStandardMaterial({
  color: 0xb9bfc9, metalness: 0.92, roughness: 0.34, side: THREE.DoubleSide
});

export const matCasing = () => new THREE.MeshStandardMaterial({
  color: 0x30353d, metalness: 0.65, roughness: 0.58, side: THREE.DoubleSide
});

export const matChrome = () => new THREE.MeshStandardMaterial({
  color: 0xffffff, metalness: 1.0, roughness: 0.08
});

export const matHeatMetal = () => new THREE.MeshStandardMaterial({
  color: 0x9db2d8, metalness: 0.95, roughness: 0.28, side: THREE.DoubleSide
});

export const matDarkMetal = () => new THREE.MeshStandardMaterial({
  color: 0x4a4f58, metalness: 0.85, roughness: 0.4, side: THREE.DoubleSide
});

export const matGlow = () => {
  const m = new THREE.MeshStandardMaterial({
    color: 0x1a0d06, metalness: 0.3, roughness: 0.6,
    emissive: 0xff5a1a, emissiveIntensity: 1.8
  });
  m.userData.isGlow = true;
  return m;
};
