
/* ───────── Coats ───────── */
// base, under, points, skin, mane root, mane tip, hoof, patterns [dapple, pinto, spots, roan], socks [LH,RH,LF,RF], face [blaze, dark legs, dark muzzle], swatch
const COATS = [
  ['Bay', '#74391a', '#a3622f', '#14100e', '#1b1311', '#120e0d', '#1c1512', '#39312b', [0, 0, 0, 0], [.27, 0, 0, 0], [.020, 1, .8]],
  ['Chestnut', '#8c431b', '#b8693a', '#6d3216', '#33201a', '#8a4a22', '#c07a44', '#6d5a48', [0, 0, 0, 0], [.30, .22, 0, .16], [.034, .15, .4]],
  ['Black', '#17151a', '#231f22', '#0c0b0d', '#0c0a0b', '#0c0b0d', '#17151a', '#2a2624', [0, 0, 0, 0], [0, 0, 0, 0], [0, .5, .5]],
  ['Dapple grey', '#8f9296', '#d9dada', '#3a3d43', '#2c2b2e', '#5a5c62', '#d5d6d6', '#3f3b38', [1, 0, 0, 0], [0, 0, 0, 0], [0, .72, .75]],
  ['White', '#e3ddd0', '#f1ede4', '#c9beb0', '#6a5852', '#e4ded2', '#f4f1ea', '#8b7a66', [0, 0, 0, 0], [0, 0, 0, 0], [0, .10, .55]],
  ['Palomino', '#c98c3c', '#e6b76b', '#c08a44', '#4a3428', '#e9d9b6', '#f6eedc', '#8a745a', [0, 0, 0, 0], [.32, .30, 0, .20], [.030, .1, .4]],
  ['Buckskin', '#b98f55', '#d6b27a', '#1a1412', '#221a16', '#14100e', '#201815', '#39312b', [0, 0, 0, 0], [0, 0, 0, 0], [.012, 1, .85]],
  ['Pinto', '#6b3319', '#93552c', '#2a1a14', '#33211b', '#2a1812', '#e8e0d2', '#8a745a', [0, 1, 0, 0], [.60, .60, .55, .58], [.036, .3, .4]],
  ['Leopard', '#3a231a', '#4a2c1f', '#1d1512', '#3a2b28', '#6d5c50', '#e9e2d6', '#7a6856', [0, 0, 2, 0], [0, 0, 0, 0], [0, .35, .7]],
  ['Blue roan', '#3b3d46', '#565963', '#101014', '#131215', '#0e0e11', '#1c1c21', '#2f2b29', [0, 0, 0, 1], [0, 0, 0, 0], [0, 1, .85]]
].map(([name, ...c]) => ({name, c}));
const swatch = c => c[7][1] ? `linear-gradient(125deg,${c[0]} 46%,#e8e0d2 48%)` : c[7][2] ? `radial-gradient(circle at 30% 32%,${c[0]} 0 14%,#0000 16%),radial-gradient(circle at 66% 40%,${c[0]} 0 12%,#0000 14%),radial-gradient(circle at 42% 70%,${c[0]} 0 15%,#0000 17%),#e9e2d6` : c[7][0] ? 'radial-gradient(circle at 34% 34%,#dfe0e0 0 13%,#0000 20%),radial-gradient(circle at 66% 50%,#dfe0e0 0 13%,#0000 20%),radial-gradient(circle at 38% 72%,#dfe0e0 0 12%,#0000 19%),#83868b' : `linear-gradient(135deg,${c[1]},${c[0]} 55%,${c[4]} 58%)`;

/* ───────── Set-up ───────── */
const SAVE = 'quiet-horse-1'; let S = {name: 'Juniper', coat: 0, place: 'mountains', open: ['mountains'], sound: true, grooms: 0};
try { S = {...S, ...JSON.parse(localStorage.getItem(SAVE) || '{}')}; } catch {} S = {...S, ...(window.claude?.hot?.data ?? {})}; if (!PLACES[S.place] || !COATS[S.coat]) { S.place = 'mountains'; S.coat = 0; }
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch {} }; window.claude?.hot?.snapshot?.(() => S);
const stage = $('stage'), renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'}), cv = renderer.domElement; stage.prepend(cv); cv.setAttribute('aria-label', 'Your horse in the landscape. Drag to look around, or drag on the horse to brush it.');
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene, camera = new THREE.PerspectiveCamera(34, 1, .1, 1400), sun = new THREE.DirectionalLight('#fff', 3), amb = new THREE.HemisphereLight('#fff', '#888', 1), pm = new THREE.PMREMGenerator(renderer); scene.add(sun, sun.target, amb, sky.m); scene.fog = new THREE.Fog('#fff', 50, 200);
sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 1536); sun.shadow.normalBias = .03; sun.shadow.bias = -.0004; Object.assign(sun.shadow.camera, {left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 60});
let horse, gait, hair, world, busy = true, X = 0, speed = 0, want = 0, heading = 0, now = 0, pr = min(devicePixelRatio || 1, 1.5, (S.sharp || 9) * 1.1), blendT = 1;

