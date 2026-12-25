
/* ───────── The path, the land and the three places ───────── */
const pathZ = x => 9 * sin(x * .0115) + 3.6 * sin(x * .027 + 1), pathD = x => 9 * .0115 * cos(x * .0115) + 3.6 * .027 * cos(x * .027 + 1), LEN = 36, NCH = small ? 8 : 9;
const PLACES = {
  mountains: {
    name: 'Mountains', hello: 'Alpine meadow, early morning', dirt: '#4d3a2b', dirtName: 'mud',
    sky: ['#3f7fc0', '#9cc6e2', '#e6eee9'], cloud: ['#ffffff', '#b9cbdc', .50], sun: [-.50, .62, .55], sunC: '#fff1da', sunI: 3.1, amb: ['#cfe4ff', '#728057', .85], fog: ['#d3e2e6', 55, 215], env: .42, exp: .98,
    ground: ['#5f8a3c', '#86a94c', '#8a7352', '#6f5a40'], grass: ['#547c34', '#a3bf5c'], water: ['#4d8c9b', -1.15],
    h: (x, z, d) => { const a = abs(d), n = fbm(x * .02 + 9, z * .02, 0, 4); let y = .5 * sin(x * .03) + (n - .5) * 2.2 * sstep(3, 14, a) + sstep(18, 110, a) * (n * 22 - 2); const lake = sstep(-13, -24, d) * sstep(-86, -58, d) * sstep(.40, .52, noise(x * .011 + 3.2, 7.7)); return lerp(y, -2.6, lake); },
    ring: (a, t) => { const r = 1 - abs(fbm(cos(a) * 5.5 + 9, sin(a) * 5.5 + 3, t * 4.6, 5) * 2 - 1), pk = .22 + 1.0 * sstep(.2, .8, noise(cos(a) * 3.1 + 4, sin(a) * 3.1 + 8)); return -8 + Math.pow(sstep(.14, .85, t), 1.1) * (r * r * r * 150 * pk) * (1 - .35 * sstep(.7, 1, t)) + sstep(0, .3, t) * (14 + 12 * noise(cos(a) * 9, sin(a) * 9, t * 5)); },
    ringC: (a, t, y, n, c) => { const k = fbm(cos(a) * 30, sin(a) * 30, y * .05, 3); c.set('#5f7d5a'); c.lerp(cc.set('#67727f'), sstep(26, 40, y + k * 18)); c.lerp(cc.set('#f7fafc'), sstep(56, 66, y + k * 26 + (n - .70) * 85)); return .16 + .26 * t; },
    landmark: cabin, lm: [8, -17, .12], every: 9,
    props: () => [
      {n: small ? 1200 : 2300, geo: tuft(small ? 6 : 9, .24, .012, '#6b9540', '#b3cd6c', 1, .45, .34), mat: windy(solidMat({side: THREE.DoubleSide}), .35), at: grassAt(20, .55, 1.3)},
      {n: 46, geo: flowers(1, '#5b63c4', '#b9a9ea', 2, 6), mat: windy(solidMat({side: THREE.DoubleSide}), .2), at: scatter(1.8, 16, .9, 1.4, .5)}, {n: 34, geo: flowers(0, '#ffffff', '#f3c33d', 3, 7), mat: windy(solidMat({side: THREE.DoubleSide}), .2), at: scatter(1.6, 14, .9, 1.4, .45)}, {n: 24, geo: flowers(0, '#f6cf3f', '#d98f1c', 4, 7), mat: windy(solidMat({side: THREE.DoubleSide}), .2), at: scatter(1.6, 15, .9, 1.4, .4)},
      {n: 34, geo: merge([conifer(3, '#23452f', '#5d8a4c')]), mat: foliageMat(needleTex, .0006), at: scatter(15, 95, .55, 1.45, .52, 7), key: 'tree'}, {n: 34, geo: trunk(2.2, .16, .24, '#5a4634', 1), mat: solidMat(), at: scatter(15, 95, .55, 1.45, .52, 7), key: 'tree'},
      {n: 10, geo: rock(2, '#6f7377', '#b4b6b2'), mat: solidMat(), at: scatter(3.2, 40, .22, 1.0, 0, 3, -.12)}]
  },
  texas: {
    name: 'Texas', hello: 'Open range, late afternoon', dirt: '#a8683f', dirtName: 'red dust',
    sky: ['#3d78b4', '#93bdd2', '#ffdca6'], cloud: ['#fffaf0', '#e8c4a4', .57], sun: [.66, .40, .62], sunC: '#ffd9a0', sunI: 3.3, amb: ['#d6e0ec', '#a58252', .80], fog: ['#ecd6b2', 60, 235], env: .42, exp: .96,
    ground: ['#b09a54', '#c9b469', '#b57a4e', '#8f5636'], grass: ['#a08a42', '#e3cf87'], water: null,
    h: (x, z, d) => { const a = abs(d), n = fbm(x * .013 + 40, z * .013 + 5, 0, 3); return .7 * sin(x * .021) + (n - .5) * 2.6 * sstep(4, 22, a) + sstep(45, 130, a) * (n * 9 - 2); },
    ring: (a, t) => { const n = fbm(cos(a) * 3.1 + 21, sin(a) * 3.1 + 2, 0, 3) - .5 * sstep(.35, .05, t), m = sstep(.47, .53, n + (fbm(cos(a) * 24, sin(a) * 24, 1, 3) - .5) * .06 - abs(t - .5) * .22); const low = sstep(.38, .50, n - abs(t - .5) * .2) * 8; return -4 + sstep(0, .25, t) * 7 + low + m * 25 + noise(cos(a) * 40, sin(a) * 40) * 2.5; },
    ringC: (a, t, y, n, c) => { c.set('#b3a066'); const s = sin(y * 1.15 + noise(cos(a) * 9, sin(a) * 9) * 3); c.lerp(cc.set(s > .1 ? '#c07a52' : '#d79a6c'), sstep(6, 13, y) * (n < .93 ? 1 : .25)); return .16 + .30 * t; },
    landmark: windmill, lm: [11, -13, .5], every: 7,
    props: () => [
      {n: small ? 1200 : 2200, geo: tuft(small ? 6 : 9, .38, .011, '#ae9850', '#ecdc9c', 1, .5, .34), mat: windy(solidMat({side: THREE.DoubleSide}), .42), at: grassAt(20, .5, 1.25)},
      {n: 120, geo: flowers(1, '#3a4fb8', '#eef0ff', 2, 7), mat: windy(solidMat({side: THREE.DoubleSide}), .2), at: scatter(1.7, 13, .8, 1.25, .5)}, {n: 26, geo: flowers(0, '#e2603a', '#6e2d1c', 4, 6), mat: windy(solidMat({side: THREE.DoubleSide}), .2), at: scatter(1.6, 14, .9, 1.3, .5)},
      {n: 7, geo: leaves([[0, 3.4, 0, 2.9, 1.9, 2.7], [2.3, 2.5, .8, 1.9, 1.35, 1.7], [-2.3, 2.6, -.6, 2.0, 1.4, 1.8], [.4, 2.6, -2.1, 1.8, 1.3, 1.7], [-.6, 2.4, 2.2, 1.8, 1.25, 1.6]], small ? 380 : 470, 1.06, '#4a5c2f', '#a0ab62', 6), mat: foliageMat(leafTex, .0010), at: scatter(14, 88, .85, 1.5, .45, 14), key: 'oak'}, {n: 7, geo: trunk(1.6, .30, .46, '#7a6650', 2, 6), mat: solidMat(), at: scatter(14, 88, .85, 1.5, .45, 14), key: 'oak'},
      {n: 11, geo: pear(), mat: solidMat({roughness: .75}), at: scatter(3.4, 34, .7, 1.4, 0, 5)}, {n: 9, geo: tuft(26, .95, .026, '#66764c', '#b8bd84', 8, .75), mat: solidMat({side: THREE.DoubleSide}), at: scatter(4, 34, .8, 1.35, 0, 6)},
      {n: 9, geo: rock(6, '#9a5f41', '#d2a27a'), mat: solidMat(), at: scatter(3.4, 48, .2, .95, 0, 8, -.1)}, {n: 3, geo: longhorn(), mat: solidMat({roughness: .8}), at: scatter(-46, -15, .95, 1.1, .3, 9)},
      {n: 24, geo: cyl(.06, .075, 1.45, '#8d7b62', 6, 0, .6, 0), mat: solidMat(), at: along(3, -5.2, i => [0, 0, (i * 37 % 10 - 5) * .012])}, ...[.35, .7, 1.05].map(y => ({n: 12, geo: cyl(.010, .010, 1, '#7c766b', 4, 0, 0, 0, 0, 0, PI / 2), mat: solidMat(), at: span(3, -5.2, y)}))]
  },
  england: {
    name: 'English cottage', hello: 'Country lane, a soft June day', dirt: '#46321f', dirtName: 'lane mud',
    sky: ['#6f9fc4', '#bcd3dc', '#f1efe2'], cloud: ['#ffffff', '#ccd6de', .53], sun: [-.42, .60, .66], sunC: '#fff0d2', sunI: 2.7, amb: ['#e2ebf2', '#7e8c58', 1.0], fog: ['#dde6de', 45, 200], env: .45, exp: 1,
    ground: ['#5b8f3a', '#79a848', '#927a58', '#6d573d'], grass: ['#4f8232', '#9fc45a'], water: null,
    h: (x, z, d) => { const a = abs(d), n = fbm(x * .012 + 70, z * .012 + 31, 0, 3); return .8 * sin(x * .026) + (n - .5) * 1.6 * sstep(4, 20, a) + sstep(20, 120, a) * (n * 17 - 3); },
    ring: (a, t) => -5 + sstep(0, .5, t) * (12 + 40 * fbm(cos(a) * 2.4 + 5, sin(a) * 2.4 + 6, t * 1.4, 3)) - sstep(.75, 1, t) * 6,
    ringC: (a, t, y, n, c) => { const u = a * 17 + noise(a * 6, t * 8) * .7, v = t * 15 + noise(a * 9, t * 5) * .8, fu = abs(u % 1 - .5), fv = abs(v % 1 - .5), h = hash3(floor(u), floor(v), 3); c.set(['#7fa650', '#94b45b', '#c9bf6a', '#6e9a49', '#a9bb62', '#86ad55'][floor(h * 6)]); if (max(fu, fv) > .44) c.set('#44663a'); if (noise(a * 28, t * 30) > .74) c.set('#4a6d3e'); return .12 + .26 * t; },
    landmark: cottage, lm: [7.5, -13.5, 0], every: 6,
    props: () => [
      {n: small ? 1200 : 2300, geo: tuft(small ? 6 : 9, .20, .012, '#66983a', '#b2d46c', 1, .45, .34), mat: windy(solidMat({side: THREE.DoubleSide}), .35), at: grassAt(19, .6, 1.3)},
      {n: 40, geo: flowers(0, '#ffffff', '#f2c43a', 3, 8), mat: windy(solidMat({side: THREE.DoubleSide}), .2), at: scatter(1.6, 12, .8, 1.2, .42)}, {n: 26, geo: flowers(0, '#d9412f', '#2a1a18', 5, 5), mat: windy(solidMat({side: THREE.DoubleSide}), .2), at: scatter(1.9, 13, .9, 1.4, .55)}, {n: 34, geo: flowers(1, '#c779b8', '#f1cfe6', 6, 5), mat: windy(solidMat({side: THREE.DoubleSide}), .2), at: scatter(2.2, 6.4, 1, 1.9, .45)}, {n: 24, geo: flowers(1, '#7d74c9', '#c4b8ee', 7, 8), mat: windy(solidMat({side: THREE.DoubleSide}), .2), at: scatter(2.2, 6.4, .8, 1.3, .5)},
      {n: 8, geo: leaves([[0, 4.7, 0, 2.5, 2.1, 2.5], [1.6, 3.9, .7, 1.8, 1.4, 1.7], [-1.6, 4.0, -.4, 1.8, 1.5, 1.8], [.2, 3.8, -1.7, 1.7, 1.3, 1.6], [-.3, 3.8, 1.7, 1.7, 1.3, 1.6], [.2, 6.0, .1, 1.6, 1.3, 1.6]], small ? 400 : 540, 1.06, '#33582a', '#93b856', 4), mat: foliageMat(leafTex, .0008), at: scatter(17, 92, .9, 1.65, .42, 12), key: 'oak'}, {n: 8, geo: trunk(2.7, .22, .36, '#6a5a47', 3, 5), mat: solidMat(), at: scatter(17, 92, .9, 1.65, .42, 12), key: 'oak'},
      {n: 6, geo: sheep(), mat: solidMat({roughness: 1}), at: scatter(-42, -21, 1, 1.2, .3, 3)},
      {n: 24, geo: leaves([[0, .72, 0, .98, .74, .52]], small ? 90 : 170, .40, '#33592a', '#86ab4d', 12, 2), mat: foliageMat(leafTex, .002), at: along(1.5, 7.4, i => [0, 0, 0], 1)},
      {n: 24, geo: wall(), mat: clears(new THREE.MeshStandardMaterial({map: stoneTex, vertexColors: true, roughness: 1})), at: along(1.5, -6.4, null, 1, 7)}]
  }
};
const cc = new THREE.Color;
function wall() { const L = [], u = box(1.56, .95, .42, '#cfc4a8', 0, .32, 0); { const a = u.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * .62, a.getY(i) * .40); } L.push(u); const r = rng(8); for (let i = 0; i < 8; i++) L.push(box(.16 + r() * .05, .20 + r() * .06, .46, r() < .5 ? '#c9bd9f' : '#b7ac91', -.70 + i * .2, .88, 0, 0, (r() - .5) * .2, (r() - .5) * .35)); return merge(L); }
function pear() { const L = [], r = rng(5), pad = (x, y, z, a, b, s, d) => { L.push(tint(place(new THREE.SphereGeometry(1, 10, 8), x, y + s * .9, z, 0, b, a, s * .72, s, s * .17), d % 2 ? '#7f9a58' : '#6f8b50')); const tx = x - sin(a) * s * 1.5 * cos(b), ty = y + cos(a) * s * 1.6, tz = z + sin(a) * s * 1.5 * sin(b); if (d < 3) for (let i = 0; i < 2; i++) pad(tx + (i - .5) * s * .5 * cos(b), ty, tz - (i - .5) * s * .5 * sin(b), a + (i - .5) * 1.1 + (r() - .5) * .3, b + (r() - .5) * .9, s * .86, d + 1); else for (let i = 0; i < 2; i++) L.push(tint(place(new THREE.SphereGeometry(.022, 6, 5), tx + (i - .5) * .1, ty + .06, tz, 0, 0, 0, 1, 1.5, 1), r() < .7 ? '#b23a5c' : '#e0a23c')); }; for (let i = 0; i < 3; i++) pad((r() - .5) * .5, -.05, (r() - .5) * .4, (r() - .5) * .6, r() * 3, .21, 0); return merge(L); }

