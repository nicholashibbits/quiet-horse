/* ───────── Helpers ───────── */
const V3 = THREE.Vector3, {PI, sin, cos, abs, min, max, sqrt, floor, exp, hypot} = Math;
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - exp(-k * dt));
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash3 = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1103515245); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const noise = (x, y, z = 0) => {
  const X = floor(x), Y = floor(y), Z = floor(z), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), h = hash3;
  return lerp(lerp(lerp(h(X, Y, Z), h(X + 1, Y, Z), u), lerp(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v),
    lerp(lerp(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), lerp(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w);
};
const fbm = (x, y, z = 0, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 17; y = y * 2.03 + 9; z *= 2.03; a *= .5; } return s / (1 - a * 2 + 1e-9); };
const col = h => new THREE.Color(h);
const small = matchMedia('(max-width:760px)').matches || navigator.maxTouchPoints > 1;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Noise comes from a small 3D texture: one lookup is far cheaper than computing it per pixel.
const uN = {value: (() => { const n = 32, r = rng(12), d = new Uint8Array(n * n * n * 4); for (let i = 0; i < d.length; i++) d[i] = r() * 256; const t = new THREE.Data3DTexture(d, n, n, n); t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })()};
const GLNOISE = `
uniform highp sampler3D uN;
vec4 vn4(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(uN,(i+f+.5)/32.);}
float vn(vec3 p){return vn4(p).r;}
float fb(vec3 p){return vn(p)*.5+vn(p*2.03+7.)*.29+vn(p*4.1+3.)*.21;}
float cell(vec3 p){p-=.5;vec3 i=floor(p),f=p-i;float d=9.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,k>>2);vec3 o=texelFetch(uN,ivec3(mod(i+g,32.)),0).gba*.7-.35;vec3 r=g+o-f;d=min(d,dot(r,r));}return sqrt(d);}
`;
const uTime = {value: 0};

/* ───────── Sculpting: smooth-blended limbs turned into one mesh ───────── */
// p: [bone, x1,y1,z1,r1, x2,y2,z2,r2, blend, sideScale, carve]. z>0 is one side; it is mirrored.
const primDist = (q, x, y, z) => {
  const s = q[10] || 1; z /= s;
  const ax = q[1], ay = q[2], az = q[3] / s, bx = q[5] - ax, by = q[6] - ay, bz = q[7] / s - az, px = x - ax, py = y - ay, pz = z - az;
  const L = bx * bx + by * by + bz * bz, t = L ? clamp((px * bx + py * by + pz * bz) / L) : 0;
  const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t;
  return (sqrt(dx * dx + dy * dy + dz * dz) - q[4] - (q[8] - q[4]) * t) * (s < 1 ? .5 + s * .5 : 1);
};
const field = (prims, x, y, z) => {
  let d = 9; z = abs(z);
  for (const q of prims) {
    const e = primDist(q, x, y, z), k = q[9];
    if (q[11]) { const h = max(k - abs(-e - d), 0) / k; d = max(d, -e) + h * h * k * .25; }
    else { const h = max(k - abs(e - d), 0) / k; d = min(d, e) - h * h * k * .25; }
  }
  return d;
};
function sculpt(prims, lo, hi, h) {
  const nx = Math.ceil((hi[0] - lo[0]) / h), ny = Math.ceil((hi[1] - lo[1]) / h), hz = Math.ceil(hi[2] / h), nz = hz * 2 + 1;
  const F = new Float32Array(nx * ny * nz).fill(1), at = (i, j, k) => i + nx * (j + ny * k), B = 6;
  for (let k = 0; k <= hz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = field(prims, lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, (k + B / 2) * h);
    const far = abs(c) > B * h * 1.75;
    for (let kk = k; kk < min(k + B, hz + 1); kk++) for (let jj = j; jj < min(j + B, ny); jj++) for (let ii = i; ii < min(i + B, nx); ii++) {
      const v = far ? c : field(prims, lo[0] + ii * h, lo[1] + jj * h, kk * h);
      F[at(ii, jj, hz + kk)] = v; F[at(ii, jj, hz - kk)] = v;
    }
  }
  const id = new Int32Array(F.length).fill(-1), pos = [], tri = [], off = [];
  for (let c = 0; c < 8; c++) off.push(at(c & 1, c >> 1 & 1, c >> 2));
  const E = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = at(i, j, k); let m = 0; for (let c = 0; c < 8; c++) if (F[o + off[c]] < 0) m |= 1 << c;
    if (!m || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of E) { const A = F[o + off[a]], C = F[o + off[b]]; if (A < 0 === C < 0) continue; const t = A / (A - C); n++;
      x += lerp(a & 1, b & 1, t); y += lerp(a >> 1 & 1, b >> 1 & 1, t); z += lerp(a >> 2, b >> 2, t); }
    id[o] = pos.length / 3; pos.push(lo[0] + (i + x / n) * h, lo[1] + (j + y / n) * h, (k - hz + z / n) * h);
  }
  const X = 1, Y = nx, Z = nx * ny, quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? tri.push(a, b, c, a, c, d) : tri.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = at(i, j, k), s = F[o] < 0;
    if (s !== F[o + X] < 0) quad(id[o - Y - Z], id[o - Z], id[o], id[o - Y], s);
    if (s !== F[o + Y] < 0) quad(id[o - X - Z], id[o - X], id[o], id[o - Z], s);
    if (s !== F[o + Z] < 0) quad(id[o - X - Y], id[o - Y], id[o], id[o - X], s);
  }
  const nor = [], e = h * .7;
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2];
    const a = field(prims, x + e, y, z) - field(prims, x - e, y, z), b = field(prims, x, y + e, z) - field(prims, x, y - e, z), c = field(prims, x, y, z + e) - field(prims, x, y, z - e), l = hypot(a, b, c) || 1;
    nor.push(a / l, b / l, c / l);
  }
  return {pos, nor, tri};
}