/* Soft round particles: hoof dust, brushed-off dirt, chimney smoke, drifting seeds */
const PN = 700, pt = {i: 0, p: new Float32Array(PN * 3), v: new Float32Array(PN * 3), a: new Float32Array(PN * 4), c: new Float32Array(PN * 3), life: new Float32Array(PN), max: new Float32Array(PN).fill(1), s: new Float32Array(PN * 2), g: new Float32Array(PN)};
const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pt.p, 3)); pg.setAttribute('aA', new THREE.BufferAttribute(pt.a, 4)); pg.setAttribute('aC', new THREE.BufferAttribute(pt.c, 3)); const pScale = {value: 600};
const dots = new THREE.Points(pg, new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {uS: pScale}, vertexShader: 'attribute vec4 aA;attribute vec3 aC;varying vec4 vC;uniform float uS;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(aA.x*uS/-m.z,260.);vC=vec4(aC,aA.y);}', fragmentShader: 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d)*vC.a;if(a<.004)discard;gl_FragColor=vec4(vC.rgb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})); dots.frustumCulled = false; dots.renderOrder = 5; scene.add(dots);
const puff = (x, y, z, vx, vy, vz, size, grow, alpha, life, c, grav = 0) => { const i = pt.i = (pt.i + 1) % PN, k = i * 3; pt.p[k] = x; pt.p[k + 1] = y; pt.p[k + 2] = z; pt.v[k] = vx; pt.v[k + 1] = vy; pt.v[k + 2] = vz; pt.c[k] = c.r; pt.c[k + 1] = c.g; pt.c[k + 2] = c.b; pt.life[i] = pt.max[i] = life; pt.s[i * 2] = size; pt.s[i * 2 + 1] = grow; pt.a[i * 4 + 2] = alpha; pt.g[i] = grav; };
const R = Math.random, R1 = () => R() * 2 - 1;

/* The brush */
const brush = new THREE.Group(); { const wood = new THREE.MeshStandardMaterial({color: '#a8703c', roughness: .45}), b = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16, 0, PI * 2, 0, PI / 2), wood); b.scale.set(.095, .034, .052); b.position.y = .030; const e = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 28), wood); e.scale.set(.095, .012, .052); e.position.y = .025; const h = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.05, 1, 28), new THREE.MeshStandardMaterial({color: '#e8d6ae', roughness: 1})); h.scale.set(.084, .026, .043); h.position.y = .007; const s = new THREE.Mesh(new THREE.TorusGeometry(.056, .009, 6, 20, PI), new THREE.MeshStandardMaterial({color: '#7d3b34', roughness: .7})); s.position.y = .028; s.rotation.y = PI / 2; s.scale.set(1, .85, 2.6); brush.add(b, e, h, s); brush.traverse(o => o.castShadow = true); brush.scale.setScalar(1.25); brush.visible = false; scene.add(brush); }

/* ───────── Sound, all synthesised ───────── */
const snd = {ctx: null, out: null, brushG: null, windG: null, next: 0, bird: 2, step: 0};
const audio = () => { if (snd.ctx) { snd.ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = snd.ctx = new A, out = snd.out = c.createGain(); out.gain.value = S.sound ? .8 : 0; const cp = c.createDynamicsCompressor(); out.connect(cp).connect(c.destination);
  const nb = snd.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R1(); const loop = (type, f, q) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return [g, b]; };
  [snd.windG, snd.windF] = loop('lowpass', 380, .4); [snd.brushG, snd.brushF] = loop('bandpass', 2600, .6);
  const dl = c.createDelay(1), fb = c.createGain(), wet = snd.wet = c.createGain(); dl.delayTime.value = .46; fb.gain.value = .42; wet.gain.value = .5; wet.connect(dl); dl.connect(fb).connect(dl); dl.connect(out); snd.next = c.currentTime + 1; };