// Placement rules. Each returns [x, sideways distance, scale, turn, sink] or null.
const grassAt = (w, a, b) => (r, x0) => { const d = 1.45 + (w - 1.45) * Math.pow(r(), 1.6), s = r() < .5 ? -1 : 1; return [x0 + r() * LEN, d * s, lerp(a, b, r()) * (d < 2.4 ? .7 : 1), r() * 6.3, 0]; };
const scatter = (a, b, s0, s1, clump = 0, salt = 0, sink = 0) => (r, x0) => { const x = x0 + r() * LEN, q = a < 0 ? lerp(a, b, r()) : lerp(a, b, Math.pow(r(), 1.3)) * (r() < .5 ? -1 : 1), s = lerp(s0, s1, r()), t = r() * 6.3; return clump && noise(x * .055 + salt * 3 + s0 * 9, q * .075 + salt) < clump ? null : [x, q, s, t, sink * s]; };
const along = (step, d, wob, turn, gate) => (r, x0, i) => { const x = x0 + (i + .5) * step; return x > x0 + LEN + .01 ? null : [x, d, 1, turn ? 'path' : 0, 0, wob ? wob(i) : [0, 0, (r() - .5) * .04], gate]; };
const span = (step, d, y) => (r, x0, i) => [x0 + (i + .5) * step, d, 1, 'span', y, step];

