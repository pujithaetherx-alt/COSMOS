import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const oneOf = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString('en-US');
const pad2 = n => String(n).padStart(2, '0');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- DATA ---------- */
const PLANETS = [
  { id:'sun', name:'Sun', type:'Star', r:5, dist:0, orbit:0, spin:.05, tilt:0, color:'#ffb347',
    radius:'696,340 km', distance:'Centre of system', period:'~230 million years (galactic orbit)', moons:'8 planets',
    desc:'The Sun is a yellow dwarf star holding 99.8% of the Solar System\'s mass. Its gravity keeps every planet in orbit, and its light takes about 8 minutes to reach Earth.',
    fact:'The Sun\'s core reaches about 15 million °C, hot enough for hydrogen fusion.' },
  { id:'mercury', name:'Mercury', type:'Terrestrial Planet', r:.5, dist:11, orbit:.35, spin:.2, tilt:.03, color:'#a9a39b',
    radius:'2,440 km', distance:'57.9 million km', period:'88 Earth days', moons:'0',
    desc:'The smallest planet and the closest to the Sun. It has almost no atmosphere, so temperatures swing from scorching days to freezing nights.',
    fact:'One day on Mercury (sunrise to sunrise) lasts about 176 Earth days.' },
  { id:'venus', name:'Venus', type:'Terrestrial Planet', r:.9, dist:15, orbit:.26, spin:-.1, tilt:3.09, color:'#e8c585',
    radius:'6,052 km', distance:'108.2 million km', period:'224.7 Earth days', moons:'0',
    desc:'Wrapped in thick clouds of sulphuric acid, Venus has a runaway greenhouse effect that makes it the hottest planet in the Solar System.',
    fact:'Venus spins backwards, so the Sun rises in the west.' },
  { id:'earth', name:'Earth', type:'Terrestrial Planet', r:1, dist:20, orbit:.2, spin:.9, tilt:.41, color:'#4a90e2',
    radius:'6,371 km', distance:'149.6 million km', period:'365.25 days', moons:'1',
    desc:'Our home world and the only place known to harbour life. About 71% of its surface is covered by liquid water.',
    fact:'Earth is the densest planet in the Solar System.' },
  { id:'mars', name:'Mars', type:'Terrestrial Planet', r:.7, dist:25, orbit:.15, spin:.85, tilt:.44, color:'#d3693a',
    radius:'3,390 km', distance:'227.9 million km', period:'687 Earth days', moons:'2',
    desc:'The Red Planet owes its colour to iron oxide dust. It has the tallest volcano and the deepest canyon known in the Solar System.',
    fact:'Olympus Mons is nearly three times the height of Mount Everest.' },
  { id:'jupiter', name:'Jupiter', type:'Gas Giant', r:2.6, dist:36, orbit:.09, spin:2.2, tilt:.05, color:'#d8b48a',
    radius:'69,911 km', distance:'778.5 million km', period:'11.86 Earth years', moons:'95+',
    desc:'The largest planet, a gas giant with colourful cloud bands and storms. The Great Red Spot is a storm larger than Earth.',
    fact:'Jupiter\'s day is under 10 hours, the shortest of any planet.' },
  { id:'saturn', name:'Saturn', type:'Gas Giant', r:2.2, dist:48, orbit:.065, spin:2, tilt:.47, color:'#e7d3a0',
    radius:'58,232 km', distance:'1.43 billion km', period:'29.4 Earth years', moons:'274',
    desc:'Famous for its spectacular rings of ice and rock. Saturn is the least dense planet, less dense than water.',
    fact:'Saturn\'s rings are huge but thin, often only about 10 metres thick in places.' },
  { id:'uranus', name:'Uranus', type:'Ice Giant', r:1.5, dist:59, orbit:.045, spin:-1.2, tilt:1.71, color:'#9fe3e6',
    radius:'25,362 km', distance:'2.87 billion km', period:'84 Earth years', moons:'28+',
    desc:'An ice giant that rotates on its side, likely after an ancient collision. Methane in its atmosphere gives it a pale cyan colour.',
    fact:'Each pole of Uranus gets about 42 years of sunlight followed by 42 years of darkness.' },
  { id:'neptune', name:'Neptune', type:'Ice Giant', r:1.45, dist:70, orbit:.035, spin:1.4, tilt:.49, color:'#3e6be0',
    radius:'24,622 km', distance:'4.50 billion km', period:'164.8 Earth years', moons:'16',
    desc:'The most distant planet, a dark, cold world lashed by supersonic winds. It was found through mathematical prediction before being seen.',
    fact:'Neptune has the fastest winds in the Solar System, exceeding 2,000 km/h.' }
];

/* Extra data used by the Data / Nav tabs and extra facts (au = average distance in astronomical units, rkm = radius in km) */
const EXTRA = {
  sun:{ au:0, rkm:696340, vel:'≈ 230 km/s (around the Galaxy)', rot:'≈ 25 Earth days (equator)', temp:'≈ 5,500 °C (surface)', grav:'274 m/s²',
    more:['More than a million Earths could fit inside the Sun.', 'Light made in the Sun\'s core takes many thousands of years to reach the surface, then about 8 minutes to reach us.'] },
  mercury:{ au:.39, rkm:2440, vel:'47.4 km/s', rot:'58.6 Earth days', temp:'167 °C (mean)', grav:'3.7 m/s²',
    more:['Mercury is not the hottest planet. Venus is, thanks to its thick atmosphere.', 'A large metal core takes up most of Mercury\'s interior.'] },
  venus:{ au:.72, rkm:6052, vel:'35.0 km/s', rot:'243 Earth days (retrograde)', temp:'464 °C (surface)', grav:'8.9 m/s²',
    more:['Air pressure at the surface of Venus is about 90 times that on Earth.', 'A day on Venus is longer than its year.'] },
  earth:{ au:1, rkm:6371, vel:'29.8 km/s', rot:'23 h 56 min', temp:'15 °C (mean)', grav:'9.8 m/s²',
    more:['Earth is the only planet in our Solar System known to have active plate tectonics.', 'Earth\'s magnetic field deflects much of the solar wind and helps protect life.'] },
  mars:{ au:1.52, rkm:3390, vel:'24.1 km/s', rot:'24 h 37 min', temp:'−65 °C (mean)', grav:'3.7 m/s²',
    more:['Dust storms on Mars can grow to cover the whole planet.', 'Sunsets on Mars appear blue.'] },
  jupiter:{ au:5.2, rkm:69911, vel:'13.1 km/s', rot:'9 h 56 min', temp:'−110 °C (cloud tops)', grav:'24.8 m/s²',
    more:['Jupiter has more than twice the mass of all the other planets combined.', 'Jupiter has faint rings, discovered by Voyager 1 in 1979.'] },
  saturn:{ au:9.58, rkm:58232, vel:'9.7 km/s', rot:'10 h 33 min', temp:'−140 °C (cloud tops)', grav:'10.4 m/s²',
    more:['Saturn\'s rings are mostly water ice, in pieces from tiny grains to boulders.', 'Saturn\'s moon Titan has lakes of liquid methane and a thick atmosphere.'] },
  uranus:{ au:19.2, rkm:25362, vel:'6.8 km/s', rot:'17 h 14 min (retrograde)', temp:'−195 °C (cloud tops)', grav:'8.9 m/s²',
    more:['Uranus was the first planet found with a telescope, by William Herschel in 1781.', 'Uranus has faint rings, 13 of which are known.'] },
  neptune:{ au:30.05, rkm:24622, vel:'5.4 km/s', rot:'16 h 6 min', temp:'−200 °C (cloud tops)', grav:'11.2 m/s²',
    more:['Neptune\'s largest moon, Triton, orbits backwards and was probably captured.', 'Neptune completed its first orbit since its discovery in 2011.'] }
};
PLANETS.forEach(p => Object.assign(p, EXTRA[p.id]));

