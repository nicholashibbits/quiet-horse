
/* ───────── The horse: sculpture and skeleton (metres, facing +x) ───────── */
const T = 'torso', N = 'neck', H = 'head';
const BODY = [
  [T, .28, 1.19, 0, .348, -.30, 1.225, 0, .305, .1, .84],
  [T, .46, 1.49, 0, .10, .16, 1.445, 0, .085, .12, .7],
  [T, .10, 1.41, 0, .105, -.58, 1.432, 0, .11, .12],
  [T, -.42, 1.345, 0, .22, -.70, 1.31, 0, .165, .12],
  [T, .52, 1.20, 0, .235, .36, 1.07, 0, .21, .1, .75],
  [T, .635, 1.18, .075, .115, .55, 1.03, .09, .09, .06],
  [T, -.70, 1.43, 0, .085, -.865, 1.375, 0, .038, .10],
  ['scap', .42, 1.40, .125, .10, .60, 1.16, .150, .115, .09],
  ['hum', .36, 1.20, .165, .11, .42, 1.0, .165, .08, .08],
  ['hum', .60, 1.14, .150, .10, .45, .98, .165, .09, .06],
  ['fore', .44, .97, .165, .086, .472, .56, .160, .047, .05],
  ['fore', .475, .90, .168, .058, .488, .66, .162, .034, .04],
  ['cann', .476, .535, .160, .050, .472, .475, .160, .045, .03],
  ['cann', .478, .47, .160, .034, .473, .24, .160, .031, .02],
  ['cann', .443, .46, .160, .023, .446, .23, .160, .024, .03],
  ['past', .462, .205, .160, .043, .440, .192, .160, .031, .03],
  ['past', .470, .19, .160, .036, .525, .092, .160, .043, .025],
  ['fem', -.50, 1.28, .125, .19, -.40, 1.03, .165, .12, .1],
  ['fem', -.705, 1.24, .100, .140, -.655, .98, .140, .095, .09],
  ['tib', -.41, 1.0, .165, .125, -.70, .67, .155, .057, .08],
  ['tib', -.635, .92, .150, .070, -.795, .665, .150, .024, .05],
  ['hcan', -.745, .635, .150, .049, -.745, .53, .150, .042, .03],
  ['hcan', -.80, .655, .150, .026, -.785, .56, .150, .025, .03],
  ['hcan', -.742, .52, .150, .037, -.732, .24, .150, .032, .02],
  ['hcan', -.778, .52, .150, .024, -.765, .23, .150, .024, .03],
  ['hpas', -.738, .205, .150, .044, -.762, .192, .150, .031, .03],
  ['hpas', -.73, .19, .150, .037, -.67, .092, .150, .044, .025],
  [N, .50, 1.36, 0, .25, .80, 1.61, 0, .180, .12, .56],
  [N, .80, 1.61, 0, .180, 1.06, 1.88, 0, .122, .08, .6],
  [N, .48, 1.545, 0, .06, .84, 1.83, 0, .05, .08, .7],
  [N, .84, 1.83, 0, .05, 1.05, 1.98, 0, .045, .08, .7],
  [H, 1.10, 1.945, 0, .088, 1.22, 1.88, 0, .088, .05, .95],
  [H, 1.18, 1.885, 0, .090, 1.465, 1.548, 0, .060, .05, .82],
  [H, 1.165, 1.80, .035, .100, 1.265, 1.70, .030, .060, .05],
  [H, 1.22, 1.72, 0, .05, 1.42, 1.49, 0, .034, .05, .9],
  [H, 1.478, 1.532, 0, .050, 1.452, 1.500, 0, .046, .05],
  [H, 1.492, 1.556, .034, .029, 1.480, 1.54, .034, .028, .03],
  [H, 1.405, 1.478, 0, .030, 1.43, 1.470, 0, .028, .03],
  [H, 1.225, 1.915, .070, .030, 1.258, 1.885, .076, .025, .03],
  [H, 1.25, 1.80, .072, .013, 1.36, 1.68, .055, .010, .03],
  [H, 1.248, 1.870, .102, .026, 1.248, 1.870, .102, .026, .02, 0, 1],
  [H, 1.522, 1.560, .044, .013, 1.512, 1.572, .052, .009, .016, 0, 1]
];
// name: [parent, x, y, z]
const BONES = {root: [null, 0, 1.25, 0], pelvis: ['root', -.30, 1.38, 0], chest: ['root', .15, 1.35, 0], neck1: ['chest', .52, 1.42, 0], neck2: ['neck1', .82, 1.68, 0], head: ['neck2', 1.10, 1.90, 0]};
for (const [s, z] of [['L', -1], ['R', 1]]) Object.assign(BONES, {
  ['ear' + s]: ['head', 1.078, 2.0, .05 * z],
  ['scap' + s]: ['chest', .40, 1.45, .13 * z], ['hum' + s]: ['scap' + s, .62, 1.14, .15 * z], ['fore' + s]: ['hum' + s, .43, .95, .165 * z], ['cann' + s]: ['fore' + s, .47, .51, .16 * z], ['past' + s]: ['cann' + s, .468, .20, .16 * z], ['hoof' + s]: ['past' + s, .53, .085, .16 * z],
  ['fem' + s]: ['pelvis', -.55, 1.27, .13 * z], ['tib' + s]: ['fem' + s, -.37, .98, .165 * z], ['hcan' + s]: ['tib' + s, -.745, .58, .15 * z], ['hpas' + s]: ['hcan' + s, -.735, .20, .15 * z], ['hhoof' + s]: ['hpas' + s, -.67, .085, .15 * z]
});
const BN = Object.keys(BONES), BI = Object.fromEntries(BN.map((n, i) => [n, i])), rest = n => BONES[n];
const spreadTorso = (x, w, W) => { const p = sstep(-.02, -.42, x), c = sstep(.02, .42, x); W[BI.pelvis] += w * p; W[BI.chest] += w * c; W[BI.root] += w * (1 - p - c); };
const spreadNeck = (x, y, w, W) => {
  const t = ((x - .50) * .58 + (y - 1.36) * .54) / (.58 * .58 + .54 * .54), a = sstep(-.12, .3, t), b = sstep(.35, .8, t), c = sstep(.93, 1.12, t);
  W[BI.chest] += w * (1 - a); W[BI.neck1] += w * a * (1 - b); W[BI.neck2] += w * b * (1 - c); W[BI.head] += w * c;
};