const tone = (f, t, len, vol, type = 'sine', to = f, wet = 1) => { const c = snd.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + min(.03, len * .2)); g.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(g).connect(snd.out); if (wet) g.connect(snd.wet); o.start(t); o.stop(t + len + .05); };
const thud = v => { if (!snd.ctx || !S.sound) return; const c = snd.ctx, t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = snd.nb; b.type = 'lowpass'; b.frequency.value = 340 + R() * 160; g.gain.setValueAtTime(.34 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .11); s.connect(b).connect(g).connect(snd.out); s.start(t, R() * 1.5, .14); tone(92 + R() * 14, t, .12, .22 * v, 'sine', 52, 0); };
const chime = up => { if (!snd.ctx || !S.sound) return; const t = snd.ctx.currentTime; (up ? [392, 493.9, 587.3, 784, 987.8] : [587.3, 784]).forEach((f, i) => tone(f, t + i * .13, 1.7, .085, 'sine')); };
const music = dt => { const c = snd.ctx; if (!c || !S.sound) return; const t = c.currentTime, sc = {mountains: [196, 220, 246.9, 293.7, 329.6, 392, 440, 493.9], texas: [164.8, 196, 220, 246.9, 293.7, 329.6, 392, 440], england: [174.6, 196, 220, 261.6, 293.7, 349.2, 392, 440]}[S.place];
  if (t > snd.next) { snd.next = t + [1.1, 1.65, 2.2, .55][floor(R() * 4)] * 1.15; snd.step = clamp(snd.step + Math.round(R1() * 2.4), 0, 7); const f = sc[snd.step] * (R() < .25 ? 2 : 1); tone(f, t, 2.8, .11, 'triangle'); tone(f * 2, t, 1.5, .022); if (R() < .3) for (const q of [0, 2, 4]) tone(sc[(q + (snd.step & 1)) % 8] / 2, t, 6, .05); }
  snd.windG.gain.setTargetAtTime(.055 + .022 * sin(now * .4) + speed * .0065, t, .5); snd.windF.frequency.setTargetAtTime(320 + speed * 42, t, .5); snd.brushG.gain.setTargetAtTime(ptr.brushing ? min(ptr.vel * .10, .13) : 0, t, .05);
  if ((snd.bird -= dt) < 0) { snd.bird = 3 + R() * 7; if (S.place !== 'texas' || R() < .5) { const b = 2300 + R() * 1500; for (let i = 0, n = 2 + floor(R() * 4); i < n; i++) tone(b * (1 + R1() * .15), t + i * .13, .09, .018, 'sine', b * (1.1 + R() * .3)); } } };
const nicker = () => { if (!snd.ctx || !S.sound) return; const c = snd.ctx, t = c.currentTime, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(), f = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(118, t + .8); l.frequency.value = 17; lg.gain.value = .5; f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 1.2; g.gain.setValueAtTime(0, t); const a = c.createGain(); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.10, t + .1); a.gain.exponentialRampToValueAtTime(.001, t + .85); g.gain.value = .5; l.connect(lg).connect(g.gain); o.connect(f).connect(g).connect(a).connect(snd.out); o.start(t); l.start(t); o.stop(t + .9); l.stop(t + .9); };

/* ───────── Small messages ───────── */
let sayT = 0; const say = (m, secs = 5) => { $('say').textContent = m; $('say').classList.remove('off'); sayT = secs; }, me = () => S.name.trim() || 'Your horse';

/* ───────── Coat colours and dirt ───────── */
function setCoat(i, quick) {
  const c = COATS[i].c, U = coatU, put = (u, v) => { u.value[0].copy(u.value[1]); u.value[1].copy(v); };
  put(U.uBase, col(c[0])); put(U.uUnder, col(c[1])); put(U.uPoint, col(c[2])); put(U.uSkin, col(c[3])); put(U.uPat, new THREE.Vector4(...c[7])); put(U.uSock, new THREE.Vector4(...c[8].map(v => v || -1))); put(U.uFace, new V3(...c[9])); hairA.value[0].copy(hairA.value[1]); hairA.value[1].copy(col(c[4])).lerp(col(c[5]), .6);
  horse.lidM.color.copy(col(c[0])).lerp(col(c[3]), .45); horse.hoofMat.color.set(c[6]); blendT = quick || still ? 1 : 0; S.coat = i; $('coatbtn').style.setProperty('--c0', c[0]); $('coatbtn').title = 'Coat: ' + COATS[i].name; $('coatbtn').setAttribute('aria-label', 'Coat: ' + COATS[i].name); [...$('coats').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); save();
}
const FULL = .30; let dirtMask, dirtMean = 0, wasDirty = false, finishing = 0, dirtT = 0;
function initDirt() { const n = horse.n, p = horse.pos, m = dirtMask = new Float32Array(n); for (let i = 0; i < n; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], b = fbm(x * 4.2 + 5, y * 4.2, z * 4.2 + 3, 3), sp = fbm(x * 13, y * 13, z * 13 + 8, 2); let k = lerp(1, .62, sstep(.25, .8, y)); k = lerp(k, .12, sstep(1.0, 1.42, y)); k += .25 * sstep(-.2, -.7, x) * sstep(.8, 1.2, y); k *= lerp(1, .35, sstep(.6, 1.1, x)); if (y < .85) k = max(k, .62); m[i] = clamp(k * (.30 + 1.10 * sstep(.32, .68, b)) + (sp > .64 ? .28 : 0) * k); } }
function addDirt(k) { const a = horse.fx.array; let s = 0; for (let i = 0; i < horse.n; i++) { const j = i * 3; if (a[j] < dirtMask[i]) a[j] = min(dirtMask[i], a[j] + k * dirtMask[i]); a[j + 1] = max(0, a[j + 1] - k * .8); s += a[j]; } dirtMean = s / horse.n; if (dirtMean > FULL * .30) wasDirty = true; horse.fx.needsUpdate = true; showDirt(); }
const cleanPct = () => Math.round(100 * clamp(1 - dirtMean / FULL));
function showDirt() { const p = cleanPct(); $('fill').style.transform = `scaleX(${max(p, 3) / 100})`; $('clean').textContent = p > 96 ? 'Clean' : `${p}% clean`; hairDirt.value = clamp(dirtMean / FULL); }
const bp = new V3, bi = new THREE.Matrix4;
function brushAt(hit, amt) { // hit: horse space. Work in the unposed shape so the area follows the limb.
  const w = horse.who; bi.copy(horse.M[w.b]).invert(); bp.copy(hit).applyMatrix4(bi); const a = horse.fx.array, p = horse.pos, leg = bp.y < .95, r = leg ? .15 : .175, r2 = r * r, zs = leg ? .35 : 1; let off = 0, s = 0;
  for (let i = 0; i < horse.n; i++) { const j = i * 3, dy = p[j + 1] - bp.y, dx = p[j] - bp.x, dz = (p[j + 2] - bp.z) * zs, d = dx * dx + dy * dy * (leg ? .45 : 1) + dz * dz; if (d < r2 && (!leg || p[j + 2] * bp.z > 0)) { const k = amt * (1 - d / r2) * 1.6, q = min(a[j], k); a[j] -= q; if (a[j] < .015) a[j] = 0; off += q; a[j + 1] = min(1, a[j + 1] + k * .6); } s += a[j]; }
  dirtMean = s / horse.n; horse.fx.needsUpdate = true; showDirt(); return off;
}
let hinted = false; const sideClean = z => { const a = horse.fx.array, p = horse.pos; let s = 0, o = 0; for (let i = 0; i < horse.n; i += 7) p[i * 3 + 2] * z > 0 ? s += a[i * 3] : o += a[i * 3]; return s < o * .12 && o / horse.n * 14 > .04; };
function groomed() { hinted = false; $('flip').classList.remove('call'); wasDirty = false; finishing = 1; S.grooms++; const nx = Object.keys(PLACES).find(k => !S.open.includes(k)); if (nx) { S.open.push(nx); drawPlaces(); } save(); chime(1); setTimeout(nicker, 900); say(nx ? `${me()} is gleaming. ${PLACES[nx].name} is open.` : `${me()} is gleaming, and very content.`, 8); }