/* Atmosphere glow: [colour, strength, falloff] */
const ATMOS = {
  venus:['#ffcf8a', 2.0, 1.8], earth:['#5aa9ff', 2.6, 1.8], mars:['#ff9a6a', 1.0, 2.0],
  jupiter:['#e8c9a0', 1.1, 2.0], saturn:['#f0dfb0', 1.1, 2.0], uranus:['#8ff0f5', 2.0, 1.8], neptune:['#5b86ff', 2.2, 1.8]
};
const BUMP = { mercury: 1.5, mars: 1.2 };   /* surface relief strength */

/* ---------- AUDIO ENGINE (Web Audio API, all sounds generated in code) ---------- */
const Sound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac = null, master, sfx, amb, verb, noise, on = false, vol = .6;
  const apply = () => { if (ac) master.gain.setTargetAtTime(on ? vol * vol * .9 : 0, ac.currentTime, .12); };

  function tone(f, t, dur, type = 'sine', v = .15, to = 0, bus = sfx, wet = true) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + Math.min(.04, dur * .3));
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(bus); if (wet) g.connect(verb);
    o.start(t); o.stop(t + dur + .05);
  }
  function whoosh(t, dur, f0, f1, v = .25, q = 1.2) {
    const s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + dur * .4);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(bp); bp.connect(g); g.connect(sfx); g.connect(verb);
    s.start(t, rnd(0, 1)); s.stop(t + dur + .1);
  }

  function startAmbient() {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = .6;
    lp.connect(amb); lp.connect(verb);
    [[55, 'sine', .3], [82.41, 'triangle', .2], [110.25, 'sine', .16], [164.81, 'triangle', .09], [220.6, 'sine', .05]]
      .forEach(([f, ty, v], i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = ty; o.frequency.value = f; o.detune.value = (i - 2) * 5; g.gain.value = v;
        o.connect(g); g.connect(lp); o.start();
      });
    const lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.frequency.value = .06; lg.gain.value = 260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    /* soft "solar wind" */
    const ns = ac.createBufferSource(); ns.buffer = noise; ns.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 380; bp.Q.value = .5;
    const ng = ac.createGain(); ng.gain.value = .06;
    ns.connect(bp); bp.connect(ng); ng.connect(amb); ns.start();
    const l2 = ac.createOscillator(), l2g = ac.createGain();
    l2.frequency.value = .04; l2g.gain.value = 160; l2.connect(l2g); l2g.connect(bp.frequency); l2.start();
    /* rare, distant chimes */
    const notes = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
    (function chime() {
      if (on && ac && ac.state === 'running') tone(oneOf(notes), ac.currentTime, 5, 'sine', .05, 0, amb);
      setTimeout(chime, rnd(3500, 8500));
    })();
  }

  const FX = {
    tick() { tone(1400, ac.currentTime, .07, 'sine', .05, 900, sfx, false); },
    launch() {
      const t = ac.currentTime + .02;
      whoosh(t, 3.4, 90, 4200, .55, .7);
      tone(38, t, 3, 'sine', .55, 150, sfx, false);
      tone(70, t, 3, 'triangle', .18, 520, sfx, false);
      [196, 293.66, 392, 587.33].forEach((f, i) => tone(f, t + 2.3 + i * .05, 3.6, 'sine', .07));
    },
    select() {
      const t = ac.currentTime + .01;
      whoosh(t, .8, 250, 2600, .22, 1.4);
      tone(90, t, .35, 'sine', .3, 45, sfx, false);
      tone(523.25, t + .05, .5, 'sine', .1);
      tone(783.99, t + .14, .7, 'sine', .08);
    },
    discover() {
      const t = ac.currentTime + .01;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, t + i * .09, 1.4, 'sine', .09));
      tone(2093, t + .35, 1.8, 'triangle', .025);
      whoosh(t, 1.2, 600, 5000, .08, 3);
    },
    achievement() {
      const t = ac.currentTime + .01;
      [392, 523.25, 659.25, 783.99].forEach((f, i) => tone(f, t + i * .12, 1.2, 'triangle', .1));
      [523.25, 659.25, 783.99, 1046.5].forEach(f => tone(f, t + .55, 2.6, 'sine', .06));
    },
    transition() {
      const t = ac.currentTime + .01;
      whoosh(t, 1.2, 2600, 240, .22, .9);
      tone(330, t, .9, 'sine', .07, 165);
    }
  };

  function init() {                                   /* must be called from a click / key / pointer handler */
    if (ac) return true;
    if (!AC) return false;
    try {
      ac = new AC();
      const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
      master = ac.createGain(); master.gain.value = 0; master.connect(comp);
      amb = ac.createGain(); amb.gain.value = .5; amb.connect(master);
      sfx = ac.createGain(); sfx.gain.value = 1; sfx.connect(master);
      const len = ac.sampleRate * 3, ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
      }
      verb = ac.createConvolver(); verb.buffer = ir;
      const wet = ac.createGain(); wet.gain.value = .55; verb.connect(wet); wet.connect(master);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const nd = noise.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      startAmbient();
      document.addEventListener('visibilitychange', () => {
        if (!ac) return;
        if (document.hidden) ac.suspend(); else if (on) ac.resume();
      });
      return true;
    } catch (err) { console.warn('Web Audio unavailable:', err); ac = null; return false; }
  }
  function setOn(v) {
    on = v; if (!ac) return;
    if (v) ac.resume(); else setTimeout(() => { if (!on && ac) ac.suspend(); }, 600);
    apply();
  }
  function play(name) {
    if (!ac || !on || !FX[name]) return;
    try { FX[name](); } catch (err) { console.warn('Sound error:', err); }
  }
  return { init, play, setOn, isOn: () => on, vol: () => vol, setVol(v) { vol = v; apply(); } };
})();

