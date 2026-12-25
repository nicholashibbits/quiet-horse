
/* ───────── Gaits: hooves are planted on the ground, then the legs are solved to reach them ───────── */
// off = when each hoof lands within a stride: left hind, right hind, left fore, right fore
const GAITS = [
  {v: 0,    f: .80, duty: .64, off: [0, .5, .25, .75], lift: 0,   knee: 0,    bob: 0,    bob2: .004, pitch: 0,    flex: 0,   neck: 0,    nod: 0,    drop: 0},
  {v: 1.35, f: .86, duty: .62, off: [0, .5, .25, .75], lift: .10, knee: .95,  bob: 0,    bob2: .012, pitch: .008, flex: .02, neck: -.16, nod: .045, drop: .012},
  {v: 3.5,  f: 1.42, duty: .41, off: [0, .5, .5, 1],   lift: .20, knee: 1.35, bob: 0,    bob2: .042, pitch: .01, flex: .03, neck: -.05, nod: .015, drop: .03},
  {v: 6,    f: 1.62, duty: .29, off: [0, .30, .30, .6], lift: .27, knee: 1.5, bob: .050, bob2: .010, pitch: .060, flex: .10, neck: -.14, nod: .07, drop: .045},
  {v: 10.5, f: 2.05, duty: .205, off: [0, .12, .38, .5], lift: .34, knee: 1.7, bob: .055, bob2: .008, pitch: .062, flex: .17, neck: -.34, nod: .10, drop: .07}
];
const gaitAt = v => { let i = 0; while (i < GAITS.length - 2 && v > GAITS[i + 1].v) i++; const a = GAITS[i], b = GAITS[i + 1], t = clamp((v - a.v) / (b.v - a.v)), o = {}; for (const k in a) o[k] = k === 'off' ? a.off.map((x, j) => lerp(x, b.off[j], t)) : lerp(a[k], b[k], t); return o; };
const rot = (x, y, a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
const seg = (...n) => n.slice(1).map((b, i) => [rest(b)[1] - rest(n[i])[1], rest(b)[2] - rest(n[i])[2]]);
const HIND = seg('femL', 'tibL', 'hcanL', 'hpasL', 'hhoofL'), FORE = seg('scapL', 'humL', 'foreL', 'cannL', 'pastL', 'hoofL');
const LEGS = [['L', 1], ['R', 1], ['L', 0], ['R', 0]];

function makeGait(h) {
  const {B} = h, st = {phase: 0, v: 0, land: () => {}, was: [0, 0, 0, 0], look: 0, lookUp: 0, relax: 0, t: 0, blink: 2, ear: [0, 0], earT: 1, lean: 0};
  // Bend a chain by f until it is as long as the reach D, then swing it to point at the target.
  const solve = (V, C, extra, D, lo, hi) => {
    const end = f => { let x = 0, y = 0; for (let i = 0; i < V.length; i++) { const p = rot(V[i][0], V[i][1], C[i] * f + extra[i]); x += p[0]; y += p[1]; } return [x, y]; };
    // Two different bends can reach the same spot. Always start from the longest pose and bend onward from there, so the leg never flips between them.
    const len = f => hypot(...end(f)), longest = () => { let a = lo, b = hi; for (let i = 0; i < 14; i++) { const m = (b - a) / 3; len(a + m) < len(b - m) ? a += m : b -= m; } return (a + b) / 2; };
    // Ease off before the leg is dead straight: a fully locked joint can only unlock with a jerk.
    const want = extra; extra = want.map(() => 0); const full = len(longest()) * .992, soft = full * .94; if (D > soft) D = soft + (full - soft) * (1 - exp((soft - D) / (full - soft))); extra = want;
    let top = longest(); // If the folded knee leaves the leg too short, unfold it by exactly as much as needed.
    if (extra.some(q => q) && len(top) < D) { let a = 0, b = 1; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; extra = want.map(q => q * m); top = longest(); len(top) < D ? b = m : a = m; } extra = want.map(q => q * a); top = longest(); }
    let a = top, b = hi; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; len(m) > D ? a = m : b = m; }
    const f = (a + b) / 2; return {f, e: end(f), extra};
  };
  st.update = (dt, speed) => {
    st.v = speed; st.t += dt; const G = gaitAt(speed), t = st.t, mv = sstep(0, 1, speed), run = sstep(3.5, 9, speed); st.phase += G.f * dt * (speed > .02 ? 1 : 0);
    const ph = st.phase, w = PI * 2, breath = sin(t * 1.5) * (1 - run);
    // Trunk
    const mid = G.duty / 2, by = -G.bob2 * cos(2 * w * (ph - mid)) * (G.bob2 > .02 ? 1 : .8) - G.bob * cos(w * (ph - .36)) - G.drop - st.relax * .004 + breath * .002;
    const pitch = G.pitch * cos(w * (ph - .02)) + (1 - mv) * sin(t * .5) * .003, tuck = G.flex * cos(w * (ph - .95)) + G.flex * .15, chest = -G.flex * .30 * cos(w * (ph - .95));
    B.root.position.set(0, 1.25 + by, st.lean); B.root.rotation.set(sin(w * ph) * .014 * mv * (1 - run) + st.lean * -.35, 0, pitch);
    B.pelvis.rotation.set(sin(w * ph) * .022 * mv * (1 - run), 0, tuck); B.chest.rotation.z = chest; B.root.scale.setScalar(1); B.chest.scale.set(1, 1, 1 + breath * .006);
    const pel = {a: pitch + tuck}, che = {a: pitch + chest};
    for (const [o, n] of [[pel, 'pelvis'], [che, 'chest']]) { const r = rest(n), p = rot(r[1], r[2] - 1.25, pitch); o.x = p[0]; o.y = 1.25 + by + p[1]; o.n = r; }
    // Legs
    LEGS.forEach(([s, hind], i) => {
      const p = ((ph - G.off[i]) % 1 + 1) % 1, L = speed * G.duty / G.f, toe0 = hind ? -.61 : .59, cx = (hind ? .06 * mv + .10 * run : -.02 * mv + .04 * run);
      let x, y = 0, ha, pa, K = 0;
      if (p < G.duty) { const u = p / G.duty, he = sstep(.68, 1, u); x = L * (.5 - u); ha = -he * .62 * mv; pa = sin(PI * clamp(u * 1.15)) * (.10 + .34 * sstep(1, 10, speed)) * mv - he * .40 * mv;
        if (st.was[i] && mv > .3) st.land(i, x + toe0 + cx, (s === 'L' ? -1 : 1) * .16); st.was[i] = 0; }
      else { st.was[i] = 1; const q = (p - G.duty) / (1 - G.duty), m = -L * (1 - G.duty) / G.duty * lerp(1, .42, sstep(1.4, 4, speed)), snap = lerp(.42, 1, sstep(1.2, 4, speed)), q2 = q * q, q3 = q2 * q;
        x = (2 * q3 - 3 * q2 + 1) * -L / 2 + (q3 - 2 * q2 + q) * m + (3 * q2 - 2 * q3) * L / 2 + (q3 - q2) * m;
        const bell = Math.pow(sin(PI * Math.pow(q, .82)), 1.25); y = G.lift * bell * (hind ? .85 : 1);
        ha = lerp(-.62 - snap * sstep(0, .42, q), .10, sstep(.30, .92, q)); ha = q > .9 ? lerp(ha, 0, sstep(.9, 1, q)) : ha; ha *= mv;
        pa = lerp(-.40 - .85 * snap * sstep(0, .42, q), .06, sstep(.30, .92, q)) * mv * (1 - sstep(.9, 1, q)); K = G.knee * bell; }
      const hs = hind ? HIND : FORE, last = hs.length - 1, hoofTop = rot(hind ? -.06 : -.06, .085, ha), pv = rot(...hs[last], pa);
      const tx = toe0 + cx + x + hoofTop[0] - pv[0], ty = y + hoofTop[1] - pv[1];
      const O = hind ? pel : che, r = rest(hind ? 'femL' : 'scapL'), hp = rot(r[1] - O.n[1], r[2] - O.n[2], O.a), hx = O.x + hp[0], hy = O.y + hp[1];
      if (hind) {
        const D = hypot(tx - hx, ty - hy), S = solve(HIND.slice(0, 3), [.6, -.8, .7], [0, 0, 0], D, -.42, 1.5), th = Math.atan2(ty - hy, tx - hx) - Math.atan2(S.e[1], S.e[0]);
        const a1 = th + S.f * .6, a2 = th - S.f * .8, a3 = th + S.f * .7;
        B['fem' + s].rotation.z = a1 - O.a; B['tib' + s].rotation.z = a2 - a1; B['hcan' + s].rotation.z = a3 - a2; B['hpas' + s].rotation.z = pa - a3; B['hhoof' + s].rotation.z = ha - pa;
      } else {
        // The shoulder blade follows the hoof directly. (Following last frame's leg angle made the two chase each other and tremble.)
        const sa = O.a + clamp(Math.atan2(tx - hx, hy - ty) - .056, -.8, .8) * .45, sv = rot(...FORE[0], sa), px = hx + sv[0], py = hy + sv[1], D = hypot(tx - px, ty - py);
        const S = solve(FORE.slice(1, 4), [-.9, .55, .55], [0, 0, -K], D, -.38, 1.2), th = Math.atan2(ty - py, tx - px) - Math.atan2(S.e[1], S.e[0]);
        const a1 = th - S.f * .9, a2 = th + S.f * .55, a3 = a2 + S.extra[2];
        B['scap' + s].rotation.z = sa - O.a; B['hum' + s].rotation.z = a1 - sa; B['fore' + s].rotation.z = a2 - a1; B['cann' + s].rotation.z = a3 - a2; B['past' + s].rotation.z = pa - a3; B['hoof' + s].rotation.z = ha - pa;
      }
    });
    // Neck and head counterbalance the trunk; at rest they follow attention and sink as the horse relaxes.
    const nod = G.nod * cos(w * (speed < 4.5 ? 2 * ph - .3 : ph - .06)), idle = 1 - mv, calm = st.relax * idle, sway = sin(t * .37) * .05 * idle;
    B.neck1.rotation.set(0, st.look * .28 + sway, G.neck * .62 - pitch * .6 - chest + nod - calm * .30 + sin(t * .61) * .012 * idle);
    B.neck2.rotation.set(0, st.look * .34, G.neck * .30 + nod * .5 - calm * .16 + st.lookUp * .3);
    B.head.rotation.set(st.look * .12, st.look * .38, -G.neck * .45 + run * .16 - nod * 1.15 + calm * .16 + st.lookUp * .5 + sin(t * .83) * .010 * idle);
    // Ears, eyelids
    if ((st.earT -= dt) < 0) { st.earT = .8 + Math.random() * 3; st.ear = [Math.random(), Math.random()]; }
    ['L', 'R'].forEach((s, i) => { const e = B['ear' + s], z = i ? 1 : -1, back = lerp(st.ear[i] * .9 * (1 - run), .55, run * .8) + calm * .5; e.rotation.y = damp(e.rotation.y, -z * back, 9, dt); e.rotation.z = damp(e.rotation.z, back * .38, 9, dt); e.rotation.x = damp(e.rotation.x, z * (.05 + calm * .22), 9, dt); });
    B.head.scale.setScalar(1.05); st.blink -= dt; if (st.blink < -.16) st.blink = 1.5 + Math.random() * 4; const shut = max(st.blink < 0 ? sin(-st.blink / .16 * PI) : 0, calm * .52);
    for (const [lid, s] of h.lids) lid.rotation.x = s * (-.62 + shut * 1.75);
  };
  return st;
}