const sky = (() => { const u = {uTop: {value: col(0)}, uMid: {value: col(0)}, uLow: {value: col(0)}, uCA: {value: col(0)}, uCB: {value: col(0)}, uCov: {value: .5}, uSun: {value: new V3}, uSunC: {value: col(0)}, uTime, uN};
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vD;uniform vec3 uTop,uMid,uLow,uCA,uCB,uSun,uSunC;uniform float uCov,uTime;${GLNOISE}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uLow,uMid,smoothstep(0.,.20,y));c=mix(c,uTop,smoothstep(.12,.75,y));float s=max(dot(d,uSun),0.);
c+=uSunC*(pow(s,6.)*.12+pow(s,60.)*.22+smoothstep(.9988,.9995,s)*2.);
if(d.y>.015){vec2 p=d.xz/(d.y+.16)*1.15;p.x-=uTime*.006;float n=fb(vec3(p*1.15,uTime*.006)+4.)*.72+fb(vec3(p*3.7,2.)+1.)*.28;float k=smoothstep(uCov,uCov+.17,n);float n2=fb(vec3((p+uSun.xz*.12)*1.15,uTime*.006)+4.);
vec3 cl=mix(uCB,uCA,clamp(.62+(n-n2)*2.4+(1.-k)*.4,0.,1.));cl+=uSunC*pow(s,8.)*.25;c=mix(c,cl,k*smoothstep(.015,.13,d.y)*.92);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})); m.renderOrder = -5; m.frustumCulled = false; return {m, u}; })();