/* ---------- RENDERER / SCENE ---------- */
let pr = Math.min(devicePixelRatio, 2);
const renderer = new THREE.WebGLRenderer({ canvas: $('#scene'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(pr);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
const BASE_FOV = 50;
const camera = new THREE.PerspectiveCamera(BASE_FOV, innerWidth / innerHeight, .1, 2000);
const HOME = new THREE.Vector3(), ZERO = new THREE.Vector3();
const INTRO_POS = new THREE.Vector3(0, 14, 75);
function setHome() {
  const a = innerWidth / innerHeight;
  HOME.set(0, 52, 98).multiplyScalar(a < 1 ? 1.5 : a < 1.4 ? 1.2 : 1);
}
setHome();
camera.position.copy(INTRO_POS);

const controls = new OrbitControls(camera, renderer.domElement);
Object.assign(controls, {
  enableDamping: true, dampingFactor: .06, rotateSpeed: .6, zoomSpeed: .7,
  enablePan: false, minDistance: 1.5, maxDistance: 200, maxPolarAngle: Math.PI * .92,
  minPolarAngle: Math.PI * .08, autoRotate: true, autoRotateSpeed: .5, enabled: false
});

/* ---------- TEXTURE HELPERS (all generated in code) ---------- */
function canvasTex(fn, w = 1024, h = 512) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function blots(g, w, h, cols, n, rmin, rmax, amax = .4) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = rnd(.05, amax); g.fillStyle = oneOf(cols);
    g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(rmin, rmax), rnd(rmin, rmax) * .7, 0, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
function craters(g, w, h, n) {
  for (let i = 0; i < n; i++) {
    const x = rnd(0, w), y = rnd(0, h), r = rnd(3, 16);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 1.5; g.stroke();
  }
}
function bands(g, w, h, cols, n, streak = .25) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  for (let i = 0; i <= n; i++) gr.addColorStop(i / n, oneOf(cols));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) {
    g.globalAlpha = rnd(.03, streak); g.fillStyle = oneOf(cols);
    g.fillRect(rnd(0, w), rnd(0, h), rnd(40, 260), rnd(1, 5));
  }
  g.globalAlpha = 1;
}
function caps(g, w, h, s = 22) {
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 0, w, s); g.fillRect(0, h - s, w, s);
}
const glowTex = () => canvasTex((g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,225,150,1)'); gr.addColorStop(.25, 'rgba(255,160,60,.45)');
  gr.addColorStop(1, 'rgba(255,120,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, 256, 256);
const whiteGlowTex = () => canvasTex((g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.2, 'rgba(200,220,255,.5)'); gr.addColorStop(1, 'rgba(160,190,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, 128, 128);
const plasmaTex = () => canvasTex((g, w, h) => blots(g, w, h, ['#ffd34d', '#ff7a00', '#fff2b0'], 500, 10, 50, .5));
const raysTex = () => canvasTex((g, w, h) => {
  g.translate(w / 2, h / 2);
  for (let i = 0; i < 70; i++) {
    g.save(); g.rotate(rnd(0, 6.2832));
    const len = rnd(.3, 1) * w / 2, gr = g.createLinearGradient(0, 0, len, 0);
    gr.addColorStop(0, 'rgba(255,215,130,.4)'); gr.addColorStop(1, 'rgba(255,160,60,0)');
    g.fillStyle = gr; g.fillRect(0, -rnd(.6, 1.6), len, rnd(1.2, 3.2));
    g.restore();
  }
}, 512, 512);
const cloudTex = () => canvasTex((g, w, h) => blots(g, w, h, ['#ffffff'], 260, 18, 90, .55));
const venusCloudTex = () => canvasTex((g, w, h) => blots(g, w, h, ['#fff1cf', '#e7c488'], 220, 40, 160, .35));
const nebCloud = rgb => canvasTex((g, w, h) => {
  for (let i = 0; i < 46; i++) {
    const a = rnd(0, 6.2832), d = rnd(0, w * .26), x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, r = rnd(w * .08, w * .26);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${rgb},${rnd(.05, .16)})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = 'destination-in';
  const m = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = m; g.fillRect(0, 0, w, h);
}, 512, 512);
const galaxyTex = tint => canvasTex((g, w, h) => {
  g.translate(w / 2, h / 2); g.rotate(rnd(0, 3.14)); g.scale(1, rnd(.3, .7));
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, w * .45);
  halo.addColorStop(0, 'rgba(180,190,255,.22)'); halo.addColorStop(1, 'rgba(180,190,255,0)');
  g.fillStyle = halo; g.beginPath(); g.arc(0, 0, w * .45, 0, 7); g.fill();
  const core = g.createRadialGradient(0, 0, 0, 0, 0, w * .2);
  core.addColorStop(0, 'rgba(255,245,220,.95)'); core.addColorStop(1, 'rgba(255,220,170,0)');
  g.fillStyle = core; g.beginPath(); g.arc(0, 0, w * .2, 0, 7); g.fill();
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 700; i++) {
      const k = Math.random(), ang = k * 4.2 + arm * Math.PI + rnd(-.18, .18), rad = k * w * .44 + rnd(-4, 4);
      g.globalAlpha = rnd(.1, .5) * (1 - k * .6); g.fillStyle = oneOf(tint);
      g.beginPath(); g.arc(Math.cos(ang) * rad, Math.sin(ang) * rad, rnd(.6, 1.8), 0, 7); g.fill();
    }
  }
  g.globalAlpha = 1;
}, 256, 256);

const TEX = {
  sun: () => canvasTex((g, w, h) => { g.fillStyle = '#ff9a1f'; g.fillRect(0, 0, w, h);
    blots(g, w, h, ['#ffd34d', '#ff6a00', '#ffb347', '#e04a00'], 900, 6, 40, .35); }),
  mercury: () => canvasTex((g, w, h) => { g.fillStyle = '#8c8680'; g.fillRect(0, 0, w, h);
    blots(g, w, h, ['#6d6862', '#aaa49c', '#58534e'], 500, 5, 40); craters(g, w, h, 160); }),
  venus: () => canvasTex((g, w, h) => { bands(g, w, h, ['#e8c585', '#d9a85f', '#f0d9a8', '#c99a55'], 8, .15);
    blots(g, w, h, ['#f5e2b5', '#c89350'], 200, 30, 120, .2); }),
  earth: () => canvasTex((g, w, h) => {
    g.fillStyle = '#1b4f9c'; g.fillRect(0, 0, w, h);
    blots(g, w, h, ['#1f5fb5', '#164282'], 200, 20, 80);
    for (let c = 0; c < 36; c++) {
      const cx = rnd(0, w), cy = rnd(60, h - 60);
      for (let i = 0; i < 14; i++) {
        g.globalAlpha = rnd(.6, 1); g.fillStyle = oneOf(['#2f7d3a', '#4a8f43', '#8a7a45', '#c9b27a']);
        g.beginPath(); g.ellipse(cx + rnd(-45, 45), cy + rnd(-30, 30), rnd(10, 38), rnd(8, 26), rnd(0, 3), 0, 7); g.fill();
      }
    }
    g.globalAlpha = 1; caps(g, w, h);
    blots(g, w, h, ['#ffffff'], 140, 25, 110, .35);
  }),
  mars: () => canvasTex((g, w, h) => { g.fillStyle = '#b4532a'; g.fillRect(0, 0, w, h);
    blots(g, w, h, ['#8e3b1c', '#d37a4a', '#6e2e17'], 500, 10, 70); craters(g, w, h, 60); caps(g, w, h, 16); }),
  jupiter: () => canvasTex((g, w, h) => {
    bands(g, w, h, ['#d8b48a', '#b07a4a', '#efe2cf', '#8f5a38', '#c99a6c'], 16, .3);
    g.fillStyle = '#b5472f'; g.globalAlpha = .9; g.beginPath(); g.ellipse(w * .65, h * .62, 60, 30, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(240,210,180,.6)'; g.lineWidth = 6; g.stroke(); g.globalAlpha = 1;
  }),
  saturn: () => canvasTex((g, w, h) => bands(g, w, h, ['#e7d3a0', '#cdb27a', '#f2e4bf', '#b89a64'], 12, .15)),
  uranus: () => canvasTex((g, w, h) => { g.fillStyle = '#9fe3e6'; g.fillRect(0, 0, w, h);
    bands(g, w, h, ['#a8e6ea', '#8fd6dc', '#b9f0f2'], 5, .08); }),
  neptune: () => canvasTex((g, w, h) => { bands(g, w, h, ['#2f55c9', '#3e6be0', '#25409a', '#4a7cf0'], 9, .2);
    g.fillStyle = 'rgba(10,20,80,.55)'; g.beginPath(); g.ellipse(w * .35, h * .55, 50, 24, 0, 0, 7); g.fill(); }),
  moon: () => canvasTex((g, w, h) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h);
    blots(g, w, h, ['#777', '#b5b5b5', '#666'], 400, 10, 60); craters(g, w, h, 180); }, 512, 256)
};