/* ───────── Mane, forelock and tail: a few simulated guide locks drive many ribbons ───────── */
const hairTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'), r = rng(4);
  for (let i = 0; i < 74; i++) { const a = r() * 116 + 6, l = 150 + r() * 104 - abs(a - 64) * .8, g = 178 + r() * 77 | 0; x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = 1.5 + r() * 3.4; x.beginPath(); x.moveTo(a, 0); x.quadraticCurveTo(a + (r() - .5) * 10, l * .6, 64 + (a - 64) * .55, l); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const hairA = {value: [col(0), col(0)]}, hairMix = {value: 1}, hairDirt = {value: 0};

function makeHair(h) {
  const guides = [], sets = [], all = h.posed, neckSet = all.filter(p => p.kind === N || p.kind === H || p.kind === 'scap' || (p.kind === T && p.q[1] > .2)), rumpSet = all.filter(p => p.kind === 'fem' || p.kind === 'tib' || (p.kind === T && p.q[5] < -.4 && p.q[1] !== -.70));
  const addSet = (list, strands, S, set, widths, spread, seed) => { const g0 = guides.length; list.forEach(g => guides.push({...g, set, p: [], o: []})); sets.push({g0, n: list.length, strands, S, widths, spread, r: rng(seed)}); };
  const crest = t => { const a = [[1.045, 2.022], [.93, 1.925], [.80, 1.838], [.66, 1.735], [.54, 1.655], [.44, 1.600]], f = t * (a.length - 1), i = min(floor(f), a.length - 2); return [lerp(a[i][0], a[i + 1][0], f - i), lerp(a[i][1], a[i + 1][1], f - i)]; };
  const wn = (x, y) => { const W = new Float32Array(BN.length); spreadNeck(x, y, 1, W); const o = []; W.forEach((w, i) => w > .001 && o.push([i, w])); return o; };
  const mane = []; for (let i = 0; i < 15; i++) { const t = i / 14, [x, y] = crest(t); mane.push({root: [x, y - .002, .002], w: wn(x, y), len: lerp(.32, .43, sin(t * PI)) * (t > .85 ? .75 : 1), k: 6, dir: [-.12, .55, 1], stiff: .34}); }
  addSet(mane, small ? 120 : 170, 7, neckSet, [.030, .054], .045, 7);
  const lock = []; for (let i = 0; i < 4; i++) lock.push({root: [1.095 + i * .008, 2.030 - i * .003, -.022 + i * .015], w: [[BI.head, 1]], len: .22, k: 5, dir: [1, .10, (i - 1.5) * .15], stiff: .5}); addSet(lock, 26, 7, neckSet, [.022, .036], .018, 3);
  const tail = []; for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; tail.push({root: [-.850 + cos(a) * .028, 1.392 + cos(a) * .012, sin(a) * .030], w: [[BI.pelvis, 1]], len: .98 + (i % 3) * .06, k: 9, dir: [-1, -.35 + cos(a) * .2, sin(a) * .35], stiff: .34}); }
  addSet(tail, small ? 100 : 150, 11, rumpSet, [.048, .082], .055, 11);
  const v = new V3, u = new V3, rootOf = (g, o) => { o.set(0, 0, 0); for (const [b, w] of g.w) o.addScaledVector(u.set(...g.root).applyMatrix4(h.M[b]), w); return o; };
  h.pose(); for (const g of guides) { rootOf(g, v); const d = new V3(...g.dir).normalize(); for (let i = 0; i < g.k; i++) { const q = v.clone().addScaledVector(d, i ? .03 : 0); if (i) q.y -= g.len * i / (g.k - 1); g.p.push(q); g.o.push(q.clone()); } }
  // Ribbons
  let verts = 0; const strands = [], idx = [], uv = [], shade = [];
  for (const s of sets) for (let i = 0; i < s.strands; i++) {
    const u0 = (i + s.r()) / s.strands * (s.n - 1), c = [s.r() - .5, s.r() - .5, s.r() - .5], st = {s, a: s.g0 + floor(u0), f: u0 % 1, c, w: lerp(...s.widths, s.r()), v0: verts, len: s.n === 9 ? .72 + s.r() * .28 : .5 + .5 * Math.pow(s.r(), .6), bend: (s.r() - .5) * .09};
    if (s.n === 9) { st.a = s.g0 + floor(s.r() * 9); st.b = s.g0 + floor(s.r() * 9); st.f = s.r(); } else st.b = min(st.a + 1, s.g0 + s.n - 1);
    strands.push(st); const tone = .72 + s.r() * .5, uo = s.r() < .5;
    for (let j = 0; j < s.S; j++) { const t = j / (s.S - 1); uv.push(uo ? 0 : 1, 1 - t, uo ? 1 : 0, 1 - t); shade.push(tone, t, tone, t); if (j) { const a = verts + j * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); } } verts += s.S * 2;
  }
  const P = new Float32Array(verts * 3), Nn = new Float32Array(verts * 3), geo = new THREE.BufferGeometry(), pa = new THREE.BufferAttribute(P, 3), na = new THREE.BufferAttribute(Nn, 3);
  pa.setUsage(THREE.DynamicDrawUsage); na.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('position', pa); geo.setAttribute('normal', na); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('aS', new THREE.Float32BufferAttribute(shade, 2)); geo.setIndex(idx);
  const mat = new THREE.MeshStandardMaterial({map: hairTex, alphaTest: .4, roughness: .5, side: THREE.DoubleSide});
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, {uH: hairA, uHM: hairMix, uHD: hairDirt, uDirtCol: coatU.uDirtCol});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aS;varying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=aS;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;uniform vec3 uH[2],uDirtCol;uniform float uHM,uHD;')
      .replace('#include <color_fragment>', 'vec3 hc=mix(uH[0],uH[1],uHM);diffuseColor.rgb*=1.15*hc*vS.x*mix(.62,1.18,vS.y);diffuseColor.rgb=mix(diffuseColor.rgb,uDirtCol,uHD*.45*vS.y);')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; h.g.add(mesh);
  const gr = new V3, d = new V3, side = new V3, view = new V3, prev = new V3, cur = new V3, nxt = new V3, cam = new V3;
  const at = (g, t, o) => { const f = t * (g.k - 1), i = min(floor(f), g.k - 2), q = f - i, p = g.p, a = p[max(i - 1, 0)], b = p[i], c = p[i + 1], e = p[min(i + 2, g.k - 1)], q2 = q * q, q3 = q2 * q;
    const A = .5 * (2 * q2 - q - q3), Bb = .5 * (2 - 5 * q2 + 3 * q3), C = .5 * (q + 4 * q2 - 3 * q3), E = .5 * (q3 - q2); o.x = a.x * A + b.x * Bb + c.x * C + e.x * E; o.y = a.y * A + b.y * Bb + c.y * C + e.y * E; o.z = a.z * A + b.z * Bb + c.z * C + e.z * E; return o; };
  let acc = 0;
  return {mesh, update(dt, time, speed, camera) {
    acc = min(acc + dt, .05); const H1 = 1 / 60;
    while (acc >= H1) { acc -= H1;
      guides.forEach((g, gi) => {
        const L = g.len / (g.k - 1), tail = g.set === rumpSet, gust = noise(time * 1.6 + gi * .35, gi * .2) - .5, wx = -speed * (tail ? 3.1 : 2.6) + gust * (2.2 + speed * 1.6), wz = (noise(time * 1.1, gi * .3, 5) - .5) * (1.6 + speed * 1.2) + (tail && speed < 1 ? sin(time * 1.25) * max(0, sin(time * .31)) * 7 : 0);
        rootOf(g, g.p[0]); g.o[0].copy(g.p[0]);
        for (let i = 1; i < g.k; i++) { const p = g.p[i], o = g.o[i], x = p.x, y = p.y, z = p.z, m = .965; p.x += (x - o.x) * m + wx * H1 * H1; p.y += (y - o.y) * m + (-9.8 + speed * (tail ? .42 : .30)) * H1 * H1; p.z += (z - o.z) * m + wz * H1 * H1; o.set(x, y, z); }
        d.set(...g.dir).normalize().multiplyScalar(L).add(g.p[0]); g.p[1].lerp(d, g.stiff);
        for (let it = 0; it < 4; it++) for (let i = 1; i < g.k; i++) { const a = g.p[i - 1], b = g.p[i]; v.subVectors(b, a); const l = v.length() || 1e-4, e = (l - L) / l; if (i === 1) b.addScaledVector(v, -e); else { a.addScaledVector(v, e * .35); b.addScaledVector(v, -e * .65); } }
        for (let i = 1; i < g.k; i++) { const p = g.p[i], q = h.dist(p.x, p.y, p.z, g.set), r = tail ? .035 : .014; if (q < r) { h.grad(p.x, p.y, p.z, g.set, gr); p.addScaledVector(gr, min(r - q, .06)); } }
      }); }
    cam.copy(camera.position); h.g.worldToLocal(cam);
    for (const st of strands) { const {s, c} = st, A = guides[st.a], C = guides[st.b];
      const pt = (t, o) => { t *= st.len; at(A, t, o); at(C, t, v); o.lerp(v, st.f); const k = s.spread * (.35 + 1.5 * t * (1.25 - t)); o.x += c[0] * k + st.bend * t * t; o.y += c[1] * k * .7; o.z += c[2] * k * (s.n === 9 ? 1 : .5); return o; };
      pt(0, cur); prev.copy(cur); for (let j = 0; j < s.S; j++) { const t = j / (s.S - 1); if (j < s.S - 1) pt((j + 1) / (s.S - 1), nxt); else nxt.copy(cur).multiplyScalar(2).sub(prev);
        d.subVectors(nxt, prev).normalize(); view.subVectors(cam, cur).normalize(); side.crossVectors(d, view).normalize(); const w = st.w * (.55 + 1.2 * t * (1.35 - t)), o = (st.v0 + j * 2) * 3;
        for (let q = 0; q < 2; q++) { const e = q ? 1 : -1, k = o + q * 3; P[k] = cur.x + side.x * w * .5 * e; P[k + 1] = cur.y + side.y * w * .5 * e; P[k + 2] = cur.z + side.z * w * .5 * e; const b = e * .75 + c[0] * .8; Nn[k] = view.x + side.x * b; Nn[k + 1] = view.y + side.y * b + .85; Nn[k + 2] = view.z + side.z * b; }
        prev.copy(cur); cur.copy(nxt); } }
    pa.needsUpdate = na.needsUpdate = true;
  }};
}
