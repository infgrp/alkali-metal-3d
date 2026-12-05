// ═════════════════════════ 알칼리 금속과 물의 반응 실험실 ═════════════════════════
const H = String.raw;   // 수식(KaTeX)의 역슬래시를 그대로 둔다
const v3 = (x, y, z = 0) => new V(x, y, z);
camera.lowerRadiusLimit = 2; camera.upperRadiusLimit = 120;
let WT = 0;   // 멈춰 있어도 흐르는 시계(꾸밈 움직임용)

// ───────── KaTeX: 설명판·자막·이름표의 $…$ 를 수식으로 ─────────
const KX = { ok: false };
const MATH_OPT = { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false };
function math(el) { if (KX.ok && el && el.textContent.indexOf("$") >= 0) { try { renderMathInElement(el, MATH_OPT); } catch (e) { /* 무시 */ } } }
(function loadKatex() {
  const base = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "katex.min.css"; document.head.appendChild(l);
  const s1 = document.createElement("script"); s1.src = base + "katex.min.js";
  s1.onload = () => { const s2 = document.createElement("script"); s2.src = base + "contrib/auto-render.min.js"; s2.onload = () => { KX.ok = true; ["panel", "cap", "tags"].forEach((id) => math($(id))); }; document.head.appendChild(s2); };
  document.head.appendChild(s1);
})();
const mathObs = new MutationObserver((ms) => { if (!KX.ok) return; const seen = new Set(); for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el && !seen.has(el)) { seen.add(el); math(el); } } });
["panel", "cap", "tags"].forEach((id) => mathObs.observe($(id), { childList: true, subtree: true }));