function ringGeo(a, b) {
  const g = new THREE.RingGeometry(a, b, 128, 1);
  const p = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); uv.setXY(i, (v.length() - a) / (b - a), 1); }
  return g;
}
const ringTex = () => canvasTex((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0);
  [[0, 0], [.08, .5], [.3, .85], [.45, .3], [.5, .8], [.8, .65], [1, 0]]
    .forEach(([s, a]) => gr.addColorStop(s, `rgba(215,195,155,${a})`));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(60,45,30,${rnd(.05, .3)})`; g.fillRect(rnd(0, w), 0, rnd(1, 4), h); }
}, 512, 4);

/* Soft rim glow that is brighter on the sunlit side */
function atmosphere(radius, color, strength, power) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uStr: { value: strength }, uPow: { value: power } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vL;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vec3 sunV = (viewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 cenV = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vL = normalize(sunV - cenV);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; uniform float uStr; uniform float uPow;
      varying vec3 vN; varying vec3 vV; varying vec3 vL;
      void main(){
        float k = clamp(-dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        float lit = clamp(dot(normalize(vN), normalize(vL)) * 0.8 + 0.3, 0.0, 1.0);
        gl_FragColor = vec4(uColor, pow(k, uPow) * uStr * lit);
      }`,
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  }));
}

/* ---------- BACKGROUND: nebula, stars, dust, animated nebula clouds, galaxies, shooting stars ---------- */
const nebula = new THREE.Mesh(
  new THREE.SphereGeometry(1000, 32, 16),
  new THREE.MeshBasicMaterial({
    side: THREE.BackSide, depthWrite: false, toneMapped: false,
    map: canvasTex((g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        const x = rnd(120, w - 120), y = rnd(40, h - 40), r = rnd(120, 260);
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, oneOf([`rgba(90,50,160,${rnd(.1, .2)})`, `rgba(30,80,160,${rnd(.1, .2)})`, `rgba(160,50,100,${rnd(.08, .15)})`]));
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }
    })
  })
);
scene.add(nebula);

const starMats = [];
function makeStars(n, rmin, rmax, smin, smax) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), ph = new Float32Array(n), sz = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = rnd(rmin, rmax), th = rnd(0, 6.2832), p = Math.acos(rnd(-1, 1));
    pos.set([r * Math.sin(p) * Math.cos(th), r * Math.cos(p), r * Math.sin(p) * Math.sin(th)], i * 3);
    const q = Math.random();
    col.set(q < .6 ? [1, 1, 1] : q < .8 ? [.7, .8, 1] : [1, .85, .7], i * 3);
    ph[i] = rnd(0, 6.28); sz[i] = rnd(smin, smax);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, px: { value: pr } },
    vertexShader: `attribute float aPhase; attribute float aSize; attribute vec3 aColor;
      uniform float time; uniform float px; varying float vA; varying vec3 vC;
      void main(){ vA = .55 + .45 * sin(time * 1.6 + aPhase); vC = aColor; gl_PointSize = aSize * px;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying float vA; varying vec3 vC;
      void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vC, smoothstep(.5, .0, d) * vA); }`
  });
  starMats.push(mat);
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  return pts;
}
const starsA = makeStars(4500, 500, 900, 1, 2.8);      /* fine stars */
const starsB = makeStars(220, 480, 880, 3.5, 7.5);     /* bright, larger "hero" stars */

const DUST = 700, dPos = new Float32Array(DUST * 3);
for (let i = 0; i < DUST; i++) {
  const r = rnd(10, 85), a = rnd(0, 6.2832);
  dPos.set([Math.cos(a) * r, rnd(-12, 12), Math.sin(a) * r], i * 3);
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
  size: .45, map: glowTex(), color: 0x9bb7ff, transparent: true, opacity: .35,
  depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
}));
scene.add(dust);

/* Animated nebula clouds: big soft sprites that slowly turn and breathe */
const nebulae = [];
[['120,80,220', .34], ['40,120,230', .30], ['230,70,140', .26], ['70,200,200', .18], ['150,90,230', .28], ['230,150,80', .14]]
  .forEach(([rgb, op]) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: nebCloud(rgb), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
    }));
    s.position.set(rnd(-1, 1), rnd(-.6, .6), rnd(-1, 1)).normalize().multiplyScalar(rnd(650, 780));
    s.scale.setScalar(rnd(600, 950));
    s.material.rotation = rnd(0, 6.28);
    s.userData = { base: op, spin: rnd(-.012, .012), ph: rnd(0, 6.28) };
    scene.add(s); nebulae.push(s);
  });

/* Distant spiral galaxies */
const galaxies = [];
for (let i = 0; i < 7; i++) {
  const tint = oneOf([['#cfe0ff', '#9bb8ff', '#ffffff'], ['#ffe3b0', '#ffc27a', '#fff4d6'], ['#e6c8ff', '#b790ff', '#ffffff']]);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: galaxyTex(tint), transparent: true, opacity: rnd(.55, .9), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  s.position.set(rnd(-1, 1), rnd(-.7, .7), rnd(-1, 1)).normalize().multiplyScalar(rnd(820, 900));
  s.scale.setScalar(rnd(60, 120)); s.material.rotation = rnd(0, 6.28);
  scene.add(s); galaxies.push(s);
}

