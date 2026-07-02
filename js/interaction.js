import * as THREE from 'three';

/**
 * Raycast-based interaction: hover tooltip (mouse only) + click/tap to isolate.
 * onIsolate(part | null) fires whenever the isolation state changes.
 */
export function createInteraction({ dom, camera, parts, raycastTargets, tooltipEl, getPartText, onIsolate }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let isolated = null;
  let downX = 0, downY = 0;

  function pick(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);
    return hits.length ? hits[0].object.userData.part : null;
  }

  dom.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const part = pick(e);
    if (part) {
      const s = getPartText(part.id);
      tooltipEl.style.display = 'block';
      tooltipEl.innerHTML = `<b>${s.name}</b><span>${s.hint}</span>`;
      tooltipEl.style.left = Math.min(e.clientX + 14, window.innerWidth - 280) + 'px';
      tooltipEl.style.top = (e.clientY + 14) + 'px';
      dom.style.cursor = 'pointer';
    } else {
      tooltipEl.style.display = 'none';
      dom.style.cursor = 'grab';
    }
  });

  dom.addEventListener('pointerdown', e => {
    downX = e.clientX;
    downY = e.clientY;
    tooltipEl.style.display = 'none';
  });

  dom.addEventListener('pointerup', e => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return; // was a drag
    const part = pick(e);
    if (part && part !== isolated) setIsolation(part);
    else clearIsolation();
  });

  function setIsolation(part) {
    isolated = part;
    for (const p of parts) {
      const ghost = p !== part;
      p.ghost = ghost;
      p.group.traverse(o => {
        if (!o.isMesh) return;
        const m = o.material;
        m.transparent = ghost;
        m.opacity = ghost ? 0.08 : 1;
        m.depthWrite = !ghost;
        if (!m.userData.isGlow) {
          if (ghost) {
            m.emissive.setHex(m.userData.origEmissive);
            m.emissiveIntensity = m.userData.origIntensity;
          } else {
            m.emissive.setHex(0x1e3050);
            m.emissiveIntensity = 0.7;
          }
        }
        m.needsUpdate = true;
      });
    }
    onIsolate(part);
  }

  function clearIsolation() {
    if (!isolated) return;
    isolated = null;
    for (const p of parts) {
      p.ghost = false;
      p.group.traverse(o => {
        if (!o.isMesh) return;
        const m = o.material;
        m.transparent = false;
        m.opacity = 1;
        m.depthWrite = true;
        if (!m.userData.isGlow) {
          m.emissive.setHex(m.userData.origEmissive);
          m.emissiveIntensity = m.userData.origIntensity;
        }
        m.needsUpdate = true;
      });
    }
    onIsolate(null);
  }

  return {
    clearIsolation,
    get isolated() { return isolated; }
  };
}