// ───────── 공용 도구 ─────────
const lg = (a) => `<div class="legend">${a.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
function hlRows(id, i, map) { const el = $(id); if (!el) return; el.querySelectorAll("tr[data-s]").forEach((r) => { const m = map(+r.dataset.s); r.classList.toggle("hl", m === i || (m instanceof Array && m.includes(i))); }); }
const hsh = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 0.5) * 43758.5453; return s - Math.floor(s); };
const fx = (x, d = 1) => x.toFixed(d).replace("-", "−");
let TRASH = [];
const keep = (x) => { TRASH.push(x); return x; };
function sweep() { TRASH.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = []; PTS.length = 0; stars(); }
function emat(hex, a = 1) { const m = keep(new B.StandardMaterial("em", scene)); m.disableLighting = true; m.emissiveColor = C3.FromHexString(hex); m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); if (a < 1) m.alpha = a; m.backFaceCulling = false; return m; }
function solidMat(hex, o = {}) { const m = keep(new B.StandardMaterial("sd", scene)), c = C3.FromHexString(hex); m.diffuseColor = c; m.emissiveColor = c.scale(o.e ?? 0.1); const s = o.s ?? 0.6; m.specularColor = new C3(s, s, s); m.specularPower = o.p ?? 70; if (o.a !== undefined && o.a < 1) { m.alpha = o.a; m.backFaceCulling = false; } return m; }
function setCol(m, hex, e = 0.1) { const c = typeof hex === "string" ? C3.FromHexString(hex) : hex; m.diffuseColor.copyFrom(c); m.emissiveColor.copyFrom(c.scale(e)); }
function mixHex(a, b, k) { const A = C3.FromHexString(a), Bc = C3.FromHexString(b); return C3.Lerp(A, Bc, clamp(k)); }
function ball(d, pos, mat, info, seg = 24) { const m = B.MeshBuilder.CreateSphere("b", { diameter: d, segments: seg }, scene); m.material = mat; m.position.copyFrom(pos); if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function box(w, h, d, pos, mat, info) { const m = B.MeshBuilder.CreateBox("bx", { width: w, height: h, depth: d }, scene); m.position.copyFrom(pos); m.material = mat; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function cyl(d, h, pos, mat, info, o = {}) { const m = B.MeshBuilder.CreateCylinder("cy", { diameter: d, height: h, tessellation: o.tess ?? 40, diameterTop: o.dt, diameterBottom: o.db }, scene); m.position.copyFrom(pos); m.material = mat; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function glassMat(a = 0.1) { const m = keep(new B.StandardMaterial("gls", scene)); m.diffuseColor = C3.FromHexString("#9fc8e8"); m.emissiveColor = C3.FromHexString("#0b1a2a"); m.specularColor = new C3(0.9, 0.9, 0.9); m.specularPower = 90; m.alpha = a; m.backFaceCulling = false; m.disableDepthWrite = true;
  const ef = new B.FresnelParameters(); ef.bias = 0.1; ef.power = 2.5; ef.leftColor = C3.FromHexString("#5d8fb8"); ef.rightColor = C3.Black(); m.emissiveFresnelParameters = ef;
  const of = new B.FresnelParameters(); of.bias = 0.15; of.power = 2.2; of.leftColor = new C3(0.75, 0.75, 0.75); of.rightColor = new C3(0.08, 0.08, 0.08); m.opacityFresnelParameters = of; return m; }
function liquidMat(hex, a = 0.3) { const m = keep(new B.StandardMaterial("liq", scene)), c = C3.FromHexString(hex); m.diffuseColor = c; m.emissiveColor = c.scale(0.25); m.specularColor = new C3(0.8, 0.8, 0.8); m.specularPower = 120; m.alpha = a; m.backFaceCulling = false; m.disableDepthWrite = true; return m; }
const noGlow = (m) => { if (glow) glow.addExcludedMesh(m); return m; };
function setGlow(k = 0.6) { if (glow) glow.intensity = k; }
function clearTagsOf(list) { (list || []).forEach((t) => { t.el.remove(); tags = tags.filter((x) => x !== t); }); }
// 단계가 바뀔 때 만든 것들을 재질까지 함께 지운다(같은 탭 안에서 단계를 오가도 쌓이지 않게)
function dropObjs(list) {
  const mats = new Set();
  (list || []).forEach((o) => { const m = o && o.d ? o.d.m : o && o.m ? o.m : o; if (!m) return; if (o.mat && o.mat.dispose) mats.add(o.mat); if (m.material) mats.add(m.material); try { m.dispose(); } catch (e) { /* 무시 */ } });
  mats.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = TRASH.filter((x) => !mats.has(x));
  const pm = new Set(mats); for (let i = PTS.length - 1; i >= 0; i--) if (pm.has(PTS[i])) PTS.splice(i, 1);
}
// 좁은 화면(세로로 긴 3D 창)에서는 옆으로 넓은 장면이 잘리지 않도록 카메라를 뒤로 뺀다
function fitR(r, p = 0.85) { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight); return r * Math.pow(Math.max(1, 1.35 / asp), p); }   // p: 옆으로 넓은 장면일수록 크게
function camFit(c, ms, p) { camTo(c[0], fitR(c[1], p), c[2], c[3], ms); }

// ───────── 점 구름: 불꽃·김·불티(더하기)와 분홍 물감(덮기) ─────────
B.Effect.ShadersStore.pcVertexShader = `precision highp float;
attribute vec3 position; attribute vec4 color; attribute float sz;
uniform mat4 worldViewProjection; uniform float ps, mx;
varying vec4 vC;
void main() { gl_Position = worldViewProjection * vec4(position, 1.0); gl_PointSize = sz > 0.0 ? clamp(sz * ps / gl_Position.w, 1.0, mx) : 0.0; vC = color; }`;
B.Effect.ShadersStore.pcFragmentShader = `precision highp float;
varying vec4 vC;
void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(vC.rgb, vC.a * k * k); }`;
const PTS = [];
scene.onBeforeRenderObservable.add(() => { const pm = camera.getProjectionMatrix(); if (!pm) return; const ps = pm.m[5] * engine.getRenderHeight() * 0.5; for (const m of PTS) m.setFloat("ps", ps); });
class Cloud {
  constructor(n, add = true, mx = 90) {
    this.n = n; this.P = new Float32Array(n * 3); this.C = new Float32Array(n * 4); this.S = new Float32Array(n);
    const m = (this.m = new B.Mesh("cloud", scene)), idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i;
    m.setVerticesData(B.VertexBuffer.PositionKind, this.P, true); m.setVerticesData(B.VertexBuffer.ColorKind, this.C, true, 4); m.setVerticesData("sz", this.S, true, 1); m.setIndices(idx);
    const mat = (this.mat = new B.ShaderMaterial("pcM", scene, "pc", { attributes: ["position", "color", "sz"], uniforms: ["worldViewProjection", "ps", "mx"], needAlphaBlending: true }));
    mat.pointsCloud = true; mat.alphaMode = add ? B.Engine.ALPHA_ADD : B.Engine.ALPHA_COMBINE; mat.backFaceCulling = false; mat.disableDepthWrite = true;
    mat.setFloat("ps", 500); mat.setFloat("mx", mx); m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; PTS.push(mat); keep(mat);
    if (glow) glow.addExcludedMesh(m);
  }
  set(i, x, y, z, c, a, s) { this.P[i * 3] = x; this.P[i * 3 + 1] = y; this.P[i * 3 + 2] = z; this.C[i * 4] = c[0]; this.C[i * 4 + 1] = c[1]; this.C[i * 4 + 2] = c[2]; this.C[i * 4 + 3] = a; this.S[i] = s; }
  hide(i) { this.S[i] = 0; this.C[i * 4 + 3] = 0; }
  hideAll() { this.S.fill(0); }
  flush() { this.m.updateVerticesData(B.VertexBuffer.PositionKind, this.P); this.m.updateVerticesData(B.VertexBuffer.ColorKind, this.C); this.m.updateVerticesData("sz", this.S); }
}
function stars() {   // 먼 별빛 배경
  const N = 1800, c = new Cloud(N, true, 4);
  for (let i = 0; i < N; i++) {
    const z = hsh(i, 1) * 2 - 1, a = hsh(i, 5) * 2 * Math.PI, q = Math.sqrt(1 - z * z), r = 300 + 120 * hsh(i, 2), w = hsh(i, 3), col = w < 0.15 ? [1, 0.85, 0.7] : w < 0.3 ? [0.7, 0.85, 1] : [0.9, 0.93, 1];
    c.set(i, q * Math.cos(a) * r, z * r, q * Math.sin(a) * r, col, (0.3 + 0.6 * hsh(i, 4) ** 3) * 0.8, 1.3);
  }
  c.flush(); return c;
}
// 얇은 인스턴스 공(거품·원자·전자)
class Balls {
  constructor(n, mat, info, seg = 12) { this.mat = mat; this.d = new Dyn(sphereM(seg), n, "#ffffff", info, mat); this.n = n; for (let i = 0; i < n; i++) this.d.hide(i); this.flush(true); }
  put(i, p, r, hex) { this.d.set(i, p, null, 2 * r); if (hex) this.d.setCol(i, typeof hex === "string" ? RGB(hex) : hex); }
  hide(i) { this.d.hide(i); }
  hideAll() { for (let i = 0; i < this.n; i++) this.d.hide(i); }
  flush(col, bb) { this.d.flush(col); if (bb) this.d.m.thinInstanceRefreshBoundingInfo(false); }   // bb: 누르기를 위해 경계 상자를 새로
}
const RGBC = {}; const RGB = (h) => RGBC[h] || (RGBC[h] = rgbOf(h));
function vcMat(e = 0.2, s = 0.5) { const m = keep(new B.StandardMaterial("vc", scene)); m.diffuseColor = C3.White(); m.emissiveColor = new C3(e, e, e); m.specularColor = new C3(s, s, s); m.specularPower = 60; return m; }
function bubbleMat() { const m = keep(new B.StandardMaterial("bub", scene)); m.diffuseColor = new C3(0.85, 0.93, 1); m.emissiveColor = new C3(0.35, 0.42, 0.5); m.specularColor = new C3(1, 1, 1); m.specularPower = 140; m.alpha = 0.55; m.disableDepthWrite = true;
  const of = new B.FresnelParameters(); of.bias = 0.25; of.power = 1.6; of.leftColor = new C3(1, 1, 1); of.rightColor = new C3(0.2, 0.2, 0.2); m.opacityFresnelParameters = of; return m; }

// ───────── 세 금속의 값 ─────────
// 밀도 g/cm³, 녹는점 °C, 첫째 이온화 에너지 kJ/mol, 금속 원자 반지름 pm, 이온 반지름(6배위) pm,
// 물과 반응할 때의 엔탈피 변화(금속 1 mol당, 25 °C, 묽은 수용액이 될 때) kJ/mol
const MET = {
  Li: { n: "리튬", sym: "Li", Z: 3, M: 6.94, rho: 0.534, mp: 180.5, ie: 520, r: 152, ri: 76, dH: -222.7, shells: [2, 1], col: "#c4cad2", dull: "#555a62", flame: "#ff2448", flameN: "빨간색(진홍색)", T: 20, I: 0.55, cls: "li" },
  Na: { n: "나트륨", sym: "Na", Z: 11, M: 22.99, rho: 0.968, mp: 97.8, ie: 496, r: 186, ri: 102, dH: -184.3, shells: [2, 8, 1], col: "#e3e7ec", dull: "#a3a69f", flame: "#ffb11c", flameN: "노란색", T: 7.5, I: 0.85, cls: "na" },
  K: { n: "칼륨", sym: "K", Z: 19, M: 39.1, rho: 0.862, mp: 63.5, ie: 419, r: 227, ri: 138, dH: -196.6, shells: [2, 8, 8, 1], col: "#d4dae6", dull: "#6f7789", flame: "#c88cff", flameN: "보라색", T: 4.5, I: 1, cls: "k" } };
const MK = ["Li", "Na", "K"];
const VM = 24.5;   // 25 °C, 1 atm에서 기체 1 mol의 부피(L)
const molOf = (k, a) => (MET[k].rho * (a / 10) ** 3) / MET[k].M;   // 한 변 a mm 정육면체 조각의 몰수
const h2mL = (k, a) => (molOf(k, a) / 2) * VM * 1000;
const fracR = (rho, T) => (rho <= 0 ? 0 : rho >= T ? 1 : 1 - (1 - rho / T) ** 3);   // 조각이 바깥부터 고르게 줄어든다고 본 반응한 몫
const COL = { pink: "#ff3da6", water: "#2f6fb3", h2: "#dff4ff", oh: "#ff6bb5", e: "#ffe14a", o: "#ff5252", hh: "#f2f5fa" };