/* Shooting stars: a small pool that is re-used */
const whiteGlow = whiteGlowTex();
const shooters = [];
for (let i = 0; i < 3; i++) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array([1, 1, 1, 0, 0, 0]), 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  line.frustumCulled = false; line.visible = false; scene.add(line);
  const head = new THREE.Sprite(new THREE.SpriteMaterial({
    map: whiteGlow, color: 0xcfe3ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  head.scale.setScalar(5); head.visible = false; scene.add(head);
  shooters.push({ line, head, life: 0, max: 1, len: 50, pos: new THREE.Vector3(), vel: new THREE.Vector3() });
}

/* ---------- LIGHTS ---------- */
scene.add(new THREE.AmbientLight(0x6070a0, .35));
scene.add(new THREE.PointLight(0xfff1dc, 3.5, 0, 0));

/* ---------- BODIES ---------- */
const bodies = [], hits = [], byId = {}, orbitMats = [];
PLANETS.forEach(d => {
  const pivot = new THREE.Group(); scene.add(pivot);
  const holder = new THREE.Group(); holder.position.x = d.dist; pivot.add(holder);
  const tilt = new THREE.Group(); tilt.rotation.z = d.tilt; holder.add(tilt);
  const isSun = d.id === 'sun';
  let mat;
  if (isSun) {
    mat = new THREE.MeshBasicMaterial({ map: TEX.sun(), toneMapped: false });
  } else {
    const map = TEX[d.id]();
    mat = new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: 0 });
    if (BUMP[d.id]) { mat.bumpMap = map; mat.bumpScale = BUMP[d.id]; }
  }
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(d.r, 64, 48), mat);
  tilt.add(mesh);

  const hit = new THREE.Mesh(new THREE.SphereGeometry(Math.max(d.r * 1.4, 1.1), 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.userData.id = d.id; holder.add(hit); hits.push(hit);

  if (!isSun) {
    pivot.rotation.y = rnd(0, 6.28);
    const pts = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * 6.2832; pts.push(new THREE.Vector3(Math.cos(a) * d.dist, 0, Math.sin(a) * d.dist)); }
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x8fb4ff, transparent: true, opacity: .13 }));
    scene.add(line); orbitMats.push(line.material);
  }
  const b = { d, pivot, holder, mesh };

  if (isSun) {
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    glow.scale.setScalar(26); holder.add(glow); b.glow = glow;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    halo.scale.setScalar(60); holder.add(halo);
    const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: raysTex(), transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    corona.scale.setScalar(40); holder.add(corona); b.corona = corona;
    const plasma = new THREE.Mesh(new THREE.SphereGeometry(d.r * 1.02, 48, 32),
      new THREE.MeshBasicMaterial({ map: plasmaTex(), transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    tilt.add(plasma); b.plasma = plasma;
  }
  if (ATMOS[d.id]) { const [c, s, p] = ATMOS[d.id]; tilt.add(atmosphere(d.r * 1.14, c, s, p)); }
  if (d.id === 'earth' || d.id === 'venus') {
    const earth = d.id === 'earth';
    const layer = new THREE.Mesh(new THREE.SphereGeometry(d.r * (earth ? 1.018 : 1.012), 64, 48),
      new THREE.MeshStandardMaterial({ map: earth ? cloudTex() : venusCloudTex(), transparent: true, depthWrite: false, roughness: 1 }));
    tilt.add(layer); b.layer = layer; b.layerSpin = earth ? 1.05 : -.3;
  }
  if (d.id === 'saturn') {
    const ring = new THREE.Mesh(ringGeo(d.r * 1.35, d.r * 2.3),
      new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, side: THREE.DoubleSide, depthWrite: false, color: 0xdddddd }));
    ring.rotation.x = Math.PI / 2; tilt.add(ring);
  }
  if (d.id === 'earth') {
    b.moonPivot = new THREE.Group(); holder.add(b.moonPivot);
    const mt = TEX.moon();
    const moon = new THREE.Mesh(new THREE.SphereGeometry(.27, 32, 24),
      new THREE.MeshStandardMaterial({ map: mt, bumpMap: mt, bumpScale: 1, roughness: 1 }));
    moon.position.x = 2.2; b.moonPivot.add(moon);
  }
  bodies.push(b); byId[d.id] = b;
});

/* Asteroid belt between Mars and Jupiter (one instanced mesh = very cheap) */
const BELT = 1400;
const belt = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.09, 0),
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), BELT);
{
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < BELT; i++) {
    const a = rnd(0, 6.2832), r = rnd(29, 33);
    p.set(Math.cos(a) * r, rnd(-.5, .5), Math.sin(a) * r);
    e.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); q.setFromEuler(e); s.setScalar(rnd(.5, 1.6));
    m4.compose(p, q, s); belt.setMatrixAt(i, m4);
    belt.setColorAt(i, c.setHSL(.08, .08, rnd(.25, .5)));
  }
  belt.instanceMatrix.needsUpdate = true; belt.instanceColor.needsUpdate = true;
}
scene.add(belt);

/* ---------- AUDIO UI ---------- */
let focus = null, goHome = false, started = false, warp = 0, viewDirty = false, soundUsed = false, metStart = 0;
const explored = new Set(), unlocked = new Set();
const sndBtn = $('#snd'), volEl = $('#vol'), introSnd = $('#introSnd');

function syncSoundUI() {
  const muted = !Sound.isOn() || Sound.vol() === 0;
  $('#soundCtl').classList.toggle('muted', muted);
  sndBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  introSnd.textContent = Sound.isOn() ? '♪ Sound: On' : '♪ Sound: Off';
  introSnd.classList.toggle('on', Sound.isOn());
  volEl.value = Math.round(Sound.vol() * 100);
  volEl.style.setProperty('--p', volEl.value + '%');
}
function toggleSound(force) {
  const next = force === undefined ? !Sound.isOn() : force;
  if (next && !Sound.init()) {
    toast('♪', 'Audio', 'Sound unavailable', 'This browser could not start Web Audio.', 'info'); return;
  }
  if (next && Sound.vol() === 0) Sound.setVol(.6);
  Sound.setOn(next); syncSoundUI();
  if (next) { Sound.play('tick'); soundUsed = true; if (started) unlock('sound'); }
}
sndBtn.onclick = () => toggleSound();
introSnd.onclick = () => toggleSound();
volEl.addEventListener('input', () => {
  const v = volEl.value / 100;
  Sound.setVol(v);
  if (v > 0 && !Sound.isOn()) { toggleSound(true); return; }
  syncSoundUI();
});
syncSoundUI();

/* ---------- TOASTS + DISCOVERY BANNER ---------- */
function toast(icon, kicker, title, text, kind = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = `<span class="ti">${icon}</span><div><small>${kicker}</small><b>${title}</b><p>${text}</p></div>`;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 4700);
}
function banner(name, sub) {
  const el = $('#discovery');
  el.innerHTML = `<small>New discovery</small><b>${name.toUpperCase()}</b><span>${sub}</span>`;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}

/* ---------- MISSIONS + ACHIEVEMENTS ---------- */
const MISSIONS = [
  { id:'first', icon:'✦', title:'First Contact', text:'Visit any world to begin your journey.', any:1, reward:'Visited your first world.' },
  { id:'inner', icon:'♁', title:'Inner Planets Survey', text:'Visit Mercury, Venus, Earth and Mars.', need:['mercury', 'venus', 'earth', 'mars'], reward:'Surveyed the rocky inner planets.' },
  { id:'giants', icon:'♃', title:'Gas Giant Expedition', text:'Visit Jupiter and Saturn.', need:['jupiter', 'saturn'], reward:'Crossed the realm of the gas giants.' },
  { id:'ice', icon:'♆', title:'Ice Giant Voyage', text:'Visit Uranus and Neptune.', need:['uranus', 'neptune'], reward:'Reached the icy outer worlds.' },
  { id:'star', icon:'☉', title:'Meet Our Star', text:'Fly to the Sun.', need:['sun'], reward:'Stood before the Sun.' },
  { id:'grand', icon:'★', title:'Grand Tour', text:'Visit every world in the Solar System.', need:PLANETS.map(p => p.id), reward:'Completed the Grand Tour.' }
];
const ACHIEVEMENTS = [
  ...MISSIONS.map(m => ({ id: m.id, icon: m.icon, name: m.title, desc: m.reward })),
  { id:'sound', icon:'♪', name:'Sound Check', desc:'Turned the sound on.' },
  { id:'watch', icon:'☄', name:'Night Watch', desc:'Saw a shooting star.' }
];
const mProg = m => m.need ? m.need.filter(x => explored.has(x)).length : Math.min(explored.size, m.any);
const mTotal = m => m.need ? m.need.length : m.any;

