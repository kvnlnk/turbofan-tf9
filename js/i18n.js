const STRINGS = {
  en: {
    subtitle: 'Interactive Exploded View',
    disassembly: 'Disassembly',
    autoplay: 'Auto-Play',
    pause: 'Pause',
    reset: 'Reset',
    footer: 'Drag to rotate · Scroll to zoom · Click a part to isolate',
    footerTouch: 'Drag to rotate · Pinch to zoom · Tap a part to isolate'
  },
  de: {
    subtitle: 'Interaktive Explosionsdarstellung',
    disassembly: 'Zerlegung',
    autoplay: 'Auto-Play',
    pause: 'Pause',
    reset: 'Reset',
    footer: 'Ziehen zum Drehen · Scrollen zum Zoomen · Teil anklicken zum Isolieren',
    footerTouch: 'Ziehen zum Drehen · Pinch zum Zoomen · Teil antippen zum Isolieren'
  }
};

const PART_STRINGS = {
  en: {
    spinner:       { name: 'Spinner Cone',   hint: 'Guides airflow into the fan' },
    fan:           { name: 'Fan',            hint: 'Produces ~80% of total thrust' },
    bolts:         { name: 'Flange Bolts',   hint: 'Secure the front flange (6×)' },
    mountRing:     { name: 'Mount Ring',     hint: 'Flange connection to the engine pylon' },
    nacelleTop:    { name: 'Nacelle',        hint: 'Aerodynamic housing, upper shell' },
    nacelleBottom: { name: 'Nacelle',        hint: 'Aerodynamic housing, lower shell' },
    lpc:           { name: 'LP Compressor',  hint: 'Low-pressure stages pre-compress the core air' },
    hpc:           { name: 'HP Compressor',  hint: 'High-pressure stages — up to 40:1 pressure ratio' },
    combustor:     { name: 'Combustor',      hint: 'Combustion at ~2,000 °C' },
    turbine:       { name: 'Turbine',        hint: 'Extracts energy from the hot gas, drives fan & compressors' },
    shaft:         { name: 'Central Shaft',  hint: 'Transfers turbine power forward' },
    nozzle:        { name: 'Exhaust Nozzle', hint: 'Accelerates the exhaust jet' }
  },
  de: {
    spinner:       { name: 'Spinner-Kegel',  hint: 'Leitet den Luftstrom in den Fan' },
    fan:           { name: 'Fan',            hint: 'Erzeugt ~80 % des Schubs' },
    bolts:         { name: 'Schrauben',      hint: 'Sichern den Frontflansch (6×)' },
    mountRing:     { name: 'Montagering',    hint: 'Flanschverbindung zur Triebwerksaufhängung' },
    nacelleTop:    { name: 'Nacelle',        hint: 'Aerodynamische Hülle, obere Halbschale' },
    nacelleBottom: { name: 'Nacelle',        hint: 'Aerodynamische Hülle, untere Halbschale' },
    lpc:           { name: 'ND-Verdichter',  hint: 'Niederdruckstufen verdichten die Kernluft vor' },
    hpc:           { name: 'HD-Verdichter',  hint: 'Hochdruckstufen — bis zu 40:1 Druckverhältnis' },
    combustor:     { name: 'Brennkammer',    hint: 'Verbrennung bei ~2000 °C' },
    turbine:       { name: 'Turbine',        hint: 'Entzieht dem Heißgas Energie, treibt Fan & Verdichter' },
    shaft:         { name: 'Zentrale Welle', hint: 'Überträgt die Turbinenleistung nach vorn' },
    nozzle:        { name: 'Schubdüse',      hint: 'Beschleunigt den Abgasstrahl' }
  }
};

const STORAGE_KEY = 'tf9-lang';
let current = 'en';

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && STRINGS[saved]) current = saved;
} catch { /* storage unavailable: keep default */ }

export function getLang() {
  return current;
}

export function setLang(lang) {
  if (!STRINGS[lang]) return;
  current = lang;
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* ignore */ }
  document.documentElement.lang = lang;
}

export function t(key) {
  return STRINGS[current][key] ?? key;
}

export function partText(id) {
  return PART_STRINGS[current][id] ?? { name: id, hint: '' };
}

/** Update every element carrying a data-i18n attribute. */
export function applyStatic() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
}
