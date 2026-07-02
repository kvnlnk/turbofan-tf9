import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { makeBladeRing, makeSpool, nacelleGeo } from './geometry.js';
import { matTitanium, matCasing, matChrome, matHeatMetal, matDarkMetal, matGlow } from './materials.js';

const Z = z => new THREE.Vector3(0, 0, z);

const DEFS = [
  {
    id: 'spinner', num: 1, order: 0, spin: 0.35, labelDir: -1, labelR: 0.6,
    assembled: Z(-3.05), exploded: Z(-8.1),
    build(g) {
      const cone = new THREE.ConeGeometry(0.5, 1.0, 40);
      cone.rotateX(-Math.PI / 2);
      g.add(new THREE.Mesh(cone, matChrome()));
    }
  },
  {
    id: 'fan', num: 2, order: 1, spin: 0.35, labelDir: 1, labelR: 2.0,
    assembled: Z(-2.55), exploded: Z(-6.1),
    build(g) {
      const geo = makeBladeRing({
        count: 20, hubR: 0.5, hubLen: 0.45,
        bladeLen: 1.55, rootW: 0.42, tipW: 0.3, thick: 0.05,
        twist: 0.55, pitch: 0.45, ySeg: 8
      });
      g.add(new THREE.Mesh(geo, matTitanium()));
    }
  },
  {
    id: 'bolts', num: 3, order: 2, labelDir: -1, labelR: 2.5,
    assembled: Z(-3.02), exploded: Z(-9.3),
    build(g) {
      const geos = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const shaft = new THREE.CylinderGeometry(0.05, 0.05, 0.3, 12);
        shaft.rotateX(Math.PI / 2);
        const head = new THREE.CylinderGeometry(0.1, 0.1, 0.09, 6);
        head.rotateX(Math.PI / 2);
        head.translate(0, 0, -0.19);
        const bolt = BufferGeometryUtils.mergeGeometries([shaft, head]);
        bolt.translate(Math.cos(a) * 2.32, Math.sin(a) * 2.32, 0);
        geos.push(bolt);
      }
      g.add(new THREE.Mesh(BufferGeometryUtils.mergeGeometries(geos), matChrome()));
    }
  },
  {
    id: 'mountRing', num: 4, order: 3, labelDir: 1, labelR: 2.5,
    assembled: Z(-2.92), exploded: Z(-7.6),
    build(g) {
      g.add(new THREE.Mesh(new THREE.TorusGeometry(2.32, 0.09, 14, 72), matDarkMetal()));
    }
  },
  {
    id: 'nacelleTop', num: 5, order: 4, tiltX: -0.16, labelDir: 1, labelR: 2.5,
    assembled: Z(-1.2), exploded: new THREE.Vector3(0, 3.1, -1.2),
    build(g) { g.add(new THREE.Mesh(nacelleGeo(true), matCasing())); }
  },
  {
    id: 'nacelleBottom', num: 6, order: 4, tiltX: 0.16, labelDir: -1, labelR: 2.5,
    assembled: Z(-1.2), exploded: new THREE.Vector3(0, -3.1, -1.2),
    build(g) { g.add(new THREE.Mesh(nacelleGeo(false), matCasing())); }
  },
  {
    id: 'lpc', num: 7, order: 5, spin: 0.5, labelDir: 1, labelR: 1.4,
    assembled: Z(-1.5), exploded: Z(-3.6),
    build(g) {
      const stage = (radius, z) => ({
        count: 26, hubR: 0.42, hubLen: 0.34,
        bladeLen: radius - 0.42, rootW: 0.17, tipW: 0.12, thick: 0.03,
        twist: 0.3, pitch: 0.55, z
      });
      const geo = makeSpool([stage(1.35, -0.4), stage(1.18, 0), stage(1.02, 0.4)], 0.4, 1.15);
      g.add(new THREE.Mesh(geo, matTitanium()));
    }
  },
  {
    id: 'hpc', num: 8, order: 6, spin: 0.95, labelDir: -1, labelR: 0.9,
    assembled: Z(-0.35), exploded: Z(-1.7),
    build(g) {
      const stage = (radius, z) => ({
        count: 30, hubR: 0.34, hubLen: 0.24,
        bladeLen: radius - 0.34, rootW: 0.12, tipW: 0.09, thick: 0.025,
        twist: 0.28, pitch: 0.55, z
      });
      const geo = makeSpool([stage(0.82, -0.28), stage(0.72, 0), stage(0.63, 0.28)], 0.32, 0.8);
      g.add(new THREE.Mesh(geo, matTitanium()));
    }
  },
  {
    id: 'combustor', num: 9, order: 7, labelDir: 1, labelR: 1.1,
    assembled: Z(0.55), exploded: Z(1.1),
    build(g) {
      const casing = new THREE.CylinderGeometry(1.05, 1.0, 0.95, 48, 1, true);
      casing.rotateX(Math.PI / 2);
      g.add(new THREE.Mesh(casing, matDarkMetal()));

      const geos = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const can = new THREE.CylinderGeometry(0.15, 0.13, 0.75, 14);
        can.rotateX(Math.PI / 2);
        can.translate(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0);
        geos.push(can);
      }
      const innerRing = new THREE.CylinderGeometry(0.6, 0.6, 0.7, 32, 1, true);
      innerRing.rotateX(Math.PI / 2);
      geos.push(innerRing);
      g.add(new THREE.Mesh(BufferGeometryUtils.mergeGeometries(geos), matGlow()));
    }
  },
  {
    id: 'turbine', num: 10, order: 8, spin: -0.7, labelDir: -1, labelR: 1.2,
    assembled: Z(1.5), exploded: Z(3.2),
    build(g) {
      const geo = makeSpool([
        { count: 30, hubR: 0.4, hubLen: 0.28, bladeLen: 0.55, rootW: 0.14, tipW: 0.11, thick: 0.03, twist: -0.32, pitch: -0.55, z: -0.25 },
        { count: 26, hubR: 0.4, hubLen: 0.28, bladeLen: 0.72, rootW: 0.17, tipW: 0.13, thick: 0.032, twist: -0.32, pitch: -0.55, z: 0.25 }
      ], 0.38, 0.72);
      g.add(new THREE.Mesh(geo, matHeatMetal()));
    }
  },
  {
    // stays in place: spine of the exploded view
    id: 'shaft', num: 11, order: 5, spin: 1.3, labelDir: -1, labelR: 0.2,
    assembled: Z(0), exploded: Z(0),
    build(g) {
      const shaft = new THREE.CylinderGeometry(0.13, 0.13, 6.8, 24);
      shaft.rotateX(Math.PI / 2);
      g.add(new THREE.Mesh(shaft, matChrome()));
    }
  },
  {
    id: 'nozzle', num: 12, order: 9, labelDir: 1, labelR: 1.0,
    assembled: Z(2.6), exploded: Z(5.9),
    build(g) {
      const outer = new THREE.CylinderGeometry(0.52, 0.92, 1.5, 48, 1, true);
      outer.rotateX(Math.PI / 2);
      const tail = new THREE.ConeGeometry(0.3, 1.25, 32);
      tail.rotateX(Math.PI / 2);
      tail.translate(0, 0, 0.25);
      g.add(new THREE.Mesh(BufferGeometryUtils.mergeGeometries([outer, tail]), matDarkMetal()));
    }
  }
];