function renderMissions() {
  $('#mList').innerHTML = MISSIONS.map(m => {
    const p = mProg(m), t = mTotal(m), done = p >= t;
    const chips = m.need ? `<div class="chips2">${m.need.map(id => `<span class="mc ${explored.has(id) ? 'ok' : ''}">${byId[id].d.name}</span>`).join('')}</div>` : '';
    return `<article class="mission ${done ? 'done' : ''}">
      <div class="m-top"><span class="m-ic">${m.icon}</span><div><h4>${m.title}</h4><p>${m.text}</p></div><span class="m-n">${p}/${t}</span></div>
      <div class="bar"><i style="width:${p / t * 100}%"></i></div>${chips}</article>`;
  }).join('');
  $('#achGrid').innerHTML = ACHIEVEMENTS.map(a =>
    `<div class="ach ${unlocked.has(a.id) ? 'on' : ''}"><span>${a.icon}</span><small>${a.name}</small><em>${a.desc}</em></div>`).join('');
  $('#achCount').textContent = `${unlocked.size} / ${ACHIEVEMENTS.length}`;
}
function unlock(id) {
  if (unlocked.has(id)) return;
  unlocked.add(id);
  const a = ACHIEVEMENTS.find(x => x.id === id);
  toast(a.icon, 'Achievement unlocked', a.name, a.desc);
  Sound.play('achievement');
  $('#mDot').classList.add('on');
  if (missionsOpen()) renderMissions();
}
function checkMissions(delay = 0) {
  let n = 0;
  MISSIONS.forEach(m => {
    if (!unlocked.has(m.id) && mProg(m) >= mTotal(m)) setTimeout(() => unlock(m.id), delay + n++ * 1100);
  });
  if (missionsOpen()) renderMissions();
}
const missionsOpen = () => !$('#missions').classList.contains('hidden');
function openMissions() { renderMissions(); $('#missions').classList.remove('hidden'); $('#mDot').classList.remove('on'); Sound.play('tick'); }
function closeMissions() { $('#missions').classList.add('hidden'); Sound.play('tick'); }
$('#mbtn').onclick = openMissions;
$('#mClose').onclick = closeMissions;
$('#missions').addEventListener('click', e => { if (e.target.id === 'missions') closeMissions(); });

/* ---------- INFO CARD (mission control) ---------- */
const card = $('#card'), rail = $('#rail');
PLANETS.forEach(d => {
  const c = document.createElement('button');
  c.className = 'chip'; c.dataset.id = d.id;
  c.innerHTML = `<i style="background:${d.color};color:${d.color}"></i>${d.name}`;
  c.onclick = () => select(d.id);
  rail.appendChild(c);
});
const stat = (l, v) => `<div class="stat"><small>${l}</small><b>${v}</b></div>`;

function lightTime(au) {
  if (!au) return '—';
  const m = au * 8.317;
  if (m < 60) return m.toFixed(1) + ' min';
  const t = Math.round(m);
  return Math.floor(t / 60) + ' h ' + (t % 60) + ' min';
}
let facts = [], factIdx = 0;
function cardHTML(d) {
  const idx = PLANETS.indexOf(d), isSun = d.id === 'sun', er = d.rkm / 6371;
  facts = [d.fact, ...d.more]; factIdx = 0;
  return `<button class="x" aria-label="Close">✕</button>
  <div class="card-in">
    <div class="lock" style="--i:0"><span class="pip"></span>Target locked<em>${pad2(idx + 1)} / ${pad2(PLANETS.length)}</em></div>
    <p class="eyebrow" style="--i:1">${d.type}</p>
    <h2 style="--i:2">${d.name}</h2>
    <div class="tabs" style="--i:3" role="tablist">
      <button class="tab on" data-tab="ov" role="tab" type="button">Overview</button>
      <button class="tab" data-tab="dt" role="tab" type="button">Data</button>
      <button class="tab" data-tab="nv" role="tab" type="button">Nav</button>
    </div>
    <div class="pane on" data-pane="ov">
      <p class="desc">${d.desc}</p>
      <div class="stats">${stat('Radius', d.radius)}${stat('Distance from Sun', d.distance)}${stat('Orbital period', d.period)}${stat('Moons', d.moons)}</div>
      <p class="fact"><b>Did you know?</b> <span id="factText">${facts[0]}</span></p>
      <button class="more" id="nextFact" type="button">Another fact <span id="factN">1 / ${facts.length}</span></button>
    </div>
    <div class="pane" data-pane="dt">
      <div class="stats">${stat('Rotation', d.rot)}${stat('Temperature', d.temp)}${stat('Gravity', d.grav)}${stat('Orbital speed', d.vel)}${stat(isSun ? 'Light to Earth' : 'Light from Sun', lightTime(isSun ? 1 : d.au))}${stat('Size vs Earth', er.toFixed(er >= 10 ? 1 : 2) + '× Earth')}</div>
    </div>
    <div class="pane" data-pane="nv">
      <p class="simtag"><span class="pip amber"></span>Simulated readings · not live spacecraft data</p>
      <div class="row"><span>Ecliptic X (AU)</span><b id="nX">–</b></div>
      <div class="row"><span>Ecliptic Y (AU)</span><b id="nY">–</b></div>
      <div class="row"><span>Ecliptic Z (AU)</span><b id="nZ">–</b></div>
      <div class="row"><span>Range to centre</span><b id="nR">–</b></div>
      <div class="row"><span>Altitude</span><b id="nA">–</b></div>
      <div class="row"><span>View heading</span><b id="nH">–</b></div>
      <div class="row"><span>View pitch</span><b id="nP">–</b></div>
    </div>
    <button class="back" style="--i:6" type="button">← Back to Solar System</button>
  </div>`;
}

function updateProgress() {
  const n = explored.size, total = PLANETS.length;
  $('#progText').textContent = n === total ? 'All worlds explored ✦' : `Explored ${n} / ${total}`;
  $('#progBar').style.width = (n / total * 100) + '%';
}

/* Expanding scan ring around a planet (discovery animation) */
const pulses = [];
function pulse(b, delay = 0) {
  const d = b.d;
  const m = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 96),
    new THREE.MeshBasicMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  m.visible = false;
  m.userData = { b, t: -delay, life: 1.6, r0: d.r * 1.25, r1: d.r * 3.2 };
  scene.add(m); pulses.push(m);
}