/* ───────── Controls ───────── */
const PACE = ['Rest', 'Walk', 'Trot', 'Canter', 'Gallop'], CAM = {yaw: .42, pitch: .10, d: 6.3, ty: .42, tp: .10, td: 6.3, idle: 0}, ptr = {brushing: false, vel: 0, map: new Map, pinch: 0, x: 0, y: 0, hover: false}, ray = new THREE.Raycaster, v2 = new THREE.Vector2, ro = new V3, rd = new V3, hitP = new V3, hitN = new V3, im = new THREE.Matrix4;
function setPace(i) { want = GAITS[i].v; [...$('gaits').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); if (i) { $('flip').classList.remove('call'); brush.visible = false; $('say').classList.add('off'); } }
const ICON = {mountains: 'M2.5 19 9 7l4 7M10.800 19l5-8.500L21.500 19z', texas: 'M12 21V4M12 15.5h3.500a2 2 0 0 0 2-2V9.500M12 17.500H8.500a2 2 0 0 1-2-2v-3.500M8.500 21h7', england: 'M3 11.500 12 4l9 7.500M5.500 10v10h13V10M10 20v-5.500h4V20M16 7V4', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'}, icon = (k, lab) => `<svg viewBox="0 0 24 24" ${lab ? `role="img" aria-label="${lab}"` : 'aria-hidden="true"'}><path d="${ICON[k]}"/></svg>`;
function drawPlaces() {
  $('places').innerHTML = Object.entries(PLACES).map(([k, p], i) => `<button type="button" data-k="${k}" style="--i:${i}" aria-pressed="${k === S.place}">${p.name}${S.open.includes(k) ? icon(k) : icon('lock', 'Locked')}</button>`).join('');
  $('placebtn').innerHTML = icon(S.place) + '<svg class="x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'; $('placebtn').title = 'Place: ' + PLACES[S.place].name; $('placebtn').setAttribute('aria-label', 'Place: ' + PLACES[S.place].name);
}
// The two icons that open into menus. A keyboard press opens them at once; a click or tap lets them unfold.
const MENUS = ['coat', 'place'], openMenu = (which, now) => MENUS.forEach(m => { $(m + 'menu').classList.toggle('now', !!now); $(m + 'btn').setAttribute('aria-expanded', m === which); });
for (const m of MENUS) $(m + 'btn').onclick = e => { audio(); openMenu($(m + 'btn').getAttribute('aria-expanded') === 'true' ? '' : m, e.detail === 0); };
addEventListener('keydown', e => { if (e.key !== 'Escape' || $('how').open) return; const m = MENUS.find(m => $(m + 'btn').getAttribute('aria-expanded') === 'true'); if (m) { openMenu('', 1); $(m + 'btn').focus(); } });
function pick(e) { const b = cv.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(v2, camera); im.copy(horse.g.matrixWorld).invert(); ro.copy(ray.ray.origin).applyMatrix4(im); rd.copy(ray.ray.direction).transformDirection(im); let t = 0; for (let i = 0; i < 90; i++) { hitP.copy(ro).addScaledVector(rd, t); const d = horse.dist(hitP.x, hitP.y, hitP.z, horse.posed); if (d < .004) { horse.grad(hitP.x, hitP.y, hitP.z, horse.posed, hitN); horse.dist(hitP.x, hitP.y, hitP.z, horse.posed); return true; } t += max(d * .8, .003); if (t > 30) return false; } return false; }
const lastHit = new V3;
function showBrush(on) { brush.visible = on && speed < .1; cv.classList.toggle('brush', brush.visible); if (!brush.visible) return; const wp = hitP.clone().applyMatrix4(horse.g.matrixWorld), wn = hitN.clone().transformDirection(horse.g.matrixWorld); brush.position.copy(wp); const right = new V3(1, 0, 0).applyQuaternion(horse.g.quaternion); right.addScaledVector(wn, -right.dot(wn)).normalize(); brush.quaternion.setFromRotationMatrix(M4.makeBasis(right, wn, new V3().crossVectors(right, wn))); }
const nameField = $('name');
cv.addEventListener('pointerdown', e => { if (busy) return; audio(); openMenu(''); nameField.blur(); try { cv.setPointerCapture(e.pointerId); } catch {} ptr.map.set(e.pointerId, [e.clientX, e.clientY]); ptr.x = e.clientX; ptr.y = e.clientY; CAM.idle = 0; if (ptr.map.size > 1) { ptr.brushing = false; ptr.pinch = 0; return; }
  if (pick(e)) { if (speed < .1 && want === 0) { ptr.brushing = true; lastHit.copy(hitP); showBrush(true); } else say(`Choose Rest and ${me()} will stop to be brushed.`, 3.5); } if (!ptr.brushing) cv.classList.add('drag'); });
cv.addEventListener('pointermove', e => { if (busy) return; const m = ptr.map.get(e.pointerId); if (!m) { if (e.pointerType === 'mouse') { const on = speed < .1 && want === 0 && pick(e); showBrush(on); if (on) { gait.lookTo = hitP.x > .3 ? 0 : hitP.z > 0 ? .5 : -.5; } } return; }
  const dx = e.clientX - m[0], dy = e.clientY - m[1]; m[0] = e.clientX; m[1] = e.clientY; CAM.idle = 0;
  if (ptr.map.size === 2) { const [a, b] = [...ptr.map.values()], d = hypot(a[0] - b[0], a[1] - b[1]); if (ptr.pinch) CAM.td = clamp(CAM.td * ptr.pinch / d, 2.4, 13); ptr.pinch = d; CAM.ty -= dx * .003; return; }
  if (ptr.brushing) { const from = lastHit.clone(); if (pick(e)) { const L = from.distanceTo(hitP), n = clamp(Math.ceil(L / .08), 1, 6), end = hitP.clone(), nrm = hitN.clone(); ptr.vel = L * 60; let off = 0; if (L > .004) { for (let i = 1; i <= n; i++) { hitP.lerpVectors(from, end, i / n); horse.dist(hitP.x, hitP.y, hitP.z, horse.posed); off += brushAt(hitP, clamp(L / n * 5.5, .03, .5)); } } hitP.copy(end); hitN.copy(nrm); lastHit.copy(end); showBrush(true);
      if (off > .4) { const wp = end.clone().applyMatrix4(horse.g.matrixWorld), wn = nrm.transformDirection(horse.g.matrixWorld), k = min(7, 1 + off * .05); for (let i = 0; i < k; i++) puff(wp.x + R1() * .07, wp.y + R1() * .05, wp.z + R1() * .07, wn.x * .5 + R1() * .3, wn.y * .3 + R() * .2, wn.z * .5 + R1() * .3, .025 + R() * .05, .22, .32, .9 + R() * .7, dirtTint, -.5); }
      gait.relaxTo = min(1, (gait.relaxTo || 0) + L * .05); if (!finishing && wasDirty && cleanPct() >= 94) groomed(); else if (wasDirty && !hinted && sideClean(hitP.z)) { hinted = true; $('flip').classList.add('call'); say('This side looks lovely. Now the other side.', 6); } } else ptr.vel = 0; return; }
  CAM.ty -= dx * .0052; CAM.tp = clamp(CAM.tp + dy * .0035, -.06, 1.05); });
const up = e => { ptr.map.delete(e.pointerId); ptr.pinch = 0; ptr.brushing = false; ptr.vel = 0; cv.classList.remove('drag'); if (e.pointerType !== 'mouse') brush.visible = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (!ptr.map.size) showBrush(false); });
cv.addEventListener('wheel', e => { e.preventDefault(); CAM.idle = 0; CAM.td = clamp(CAM.td * exp(e.deltaY * .0012), 2.4, 13); }, {passive: false});
$('gaits').innerHTML = PACE.map((n, i) => `<button type="button" aria-pressed="${!i}">${n}</button>`).join(''); $('gaits').onclick = e => { const i = [...$('gaits').children].indexOf(e.target.closest('button')); if (i >= 0 && !busy) { audio(); setPace(i); } };
$('coats').innerHTML = COATS.map((c, i) => `<button type="button" style="--c:${swatch(c.c)};--i:${COATS.length - 1 - i}" aria-label="${c.name}"><i></i><span>${c.name}</span></button>`).join(''); $('coats').onclick = e => { const i = [...$('coats').children].indexOf(e.target.closest('button')); if (i >= 0 && i !== S.coat && !busy) { audio(); setCoat(i); chime(); } };
$('places').onclick = e => { const b = e.target.closest('button'); if (!b || busy) return; audio(); const k = b.dataset.k; if (!S.open.includes(k)) say(dirtMean < FULL * .3 ? `Go for a run, then brush ${me()} clean to open ${PLACES[k].name}.` : `Brush ${me()} clean to open ${PLACES[k].name}.`); else { openMenu('', e.detail === 0); if (k !== S.place) travel(k); } };
$('flip').onclick = () => { $('flip').classList.remove('call'); CAM.ty = cos(CAM.ty) >= 0 ? PI - .42 : .42; while (CAM.ty - CAM.yaw > PI) CAM.yaw += 2 * PI; while (CAM.yaw - CAM.ty > PI) CAM.yaw -= 2 * PI; CAM.idle = 0; };
const drawSound = () => { $('waves').style.display = S.sound ? '' : 'none'; $('sound').setAttribute('aria-label', S.sound ? 'Turn sound off' : 'Turn sound on'); }; $('sound').onclick = () => { S.sound = !S.sound; audio(); snd.out?.gain.setTargetAtTime(S.sound ? .8 : 0, snd.ctx.currentTime, .1); drawSound(); save(); }; drawSound();
$('help').onclick = () => $('how').showModal(); $('close').onclick = () => $('how').close(); $('all').onclick = () => { S.open = Object.keys(PLACES); save(); drawPlaces(); $('how').close(); say('Every place is open.'); };
nameField.value = S.name; nameField.oninput = () => { S.name = nameField.value; save(); }; nameField.onkeydown = e => { if (e.key === 'Enter') nameField.blur(); };
addEventListener('keydown', e => { if (e.target.matches('input,dialog *') || busy) return; const i = +e.key - 1; if (i >= 0 && i < 5) { audio(); setPace(i); } });

