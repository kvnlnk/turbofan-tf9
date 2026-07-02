import * as THREE from 'three';
import { createStage, heroPose } from './scene.js';
import { buildEngine, MAX_ORDER } from './parts.js';
import { createInteraction } from './interaction.js';
import { getLang, setLang, t, partText, applyStatic } from './i18n.js';

/* ------------------------------------------------------------------ setup */

const stage = createStage({
  container: document.getElementById('app'),
  labelContainer: document.getElementById('labels')
});
const { renderer, labelRenderer, scene, camera, controls, composer } = stage;

const { parts, raycastTargets, glowMat } = buildEngine(scene);

/* --------------------------------------------------------------------- UI */

const slider = document.getElementById('slider');
const pctEl = document.getElementById('pct');
const btnPlay = document.getElementById('btnPlay');
const btnReset = document.getElementById('btnReset');
const footer = document.getElementById('footer');
const infoChip = document.getElementById('infoChip');
const infoName = document.getElementById('infoName');
const infoHint = document.getElementById('infoHint');
const langButtons = document.querySelectorAll('#langSwitch button');

let targetExplode = 0;
let explode = 0;
let autoPlay = false;
let apTime = 0;
let flight = null;

const easeOutCubic = k => 1 - Math.pow(1 - k, 3);
const easeInOutCubic = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

function flyTo(pos, target, dur, ease) {
  flight = {
    fp: camera.position.clone(), tp: pos.clone(),
    ft: controls.target.clone(), tt: target.clone(),
    t: 0, dur, ease
  };
  controls.enabled = false;
}

const interaction = createInteraction({
  dom: renderer.domElement,
  camera, parts, raycastTargets,
  tooltipEl: document.getElementById('tooltip'),
  getPartText: partText,
  onIsolate: part => {
    if (part) {
      const s = partText(part.id);
      infoName.textContent = s.name;
      infoHint.textContent = s.hint;
      infoChip.hidden = false;
    } else {
      infoChip.hidden = true;
    }
  }
});

slider.addEventListener('input', () => {
  targetExplode = slider.value / 100;
  if (autoPlay) setAutoPlay(false);
});

function setAutoPlay(on) {
  autoPlay = on;
  btnPlay.classList.toggle('active', on);
  btnPlay.textContent = t(on ? 'pause' : 'autoplay');
  if (on) {
    // resume the sine cycle from the current explode value, moving forward
    const c = THREE.MathUtils.clamp(targetExplode, 0, 1);
    apTime = Math.acos(1 - 2 * c) * 4 / Math.PI;
  }
}
btnPlay.addEventListener('click', () => setAutoPlay(!autoPlay));

btnReset.addEventListener('click', () => {
  setAutoPlay(false);
  targetExplode = 0;
  interaction.clearIsolation();
  const hero = heroPose();
  flyTo(hero.pos, hero.target, 1.4, easeInOutCubic);
});

/* ------------------------------------------------------------------- i18n */

const isTouch = window.matchMedia('(pointer: coarse)').matches;
footer.dataset.i18n = isTouch ? 'footerTouch' : 'footer';

function applyLanguage() {
  applyStatic();
  btnPlay.textContent = t(autoPlay ? 'pause' : 'autoplay');
  for (const p of parts) {
    const s = partText(p.id);
    p.nameEl.textContent = s.name;
    p.subEl.textContent = s.hint;
  }
  if (!infoChip.hidden && interaction.isolated) {
    const s = partText(interaction.isolated.id);
    infoName.textContent = s.name;
    infoHint.textContent = s.hint;
  }
  langButtons.forEach(b => b.classList.toggle('active', b.dataset.lang === getLang()));
}

langButtons.forEach(b => b.addEventListener('click', () => {
  setLang(b.dataset.lang);
  applyLanguage();
}));

setLang(getLang());
applyLanguage();

/* ---------------------------------------------------------------- animate */

const DELAY_PER = 0.05;
const SPAN = 1 - MAX_ORDER * DELAY_PER;
const clock = new THREE.Clock();
const tmpV = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;

  // camera flight (intro / reset)
  if (flight) {
    flight.t += dt;
    const k = Math.min(flight.t / flight.dur, 1);
    const e = flight.ease(k);
    camera.position.lerpVectors(flight.fp, flight.tp, e);
    tmpV.lerpVectors(flight.ft, flight.tt, e);
    camera.lookAt(tmpV);
    if (k >= 1) {
      controls.target.copy(flight.tt);
      controls.enabled = true;
      flight = null;
    }
  } else {
    controls.update();
  }

  // explode value: auto-play cycle or slider target, followed with soft lerp
  if (autoPlay) {
    apTime += dt;
    targetExplode = 0.5 - 0.5 * Math.cos(apTime * Math.PI / 4); // 8 s full cycle
    slider.value = targetExplode * 100;
  }
  explode += (targetExplode - explode) * Math.min(dt * 5, 1);
  if (Math.abs(targetExplode - explode) < 0.0004) explode = targetExplode;

  pctEl.textContent = Math.round(explode * 100) + '%';
  slider.style.setProperty('--fill', slider.value + '%');

  // staggered per-part interpolation + idle spin
  const labelOpacity = THREE.MathUtils.smoothstep(explode, 0.6, 0.85);
  for (const p of parts) {
    const d = p.order * DELAY_PER;
    const s = THREE.MathUtils.smoothstep(explode, d, d + SPAN);
    p.group.position.lerpVectors(p.assembled, p.exploded, s);
    if (p.tiltX) p.group.rotation.x = p.tiltX * s;
    if (p.spin) p.group.rotation.z += p.spin * dt;
    p.labelEl.style.opacity = labelOpacity;
    p.lineMat.opacity = labelOpacity * 0.65;
  }

  // combustor glow pulse (feeds the bloom pass); dimmed while ghosted
  glowMat.emissiveIntensity = glowMat.transparent
    ? 0.12
    : 1.8 + 0.45 * Math.sin(time * 2.6);

  composer.render();
  labelRenderer.render(scene, camera);
}

/* ------------------------------------------------------------------ start */

const hero = heroPose();
flyTo(hero.pos, hero.target, 2.5, easeOutCubic);
animate();

setTimeout(() => {
  document.querySelectorAll('.ui').forEach(el => el.classList.add('visible'));
}, 400);