function select(id) {
  if (!started) return;
  const b = byId[id], d = b.d, first = !explored.has(id);
  focus = { b, dist: d.r * 4 + 3, settle: 2.5 }; goHome = false;
  warp = Math.max(warp, .45);
  card.innerHTML = cardHTML(d);
  card.classList.add('open'); document.body.classList.add('has-card');
  document.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.id === id));
  Sound.play('select'); pulse(b);
  if (first) {
    explored.add(id); updateProgress();
    pulse(b, .45);
    setTimeout(() => Sound.play('discover'), 450);
    banner(d.name, `Discovery ${explored.size} of ${PLANETS.length}`);
    checkMissions(1900);
  }
}
function backToSystem() {
  const away = focus || camera.position.distanceTo(HOME) > 1.5 || controls.target.length() > .1;
  focus = null; goHome = true;
  card.classList.remove('open'); document.body.classList.remove('has-card');
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  if (away) { warp = Math.max(warp, .25); Sound.play('transition'); }
}
card.addEventListener('click', e => {
  const tab = e.target.closest('.tab');
  if (tab) {
    card.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === tab));
    card.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.dataset.pane === tab.dataset.tab));
    Sound.play('tick'); return;
  }
  if (e.target.closest('#nextFact')) {
    factIdx = (factIdx + 1) % facts.length;
    const s = card.querySelector('#factText');
    s.textContent = facts[factIdx];
    s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash');
    card.querySelector('#factN').textContent = `${factIdx + 1} / ${facts.length}`;
    Sound.play('tick'); return;
  }
  if (e.target.closest('.x,.back')) backToSystem();
});
$('#reset').onclick = backToSystem;

addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (missionsOpen()) closeMissions(); else if (focus) backToSystem();
    return;
  }
  if (!started || !focus || missionsOpen() || e.target.matches('input,textarea')) return;
  const i = PLANETS.indexOf(focus.b.d);
  if (e.key === 'ArrowRight') select(PLANETS[(i + 1) % PLANETS.length].id);
  if (e.key === 'ArrowLeft') select(PLANETS[(i - 1 + PLANETS.length) % PLANETS.length].id);
});

if (!document.fullscreenEnabled) $('#fs').style.display = 'none';
$('#fs').onclick = () => {
  Sound.play('tick');
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
};

/* ---------- INTERACTION ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), tip = $('#tip');
function hitTest(e) {
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const h = ray.intersectObjects(hits, false)[0];
  return h ? byId[h.object.userData.id] : null;
}
let down = null;
renderer.domElement.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!started || !down) return;
  if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) { const b = hitTest(e); if (b) select(b.d.id); }
  down = null;
});
renderer.domElement.addEventListener('pointermove', e => {
  if (!started || e.pointerType !== 'mouse' || e.buttons) { tip.style.opacity = 0; return; }
  const b = hitTest(e);
  renderer.domElement.style.cursor = b ? 'pointer' : 'grab';
  tip.style.opacity = b ? 1 : 0;
  if (b) { tip.textContent = b.d.name.toUpperCase(); tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; }
});
controls.addEventListener('start', () => { goHome = false; if (focus) focus.settle = 0; });

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); setHome(); viewDirty = true;
});

$('#start').onclick = () => {
  started = true; controls.autoRotate = false; goHome = true;
  metStart = performance.now(); warp = reduceMotion ? 0 : 1; nextShoot = 4;
  Sound.play('launch');
  $('#intro').classList.add('hidden');
  setTimeout(() => {
    $('#hud').classList.remove('hidden'); controls.enabled = true;
    if (soundUsed) unlock('sound');
  }, 1400);
  setTimeout(() => toast('◎', 'Explorer mode', 'Mission 1: First Contact', 'Select any world to begin your journey.', 'info'), 2400);
};

/* ---------- SIMULATED FLIGHT DATA (clearly labelled as simulated in the interface) ---------- */
const T = {};
['tMet', 'tTarget', 'tRangeL', 'tRange', 'tHdg', 'tPit'].forEach(id => { T[id] = $('#' + id); });
const hp = new THREE.Vector3();
const sg = v => (Math.abs(v) < .005 ? 0 : v).toFixed(2);
let telT = 0;
function updateTelemetry(dt) {
  telT -= dt; if (telT > 0) return; telT = .1;
  const camDist = camera.position.distanceTo(controls.target);
  const hdg = (THREE.MathUtils.radToDeg(controls.getAzimuthalAngle()) + 360) % 360;
  const pit = 90 - THREE.MathUtils.radToDeg(controls.getPolarAngle());
  const hdgTxt = String(Math.round(hdg) % 360).padStart(3, '0') + '°';
  const pitTxt = (pit >= 0 ? '+' : '−') + Math.abs(pit).toFixed(0) + '°';
  const s = started ? Math.floor((performance.now() - metStart) / 1000) : 0;
  T.tMet.textContent = `T+${pad2(Math.floor(s / 3600))}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}`;
  T.tHdg.textContent = hdgTxt; T.tPit.textContent = pitTxt;
  if (!focus) {
    T.tTarget.textContent = 'SOLAR SYSTEM'; T.tRangeL.textContent = 'View range';
    T.tRange.textContent = (camera.position.length() / 20).toFixed(2) + ' AU';
    return;
  }
  const d = focus.b.d, range = camDist / d.r * d.rkm;
  T.tTarget.textContent = d.name.toUpperCase(); T.tRangeL.textContent = 'Range';
  T.tRange.textContent = fmt(range) + ' km';
  if (!card.classList.contains('open')) return;
  focus.b.holder.getWorldPosition(hp);
  const k = d.dist ? d.au / d.dist : 0;
  const set = (id, v) => { const el = card.querySelector('#' + id); if (el) el.textContent = v; };
  set('nX', sg(hp.x * k)); set('nY', sg(hp.y * k)); set('nZ', sg(hp.z * k));
  set('nR', fmt(range) + ' km'); set('nA', fmt(Math.max(0, range - d.rkm)) + ' km');
  set('nH', hdgTxt); set('nP', pitTxt);
}

/* ---------- LOOP ---------- */
const reticle = $('#reticle');
const clock = new THREE.Clock();
const tmp = new THREE.Vector3(), prev = new THREE.Vector3(), _off = new THREE.Vector3(), _dest = new THREE.Vector3(),
      _n = new THREE.Vector3(), _t = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3(),
      _u = new THREE.Vector3(), Yax = new THREE.Vector3(0, 1, 0);
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
let t = 0, ema = .016, lowT = 0, nextShoot = 6, fovBase = BASE_FOV, retOn = false;
const shift = { x: 0, y: 0 }, applied = { x: 0, y: 0 };

function spawnShooter() {
  const s = shooters.find(x => !x.head.visible);
  if (!s) return;
  camera.getWorldDirection(_f); _r.crossVectors(_f, camera.up).normalize(); _u.crossVectors(_r, _f).normalize();
  s.pos.copy(camera.position).addScaledVector(_f, 320).addScaledVector(_r, rnd(-150, 150)).addScaledVector(_u, rnd(20, 130));
  const ang = rnd(-.9, -.3), dir = Math.random() < .5 ? 1 : -1;
  s.vel.copy(_r).multiplyScalar(Math.cos(ang) * dir).addScaledVector(_u, Math.sin(ang)).multiplyScalar(rnd(150, 230));
  s.life = 0; s.max = rnd(.8, 1.3); s.len = rnd(40, 80);
  s.head.visible = s.line.visible = true;
  if (!unlocked.has('watch') && !$('#hud').classList.contains('hidden')) setTimeout(() => unlock('watch'), 800);
}