/* ───────── Moving between places ───────── */
const dirtTint = col('#fff'); let envRT = null;
function enter(k) {
  world?.g.removeFromParent(); world?.dispose(); S.place = k; const P = PLACES[k], u = sky.u; world = new World(k); scene.add(world.g); X = 0; heading = Math.atan(pathD(0)); if (gait) { want = speed = 0; setPace(0); }
  u.uTop.value.set(P.sky[0]); u.uMid.value.set(P.sky[1]); u.uLow.value.set(P.sky[2]); u.uCA.value.set(P.cloud[0]); u.uCB.value.set(P.cloud[1]); u.uCov.value = P.cloud[2]; u.uSun.value.set(...P.sun).normalize(); u.uSunC.value.set(P.sunC);
  sun.color.set(P.sunC); sun.intensity = P.sunI; amb.color.set(P.amb[0]); amb.groundColor.set(P.amb[1]); amb.intensity = P.amb[2]; scene.fog.color.set(P.fog[0]); scene.fog.near = P.fog[1]; scene.fog.far = P.fog[2]; renderer.toneMappingExposure = P.exp;
  land.uA.value.set(P.ground[0]); land.uB.value.set(P.ground[1]); land.uC.value.set(P.ground[2]); land.uD.value.set(P.ground[3]); coatU.uDirtCol.value.set(P.dirt); dirtTint.set(P.dirt).lerp(col('#fff'), .28);
  const es = new THREE.Scene, sm = sky.m.clone(), gd = new THREE.Mesh(new THREE.CircleGeometry(800, 24), new THREE.MeshBasicMaterial({color: P.ground[0]})); gd.rotation.x = -PI / 2; gd.position.y = -30; sm.position.set(0, 0, 0); es.add(sm, gd); envRT?.dispose(); envRT = pm.fromScene(es, 0, .1, 1500); scene.environment = envRT.texture; scene.environmentIntensity = P.env; drawPlaces(); save();
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function travel(k) { busy = true; brush.visible = false; $('vt').textContent = PLACES[k].name; $('vs').textContent = PLACES[k].hello; $('veil').classList.remove('off'); await wait(still ? 60 : 750); enter(k); for (const q of ['yaw', 'pitch', 'd']) CAM[q] = {yaw: .75, pitch: .16, d: 9.5}[q]; CAM.ty = .42; CAM.tp = .10; CAM.td = 6.3; tick(performance.now(), 1); await wait(still ? 60 : 900); $('veil').classList.add('off'); busy = false; }

/* ───────── Every frame ───────── */
let lastW = 0, lastH = 0, prevT = 0, seen = 0, late = 0, frame = 0, steady = false, mood = '', strike = false, retry = 15000, lush = 1, seedT = 0, smokeT = 0; const q0 = new V3, tgt = new V3;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (w === lastW && h === lastH) return; lastW = w; lastH = h; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); pScale.value = h * pr / (2 * Math.tan(camera.fov * PI / 360)); }
function sim(dt) {
  now += dt; uTime.value = now; const wd = world;
  speed = want > speed ? min(want, speed + dt * 2.6) : max(want, speed - dt * (speed < 2 ? 1.1 : 3.2)); X += speed * dt * cos(heading); const Z = pathZ(X); heading = Math.atan(pathD(X)); if (speed > .01) wd.update(X);
  const y = wd.flat(X, Z), sl = (wd.flat(X + .8, pathZ(X + .8)) - wd.flat(X - .8, pathZ(X - .8))) / 1.6 * cos(heading); horse.g.position.set(X, y, Z); horse.g.rotation.set(0, -heading, Math.atan(sl), 'YXZ');
  gait.relaxTo = speed > .1 ? 0 : max(0, (gait.relaxTo || 0) - dt * .012); gait.relax = damp(gait.relax, gait.relaxTo, 1.2, dt); if (!brush.visible) gait.lookTo = speed > .1 ? 0 : sin(now * .23) > .55 ? .5 * Math.sign(sin(now * .11)) * 1 : 0; gait.look = damp(gait.look, (gait.lookTo || 0) * (1 - gait.relax * .5), 1.6, dt); gait.lean = damp(gait.lean, ptr.brushing ? clamp(hitP.z, -1, 1) * .045 : 0, 2, dt);
  gait.update(dt, speed); horse.pose(); hair.update(dt, now, speed, camera);
  if (blendT < 1) { blendT = min(1, blendT + dt / 1.5); } coatU.uFront.value = blendT >= 1 ? -9 : lerp(1.75, -1.15, blendT); hairMix.value = sstep(.1, .8, blendT);
  if (speed > .5) { dirtT += dt; if (dirtT > .25) { const k = dirtT * (.0035 + speed * .00165); dirtT = 0; if (dirtMean < FULL * .995) { addDirt(k); } } }
  if (finishing) { const a = horse.fx.array; finishing = max(0, finishing - dt / 1.6); let s = 0; for (let i = 0; i < horse.n; i++) { a[i * 3] *= exp(-4 * dt); if (a[i * 3] < .01) a[i * 3] = 0; a[i * 3 + 1] = damp(a[i * 3 + 1], 1, 2.5, dt); s += a[i * 3]; } dirtMean = s / horse.n; horse.fx.needsUpdate = true; showDirt(); coatU.uGlow.value = lerp(-1.4, 1.9, 1 - finishing); if (!finishing) coatU.uGlow.value = -9; }
  { const m = speed > .1 ? '' : gait.relax > .55 ? ', dozing' : gait.relax > .18 ? ', relaxed' : ''; if (m !== mood) $('mood').textContent = mood = m; }
  // particles
  const mk = wd.marks.find(m => abs(m.position.x - X) < 90 && m.userData.smoke); if (mk && (smokeT -= dt) < 0) { smokeT = .22; q0.copy(mk.userData.smoke); mk.localToWorld(q0); puff(q0.x, q0.y, q0.z, .18 + R() * .1, .55, R1() * .08, .22, .34, .20, 6, col('#f3f1ec')); }
  for (const m of wd.marks) if (m.userData.fan) m.userData.fan.rotation.x += dt * (1.1 + .5 * sin(now * .3));
  if ((seedT -= dt) < 0) { seedT = .16; const a = X + R1() * 9 + speed * 1.2, z = Z + R1() * 6; puff(a, wd.flat(a, z) + .3 + R() * 2.4, z, .15 + R() * .25, .03 + R1() * .08, R1() * .2, .010 + R() * .012, 0, .75, 6, seedC[S.place]); }
  for (let i = 0; i < PN; i++) { if (pt.life[i] <= 0) { pt.a[i * 4 + 1] = 0; continue; } pt.life[i] -= dt; const k = i * 3, f = 1 - pt.life[i] / pt.max[i]; pt.v[k + 1] += pt.g[i] * dt; const dr = exp(-1.1 * dt * (pt.s[i * 2 + 1] > .3 ? .25 : 1)); if (pt.s[i * 2 + 1]) { pt.v[k] *= dr; pt.v[k + 2] *= dr; } pt.p[k] += pt.v[k] * dt; pt.p[k + 1] += pt.v[k + 1] * dt; pt.p[k + 2] += pt.v[k + 2] * dt; pt.a[i * 4] = pt.s[i * 2] + pt.s[i * 2 + 1] * f * pt.max[i] * .7; pt.a[i * 4 + 1] = pt.a[i * 4 + 2] * min(1, f * 8) * (1 - f) * (1 - f * .3); }
  pg.attributes.position.needsUpdate = pg.attributes.aA.needsUpdate = pg.attributes.aC.needsUpdate = true;
  // camera
  CAM.idle += dt; let ty = CAM.ty, tp = CAM.tp, td = CAM.td; if (!still && speed > .5 && CAM.idle > 7) { const k = sstep(7, 14, CAM.idle), q = CAM.idle * .11; ty += k * sin(q) * .62; tp += k * .07 * sin(q * .7); td += k * sin(q * .53) * 1.1; } if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.add('off');
  CAM.yaw = damp(CAM.yaw, ty, 5, dt); CAM.pitch = damp(CAM.pitch, tp, 5, dt); CAM.d = damp(CAM.d, td, 4, dt); const nar = clamp(1.35 / camera.aspect, 1, 2.1), D = CAM.d * nar, a = CAM.yaw - heading; tgt.lerp(q0.set(X + cos(heading) * .18, y + 1.12, Z + sin(heading) * .18), 1); camera.position.set(tgt.x + sin(a) * cos(CAM.pitch) * D, tgt.y + sin(CAM.pitch) * D, tgt.z + cos(a) * cos(CAM.pitch) * D); camera.position.y = max(camera.position.y, wd.flat(camera.position.x, camera.position.z) + .45); camera.lookAt(tgt);
  uClear.value = max(.6, D - 2.6); sky.m.position.copy(camera.position); const s = sky.u.uSun.value; sun.target.position.set(X, y + .6, Z); sun.position.copy(sun.target.position).addScaledVector(s, 28); music(dt);
}
const seedC = {mountains: col('#ffffff'), texas: col('#ffe3a6'), england: col('#ffe6ea')};
function tick(t, once) {
  if (!once) { requestAnimationFrame(tick); if (steady && (frame ^= 1)) return; }
  const raw = (t - prevT) / 1000; prevT = t; if (busy && !once) return; resize(); sim(clamp(raw, .001, .05)); renderer.render(scene, camera); if (!once) adapt(raw);
}
// Even frames matter more than sharp ones: count late frames and give up detail until they stop.
function adapt(raw) {
  if (steady || raw > .25 || document.visibilityState !== 'visible') return; seen++; if (raw > .025) late++; if (seen < 90) return;
  const bad = late / seen; seen = late = 0; if (bad < .04 || !strike) { strike = bad >= .04; return; } strike = false; // act only on two bad spells in a row
  if (pr > .8) { pr = max(.8, pr * (bad > .5 ? .75 : .87)); lastW = 0; S.sharp = pr; save(); } else if (lush > .5) { lush -= .25; world.thin(lush); } else if (bad > .15) { steady = true; setTimeout(() => { steady = false; }, retry *= 2); } // a regular 30 a second beats an uneven 45
}
(async () => {
  drawPlaces(); await wait(60); try { await Promise.race([document.fonts.ready, wait(1200)]); } catch {}
  horse = buildHorse(); scene.add(horse.g); await wait(0); gait = makeGait(horse); hair = makeHair(horse); setCoat(S.coat, 1); setCoat(S.coat, 1); initDirt(); $('vs').textContent = 'Growing the meadow…'; await wait(30);
  gait.land = (i, x, z) => { thud(.35 + speed * .06); if (speed < 1) return; q0.set(x, .02, z).applyMatrix4(horse.g.matrixWorld); const n = 1 + floor(speed / 3); for (let k = 0; k < n; k++) puff(q0.x + R1() * .06, q0.y + .03, q0.z + R1() * .06, speed * .18 + R1() * .35, .18 + R() * .06 * speed, R1() * .35, .05 + R() * .05, .38, S.place === 'texas' ? .34 : .16, .8 + R() * .6, dirtTint, -.1); };
  for (let i = 0; i < 140; i++) { gait.update(1 / 60, 0); horse.pose(); hair.update(1 / 60, i / 60, 0, camera); } enter(S.place); addDirt(.62); wasDirty = true; CAM.yaw = .8; CAM.d = 9; CAM.pitch = .18; prevT = performance.now(); tick(prevT, 1); await wait(250); $('veil').classList.add('off'); busy = false; say(`${me()} has been out in the ${PLACES[S.place].dirtName}. Drag across the coat to brush it clean.`, 9); requestAnimationFrame(tick);
})().catch(e => { $('vt').textContent = 'The horse could not load'; $('vs').textContent = 'This game needs WebGL and a connection for its 3D library. Try reloading, or another browser.'; console.error(e); });