const GZ = (() => { const a = []; for (const s of [-1, 1]) for (const d of [150, 122, 98, 80, 65, 53, 43, 35, 28.5, 23, 18.5, 14.5, 11.3, 8.8, 6.8, 5.2, 4, 3, 2.2, 1.6, 1.05, .5]) a.push(s * d); a.push(0); return a.sort((x, y) => x - y); })();
const land = {uA: {value: col(0)}, uB: {value: col(0)}, uC: {value: col(0)}, uD: {value: col(0)}, uN};
const landMat = new THREE.MeshLambertMaterial();
landMat.onBeforeCompile = s => { Object.assign(s.uniforms, land); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aD;varying float vD;varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=aD;vW=position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vD;varying vec3 vW;uniform vec3 uA,uB,uC,uD;${GLNOISE}`).replace('#include <color_fragment>', `
 float n=fb(vec3(vW.xz*.16,1.)),m=fb(vec3(vW.xz*1.7,3.)),q=vn(vec3(vW.xz*vec2(7.,13.),2.)),q2=vn(vec3(vW.xz*31.,5.))*.6+vn(vec3(vW.xz*83.,9.))*.4;vec3 g=mix(uA,uB,smoothstep(.3,.7,n*.7+m*.3));g*=.80+m*.24+q2*.20;
 float a=abs(vD)+(m-.5)*1.5+(n-.5)*.7;float t=smoothstep(1.75,.95,a);vec3 p=mix(uC,uD,smoothstep(.35,.75,m*.6+q*.4));p*=.80+.16*q+.28*q2;float rut=smoothstep(.22,.0,abs(abs(vD)-.52+(n-.5)*.3));p=mix(p,uD,rut*.35);
 diffuseColor.rgb=mix(g,p,t)*1.2;`); };
const waterMat = new THREE.MeshStandardMaterial({roughness: .08, metalness: 0, transparent: true, opacity: .86});
waterMat.onBeforeCompile = s => { Object.assign(s.uniforms, {uTime, uN}); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform float uTime;${GLNOISE}`).replace('#include <normal_fragment_maps>', 'vec3 wq=vec3(vW.xz*vec2(.9,1.8),uTime*.35);vec3 wn=(vn4(wq).rgb-.5+(vn4(wq*3.1).rgb-.5)*.5)*vec3(1.,0.,1.);normal=normalize(normal+(viewMatrix*vec4(wn*.13,0.)).xyz);'); };