const coatU = {
  uBase: {value: [col(0), col(0)]}, uUnder: {value: [col(0), col(0)]}, uPoint: {value: [col(0), col(0)]}, uSkin: {value: [col(0), col(0)]},
  uPat: {value: [new THREE.Vector4, new THREE.Vector4]}, uSock: {value: [new THREE.Vector4, new THREE.Vector4]}, uFace: {value: [new V3, new V3]},
  uFront: {value: -9}, uDirtCol: {value: col('#5a4230')}, uGlow: {value: -9}, uTime, uN
};

function buildHorse() {
  const g = new THREE.Group(), bones = BN.map(() => new THREE.Bone()), B = {};
  BN.forEach((n, i) => { const [p, x, y, z] = BONES[n], q = p && BONES[p]; bones[i].name = n; B[n] = bones[i]; bones[i].position.set(x - (q ? q[1] : 0), y - (q ? q[2] : 0), z - (q ? q[3] : 0)); p ? bones[BI[p]].add(bones[i]) : g.add(bones[i]); });
  const m = sculpt(BODY, [-1.02, .03, 0], [1.60, 2.12, .37], .0166), n0 = m.pos.length / 3, nb = BN.length;

  // Skin weights: nearest limbs win, blended across joints, then relaxed over the surface.
  let W = new Float32Array(n0 * nb);
  const D = new Float32Array(BODY.length);
  for (let v = 0; v < n0; v++) {
    const x = m.pos[v * 3], y = m.pos[v * 3 + 1], z = m.pos[v * 3 + 2], s = z < 0 ? 'L' : 'R', w = W.subarray(v * nb, v * nb + nb);
    let dm = 9; BODY.forEach((q, i) => { D[i] = q[11] ? 9 : primDist(q, x, y, abs(z)); dm = min(dm, D[i]); });
    const k = lerp(.014, .05, sstep(.6, 1.05, y)) * (x > .95 ? .5 : 1);
    BODY.forEach((q, i) => { const e = exp((dm - D[i]) / k); if (e < .003) return; q[0] === T ? spreadTorso(x, e, w) : q[0] === N ? spreadNeck(x, y, e, w) : w[BI[q[0] === H ? H : q[0] + s]] += e; });
    let t = 0; for (const a of w) t += a; for (let i = 0; i < nb; i++) w[i] /= t;
  }
  for (let it = 0; it < 5; it++) {
    const S = W.slice(), c = new Float32Array(n0).fill(1), t = m.tri;
    for (let i = 0; i < t.length; i += 3) for (let e = 0; e < 3; e++) { const a = t[i + e], b = t[i + (e + 1) % 3]; c[a]++; for (let q = 0, A = a * nb, C = b * nb; q < nb; q++) S[A + q] += W[C + q]; }
    for (let v = 0; v < n0; v++) for (let q = 0; q < nb; q++) S[v * nb + q] /= c[v];
    W = S;
  }
  const si = [], sw = [], fx = [];
  for (let v = 0; v < n0; v++) {
    const top = []; for (let i = 0; i < nb; i++) { const a = W[v * nb + i]; if (a > .004) top.push([a, i]); }
    top.sort((a, b) => b[0] - a[0]); while (top.length < 4) top.push([0, 0]); const t = top[0][0] + top[1][0] + top[2][0] + top[3][0];
    for (let i = 0; i < 4; i++) { si.push(top[i][1]); sw.push(top[i][0] / t); } fx.push(0, 0, 0);
  }
  // Ears: curled leaf shapes, an outer and an inner skin.
  for (const s of [-1, 1]) {
    const U = new V3(.05, 1, .20 * s).normalize(), F = new V3(.75, 0, .62 * s), O = new V3(1.082, 1.995, .056 * s); F.addScaledVector(U, -F.dot(U)).normalize(); const R = new V3().crossVectors(U, F);
    for (const inner of [0, 1]) {
      const b0 = m.pos.length / 3, nu = 14, nv = 16;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
        const u = i / nu, a = lerp(-2.55, 2.55, j / nv) * lerp(.95, 1, u), r = .037 * Math.pow(sin(PI * lerp(.24, 1, u)), .75) * (inner ? .84 : 1);
        const p = O.clone().addScaledVector(U, u * .175).addScaledVector(F, -cos(a) * r + .02 * u * u + .004).addScaledVector(R, sin(a) * r * .86);
        const q = new V3().addScaledVector(F, -cos(a)).addScaledVector(R, sin(a)).multiplyScalar(inner ? -1 : 1).addScaledVector(U, .15).normalize();
        m.pos.push(p.x, p.y, p.z); m.nor.push(q.x, q.y, q.z); si.push(BI['ear' + (s < 0 ? 'L' : 'R')], 0, 0, 0); sw.push(1, 0, 0, 0); fx.push(0, 0, inner ? .4 + u * .3 : -u);
        if (i && j) { const d = b0 + i * (nv + 1) + j, c = d - 1, e = d - nv - 1, f = e - 1; inner ? m.tri.push(f, e, d, f, d, c) : m.tri.push(f, d, e, f, c, d); }
      }
    }
  }
  const geo = new THREE.BufferGeometry(), nv = m.pos.length / 3;
  geo.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(m.nor, 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const fxA = new THREE.Float32BufferAttribute(fx, 3); fxA.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aFx', fxA); geo.setIndex(m.tri);

  const mat = new THREE.MeshStandardMaterial({roughness: .6, side: THREE.DoubleSide});
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, coatU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aFx;varying vec3 vFx,vP,vRN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFx=aFx;vP=position;vRN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vFx,vP,vRN;uniform vec3 uBase[2],uUnder[2],uPoint[2],uSkin[2],uFace[2],uDirtCol;uniform vec4 uPat[2],uSock[2];uniform float uFront,uGlow,uTime;float gMud,gWhite;
${GLNOISE}
vec3 coat(int i,out float white){
 vec3 p=vP;vec3 b=uBase[i];vec4 pat=uPat[i];float n=fb(p*vec3(5.,7.,7.));white=0.;
 float body=smoothstep(.72,1.,p.y)*smoothstep(1.02,.86,p.x),head=smoothstep(1.02,1.16,p.x);
 b*=.90+n*.22;
 float under=smoothstep(1.22,.9,p.y)*.8+smoothstep(.55,.85,-vRN.y)*.5+smoothstep(.09,.05,distance(p.xy,vec2(-.40,1.02)))*.3;
 b=mix(b,uUnder[i],clamp(under,0.,1.)*.62);
 b=mix(b,b*.72,smoothstep(1.50,1.62,p.y)*(1.-head)*.55);
 if(pat.x>0.){float c=cell(p*vec3(14.5,15.5,14.5)+n*1.1);float d=smoothstep(.78,.18,c)*(.55+n*.8);float k=pat.x*mix(.12,1.,body*smoothstep(.75,.35,p.x+n*.3));b=mix(b,mix(uPoint[i]*1.75,uUnder[i],d),k*.46);b=mix(b,uUnder[i],head*.55);}
 float leg=smoothstep(.80,.52,p.y+n*.12-.05),muz=smoothstep(.17,.05,distance(p,vec3(1.505,1.505,0.)));
 b=mix(b,uPoint[i],clamp(leg*uFace[i].y+muz*uFace[i].z,0.,1.));
 float eye=smoothstep(.055,.028,distance(vec3(p.xy,abs(p.z)),vec3(1.248,1.870,.078)));b=mix(b,uSkin[i],eye*.75);
 if(pat.y>0.){float q=fb(p*vec3(1.9,1.5,1.7)+vec3(2.3,4.1,8.7)+(n-.5)*.35);float w=smoothstep(.495,.505,q+smoothstep(.95,.6,p.y)*.4-head*.35);white=max(white,w*pat.y);}
 if(pat.z>0.){float bl=smoothstep(.42,-.30,p.x+n*.5-.2)*body;bl=smoothstep(.35,.5,bl);bl=mix(bl,1.,step(1.5,pat.z)*(1.-muz));
  float c=cell(p*vec3(12.5));float sp=smoothstep(.27,.22,c+n*.12-.04)*step(p.y,1.75);white=max(white,bl*(1.-sp)*min(pat.z,1.));}
 if(pat.w>0.){float fl=vn(p*vec3(190.,260.,260.));b=mix(b,vec3(.62,.64,.68),smoothstep(.45,.8,fl)*pat.w*body*.85);}
 vec4 so=uSock[i];float h=p.x<0.?(p.z<0.?so.x:so.y):(p.z<0.?so.z:so.w);white=max(white,smoothstep(h+.012,h-.012,p.y+(n-.5)*.16));
 float fw=uFace[i].x;if(fw>0.){float f=smoothstep(.45,.62,dot(vRN,vec3(.77,.64,0.)));float t=clamp((p.x-1.17)/.32,0.,1.);
  float w=fw*(1.-.45*smoothstep(.1,.5,t)+.35*smoothstep(.7,1.,t));white=max(white,smoothstep(w+.005,w-.005,abs(p.z)+(n-.5)*.035)*f*smoothstep(1.15,1.18,p.x));}
 b=mix(b,vec3(.86,.83,.78)*(.93+n*.12),white);
 float nos=smoothstep(.024,.012,distance(vec3(p.xy,abs(p.z)),vec3(1.519,1.561,.047)));b=mix(b,vec3(.012,.008,.008),nos);
 vec2 mo=p.xy-vec2(1.475,1.492);float mouth=smoothstep(.0045,.0015,abs(dot(mo,normalize(vec2(-.55,.83)))+.006))*step(1.40,p.x)*smoothstep(.02,.03,abs(p.z)+.02);b*=1.-mouth*.6;
 if(vFx.z>0.)b=mix(b*.55,uSkin[i],.35);if(vFx.z<0.)b=mix(b,uPoint[i],smoothstep(.6,1.,-vFx.z)*uFace[i].y);
 return b;}`)
      .replace('#include <color_fragment>', `
 float w0,w1;float sw=smoothstep(uFront-.1,uFront+.1,vP.x+(vn(vP*14.)-.5)*.16);vec3 cc=coat(1,w1);gWhite=w1;if(sw<.999){vec3 c0=coat(0,w0);cc=mix(c0,cc,sw);gWhite=mix(w0,w1,sw);}
 float fur=vn(vP*vec3(95.,240.,240.));cc*=.93+fur*.14;
 float mn=fb(vP*vec3(13.,13.,13.)+3.)*.75+vn(vP*62.)*.25;float d=vFx.x;
 gMud=smoothstep(mn*.92-.10,mn*.92+.10,d)*step(.004,d);
 vec3 mudc=uDirtCol*(.72+.55*vn(vP*38.));cc=mix(cc,uDirtCol*1.2,clamp(d*.42,0.,.34));cc=mix(cc,mudc,gMud*.94);
 diffuseColor.rgb=cc;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.62,.36,vFx.y),.96,max(gMud,min(d,.8)));')
      .replace('#include <normal_fragment_maps>', `{vec3 q=vP*vec3(70.,170.,170.);normal=normalize(normal+(vn4(q).gba-.5)*mix(.17,.09,vFx.y)+(vn4(vP*46.).gba-.5)*gMud*.55);}`)
      .replace('#include <opaque_fragment>', `float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=diffuseColor.rgb*rim*(.35+.5*vFx.y)*(1.-gMud);
 float gl=smoothstep(.22,0.,abs(vP.x-uGlow));outgoingLight+=vec3(1.,.86,.62)*gl*.55*(.4+rim);
#include <opaque_fragment>`);
  };
  const mesh = new THREE.SkinnedMesh(geo, mat); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  g.updateMatrixWorld(true); g.add(mesh); mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4());

  // Hooves and eyes
  const hoofMat = new THREE.MeshStandardMaterial({color: '#3a322c', roughness: .5}), hg = new THREE.CylinderGeometry(.047, .064, .088, 28, 5);
  { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = .5 - y / .088, x = p.getX(i); p.setX(i, x * (x > 0 ? 1.08 : .92) + t * .030); } hg.computeVertexNormals(); }
  for (const n of ['hoofL', 'hoofR', 'hhoofL', 'hhoofR']) { const h = new THREE.Mesh(hg, hoofMat); h.position.set(.006, -.041, 0); h.castShadow = true; B[n].add(h); }
  const lids = [], eyeM = new THREE.MeshPhysicalMaterial({color: '#170c07', roughness: .12, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.6}), lidM = new THREE.MeshStandardMaterial({roughness: .6, side: THREE.DoubleSide});
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(1.248 - 1.10, 1.870 - 1.90, .0735 * s); e.rotation.set(0, -.28 * s, -.72);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.0265, 24, 18), eyeM); ball.scale.set(1.12, .96, .9); e.add(ball);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(.0288, 24, 12, 0, PI * 2, 0, PI / 2), lidM); lid.scale.set(1.12, 1, .94); e.add(lid); lids.push([lid, s]); B.head.add(e);
  }

  const M = BN.map(() => new THREE.Matrix4()), inv = new THREE.Matrix4(), bindInv = BN.map(n => new THREE.Matrix4().makeTranslation(-BONES[n][1], -BONES[n][2], -BONES[n][3]));
  // Rigid copies of the limbs in their posed places: used for hair collision and for finding what the brush touches.
  const posed = []; BODY.forEach(q => { if (q[11]) return; const mid = q[3] === 0 && q[7] === 0; for (const s of mid ? [1] : [1, -1]) {
    const nm = q[0] === T ? (q[1] + q[5] < -.6 ? 'pelvis' : q[1] + q[5] > .5 ? 'chest' : 'root') : q[0] === N ? (q[5] < .81 ? 'neck1' : 'neck2') : q[0] === H ? H : q[0] + (s < 0 ? 'L' : 'R');
    posed.push({b: BI[nm], q, s, kind: q[0], out: q.slice(), a: new V3, c: new V3}); } });
  const h = {g, mesh, B, bones, geo, fx: fxA, n: nv, body: n0, pos: m.pos, nor: m.nor, M, posed, lids, lidM, hoofMat, eyeM,
    pose() { g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert(); for (let i = 0; i < nb; i++) M[i].multiplyMatrices(inv, bones[i].matrixWorld).multiply(bindInv[i]);
      for (const p of posed) { p.a.set(p.q[1], p.q[2], p.q[3] * p.s).applyMatrix4(M[p.b]); p.c.set(p.q[5], p.q[6], p.q[7] * p.s).applyMatrix4(M[p.b]); const o = p.out; o[1] = p.a.x; o[2] = p.a.y; o[3] = p.a.z; o[5] = p.c.x; o[6] = p.c.y; o[7] = p.c.z; } },
    dist(x, y, z, set) { let d = 9, who = null, near = 9; for (const p of set) { const e = primDist(p.out, x, y, z), k = p.q[9]; if (e < near) { near = e; who = p; } const u = max(k - abs(e - d), 0) / k; d = min(d, e) - u * u * k * .25; } h.who = who; return d; },
    grad(x, y, z, set, o) { const e = .006; return o.set(h.dist(x + e, y, z, set) - h.dist(x - e, y, z, set), h.dist(x, y + e, z, set) - h.dist(x, y - e, z, set), h.dist(x, y, z + e, set) - h.dist(x, y, z - e, set)).normalize(); }
  };
  return h;
}
