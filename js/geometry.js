import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';

/** Tapered + twisted blade, root at origin, pointing +Y. */
export function makeBlade(len, rootW, tipW, thick, twist, pitch, ySeg = 6) {
  const g = new THREE.BoxGeometry(rootW, len, thick, 1, ySeg, 1);
  g.translate(0, len / 2, 0);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const t = y / len;
    const nx = x * (1 + (tipW / rootW - 1) * t);
    const a = pitch + twist * t;
    const ca = Math.cos(a), sa = Math.sin(a);
    pos.setXYZ(i, nx * ca - z * sa, y, nx * sa + z * ca);
  }
  g.computeVertexNormals();
  return g;
}

/** Ring of blades + hub, merged into one geometry, axis = Z. */
export function makeBladeRing({ count, hubR, hubLen, bladeLen, rootW, tipW, thick, twist, pitch, ySeg = 4, z = 0 }) {
  const blade = makeBlade(bladeLen, rootW, tipW, thick, twist, pitch, ySeg);
  const geos = [];
  for (let i = 0; i < count; i++) {
    const b = blade.clone();
    b.translate(0, hubR * 0.92, 0);
    b.rotateZ((i / count) * Math.PI * 2);
    if (z) b.translate(0, 0, z);
    geos.push(b);
  }
  const hub = new THREE.CylinderGeometry(hubR, hubR, hubLen, 32);
  hub.rotateX(Math.PI / 2);
  if (z) hub.translate(0, 0, z);
  geos.push(hub);
  blade.dispose();
  return BufferGeometryUtils.mergeGeometries(geos);
}

/** Multi-stage compressor / turbine spool: several blade rings + connecting drum. */
export function makeSpool(rings, drumR, drumLen) {
  const geos = rings.map(r => makeBladeRing(r));
  const drum = new THREE.CylinderGeometry(drumR, drumR, drumLen, 32);
  drum.rotateX(Math.PI / 2);
  geos.push(drum);
  return BufferGeometryUtils.mergeGeometries(geos);
}

/** Nacelle half-shell (lathe profile), axis = Z, split horizontally. */
export function nacelleGeo(topHalf) {
  const pts = [
    new THREE.Vector2(2.05, -1.8),
    new THREE.Vector2(2.3, -1.62),
    new THREE.Vector2(2.39, -1.15),
    new THREE.Vector2(2.41, -0.35),
    new THREE.Vector2(2.35, 0.9),
    new THREE.Vector2(2.16, 1.8)
  ];
  const geo = new THREE.LatheGeometry(pts, 48, 0, Math.PI);
  geo.rotateX(Math.PI / 2);
  geo.rotateZ(topHalf ? Math.PI / 2 : -Math.PI / 2);
  return geo;
}