class World {
  constructor(key) {
    const P = this.P = PLACES[key]; this.key = key; this.g = new THREE.Group(); this.follow = new THREE.Group(); this.g.add(this.follow); this.h = (x, z) => P.h(x, z, z - pathZ(x));
    // Distant scenery, a ring that travels with the horse
    const na = small ? 360 : 560, nr = 40, pos = [], c3 = [], id = [], c = new THREE.Color, fog = col(P.fog[0]); for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) { const a = (i % na) / na * PI * 2, t = j / nr, R = lerp(150, 560, t); pos.push(cos(a) * R, P.ring(a, t), sin(a) * R); if (i < na && j < nr) { const q = j * (na + 1) + i; id.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(id); geo.computeVertexNormals(); const nn = geo.attributes.normal;
    for (let j = 0, k = 0; j <= nr; j++) for (let i = 0; i <= na; i++, k++) { const t = j / nr, y = pos[k * 3 + 1], haze = P.ringC((i % na) / na * PI * 2, t, y, nn.getY(k), c); c3.push(c.r, c.g, c.b, max(haze, 1 - sstep(.0, .16, t))); }
    geo.setAttribute('aC', new THREE.Float32BufferAttribute(c3, 4)); const rm = new THREE.MeshLambertMaterial({fog: false, side: THREE.DoubleSide}); rm.onBeforeCompile = s => { s.uniforms.uF = {value: fog}; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC;varying vec4 vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=aC;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vC;uniform vec3 uF;').replace('#include <color_fragment>', 'diffuseColor.rgb=vC.rgb*1.2;').replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,uF,vC.a);\n#include <opaque_fragment>'); };
    const ring = new THREE.Mesh(geo, rm); ring.frustumCulled = false; this.follow.add(ring);
    if (P.water) { waterMat.color.set(P.water[0]); const w = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), waterMat); w.rotation.x = -PI / 2; w.position.y = P.water[1]; w.receiveShadow = true; this.follow.add(w); }
    this.jobs = []; this.types = P.props(); this.marks = [0, 1].map(() => { const m = P.landmark(); m.userData.k = null; this.g.add(m); return m; });
    // Land tiles, recycled ahead of the horse
    const nx = 18, nz = GZ.length - 1, ix = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + nz + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } this.nx = nx;
    this.tiles = Array.from({length: NCH}, () => { const g = new THREE.BufferGeometry(), n = (nx + 1) * (nz + 1); for (const [k, s] of [['position', 3], ['normal', 3], ['aD', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s), s)); g.setIndex(ix); const m = new THREE.Mesh(g, landMat); m.receiveShadow = true; this.g.add(m);
      const inst = this.types.map((t, i) => { const q = new THREE.InstancedMesh(t.geo, t.mat, t.n); q.receiveShadow = true; q.castShadow = t.n < 60; this.g.add(q); return q; }); return {ix: null, m, inst}; });
    this.update(0, true);
    while (this.jobs.length) this.jobs.shift()();
  }
  mark(k) { const P = this.P, x = P.lm[0] + k * P.every * LEN; return [x, pathZ(x) + P.lm[1]]; }
  build(T, ix) {
    T.ix = ix; const x0 = ix * LEN, g = T.m.geometry, p = g.attributes.position, n = g.attributes.normal, a = g.attributes.aD, P = this.P; let k = 0; const hh = (x, z) => this.flat(x, z);
    for (let i = 0; i <= this.nx; i++) { const x = x0 + i / this.nx * LEN, pz = pathZ(x); for (const d of GZ) { const z = pz + d, e = abs(d) < 20 ? .6 : 2.5, y = hh(x, z), dx = hh(x + e, z) - y, dz = hh(x, z + e) - y, l = hypot(dx, e, dz); p.setXYZ(k, x, y, z); n.setXYZ(k, -dx / l, e / l, -dz / l); a.setX(k++, d); } }
    p.needsUpdate = n.needsUpdate = a.needsUpdate = true; g.computeBoundingSphere();
    this.types.forEach((t, ti) => { T.inst[ti].visible = false; this.jobs.push(() => { if (T.ix !== ix) return; const r = rng(ix * 7919 + (t.key ? t.key.length * 101 : ti * 131) + 17), q = T.inst[ti]; let c = 0; for (let i = 0; i < t.n; i++) { const s = t.at(r, x0, i); if (!s) continue; const x = s[0], z = pathZ(x) + s[1];
        const nearMark = this.near(x, z, t.n > 60 ? 3.6 : 8.5), line = Array.isArray(s[5]) || s[3] === 'span'; if (nearMark && !line) continue; if (s[6] && abs(x - this.nearX(x)) < 1.6) continue; const y = hh(x, z); if (P.water && y < P.water[1] + .12) continue;
        let ry = s[3], rz = 0, rx = 0, sc = s[2]; if (ry === 'path') { ry = -Math.atan(pathD(x)); rz = Math.atan((hh(x + .7, pathZ(x + .7) + s[1]) - hh(x - .7, pathZ(x - .7) + s[1])) / 1.4); } else if (ry === 'span') { const w = s[5] / 2, ya = hh(x - w, pathZ(x - w) + s[1]), yb = hh(x + w, pathZ(x + w) + s[1]), dz = pathZ(x + w) - pathZ(x - w); ry = -Math.atan2(dz, w * 2); const L = hypot(w * 2, dz); rz = Math.atan2(yb - ya, L); EU.set(0, ry, rz, 'YXZ'); V0.set(x, (ya + yb) / 2 + s[4], (pathZ(x - w) + pathZ(x + w)) / 2 + s[1]); M4.compose(V0, Q.setFromEuler(EU), new V3(hypot(L, yb - ya), 1, 1)); q.setMatrixAt(c++, M4); continue; } else if (Array.isArray(s[5])) rz = s[5][2];
        EU.set(rx, ry, rz, 'YXZ'); M4.compose(V0.set(x, y + s[4], z), Q.setFromEuler(EU), ONE.clone().multiplyScalar(sc)); q.setMatrixAt(c++, M4); }
      q.userData.full = c; q.count = t.n > 1000 ? floor(c * lush) : c; q.instanceMatrix.needsUpdate = true; if (c) q.computeBoundingSphere(); q.visible = c > 0; }); });
  }
  thin(k) { this.tiles.forEach(T => T.inst.forEach((q, i) => { if (this.types[i].n > 1000) q.count = floor(q.userData.full * k); })); }
  nearX(x) { const k = Math.round((x - this.P.lm[0]) / (this.P.every * LEN)); return this.mark(k)[0]; }
  near(x, z, r) { const m = this.mark(Math.round((x - this.P.lm[0]) / (this.P.every * LEN))); return hypot(x - m[0], (z - m[1]) * 1.15) < r; }
  flat(x, z) { const m = this.mark(Math.round((x - this.P.lm[0]) / (this.P.every * LEN))), d = hypot(x - m[0], z - m[1]), y = this.h(x, z); if (d > 17) return y; m[2] = this.h(m[0], m[1] + 6); return lerp(y, m[2], sstep(17, 7, d) * sstep(1.5, 5, abs(z - pathZ(x)))); }
  update(x, all) {
    const c = floor(x / LEN) - floor(NCH / 2) + 1, need = new Set(Array.from({length: NCH}, (_, i) => c + i)), free = this.tiles.filter(t => !need.has(t.ix) || (need.delete(t.ix), false)); for (const i of need) { this.build(free.pop(), i); if (!all) break; }
    const k = Math.round((x + 20 - this.P.lm[0]) / (this.P.every * LEN)); [k, k + 1].forEach(q => { const m = this.marks[(q % 2 + 2) % 2]; if (m.userData.k === q) return; m.userData.k = q; const [X, Z] = this.mark(q); m.position.set(X, this.flat(X, Z) + .02, Z); m.rotation.y = -Math.atan(pathD(X)) + this.P.lm[2]; m.updateMatrixWorld(); });
    this.follow.position.set(x, 0, pathZ(x)); if (!all) this.jobs.shift()?.();
    for (const T of this.tiles) { const near = abs((T.ix + .5) * LEN - x) < LEN * .5 + 20; T.inst.forEach((q, i) => q.castShadow = near && this.types[i].n < 60); }
  }
  dispose() { const seen = new Set; this.g.traverse(o => { if (o.geometry) seen.add(o.geometry); if (o.material && o.material !== landMat && o.material !== waterMat) seen.add(o.material); if (o.isInstancedMesh) o.dispose(); }); seen.forEach(q => q.dispose()); }
}