export const MAX_ORDER = Math.max(...DEFS.map(d => d.order));

export function buildEngine(scene) {
  const engine = new THREE.Group();
  scene.add(engine);

  const parts = [];
  const raycastTargets = [];
  let glowMat = null;

  for (const def of DEFS) {
    const group = new THREE.Group();
    def.build(group);
    group.position.copy(def.assembled);
    engine.add(group);

    const part = {
      id: def.id, num: def.num, order: def.order,
      spin: def.spin ?? 0, tiltX: def.tiltX ?? 0,
      assembled: def.assembled, exploded: def.exploded,
      group, ghost: false
    };

    group.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.userData.part = part;
      const m = o.material;
      m.userData.origEmissive = m.emissive ? m.emissive.getHex() : 0;
      m.userData.origIntensity = m.emissiveIntensity ?? 1;
      if (m.userData.isGlow) glowMat = m;
      raycastTargets.push(o);
    });

    // leader line + CSS2D label
    const anchorY = def.labelDir * def.labelR * 0.8;
    const tipY = def.labelDir * (def.labelR + 1.15);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x93a7bd, transparent: true, opacity: 0 });
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, anchorY, 0),
        new THREE.Vector3(0, tipY, 0)
      ]),
      lineMat
    );
    line.raycast = () => {};
    group.add(line);

    const el = document.createElement('div');
    el.className = 'lbl';
    const numEl = document.createElement('span');
    numEl.className = 'num';
    numEl.textContent = String(def.num).padStart(2, '0');
    const nameEl = document.createElement('span');
    const subEl = document.createElement('span');
    subEl.className = 'sub';
    el.append(numEl, nameEl, subEl);

    const labelObj = new CSS2DObject(el);
    labelObj.position.set(0, tipY + def.labelDir * 0.28, 0);
    group.add(labelObj);

    part.labelEl = el;
    part.nameEl = nameEl;
    part.subEl = subEl;
    part.lineMat = lineMat;
    parts.push(part);
  }

  return { engine, parts, raycastTargets, glowMat };
}