function tick() {
  requestAnimationFrame(tick);
  const raw = clock.getDelta(), dt = Math.min(raw, .05);
  t += dt;

  starMats.forEach(m => { m.uniforms.time.value = t; });
  starsA.rotation.y += dt * .0012; starsB.rotation.y -= dt * .0008;
  dust.rotation.y += dt * .01;
  belt.rotation.y += dt * .006;
  nebulae.forEach(s => {
    s.material.rotation += s.userData.spin * dt;
    s.material.opacity = s.userData.base * (.8 + .2 * Math.sin(t * .25 + s.userData.ph));
  });
  galaxies.forEach(g => { g.material.rotation += dt * .004; });

  bodies.forEach(b => {
    b.pivot.rotation.y += b.d.orbit * dt;
    b.mesh.rotation.y += b.d.spin * dt;
    if (b.layer) b.layer.rotation.y += b.layerSpin * dt;
    if (b.moonPivot) b.moonPivot.rotation.y += 1.6 * dt;
    if (b.glow) b.glow.material.opacity = .9 + .1 * Math.sin(t * 1.2);
    if (b.plasma) b.plasma.rotation.y -= dt * .03;
    if (b.corona) { b.corona.material.rotation += dt * .02; b.corona.material.opacity = .6 + .15 * Math.sin(t * .8); }
  });
  const ot = focus ? .04 : .13;
  orbitMats.forEach(m => { m.opacity += (ot - m.opacity) * (1 - Math.exp(-3 * dt)); });

  /* camera: follow + cinematic approach, or return home */
  if (focus) {
    focus.b.holder.getWorldPosition(tmp);
    prev.copy(controls.target);
    controls.target.lerp(tmp, 1 - Math.exp(-8 * dt));
    camera.position.add(tmp.copy(controls.target).sub(prev));
    if (focus.settle > 0) {
      focus.settle -= dt;
      focus.b.holder.getWorldPosition(_dest).negate();                 /* direction planet -> Sun */
      if (_dest.lengthSq() < 1e-3) _dest.set(.45, .28, 1);             /* the Sun itself */
      _dest.normalize().applyAxisAngle(Yax, .65); _dest.y += .22; _dest.normalize();
      _off.copy(camera.position).sub(controls.target);
      const len = THREE.MathUtils.lerp(_off.length(), focus.dist, 1 - Math.exp(-3 * dt));
      _n.copy(_off).normalize();
      _q.setFromUnitVectors(_n, _dest);
      _q2.identity().slerp(_q, 1 - Math.exp(-2.2 * dt));
      _off.applyQuaternion(_q2).setLength(len);
      camera.position.copy(controls.target).add(_off);
    }
  } else if (goHome) {
    const k = 1 - Math.exp(-2.5 * dt);
    camera.position.lerp(HOME, k);
    controls.target.lerp(ZERO, Math.min(1, k * 1.4));
    if (camera.position.distanceTo(HOME) < .3 && controls.target.length() < .05) goHome = false;
  }

  /* cinematic lens: slight zoom-in on focus + warp kick, and off-centre framing so the planet clears the info card */
  warp = Math.max(0, warp - dt * .7);
  fovBase += ((focus ? 40 : BASE_FOV) - fovBase) * (1 - Math.exp(-3 * dt));
  const fov = fovBase + warp * warp * 30;
  if (Math.abs(fov - camera.fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }

  const wantX = focus && innerWidth > 700 ? 194 : 0, wantY = focus && innerWidth <= 700 ? innerHeight * .17 : 0;
  const ks = 1 - Math.exp(-4 * dt);
  shift.x += (wantX - shift.x) * ks; shift.y += (wantY - shift.y) * ks;
  if (viewDirty || Math.abs(shift.x - applied.x) > .1 || Math.abs(shift.y - applied.y) > .1) {
    if (!wantX && !wantY && Math.abs(shift.x) < .1 && Math.abs(shift.y) < .1) { camera.clearViewOffset(); shift.x = shift.y = 0; }
    else camera.setViewOffset(innerWidth, innerHeight, shift.x, shift.y, innerWidth, innerHeight);
    applied.x = shift.x; applied.y = shift.y; viewDirty = false;
  }
  controls.update();

  /* scan pulses */
  for (let i = pulses.length - 1; i >= 0; i--) {
    const p = pulses[i], u = p.userData;
    u.t += dt;
    if (u.t < 0) continue;
    const k = u.t / u.life;
    if (k >= 1) { scene.remove(p); p.geometry.dispose(); p.material.dispose(); pulses.splice(i, 1); continue; }
    p.visible = true;
    u.b.holder.getWorldPosition(p.position);
    p.quaternion.copy(camera.quaternion);
    p.scale.setScalar(THREE.MathUtils.lerp(u.r0, u.r1, 1 - Math.pow(1 - k, 3)));
    p.material.opacity = (1 - k) * .85;
  }

  /* shooting stars */
  nextShoot -= dt;
  if (started && !reduceMotion && nextShoot <= 0) { spawnShooter(); nextShoot = rnd(4, 9); }
  shooters.forEach(s => {
    if (!s.head.visible) return;
    s.life += dt;
    const k = s.life / s.max;
    if (k >= 1) { s.head.visible = s.line.visible = false; return; }
    s.pos.addScaledVector(s.vel, dt);
    const fade = Math.sin(Math.PI * k);
    s.line.material.opacity = fade; s.head.material.opacity = fade;
    _t.copy(s.vel).normalize().multiplyScalar(-s.len).add(s.pos);
    const a = s.line.geometry.attributes.position;
    a.setXYZ(0, s.pos.x, s.pos.y, s.pos.z); a.setXYZ(1, _t.x, _t.y, _t.z); a.needsUpdate = true;
    s.head.position.copy(s.pos);
  });

  updateTelemetry(dt);

  /* target-lock reticle: sized to the planet on screen */
  const lockOn = !!(focus && focus.settle < 1.6);
  if (lockOn !== retOn) { retOn = lockOn; reticle.classList.toggle('on', lockOn); }
  if (lockOn) {
    const d = focus.b.d, dist = camera.position.distanceTo(controls.target);
    const rpx = d.r / (dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * (innerHeight / 2);
    const dia = Math.min(Math.max(rpx * 2 * (d.id === 'saturn' ? 2.5 : 1.5), 80), Math.min(innerWidth, innerHeight) * .92);
    reticle.style.transform = `translate(${innerWidth / 2 - shift.x}px,${innerHeight / 2 - shift.y}px) scale(${dia / 200}) translate(-100px,-100px)`;
  }

  /* automatic quality: if the frame rate stays low, lower the render resolution a step */
  if (started && raw < .25) {
    ema += (raw - ema) * .05;
    if (ema > .03 && pr > 1) {
      lowT += raw;
      if (lowT > 2) {
        pr = Math.max(1, pr - .5);
        renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight);
        starMats.forEach(m => { m.uniforms.px.value = pr; });
        lowT = 0; ema = .016;
      }
    } else lowT = 0;
  }

  renderer.render(scene, camera);
}
tick();

/* ---------- LOADING SCREEN ---------- */
requestAnimationFrame(() => {
  $('#loadBar').style.width = '100%';
  setTimeout(() => {
    window.__cosmosReady = true;
    $('#loader').classList.add('hidden');
    $('#intro').classList.remove('hidden');
  }, 1200);
});