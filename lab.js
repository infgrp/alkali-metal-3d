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

// ═════════════════════════ 수조: 조각 하나가 물과 반응하는 모습 (①, ④가 함께 쓴다) ═════════════════════════
// 시간 τ(조각을 집어 든 뒤의 시간)만으로 모든 모습을 정하므로, 시간 막대를 어디로 옮겨도 같은 장면이 나온다.
const TW = 3.0, TD = 2.0, YB = -2.4, YTOP = 0.7, YBENCH = -2.46, ZTILE = -3.5;
const tileX = (cx) => cx * 0.4;   // 자르는 타일은 세 수조 앞에 가깝게 모아 둔다(한 화면에서 세 조각의 자른 면을 견주도록)
const DROP = 1.0;   // 수조로 옮기는 데 걸리는 시간(s). 반응 시간 ρ = τ − DROP
function trajOf(k, r) {   // 물 위에서 조각이 움직이는 길(수조 가운데 기준 x, z)과 도는 각
  r = Math.max(0, r);
  if (k === "Li") return [0.5 * Math.sin(0.31 * r + 0.4) + 0.25 * Math.sin(0.83 * r + 1.3), 0.35 * Math.sin(0.27 * r + 2) + 0.2 * Math.sin(0.71 * r), 0.15 * r];
  if (k === "Na") { const A = smooth(0.4, 1.5, r); return [A * (1.7 * Math.sin(1.05 * r + 0.3) + 0.6 * Math.sin(2.3 * r + 1.1)), A * (0.9 * Math.sin(0.93 * r + 1.9) + 0.35 * Math.sin(2.9 * r + 0.2)), 3 * r]; }
  const A = smooth(0.05, 0.6, r); return [A * (1.8 * Math.sin(1.6 * r + 2.1) + 0.5 * Math.sin(3.4 * r + 0.7)), A * (1.0 * Math.sin(1.3 * r + 0.5) + 0.3 * Math.sin(3.9 * r + 1.6)), 6 * r];
}
const meltOf = (k, r) => (k === "Li" ? 0 : k === "Na" ? smooth(0.3, 1.0, r) : smooth(0.03, 0.35, r));
const FLAME_MIX = { Na: [1, 0.62, 0.1], K: [0.68, 0.32, 1], Li: [1, 0.1, 0.2] };
class Trough {
  constructor(cx, k, a, o = {}) {
    this.cx = cx; this.o = o; const objs = (this.objs = []), push = (m) => { objs.push(m); return m; }, ves = (this.ves = []), pv = (m) => { ves.push(m); return push(m); };
    const gm = glassMat(0.12), th = 0.08, hh = YTOP - YB, yc = (YTOP + YB) / 2;
    [[0, yc, -TD - th / 2, 2 * TW + 2 * th, hh, th], [0, yc, TD + th / 2, 2 * TW + 2 * th, hh, th], [-TW - th / 2, yc, 0, th, hh, 2 * TD], [TW + th / 2, yc, 0, th, hh, 2 * TD], [0, YB - th / 2, 0, 2 * TW + 2 * th, th, 2 * TD + 2 * th]]
      .forEach(([x, y, z, w, h, d], j) => { const m = pv(box(w, h, d, v3(cx + x, y, z), gm, j === 4 ? INFO.trough : null)); m.alphaIndex = 4; noGlow(m); });
    this.wm = liquidMat(COL.water, 0.16);
    this.water = pv(box(2 * TW - 0.02, -YB - 0.04, 2 * TD - 0.02, v3(cx, YB / 2 - 0.03, 0), this.wm, INFO.water)); this.water.alphaIndex = 0; noGlow(this.water);
    // 물 표면: 물결·거품·분홍 물감·불꽃의 비침을 그리는 그림판 / 물속 분홍 물감(깊이별 세 겹)
    const mkTex = (n) => { const t = keep(new B.DynamicTexture(n, { width: 512, height: Math.round((512 * TD) / TW) }, scene, true)); t.hasAlpha = true; t.wrapU = t.wrapV = B.Texture.CLAMP_ADDRESSMODE; return t; };
    this.sTex = mkTex("surf"); this.dTex = mkTex("deep"); this.texs = [this.sTex, this.dTex];
    const layer = (tex, y, a, ai, info) => {
      const m = keep(new B.StandardMaterial("wl", scene)); m.diffuseTexture = tex; m.emissiveTexture = tex; m.useAlphaFromDiffuseTexture = true; m.diffuseColor = new C3(0.35, 0.38, 0.42); m.specularColor = new C3(0.9, 0.9, 0.9); m.specularPower = 160; m.alpha = a; m.backFaceCulling = false; m.disableDepthWrite = true;
      const g = B.MeshBuilder.CreateGround("wl", { width: 2 * TW - 0.04, height: 2 * TD - 0.04 }, scene); g.position.set(cx, y, 0); g.material = m; g.alphaIndex = ai; if (info) g.metadata = { info }; else g.isPickable = false; noGlow(g); return pv(g);
    };
    [[-1.55, 0.35], [-0.95, 0.6], [-0.45, 0.85]].forEach(([y, a]) => layer(this.dTex, y, a, 1, null));
    this.surf = layer(this.sTex, 0.004, 1, 2, INFO.water);
    { const e = 0.03, L = B.MeshBuilder.CreateLines("men", { points: [v3(cx - TW + e, 0.01, -TD + e), v3(cx + TW - e, 0.01, -TD + e), v3(cx + TW - e, 0.01, TD - e), v3(cx - TW + e, 0.01, TD - e), v3(cx - TW + e, 0.01, -TD + e)] }, scene); L.color = C3.FromHexString("#cdeeff"); L.alpha = 0.75; L.isPickable = false; noGlow(L); pv(L); }
    this.wkey = null;
    this.tx = tileX(cx);
    this.tile = push(box(2.0, 0.12, 1.7, v3(this.tx, YBENCH + 0.06, ZTILE), solidMat("#e9edf2", { e: 0.12, s: 0.2 }), INFO.tile)); noGlow(this.tile);
    // 조각: 겉(흐린 막) 상자 + 자른 면 + 녹은 공. 칼은 z 방향으로 자르고, 남은 덩어리(뒤)의 자른 면이 카메라 쪽을 본다.
    this.crust = solidMat("#888888", { e: 0.08, s: 0.3, p: 30 }); this.crust2 = solidMat("#888888", { e: 0.08, s: 0.3, p: 30 });
    this.fresh = solidMat("#ffffff", { e: 0.2, s: 1, p: 160 }); this.shiny = solidMat("#ffffff", { e: 0.06, s: 1, p: 200 });
    this.pc = push(box(1, 1, 1, v3(cx, 0, 0), this.crust, INFO.piece)); noGlow(this.pc);
    this.face = push(B.MeshBuilder.CreatePlane("face", { size: 0.998 }, scene)); this.face.parent = this.pc; this.face.position.z = 0.502; this.face.rotation.y = Math.PI; this.face.material = this.fresh; this.face.metadata = { info: INFO.fresh }; noGlow(this.face);
    this.other = push(box(1, 1, 1, v3(cx, 0, 0), this.crust2, INFO.piece)); noGlow(this.other);
    this.face2 = push(B.MeshBuilder.CreatePlane("face2", { size: 0.998 }, scene)); this.face2.parent = this.other; this.face2.position.z = -0.502; this.face2.material = this.fresh; this.face2.metadata = { info: INFO.fresh }; noGlow(this.face2);
    this.ball = push(ball(1, v3(cx, 0, 0), this.shiny, INFO.melt, 32)); noGlow(this.ball);
    for (const m of [this.shiny, this.crust]) { const f = new B.FresnelParameters(); f.bias = 0.02; f.power = 2.6; f.leftColor = new C3(0.42, 0.46, 0.52); f.rightColor = C3.Black(); m.emissiveFresnelParameters = f; }   // 가장자리가 밝은 금속 광택
    this.knife = push(box(1.5, 0.62, 0.035, v3(cx, 0, ZTILE), solidMat("#d5dce4", { e: 0.12, s: 1, p: 220 }), INFO.knife)); noGlow(this.knife);
    this.kh = push(box(1.0, 0.24, 0.16, v3(0, 0, 0), solidMat("#3b2a20", { e: 0.06, s: 0.2 }), INFO.knife)); this.kh.parent = this.knife; this.kh.position.set(1.22, 0.16, 0); noGlow(this.kh);
    this.flash = push(ball(1, v3(cx, 0, 0), emat("#fff1c4", 0.7), null, 24));
    { const of = new B.FresnelParameters(); of.bias = 0; of.power = 1.6; of.leftColor = C3.Black(); of.rightColor = C3.White(); this.flash.material.opacityFresnelParameters = of; }   // 가장자리가 부드럽게 사라지는 번쩍임
    this.bub = new Balls(90, bubbleMat(), null, 10); this.bub.d.m.alphaIndex = 3; noGlow(this.bub.d.m); push(this.bub);
    this.fl = new Cloud(240, false, 150); this.fl.m.alphaIndex = 5; push(this.fl);      // 불꽃의 몸통·김(덮어 그리기: 겹쳐도 하얗게 바래지 않는다)
    this.fire = new Cloud(170, true, 70); this.fire.m.alphaIndex = 6; push(this.fire);  // 불꽃 속 밝은 부분·튀는 불티(더하기)
    this.setMetal(k, a);
  }
  setMetal(k, a) {
    this.k = k; this.m = MET[k]; this.a = a; this.T = this.m.T * (a / 3); this.s0 = 0.24 * a;
    this.burnAt = k === "K" ? 0.15 : k === "Na" && a >= 5 ? 1.5 : Infinity;
    this.popK = k === "K" ? 1 : k === "Na" ? (a >= 5 ? 0.9 : 0.45) : 0;
    this.nrel = molOf(k, a) / molOf("Li", 3);
    setCol(this.crust, mixHex(this.m.dull, "#000000", 0.12), 0.08); setCol(this.crust2, mixHex(this.m.dull, "#000000", 0.12), 0.08); setCol(this.shiny, mixHex(this.m.col, "#30353d", 0.5), 0.04);
    this.flame = FLAME_MIX[k]; this.fCore = { Na: [1, 0.86, 0.45], K: [0.86, 0.72, 1], Li: [1, 0.5, 0.55] }[k]; this.fCss = { Na: "255,170,40", K: "170,110,255", Li: "255,60,90" }[k];
    this.wkey = null;
    setCol(this.flash.material, C3.Lerp(C3.FromHexString("#fff1c4"), new C3(...this.flame), 0.55), 1);
  }
  showVessel(on) { if (this.vOn === on) return; this.vOn = on; this.ves.forEach((m) => m.setEnabled(on)); }   // 수조(유리·물): 자르는 장면에서는 치워 둔다
  burning(r) { return r >= this.burnAt && r < this.T; }
  // 반응 시간 r에서 조각의 가운데·크기
  sizeAt(r) { return r >= this.T ? 0 : this.s0 * (1 - Math.max(0, r) / this.T); }
  posAt(r) {
    const s = this.sizeAt(r), m = meltOf(this.k, r), tr = trajOf(this.k, r);
    const yBox = s * (0.5 - this.m.rho), yBall = 0.12 * 1.24 * s;
    return v3(this.cx + tr[0], lerp(yBox, yBall, m), tr[1]);
  }
  // tau: 집어 든 뒤의 시간(음수면 아직 타일 위), cut: 자르기 시작 뒤의 시간(null이면 자르는 장면 없이 이미 잘린 조각)
  update(tau, cut, away) {   // away: 다른 금속을 보는 단계 — 이 수조 앞의 타일·조각은 치워 둔다
    const k = this.k, s0 = this.s0, r = tau - DROP, top = YBENCH + 0.12;
    const showCut = cut !== null && cut !== undefined, slide = showCut ? smooth(1.6, 2.4, cut) : 1;
    const tx = this.tx, rest = v3(tx + (s0 + 0.15) * slide, top + s0 / 2, ZTILE - s0 / 2 - 0.12 * slide);
    // ── 남은 덩어리(뒤)와 칼(자르기 장면): 칼날은 z = ZTILE 에서 내려온다
    this.other.setEnabled(showCut && tau < DROP);   // 남은 덩어리는 자르는 장면과 조각을 옮기는 동안만
    if (showCut) { this.other.scaling.set(s0, s0, s0); this.other.position.set(tx, top + s0 / 2, ZTILE + s0 / 2); }
    this.knife.setEnabled(showCut && cut > 0.3 && cut < 2.6);
    if (this.knife.isEnabled()) { const d = smooth(0.6, 1.5, cut) - smooth(1.8, 2.5, cut), k = Math.max(1, s0 / 0.6); this.knife.scaling.set(k, k, 1); this.knife.position.set(tx - 0.15 * k, top + 0.31 * k + (s0 + 0.1) * (1 - d), ZTILE); }
    // 자른 면: 처음엔 은빛, 공기와 만나 흐려진다(보기 좋게 실제보다 빠르게)
    const tt = { Li: 6, Na: 2.5, K: 0.9 }[k], dull = showCut ? 1 - Math.exp(-Math.max(0, cut - 1.5) / tt) : 1;
    this.face.setEnabled(showCut && cut >= 1.5); this.face2.setEnabled(showCut && cut >= 1.5);
    setCol(this.fresh, mixHex(this.m.col, this.m.dull, dull * 0.92), 0.2 * (1 - dull) + 0.06);
    // ── 조각
    const melt = r > 0 ? meltOf(k, r) : 0;
    let p, s = r > 0 ? this.sizeAt(r) : s0, rotY = 0;
    if (tau < 0) p = showCut && cut < 1.6 ? v3(tx, top + s0 / 2, ZTILE - s0 / 2) : rest;
    else if (tau < DROP) { const u = smooth(0, 1, tau / DROP), e = this.posAt(0), c = v3((rest.x + e.x) / 2, 2.8, (rest.z + e.z) / 2); p = rest.scale((1 - u) ** 2).add(c.scale(2 * u * (1 - u))).add(e.scale(u * u)); }
    else { p = this.posAt(r); rotY = trajOf(k, r)[2]; }
    this.pos = p; this.s = s; this.tile.setEnabled(!away && tau < DROP + 0.4);
    if (away) { this.other.setEnabled(false); this.knife.setEnabled(false); this.face.setEnabled(false); this.face2.setEnabled(false); }
    const live = s > 0.004;
    const hid = away && tau < 0; this.pc.setEnabled(!hid && live && melt < 0.999); this.ball.setEnabled(!hid && live && melt > 0.001);
    if (live) {
      const bs = s * (1 - melt); this.pc.position.copyFrom(p); this.pc.scaling.set(bs, bs, bs); this.pc.rotation.y = rotY;
      const d = 1.24 * s * melt; this.ball.position.copyFrom(p); this.ball.scaling.set(d, d * 0.92, d);
      const hot = this.burning(r) ? 0.1 : 0; setCol(this.shiny, mixHex(this.m.col, "#30353d", 0.5), 0.04 + hot);
      // 물과 닿으면 겉의 산화물 막이 녹아 은빛이 드러난다
      const cl = r > 0 ? smooth(0, 1.2, r) : 0; setCol(this.crust, C3.Lerp(mixHex(this.m.dull, "#000000", 0.12), mixHex(this.m.col, "#30353d", 0.5), cl), 0.06);
    }
    // ── 물빛(분홍): 생긴 OH⁻ 의 양에 비례
    const f = r > 0 ? fracR(r, this.T) : 0, pk = Math.min(0.85, 0.6 * this.nrel * f);
    setCol(this.wm, mixHex(COL.water, COL.pink, pk * 0.3), 0.16 + 0.06 * pk); this.wm.alpha = 0.16 + 0.04 * pk;
    this.updBubbles(r); this.updFire(r); this.drawWater(r);
  }
  updBubbles(r) {
    const N = 90, L = 0.45, b = this.bub;
    for (let k = 0; k < N; k++) {
      const ph = r + (k * L) / N, cyc = Math.floor(ph / L), age = ph - cyc * L, birth = r - age;
      if (r <= 0 || birth < 0 || birth >= this.T || age > L * 0.92 || hsh(k, cyc) > this.m.I * Math.sqrt(Math.max(0, 1 - birth / this.T)) + 0.08) { b.hide(k); continue; }
      const sb = this.sizeAt(birth), c = this.posAt(birth), an = 2 * Math.PI * hsh(k, cyc, 1), rad = sb * (0.25 + 0.4 * hsh(k, cyc, 2));
      const y = c.y - (0.35 + 0.25 * hsh(k, cyc, 8)) * sb + age * (0.8 + 0.6 * hsh(k, cyc, 9));
      if (y > -0.015) { b.hide(k); continue; }   // 물 위로 나오면 터진다
      const rr = (0.018 + 0.03 * hsh(k, cyc, 3)) * Math.min(1, age * 10) * (0.8 + 0.3 * this.s0);
      b.put(k, v3(c.x + Math.cos(an) * rad, y, c.z + Math.sin(an) * rad), rr);
    }
    b.flush();
  }
  updFire(r) {
    const F = this.fire, Q = this.fl, fl = this.flame, fc = this.fCore, s0 = this.s0;
    // 불꽃의 몸통 0..159 (덮어 그리기: 몇 겹이 겹쳐도 금속 고유의 색을 지킨다)
    for (let k = 0; k < 160; k++) {
      const L = 0.55, ph = r + (k * L) / 160, cyc = Math.floor(ph / L), age = ph - cyc * L, birth = r - age;
      if (r <= 0 || birth < 0 || !this.burning(birth)) { Q.hide(k); continue; }
      const sb = this.sizeAt(birth), c = V.Lerp(this.posAt(birth), this.posAt(Math.min(r, this.T - 0.01)), 0.6), u = age / L, h1 = hsh(k, cyc, 4), h2 = hsh(k, cyc, 5), ramp = smooth(this.burnAt, this.burnAt + 0.25, birth);
      const an = 2 * Math.PI * h1, rad = sb * 0.42 * (1 - u) * (0.3 + 0.7 * h2), w = smooth(0, 0.35, u);
      const col = [lerp(fc[0], fl[0], w) * (1 - 0.25 * u), lerp(fc[1], fl[1], w) * (1 - 0.25 * u), lerp(fc[2], fl[2], w) * (1 - 0.15 * u)];
      Q.set(k, c.x + Math.cos(an) * rad + 0.06 * Math.sin(13 * age + k), c.y + 0.3 * sb + age * (2.0 + 1.0 * h2) * (0.6 + 0.4 * s0), c.z + Math.sin(an) * rad, col, 0.55 * (1 - u) ** 1.2 * ramp, (0.5 - 0.3 * u) * (0.6 + 0.8 * sb));
    }
    // 김 160..239: 공 위에서 피어올라 흩어진다
    const stI = { Li: 0.25, Na: 0.8, K: 1 }[this.k];
    for (let k = 160; k < 240; k++) {
      const L = 1.4, ph = r + ((k - 160) * L) / 80, cyc = Math.floor(ph / L), age = ph - cyc * L, birth = r - age;
      if (r <= 0 || birth < 0 || birth >= this.T) { Q.hide(k); continue; }
      const c = this.posAt(birth), sb = this.sizeAt(birth), u = age / L, an = 2 * Math.PI * hsh(k, cyc, 6), rad = 0.1 + 0.7 * u * hsh(k, cyc, 7), rate = Math.sqrt(1 - birth / this.T);
      Q.set(k, c.x + Math.cos(an) * rad, c.y + 0.45 * sb + 0.15 + age * 1.3, c.z + Math.sin(an) * rad, [0.8, 0.84, 0.9], 0.09 * (1 - u) * stI * rate * smooth(0, 0.25, age), 0.35 + 0.9 * u);
    }
    Q.flush();
    // 불꽃 속 밝은 부분 0..49 (더하기, 옅게)
    for (let k = 0; k < 50; k++) {
      const L = 0.3, ph = r + (k * L) / 50, cyc = Math.floor(ph / L), age = ph - cyc * L, birth = r - age;
      if (r <= 0 || birth < 0 || !this.burning(birth)) { F.hide(k); continue; }
      const sb = this.sizeAt(birth), c = V.Lerp(this.posAt(birth), this.posAt(Math.min(r, this.T - 0.01)), 0.6), u = age / L, an = 2 * Math.PI * hsh(k, cyc, 14), rad = sb * 0.2 * hsh(k, cyc, 15);
      F.set(k, c.x + Math.cos(an) * rad, c.y + 0.35 * sb + age * 1.1 * (0.55 + 0.35 * s0), c.z + Math.sin(an) * rad, [fl[0] * 0.6, fl[1] * 0.6, fl[2] * 0.6], 0.35 * (1 - u), 0.3 * (0.55 + 0.75 * sb));
    }
    // 끝에 튀는 불티 50..169
    const pa = r - this.T, P = this.popK ? this.posAt(this.T - 0.02) : null;
    for (let k = 50; k < 170; k++) {
      const q = k - 50, life = 0.45 + 0.6 * hsh(q, 8);
      if (!this.popK || pa < 0 || pa > life || q > 120 * this.popK) { F.hide(k); continue; }
      const th = 2 * Math.PI * hsh(q, 9), el = 0.25 * Math.PI + 0.45 * Math.PI * hsh(q, 10), sp = (2.2 + 3.2 * hsh(q, 11)) * (0.5 + 0.6 * this.popK) * (0.7 + 0.3 * s0);
      const y = P.y + sp * Math.sin(el) * pa - 4.9 * pa * pa; if (y < -0.03) { F.hide(k); continue; }
      const c = hsh(q, 12) < 0.5 ? fl : [1, 0.72, 0.3];
      F.set(k, P.x + sp * Math.cos(el) * Math.cos(th) * pa, y, P.z + sp * Math.cos(el) * Math.sin(th) * pa, c, 0.9 * (1 - pa / life), 0.11);
    }
    F.flush();
    const fa = r - this.T, on = this.popK > 0 && fa >= 0 && fa < 0.22; this.flash.setEnabled(on);
    if (on) { const d = this.s0 * (0.35 + 0.55 * this.popK) * Math.sqrt(fa / 0.22) + 0.05; this.flash.position.copyFrom(P); this.flash.scaling.setAll(d); this.flash.material.alpha = 0.4 * (1 - fa / 0.22); }
  }
  // 물 표면(물결·거품·분홍·불빛의 비침)과 물속 분홍 물감을 그림판에 다시 그린다 — r 만으로 정해진다
  drawWater(r) {
    const key = r <= 0 ? -1 : Math.round(Math.min(r, this.T + 30) * 40); if (key === this.wkey) return; this.wkey = key;
    const sT = this.sTex, dT = this.dTex, g = sT.getContext(), d = dT.getContext(), W = sT.getSize().width, Hc = sT.getSize().height, sc = W / (2 * TW);
    const X = (x) => (x - this.cx + TW) * sc, Z = (z) => (TD - z) * sc;
    g.clearRect(0, 0, W, Hc); d.clearRect(0, 0, W, Hc);
    g.fillStyle = "rgba(140,195,240,0.16)"; g.fillRect(0, 0, W, Hc);   // 물빛(빛을 받아 반짝이는 면)
    if (r > 0) {
      const T = this.T, N = 56, str = Math.min(1.6, Math.pow(this.nrel, 0.9));
      // 분홍 물감: 조각이 지나간 자리에서 생긴 OH⁻ 이 퍼져 나간다
      for (let j = 0; j < N; j++) {
        const rb = ((j + 0.5) / N) * T; if (rb > r) break;
        const age = r - rb, p = this.posAt(rb), x = X(p.x), z = Z(p.z), w = 3 * (1 - rb / T) ** 2 * (40 / N) * str, sb = this.sizeAt(rb);
        const R1 = (sb * 0.45 + 0.32 * Math.sqrt(age) + 0.05) * sc, a1 = Math.min(0.55, 0.16 * w) * smooth(0, 0.6, age);
        let gr = g.createRadialGradient(x, z, 0, x, z, R1); gr.addColorStop(0, `rgba(255,50,160,${a1})`); gr.addColorStop(1, "rgba(255,50,160,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, z, R1, 0, 2 * Math.PI); g.fill();
        const R2 = (0.25 + 0.5 * Math.sqrt(age)) * sc, a2 = Math.min(0.4, 0.11 * w) * smooth(0.3, 2.5, age);
        if (a2 > 0.003) { gr = d.createRadialGradient(x, z, 0, x, z, R2); gr.addColorStop(0, `rgba(255,45,155,${a2})`); gr.addColorStop(1, "rgba(255,45,155,0)"); d.fillStyle = gr; d.beginPath(); d.arc(x, z, R2, 0, 2 * Math.PI); d.fill(); }
      }
      const live = r < T, P = live ? this.posAt(r) : null, s = this.sizeAt(r);
      // 불꽃이 물에 비친 빛
      if (live && this.burning(r)) { const R = 1.5 * sc, gr = g.createRadialGradient(X(P.x), Z(P.z), 0, X(P.x), Z(P.z), R); gr.addColorStop(0, `rgba(${this.fCss},0.55)`); gr.addColorStop(1, `rgba(${this.fCss},0)`); g.fillStyle = gr; g.fillRect(X(P.x) - R, Z(P.z) - R, 2 * R, 2 * R); }
      // 물결: 조각이 지나간 자리마다 퍼지는 고리(빠르게 움직일수록 꼬리가 길다), 떨어질 때 큰 물결
      const I = { Li: 0.35, Na: 0.8, K: 1 }[this.k], Lr = 1.3;
      g.lineWidth = 2.2;
      for (let b = Math.max(0, Math.floor((r - Lr) / 0.09)); b * 0.09 <= Math.min(r, T); b++) {
        const rb = b * 0.09, age = r - rb, u = age / Lr; if (u > 1 || u < 0) continue;
        const p = this.posAt(rb), R = (this.sizeAt(rb) * 0.55 + 0.9 * age) * sc;
        g.strokeStyle = `rgba(225,242,255,${0.42 * I * (1 - u) ** 1.6})`; g.beginPath(); g.arc(X(p.x), Z(p.z), R, 0, 2 * Math.PI); g.stroke();
      }
      if (r < 1.6) { const p0 = this.posAt(0); for (const q of [0, 0.25, 0.5]) { const age = r - q; if (age <= 0) continue; const u = age / 1.6; g.lineWidth = 3; g.strokeStyle = `rgba(235,247,255,${0.7 * (1 - u) ** 1.5})`; g.beginPath(); g.arc(X(p0.x), Z(p0.z), (this.s0 * 0.6 + 1.6 * age) * sc, 0, 2 * Math.PI); g.stroke(); } }
      // 조각 둘레에서 터지는 잔거품
      if (live) {
        const q = Math.floor(r * 14), n = Math.round(10 + 26 * this.m.I);
        for (let k = 0; k < n; k++) { const an = 2 * Math.PI * hsh(k, q, 31), rr = s * (0.5 + 0.55 * hsh(k, q, 32)) + 0.04; g.fillStyle = `rgba(240,250,255,${0.35 + 0.5 * hsh(k, q, 33)})`; g.beginPath(); g.arc(X(P.x + Math.cos(an) * rr), Z(P.z + Math.sin(an) * rr), 1.2 + 2.2 * hsh(k, q, 34), 0, 2 * Math.PI); g.fill(); }
      }
    }
    sT.update(); dT.update();
  }
  dispose() { dropObjs(this.objs); this.objs = []; (this.texs || []).forEach((t) => t.dispose()); TRASH = TRASH.filter((x) => !(this.texs || []).includes(x)); }
}

// ═════════════════════════ ① 물에 넣어 보기 ═════════════════════════
const GC = { Li: "#ff6680", Na: "#ffc23a", K: "#b98cff" };
const NW = {};
const TX = { Li: -7.3, Na: 0, K: 7.3 };
const ST_W = [
  { n: "꺼내서 자르기", t0: 0, d: H`석유 속에 보관하던 조각을 핀셋으로 꺼내 칼로 자른다. 세 금속 모두 칼로 쉽게 잘릴 만큼 <b>무르다</b>. 자른 면은 <b>은빛 광택</b>이지만 공기 중의 산소·수증기와 반응해 금방 흐려진다 — 칼륨이 가장 빠르고, 리튬이 가장 느리다.` },
  { n: "리튬", t0: 8, d: H`리튬은 물보다 훨씬 가벼워(0.53 g/cm³) 반쯤 떠서 <b>거품(수소)</b>을 내며 천천히 반응한다. 녹는점(181 °C)이 높아 녹지 않고, 불꽃도 없다. 페놀프탈레인을 떨어뜨린 물이 조각 둘레부터 <b>분홍색</b>이 된다 — 염기인 $\text{OH}^-$ 이 생겼다.` },
  { n: "나트륨", t0: 22, d: H`나트륨은 반응열로 곧 <b>녹아 은빛 공</b>이 되고(녹는점 98 °C), 수소를 내뿜으며 물 위를 빠르게 돌아다닌다. ‘쉬익’ 소리가 나고, 지나간 자리에 분홍색 줄무늬가 남는다. 마지막에 작게 ‘탁’ 튀기도 한다.` },
  { n: "칼륨", t0: 34, d: H`칼륨은 물에 닿자마자 녹아 공이 되고, 나온 수소에 불이 붙어 <b>보라색 불꽃</b>을 내며 돌아다닌다. 불꽃의 색은 칼륨 원자가 내는 빛이다. 끝에는 ‘탁’ 소리와 함께 녹은 덩어리가 튄다.` },
  { n: "한꺼번에 비교", t0: 44, d: H`같은 크기(한 변 3 mm)의 조각을 동시에 넣었다. 반응의 세기는 <b>Li &lt; Na &lt; K</b> — 주기율표에서 아래로 갈수록 세다. 그런데 분홍색은 리튬 쪽이 가장 진하다: 같은 부피라도 리튬 원자의 수가 가장 많아 $\text{OH}^-$ 와 수소가 가장 많이 생긴다. ` }];
const CAM_W = [[v3(0, YBENCH + 0.45, ZTILE - 0.2), 8.2, -Math.PI / 2, 1.02], [v3(-7.3, -0.75, -0.3), 8.4, -Math.PI / 2 - 0.22, 0.98], [v3(0, -0.3, -0.2), 6.6, -Math.PI / 2 - 0.22, 0.85], [v3(7.3, -0.2, -0.2), 6.8, -Math.PI / 2 + 0.2, 0.85], [v3(0, -0.7, -0.4), 18.5, -Math.PI / 2, 0.92]];
function bench(w = 32, d = 11, zc = 0) { const m = box(w, 0.5, d, v3(0, YBENCH - 0.25, zc), solidMat("#3a3029", { e: 0.06, s: 0.15, p: 20 }), INFO.bench); noGlow(m); return m; }
function tauW(k, t) { if (t >= ST_W[4].t0) return t - ST_W[4].t0 - 0.5; return t - ST_W[{ Li: 1, Na: 2, K: 3 }[k]].t0 - 0.5; }
function buildWater() {
  sweep(); setGlow(0.7); bench(32, 17, -3); NW.tr = {}; NW.tg = [];
  for (const k of MK) {
    const tr = (NW.tr[k] = new Trough(TX[k], k, 3));
    NW.tg.push(tag(`${MET[k].n} <b>${k}</b>`, () => (TL.t >= ST_W[1].t0 ? v3(TX[k] - TW + 1.0, YB + 0.35, -TD - 0.05) : null), "big"));
    NW.tg.push(tag("자른 면", () => { const c = TL.t; return c > 1.7 && c < 7.5 ? v3(tr.tx, YBENCH + 0.12 + tr.s0 + 0.3, ZTILE) : null; }, "val"));
  }
  NW.tg.push(tag("칼로 쉽게 잘린다 — 무른 금속", win(0.5, 2.4, () => v3(0, YBENCH + 1.9, ZTILE)), "hot"));
  NW.tg.push(tag("흐려지는 빠르기: 칼륨 &gt; 나트륨 &gt; 리튬", win(3.4, 8, () => v3(0, YBENCH + 1.9, ZTILE)), "hot"));
  NW.tg.push(tag("수소 거품 · 천천히", () => { const tr = NW.tr.Li, r = tauW("Li", TL.t) - DROP; return r > 0.5 && r < tr.T - 0.5 && (TL.t < 22 || TL.t >= 44) ? tr.pos.add(v3(0, 1.0, 0)) : null; }, "val"));
  NW.tg.push(tag("녹아서 공 → 돌아다닌다", () => { const tr = NW.tr.Na, r = tauW("Na", TL.t) - DROP; return r > 1.1 && r < tr.T - 0.4 && (TL.t < 34 || TL.t >= 44) ? tr.pos.add(v3(0, 1.0, 0)) : null; }, "val"));
  NW.tg.push(tag("보라색 불꽃!", () => { const tr = NW.tr.K, r = tauW("K", TL.t) - DROP; return r > 0.3 && r < tr.T ? tr.pos.add(v3(0, 1.6, 0)) : null; }, "val"));
  for (const k of ["Na", "K"]) NW.tg.push(tag("탁!", () => { const tr = NW.tr[k], r = tauW(k, TL.t) - DROP - tr.T; return r > 0 && r < 0.9 ? tr.pos.add(v3(0.4, 1.3, 0)) : null; }, "hot"));
  NW.tg.push(tag("분홍색: 염기성($\\text{OH}^-$)", () => (TL.t > 13 && TL.t < 22 ? NW.tr.Li.pos.add(v3(1.5, -0.7, -0.6)) : null), "val"));
}
function updWater(t, dt) {
  WT += dt;
  const i = stageIdx(t);
  for (const k of MK) { NW.tr[k].showVessel(i === 4 || (i >= 1 && MK[i - 1] === k)); NW.tr[k].update(tauW(k, t), t < ST_W[4].t0 ? t : null, i >= 1 && i <= 3 && MK[i - 1] !== k); }
  // 한 금속만 보는 단계: 카메라가 돌아다니는 조각을 부드럽게 따라간다(수조 가운데와 조각 사이를 본다)
  if (i >= 1 && i <= 3 && !camTw) { const k = MK[i - 1], tr = NW.tr[k], r = tauW(k, t) - DROP, c = v3(TX[k], CAM_W[i][0].y, CAM_W[i][0].z); followCam(r > 0 && tr.s > 0.004 ? V.Lerp(c, v3(tr.pos.x, c.y, tr.pos.z + c.z), 0.7) : c, dt); }
}
function followCam(goal, dt) { if (dt <= 0) return; camera.target = V.Lerp(camera.target, goal, 1 - Math.exp(-dt * 2.2)); }
function h2Now(k, t) { const tr = NW.tr[k], r = tauW(k, t) - DROP; return h2mL(k, 3) * fracR(r, tr.T); }
function graphWater(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  const L = 70, R = W - 20, T = 96, Bm = Hh - 62;
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 22, 0, 30, [0, 5, 10, 15, 20], [0, 10, 20, 30], "넣은 뒤의 시간 (s)", null);
  for (const k of MK) {
    const Tk = MET[k].T, tot = h2mL(k, 3); curve(g, (x) => tot * fracR(x, Tk), 0, 22, A.X, A.Y, GC[k], 4, 220);
    const r = tauW(k, t) - DROP; if (r > 0 && (i === 4 || i === { Li: 1, Na: 2, K: 3 }[k] || (k === "Li" && i >= 1))) { const x = Math.min(22, r); g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(x), A.Y(tot * fracR(x, Tk)), 7, 0, 2 * Math.PI); g.fill(); }
    g.fillStyle = GC[k]; g.font = `19px ${F}`; g.textAlign = "right"; g.fillText(`${MET[k].n} ${tot.toFixed(1)} mL`, R, A.Y(tot) - 8); g.textAlign = "left";
  }
  g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("발생한 수소의 부피 (mL)", 14, 30);
  g.font = `17px ${F}`; g.fillStyle = "#9fb0c4"; g.fillText("한 변 3 mm 정육면체 조각 · 25 °C, 1기압", 14, 58); g.fillText("리튬의 시간은 줄여서 그림", 14, 80);
}

// ═════════════════════════ ② 원자에서 보는 까닭 ═════════════════════════
const NA = {};
const PMU = 0.0155;   // 1 pm → 화면 단위
const SHR = { Li: [76, 152], Na: [55, 102, 186], K: [45, 95, 138, 227] };   // 껍질을 그릴 반지름(pm): 끝에서 둘째 껍질 = 양이온 반지름, 바깥 = 원자 반지름
const AXP = { Li: -8.4, Na: -0.8, K: 7.9 };
const ST_A = [
  { n: "원자의 구조", t0: 0, k: "atoms", d: H`세 원자 모두 가장 바깥 껍질에 전자가 <b>1개</b>(원자가 전자) 있다. 주기율표에서 아래로 갈수록 <b>전자 껍질이 하나씩 늘어</b> 원자가 커진다: Li(2, 1) → Na(2, 8, 1) → K(2, 8, 8, 1). 크기는 실제 원자 반지름의 비율대로 그렸다.` },
  { n: "원자가 전자까지의 거리", t0: 9, k: "atoms", d: H`핵의 전하(+3, +11, +19)는 커지지만, 안쪽 전자들이 핵을 <b>가려</b> 원자가 전자가 느끼는 끌림은 크게 늘지 않는다. 대신 원자가 전자가 핵에서 <b>멀어지는</b> 효과가 더 커서, 아래로 갈수록 원자가 전자를 붙잡는 힘이 약하다.` },
  { n: "전자를 떼어 내는 에너지", t0: 18, k: "atoms", d: H`기체 상태의 원자에서 전자 1개를 떼어 내는 데 드는 에너지가 <b>첫째 이온화 에너지</b>이다. Li 520 > Na 496 > K 419 kJ/mol. 작을수록 전자를 쉽게 내놓는다 — 그래서 칼륨이 가장 반응성이 크다. (그림에서는 칼륨의 전자가 가장 먼저 떠난다.)` },
  { n: "양이온이 되면", t0: 28, k: "atoms", d: H`원자가 전자를 잃으면 가장 바깥 껍질이 통째로 비어 <b>양이온</b>($\text{Li}^+$, $\text{Na}^+$, $\text{K}^+$)이 되고, 크기가 확 줄어든다. 양이온은 18족(He, Ne, Ar)과 같은 전자 배치라 안정하다.` },
  { n: "물 분자에게 전자를 준다", t0: 36, k: "micro", d: H`나트륨 표면의 원자가 물 분자에게 전자를 준다. 전자를 받은 물 분자는 $\text{OH}^-$ 와 H로 나뉘고, H 두 개가 만나 <b>수소 분자</b>($\text{H}_2$)가 되어 거품으로 올라간다. 전자를 잃은 나트륨은 $\text{Na}^+$ 이 되어 물에 녹아 들어간다.<br>$2\text{Na} + 2\text{H}_2\text{O} \rightarrow 2\text{Na}^+ + 2\text{OH}^- + \text{H}_2$` },
  { n: "OH⁻ 와 페놀프탈레인", t0: 48, k: "micro", d: H`물속에 $\text{OH}^-$ 이 늘어 <b>염기성</b>이 된다. 페놀프탈레인은 pH 약 8.2보다 큰 염기성 용액에서 붉은색(분홍색)을 띤다. 그래서 금속 조각이 지나간 자리부터 분홍색이 된다. 물을 증발시키면 수산화 나트륨(NaOH)이 남는다.` },
  { n: "열은 리튬이 가장 많이 낸다?", t0: 56, k: "bars", d: H`금속 1 mol이 물과 반응할 때 내는 열은 오히려 <b>리튬</b>이 가장 많다(223 kJ). 그런데도 리튬이 가장 느린 것은, 녹는점이 높아 녹지 않고(물과 닿는 면적이 작다) 이온화 에너지가 커서 전자를 내놓기 어렵기 때문이다. <b>반응열의 크기</b>와 <b>반응의 빠르기</b>는 다르다.` }];
const CAM_A = { atoms: [v3(0, -0.3, 0), 27, -Math.PI / 2, 1.42], micro: [v3(0, 2.3, -0.4), 21.5, -Math.PI / 2 - 0.15, 0.96], bars: [v3(0, 1.2, 0), 26, -Math.PI / 2, 1.3] };
const TILT = 0.3, RU = v3(1, 0, 0), RV = v3(0, Math.cos(TILT), Math.sin(TILT));
function ringPt(c, R, th) { return c.add(RU.scale(R * Math.cos(th))).add(RV.scale(R * Math.sin(th))); }
function disposeA() { dropObjs(NA.objs); NA.objs = []; clearTagsOf(NA.tg); NA.tg = []; }
function buildAtom() { sweep(); setGlow(0.65); for (const k in NA) delete NA[k]; NA.objs = []; NA.tg = []; NA.key = ""; }
function setupA(key) {
  disposeA(); NA.key = key; const o = NA.objs, tg = NA.tg;
  if (key === "atoms") {
    NA.at = {}; let ne = 0; MK.forEach((k) => (ne += MET[k].Z));
    NA.el = new Balls(ne, vcMat(0.45, 0.6), INFO.electron, 14); o.push(NA.el);
    const ringM = emat("#5fa8d8", 0.45);
    for (const k of MK) {
      const c = v3(AXP[k], 0, 0), m = MET[k], R = SHR[k].map((x) => x * PMU), A = { c, R, rings: [] };
      const nuc = ball(0.45 + 0.03 * m.Z, c, solidMat("#ff7a52", { e: 0.45, s: 0.5 }), INFO.nucleus, 24); o.push(nuc);
      R.forEach((r, j) => { const last = j === R.length - 1, mt = last ? emat("#9fd6ff", 0.6) : ringM; const t = B.MeshBuilder.CreateTorus("ring", { diameter: 2 * r, thickness: last ? 0.05 : 0.035, tessellation: 120 }, scene); t.position.copyFrom(c); t.rotation.x = -(Math.PI / 2 - TILT); t.material = mt; t.isPickable = false; o.push(t); A.rings.push(t); if (last) A.outM = mt; });
      A.core = ball(2 * R[R.length - 2] + 0.1, c, solidMat("#3a6fa8", { e: 0.3, s: 0.1, a: 0.0 }), null, 32); A.core.material.alpha = 0; noGlow(A.core); o.push(A.core);
      A.ieCol = cyl(0.7, 1, c, solidMat("#5fe0ff", { e: 0.35, s: 0.3, a: 0.75 }), INFO.ie, { tess: 32 }); noGlow(A.ieCol); o.push(A.ieCol);
      A.dl = cyl(0.06, 1, c, emat("#ffe14a", 0.85), null, { tess: 8 }); o.push(A.dl);
      NA.at[k] = A;
      tg.push(tag(`$+${m.Z}$`, c.add(v3(0, 0, -0.9)), "val"));
      tg.push(tag(`${m.n} ${k} (${m.shells.join(", ")})`, c.add(v3(0, -R[R.length - 1] - 0.9, 0)), "big"));
      tg.push(tag(`원자가 전자`, win(9.5, 18, () => A.ve && A.ve.add(v3(0, 0.6, 0))), "val"));
      tg.push(tag(`${m.r} pm`, win(9.5, 18, () => A.ve && V.Center(c, A.ve).add(v3(0, -0.45, 0))), "val"));
      tg.push(tag(`${m.ie} kJ/mol`, win(19.5, 28, () => c.add(v3(R[R.length - 1] + 1.0, -1.6 + A.ieH + 0.6, 0))), "hot"));
      tg.push(tag(`$\\text{${k}}^+$ ${m.ri} pm`, win(29.5, 36, () => c.add(v3(0, R[R.length - 2] + 0.7, 0))), "hot"));
      tg.push(tag(`원래 원자 ${m.r} pm`, win(31, 36, () => c.add(v3(0, -R[R.length - 1] - 0.15, 0))), "dim"));
    }
    tg.push(tag("안쪽 전자가 핵을 가린다", win(10.5, 18, () => NA.at.K.c.add(v3(0, -NA.at.K.R[3] - 1.9, 0))), "dim"));
  } else if (key === "micro") {
    const mm = vcMat(0.25, 0.7); NA.metal = new Balls(46, mm, INFO.naAtom, 24); o.push(NA.metal);
    NA.grid = []; for (let ix = 0; ix < 7; ix++) for (let iz = 0; iz < 4; iz++) NA.grid.push(v3(-6 + 2 * ix, 0, -3 + 2 * iz));
    NA.low = []; for (let ix = 0; ix < 6; ix++) for (let iz = 0; iz < 3; iz++) NA.low.push(v3(-5 + 2 * ix, -1.3, -2 + 2 * iz));
    NA.O = new Balls(40, vcMat(0.2, 0.6), INFO.h2o, 18); NA.H = new Balls(80, vcMat(0.25, 0.6), INFO.hAtom, 14); NA.E = new Balls(12, vcMat(0.75, 0.5), INFO.electron, 12);
    o.push(NA.O, NA.H, NA.E); [NA.metal, NA.O, NA.H].forEach((b) => noGlow(b.d.m));
    NA.free = []; for (let i = 0; i < 5; i++) NA.free.push({ p: v3(-6.0 + 12.0 * ((i + 0.5) / 5), 5.6 + 1.0 * hsh(i, 22), 2.6 + 1.0 * hsh(i, 23)), a: 2 * Math.PI * hsh(i, 24), b: hsh(i, 25) });   // 둘레의 물 분자(뒤쪽 위에 몇 개만)
    const gi = (x, z) => ((x + 6) / 2) * 4 + (z + 3) / 2;
    NA.ev = [[gi(-6, -3), gi(-4, -3)], [gi(2, -3), gi(4, -3)], [gi(-2, 1), gi(0, 1)], [gi(4, 1), gi(6, 1)]].map((pr, j) => ({ pr, u0: 0.5 + 2.4 * j }));   // 반응 4번(서로 떨어진 자리) — 겹치지 않게
    NA.box = box(15.5, 6.4, 8.5, v3(0, 4.05, 0), liquidMat(COL.water, 0.07), null); NA.box.alphaIndex = 1; noGlow(NA.box); o.push(NA.box);
    tg.push(tag("나트륨 금속의 표면", v3(-5.2, -1.2, -4.2), "big"));
    tg.push(tag("물 분자", () => NA.wpos && NA.wpos.add(v3(0, 0.8, 0)), "val"));
    tg.push(tag("$e^-$", () => NA.e0, "hot"));
    tg.push(tag("$\\text{H}_2$", () => NA.h20, "hot"));
    tg.push(tag("$\\text{OH}^-$", () => NA.oh0, "hot"));
    tg.push(tag("$\\text{Na}^+$", () => NA.na0, "hot"));
    tg.push(tag("분홍색: 페놀프탈레인 + $\\text{OH}^-$", win(49, 56, () => v3(4.5, 6.8, -4.2)), "val"));
  } else {
    // 성질별로 묶는다: 한 묶음 안에서는 같은 단위·같은 눈금이라 높이를 바로 견줄 수 있다(묶음끼리는 단위가 다르다)
    const sets = [["mp", "녹는점", "°C", (m) => m.mp, -9.2], ["ie", "첫째 이온화 에너지", "kJ/mol", (m) => m.ie, 0], ["dH", "반응열 (1 mol)", "kJ/mol", (m) => Math.abs(m.dH), 9.2]];
    sets.forEach(([key2, nm, unit, val, gx]) => {
      const mx = Math.max(...MK.map((k) => val(MET[k])));
      MK.forEach((k, j) => {
        const v = val(MET[k]), h = (v / mx) * 5.0, x = gx - 2.2 + 2.2 * j;
        const c = cyl(1.5, h, v3(x, h / 2 - 0.8, 0), solidMat(GC[k], { e: 0.3, s: 0.4, a: 0.9 }), INFO["bar_" + key2], { tess: 24 }); noGlow(c); o.push(c);
        tg.push(tag(`${key2 === "mp" ? v.toFixed(1) : v.toFixed(0)}`, v3(x, h - 0.8 + 0.5, 0), "val"));
        tg.push(tag(k, v3(x, -1.35, -1.0), "dim"));
      });
      o.push(box(7.6, 0.12, 3.2, v3(gx, -0.86, 0), solidMat("#2b3444", { e: 0.1, s: 0.1 }), null));
      tg.push(tag(`${nm}<br><span style="font-weight:400">(${unit})</span>`, v3(gx, -2.25, -1.6), "big"));
    });
    tg.push(tag(MK.map((k) => `<span style="color:${GC[k]}">■</span> ${MET[k].n}`).join(" &nbsp; "), v3(0, 5.6, 0), "big"));
  }
}
function updAtom(t, dt) {
  WT += dt; const i = stageIdx(t), key = ST_A[i].k; if (key !== NA.key) setupA(key);
  if (key === "atoms") updAtoms(t, i); else if (key === "micro") updMicro(t, i);
}
function updAtoms(t, i) {
  let n = 0; const E = NA.el;
  for (const k of MK) {
    const A = NA.at[k], m = MET[k], sh = m.shells, nsh = sh.length;
    const dly = { K: 0, Na: 0.9, Li: 1.8 }[k], leave = smooth(19.2 + dly, 22.6 + dly, t), ion = t >= 28 ? smooth(28.3, 30, t) : 0, fade = Math.max(leave, ion > 0 ? 1 : 0);
    A.outM.alpha = t >= 28 ? lerp(0.6, 0.12, ion) : 0.6;
    // ②: 안쪽 전자 구름(가림), ④: 양이온의 크기를 반투명 공으로
    A.core.material.alpha = i === 1 ? 0.18 * smooth(9.5, 11, t) : i === 3 ? 0.3 * smooth(29, 30.5, t) : 0; A.core.setEnabled(i === 1 || i === 3);
    if (i === 3) setCol(A.core.material, GC[k], 0.35); else if (i === 1) setCol(A.core.material, "#3a6fa8", 0.3);
    for (let s = 0; s < nsh; s++) {
      const R = A.R[s], w = 1.3 / Math.pow(R, 1.2);
      for (let q = 0; q < sh[s]; q++) {
        let th = w * WT + (2 * Math.PI * q) / sh[s] + s * 0.7, p = ringPt(A.c, R, th), val = s === nsh - 1;
        if (val) {
          if (t >= 9) th = 0.9;   // 거리를 재는 단계부터 원자가 전자를 오른쪽 위에 세워 둔다
          p = ringPt(A.c, R, th); if (t >= 19) p = p.add(v3(0.8, 0.6, 0).scale(leave * 7));
          A.ve = p;
          if (t >= 28 || leave > 0.999) { E.hide(n++); continue; }
        }
        const dim = i === 1 && !val ? 0.35 : 1;
        E.put(n++, p, val ? 0.22 : 0.16, val ? COL.e : [0.37 * dim, 0.82 * dim, 1 * dim]);
      }
    }
    // 이온화 에너지 기둥
    const grow = i === 2 ? smooth(18.5, 22, t) : 0; A.ieH = Math.max(0.01, (m.ie / 520) * 3.4 * grow);
    A.ieCol.setEnabled(i === 2); A.ieCol.scaling.y = A.ieH; A.ieCol.position.set(A.c.x + A.R[nsh - 1] + 1.0, -1.6 + A.ieH / 2, 0);
    // 핵 → 원자가 전자 거리
    A.dl.setEnabled(i === 1); if (i === 1) { const d = A.ve.subtract(A.c), L = d.length(); A.dl.position.copyFrom(V.Center(A.c, A.ve)); A.dl.scaling.y = L; const q = new B.Quaternion(); upTo(d, q); A.dl.rotationQuaternion = q; }
    // 양이온: 바깥 껍질을 지운다
    A.rings[nsh - 1].scaling.setAll(1);
  }
  E.flush(true, true);
}
function waterAt(c, dn) {   // 물 분자 하나: O 가운데, H 두 개(아래 방향 dn 쪽으로)
  const a = (104.5 / 2) * (Math.PI / 180), d = 0.62, u = dn.normalizeToNew(), s = V.Cross(u, v3(0, 0, 1)).length() > 0.1 ? V.Cross(u, v3(0, 0, 1)).normalize() : v3(1, 0, 0);
  return [c, c.add(u.scale(d * Math.cos(a))).add(s.scale(d * Math.sin(a))), c.add(u.scale(d * Math.cos(a))).subtract(s.scale(d * Math.sin(a)))];
}
function updMicro(t, i) {
  const u = t - 36, Mt = NA.metal, O = NA.O, Hh = NA.H, E = NA.E;
  const gone = new Set(), ionP = {};
  let no = 0, nh = 0, ne = 0; NA.e0 = NA.h20 = NA.oh0 = NA.na0 = null; NA.wpos = null;
  const cnt = { h2: 0, oh: 0, na: 0 };
  NA.ev.forEach((ev, j) => {
    const e = u - ev.u0, [a1, a2] = ev.pr, P1 = NA.grid[a1], P2 = NA.grid[a2], mid = V.Center(P1, P2);
    [P1, P2].forEach((P, s) => {
      const start = P.add(v3(s ? 0.6 : -0.6, 3.4 + 0.4 * j % 1, -0.3)), down = P.add(v3(0, 1.5, 0));
      const wob = v3(0.25 * Math.sin(WT * 1.3 + j + s), 0.2 * Math.sin(WT * 1.1 + 2 * j + s), 0);
      let oc, h1, h2, dir = v3(0, -1, 0);
      if (e < 0) { oc = start.add(wob); dir = v3(Math.sin(WT + j), -1, Math.cos(WT * 0.7 + s)); }
      else oc = V.Lerp(start, down, smooth(0, 1, e));
      const w = waterAt(oc, dir); h1 = w[1]; h2 = w[2];
      // 전자: 금속 원자 → 물 분자의 아래쪽 H
      if (e >= 1 && e < 1.6) { const k2 = smooth(1, 1.6, e), from = P.add(v3(0, 0.85, 0)), p = V.Lerp(from, h1, k2).add(v3(0, 0.5 * Math.sin(Math.PI * k2), 0)); E.put(ne++, p, 0.17, COL.e); if (j === 0 && s === 0) NA.e0 = p.add(v3(-0.5, 0.2, 0)); }
      if (e >= 1.6) {
        // H 하나가 떨어져 나가 가운데에서 짝을 이룬다
        const rise = smooth(2.4, 5.5, e), hm = mid.add(v3(0, 1.25 + 7 * rise, 0)), hp = V.Lerp(h1, hm.add(v3(s ? 0.37 : -0.37, 0, 0)), smooth(1.6, 2.4, e));
        if (hp.y < 7.2) Hh.put(nh++, hp, 0.26, COL.hh); if (j === 0 && s === 0 && e < 6 && hp.y < 7.2) NA.h20 = hm.add(v3(0, 0.75, 0));
        // OH⁻ 는 옆으로 떠나간다
        const drift = smooth(2.4, 6.5, e), ohc = oc.add(v3((s ? 1 : -1) * 1.5 * drift, 2.0 * drift, -2.2 * drift)).add(v3(0.2 * Math.sin(WT + j * 3 + s), 0.15 * Math.sin(WT * 1.2 + s), 0));
        O.put(no++, ohc, 0.42, "#ff6bb5"); Hh.put(nh++, ohc.add(h2.subtract(oc)), 0.26, COL.hh);
        if (j === 0 && s === 1) NA.oh0 = ohc.add(v3(0.7, 0.5, 0));
        cnt.oh++; if (e >= 2.4) cnt.h2 += 0.5;
      } else { O.put(no++, oc, 0.42, COL.o); Hh.put(nh++, h1, 0.26, COL.hh); Hh.put(nh++, h2, 0.26, COL.hh); if (j === 1 && s === 0) NA.wpos = oc; }
      // 금속 원자 → Na⁺
      if (e >= 1.4) { const k2 = smooth(1.4, 4.5, e); gone.add(s ? a2 : a1); ionP[s ? a2 : a1] = { p: P.add(v3((s ? 0.9 : -0.9) * k2, 1.7 * k2, 2.4 * k2)).add(v3(0.15 * Math.sin(WT * 1.4 + j + s), 0.12 * Math.sin(WT + s), 0)), r: lerp(0.85, 0.85 * 102 / 186, smooth(1.4, 2.2, e)) }; if (e >= 2.4) cnt.na++; }
    });
  });
  NA.cnt = cnt;
  // 금속 원자
  let nm = 0;
  NA.grid.forEach((P, k) => { if (ionP[k]) { Mt.put(nm++, ionP[k].p, ionP[k].r, "#c9a3ff"); if (k === NA.ev[0].pr[0]) NA.na0 = ionP[k].p.add(v3(0, 0.75, 0)); } else Mt.put(nm++, P, 0.85, "#c3cad4"); });
  NA.low.forEach((P) => Mt.put(nm++, P, 0.85, "#8d96a3"));
  for (; nm < 46; nm++) Mt.hide(nm);
  // 떠다니는 물 분자
  NA.free.forEach((f, q) => { const c = f.p.add(v3(0.4 * Math.sin(WT * 0.5 + q), 0.3 * Math.sin(WT * 0.6 + 2 * q), 0.4 * Math.cos(WT * 0.4 + q))); const w = waterAt(c, v3(Math.sin(WT * 0.3 + f.a), Math.cos(WT * 0.4 + f.a), 0.4)); O.put(no++, w[0], 0.42, COL.o); Hh.put(nh++, w[1], 0.26, COL.hh); Hh.put(nh++, w[2], 0.26, COL.hh); });
  for (; no < 40; no++) O.hide(no); for (; nh < 80; nh++) Hh.hide(nh); for (; ne < 12; ne++) E.hide(ne);
  Mt.flush(true, true); O.flush(true, true); Hh.flush(true, true); E.flush(false, true);
  const pk = i === 5 ? smooth(48.5, 52, t) : 0; setCol(NA.box.material, mixHex(COL.water, COL.pink, pk), 0.3 + 0.2 * pk); NA.box.material.alpha = 0.035 + 0.05 * pk;
}
// ── 그래프
function barChart(g, W, Hh, items, ymax, yt, title, sub, unit) {
  const F = "'Noto Sans KR', sans-serif", L = 70, R = W - 20, T = 96, Bm = Hh - 62;
  const A = axes(g, W, Hh, L, R, T, Bm, 0, items.length, 0, ymax, [], yt, null, null), bw = ((R - L) / items.length) * 0.56;
  items.forEach((it, j) => {
    const x = A.X(j + 0.5); g.fillStyle = it.col; g.globalAlpha = it.dim ? 0.45 : 1; g.fillRect(x - bw / 2, A.Y(it.v), bw, A.Y(0) - A.Y(it.v)); g.globalAlpha = 1;
    g.fillStyle = "#e8eef6"; g.font = `bold 19px ${F}`; g.textAlign = "center"; g.fillText(it.lab ?? String(it.v), x, A.Y(it.v) - 9);
    g.fillStyle = it.dim ? "#7c8ea4" : "#cfdbe8"; g.font = `19px ${F}`; g.fillText(it.n, x, Bm + 28); g.textAlign = "left";
  });
  g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText(title, 14, 30); if (sub) { g.font = `17px ${F}`; g.fillStyle = "#9fb0c4"; g.fillText(sub, 14, 58); }
  return A;
}
function graphAtom(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  const five = [["Li", 152, 520], ["Na", 186, 496], ["K", 227, 419], ["Rb", 248, 403], ["Cs", 265, 376]];
  if (i <= 1) barChart(g, W, Hh, five.map(([n, r], j) => ({ n, v: r, col: GC[n] || "#8fa3bd", dim: j > 2 })), 300, [0, 100, 200, 300], "원자 반지름 (pm)", "아래로 갈수록 커진다 (Rb, Cs는 참고)");
  else if (i === 2) barChart(g, W, Hh, five.map(([n, , e], j) => ({ n, v: e, col: GC[n] || "#8fa3bd", dim: j > 2 })), 600, [0, 200, 400, 600], "첫째 이온화 에너지 (kJ/mol)", "아래로 갈수록 작아진다 → 전자를 쉽게 잃는다");
  else if (i === 3) {
    const A = barChart(g, W, Hh, [], 250, [0, 50, 100, 150, 200, 250], "원자와 양이온의 반지름 (pm)", null), L = 70, R = W - 20, Bm = Hh - 62, cw = (R - L) / 3;
    MK.forEach((k, j) => { const m = MET[k], x0 = L + cw * j + cw * 0.18, bw = cw * 0.3; [[m.r, "#7f93ad", "원자"], [m.ri, GC[k], "이온"]].forEach(([v, c, nm], q) => { const x = x0 + q * (bw + 6); g.fillStyle = c; g.fillRect(x, A.Y(v), bw, A.Y(0) - A.Y(v)); g.fillStyle = "#e8eef6"; g.font = `bold 17px ${F}`; g.textAlign = "center"; g.fillText(String(v), x + bw / 2, A.Y(v) - 7); }); g.font = `19px ${F}`; g.fillStyle = "#cfdbe8"; g.fillText(`${k} → ${k}⁺`, L + cw * (j + 0.5), Bm + 28); g.textAlign = "left"; });
    g.font = `17px ${F}`; g.fillStyle = "#7f93ad"; g.fillText("■ 원자", 14, 58); g.fillStyle = "#cfdbe8"; g.fillText("■ 양이온 (금속 색)", 90, 58);
  } else if (i === 4) {
    const L = 70, R = W - 20, T = 96, Bm = Hh - 62, A = axes(g, W, Hh, L, R, T, Bm, 0, 12, 0, 8, [0, 4, 8, 12], [0, 2, 4, 6, 8], "시간 (s)", null), u = t - 36;
    const cntAt = (x) => { let h2 = 0, oh = 0, na = 0; NA.ev && NA.ev.forEach((ev) => { const e = x - ev.u0; if (e >= 1.6) oh += 2; if (e >= 2.4) { h2 += 1; na += 2; } }); return { h2, oh, na }; };
    [["oh", COL.oh, "OH⁻"], ["na", "#c9a3ff", "Na⁺"], ["h2", "#dff4ff", "H₂"]].forEach(([kk, c, nm], q) => { g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); for (let s = 0; s <= 240; s++) { const x = (12 * s) / 240, y = cntAt(x)[kk] + q * 0.08; s ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y)); } g.stroke(); g.fillStyle = c; g.font = `19px ${F}`; g.fillText(nm, 14 + q * 92, 62); });
    nowLine(g, A, Math.min(12, u), T, Bm);
    g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("생긴 입자의 수", 14, 30); g.font = `17px ${F}`; g.fillStyle = "#9fb0c4"; g.fillText("Na⁺ : OH⁻ : H₂ = 2 : 2 : 1", 290, 62);
  } else if (i === 5) {
    const L = 40, R = W - 30, y0 = 150, hb = 60, X = (p) => L + ((R - L) * p) / 14;
    for (let p = 0; p < 14; p += 0.05) { const k = smooth(8.2, 10, p); g.fillStyle = `rgb(${Math.round(lerp(235, 230, k))},${Math.round(lerp(238, 40, k))},${Math.round(lerp(242, 140, k))})`; g.fillRect(X(p), y0, X(p + 0.05) - X(p) + 1, hb); }
    g.font = `19px ${F}`; g.fillStyle = "#9fb0c4"; g.textAlign = "center"; for (let p = 0; p <= 14; p += 2) g.fillText(String(p), X(p), y0 + hb + 26); g.fillText("pH", X(7), y0 + hb + 54);
    const ph = lerp(7, 11.4, smooth(48.5, 52, t)); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(X(ph), y0 - 4); g.lineTo(X(ph) - 10, y0 - 22); g.lineTo(X(ph) + 10, y0 - 22); g.fill(); g.font = `bold 19px ${F}`; g.fillText(`지금 pH ${ph.toFixed(1)}`, X(ph), y0 - 30);
    g.textAlign = "left"; g.font = `17px ${F}`; g.fillStyle = "#cfdbe8"; g.fillText("pH 8.2 아래: 무색", 22, 290); g.fillText("pH 8.2 ~ 10: 분홍 → 붉은색", 22, 316); g.fillStyle = "#9fb0c4"; g.fillText("(pH 13 넘는 아주 진한 염기에서는 서서히 다시 무색)", 22, 342);
    g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("페놀프탈레인의 색과 pH", 14, 30); g.font = `17px ${F}`; g.fillStyle = "#9fb0c4"; g.fillText("나트륨 3 mm 조각 + 물 500 mL → pH 약 11.4", 14, 58);
  } else barChart(g, W, Hh, MK.map((k) => { const v = -MET[k].dH / MET[k].M; return { n: k, v, lab: v.toFixed(1), col: GC[k] }; }), 40, [0, 10, 20, 30, 40], "1 g이 물과 반응할 때 내는 열 (kJ)", "가벼운 리튬은 1 g에 원자가 가장 많다");
}

// ═════════════════════════ ③ 불꽃 반응 ═════════════════════════
const NF = {};
const FTOP = YBENCH + 3.5;   // 버너 관의 끝
const DISH = { Li: v3(-6.2, YBENCH, -0.6), Na: v3(-4.6, YBENCH, -0.6), K: v3(-3.0, YBENCH, -0.6) };
const LOOP_IN = v3(-0.42, FTOP + 1.15, 0);   // 불꽃 겉불꽃 아랫부분
const LINES = { Li: [[670.8, 1], [610.4, 0.3]], Na: [[589.0, 1], [589.6, 0.85]], K: [[766.5, 1], [769.9, 0.85], [404.4, 0.3], [404.7, 0.25]] };
const ST_F = [
  { n: "버너 불꽃", t0: 0, s: null, d: H`공기 구멍을 열어 둔 가스버너의 불꽃은 거의 색이 없는 <b>파란 불꽃</b>이다. 니크롬선(또는 백금선)을 묽은 염산에 씻고 불꽃에 달궈, 불꽃에 아무 색도 나지 않을 때까지 깨끗이 한다.` },
  { n: "리튬 (염화 리튬)", t0: 8, s: "Li", d: H`염화 리튬(LiCl)을 묻혀 겉불꽃에 넣으면 <b>빨간색</b>(진홍색) 불꽃이 된다. 화합물이 달라도(LiCl, $\text{Li}_2\text{CO}_3$, LiOH …) 리튬이 들어 있으면 같은 색이다 — 색은 <b>금속 원소</b>가 정한다.` },
  { n: "나트륨 (염화 나트륨)", t0: 16, s: "Na", d: H`염화 나트륨(NaCl)은 짙은 <b>노란색</b>. 나트륨의 노란빛은 아주 세서 조금만 섞여도 다른 색을 가려 버린다. 손에 묻은 땀(소금기)만으로도 노랗게 보일 정도이다.` },
  { n: "칼륨 (염화 칼륨)", t0: 24, s: "K", d: H`염화 칼륨(KCl)은 연한 <b>보라색</b>. 칼륨이 내는 빛은 눈에 잘 띄지 않는 짙은 빨강(766 nm)과 보라(404 nm)라서 색이 옅다.` },
  { n: "코발트 유리로 보면", t0: 32, s: "KNa", d: H`칼륨 시료에 나트륨이 조금만 섞여 있어도 노란색에 가려 보라색이 안 보인다. <b>푸른 코발트 유리</b>는 노란빛을 흡수하고 보라·짙은 빨강은 통과시키므로, 유리를 통해 보면 칼륨의 보라색을 확인할 수 있다.` },
  { n: "빛이 나오는 까닭", t0: 40, s: "Na", d: H`불꽃의 열을 받은 원자의 전자가 높은 에너지 준위로 올라갔다가(들뜬 상태) 낮은 준위로 돌아오며 그 차이만큼의 빛을 낸다. 에너지 준위는 원소마다 정해져 있어 빛의 색(파장)도 원소마다 다르다. 나트륨: $\Delta E \approx 2.1\ \text{eV} \rightarrow \lambda = 589\ \text{nm}$` }];
const CAM_F = [[v3(-1.8, 0.2, 0), 15, -Math.PI / 2 - 0.12, 1.3], [v3(-1.4, 0.6, 0), 13.5, -Math.PI / 2 - 0.12, 1.3], [v3(-1.4, 0.6, 0), 13.5, -Math.PI / 2 - 0.12, 1.3], [v3(-1.4, 0.6, 0), 13.5, -Math.PI / 2 - 0.12, 1.3], [v3(-0.6, 0.8, 0), 13, -Math.PI / 2, 1.35], [v3(2.6, 1.3, 0), 16, -Math.PI / 2 - 0.08, 1.33]];
const FC = { none: [0.32, 0.5, 1], Li: [1, 0.05, 0.12], Na: [1, 0.72, 0.12], K: [0.8, 0.5, 1], KNa: [1, 0.78, 0.3] };
function buildFlame() {
  sweep(); setGlow(0.7); bench(26, 9); NF.tg = [];
  const steel = solidMat("#9aa5b4", { e: 0.12, s: 0.9, p: 120 }), dark = solidMat("#30363f", { e: 0.08, s: 0.5 });
  const b0 = cyl(2.2, 0.28, v3(0, YBENCH + 0.14, 0), dark, INFO.burner); noGlow(b0);
  const tube1 = cyl(0.55, 3.2, v3(0, YBENCH + 1.9, 0), steel, INFO.burner); noGlow(tube1);
  const col = cyl(0.68, 0.45, v3(0, YBENCH + 0.75, 0), solidMat("#c9a061", { e: 0.12, s: 0.8 }), INFO.air); noGlow(col);
  const hose = tube([v3(0.2, YBENCH + 0.5, 0), v3(1.4, YBENCH + 0.5, 0.3), v3(3.4, YBENCH + 0.22, 1.2), v3(6, YBENCH + 0.22, 2.4)], () => 0.13, solidMat("#d2603a", { e: 0.1, s: 0.3 }), null, 12); noGlow(hose);
  NF.cone = cyl(0.42, 0.85, v3(0, FTOP + 0.42, 0), emat("#4f7dff", 0.32), null, { dt: 0, db: 0.42, tess: 24 });
  NF.fl = new Cloud(700, true, 140); NF.fl.m.alphaIndex = 5; NF.cone.alphaIndex = 5;   // 코발트 유리(6)가 불꽃 위에 덮여 그려지게
  // 시료 접시
  for (const k of MK) {
    const p = DISH[k], d = cyl(1.2, 0.14, p.add(v3(0, 0.07, 0)), glassMat(0.35), INFO.dish, { db: 0.8 }); noGlow(d);
    const pw = cyl(0.62, 0.1, p.add(v3(0, 0.15, 0)), solidMat("#f2f2ef", { e: 0.25, s: 0.1 }), INFO.salt); noGlow(pw);
    NF.tg.push(tag(`${k}Cl`, p.add(v3(0, -0.15, -0.9)), "val"));
  }
  // 니크롬선
  NF.loop = B.MeshBuilder.CreateTorus("loop", { diameter: 0.34, thickness: 0.05, tessellation: 32 }, scene); NF.loop.material = solidMat("#b8b2a8", { e: 0.2, s: 0.9 }); NF.loop.metadata = { info: INFO.wire }; NF.loop.rotation.x = Math.PI / 2; noGlow(NF.loop);
  NF.rod = cyl(0.05, 1, v3(0, 0, 0), NF.loop.material, INFO.wire, { tess: 10 }); noGlow(NF.rod);
  NF.hdl = cyl(0.26, 1.6, v3(0, 0, 0), solidMat("#7a5233", { e: 0.1, s: 0.2 }), INFO.wire, { tess: 16 }); noGlow(NF.hdl);
  NF.glass = box(2.8, 4.4, 0.08, v3(0, 2.4, -2.3), solidMat("#2140ff", { e: 0.35, s: 0.9, a: 0.5 }), INFO.cobalt); noGlow(NF.glass); NF.glass.alphaIndex = 6;
  // 원자 그림(⑥)
  NF.ac = v3(5.6, 1.6, 0); NF.atom = [];
  NF.nuc = ball(0.7, NF.ac, solidMat("#ff7a52", { e: 0.45 }), INFO.nucleus); NF.atom.push(NF.nuc);
  [0.55, 1.1, 1.75, 2.55].forEach((r, j) => { const t = B.MeshBuilder.CreateTorus("ar", { diameter: 2 * r, thickness: j === 3 ? 0.03 : 0.045, tessellation: 100 }, scene); t.position.copyFrom(NF.ac); t.rotation.x = -(Math.PI / 2 - TILT); t.material = emat(j === 3 ? "#ffe14a" : "#5fa8d8", j === 3 ? 0.35 : 0.5); t.isPickable = false; NF.atom.push(t); });
  NF.el = new Balls(11, vcMat(0.45, 0.6), INFO.electron, 14);
  NF.ph = new Cloud(60, true, 40);
  NF.tg.push(tag("들뜬 상태", win(40, 52, () => NF.ac.add(v3(0, 2.95, 0))), "val"));
  NF.tg.push(tag("빛 (589 nm)", () => NF.phTag, "hot"));
  NF.tg.push(tag("파란 속불꽃", win(0.5, 8, () => v3(0.9, FTOP + 0.4, 0)), "val"));
  NF.tg.push(tag("겉불꽃 (가장 뜨겁다)", win(0.5, 8, () => v3(1.3, FTOP + 1.9, 0)), "val"));
  NF.tg.push(tag("공기 구멍", win(0.5, 8, () => v3(-0.9, YBENCH + 0.75, -0.3)), "dim"));
  NF.tg.push(tag("코발트 유리", win(35.5, 40, () => v3(1.0, 4.75, -2.3)), "hot"));
  NF.tg.push(tag("유리 없이: 노란색에 가려진다", win(32.6, 35.4, () => v3(0, FTOP + 3.3, 0)), "val"));
  NF.tg.push(tag("유리를 통해: 보라색", win(36, 40, () => v3(0, FTOP + 3.3, 0)), "val"));
}
function flameState(t) {   // 지금 불꽃의 색과 섞인 정도
  const i = stageIdx(t), st = ST_F[i], u = t - st.t0;
  if (!st.s) return { c: FC.none, k: 0, i, u, g: 0, b: 1 };
  if (st.s === "KNa") { const g = smooth(3.6, 4.6, u); return { c: g > 0 ? FC.K.map((x, j) => lerp(FC.KNa[j], x, g)) : FC.KNa, k: smooth(1.2, 2.2, u), i, u, g, b: lerp(1, 0.55, g) }; }
  return { c: FC[st.s], k: smooth(1.2, 2.2, u), i, u, g: 0, b: st.s === "K" ? 0.55 : 1 };   // b: 칼륨의 옅은 보라는 더하기 섞기에서 하얗게 바래지 않도록 옅게
}
function updFlame(t, dt) {
  WT += dt; const S = flameState(t), i = S.i, u = S.u, st = ST_F[i];
  // 니크롬선: 접시 → 겉불꽃
  const src = st.s ? DISH[st.s === "KNa" ? "K" : st.s] : DISH.Na.add(v3(0.8, 0, 1.4)), rest = src.add(v3(0, 1.0, 0)), dip = src.add(v3(0, 0.2, 0));
  let lp;
  if (!st.s) lp = V.Lerp(v3(-2.2, FTOP + 0.6, -0.2), LOOP_IN, smooth(1.5, 3.0, u) - smooth(6.0, 7.5, u));
  else { const a = smooth(0.1, 0.5, u), b = smooth(0.5, 1.4, u); lp = u < 0.5 ? V.Lerp(rest, dip, Math.sin(Math.PI * a)) : V.Lerp(rest, LOOP_IN, b).add(v3(0, 1.4 * Math.sin(Math.PI * b), 0)); }
  NF.loop.position.copyFrom(lp);
  const back = lp.add(v3(-2.2, 0.55, -0.3)), d = back.subtract(lp), q = new B.Quaternion(); upTo(d, q);
  NF.rod.position.copyFrom(V.Center(lp, back)); NF.rod.scaling.y = d.length(); NF.rod.rotationQuaternion = q;
  const hd = back.add(d.normalizeToNew().scale(0.8)); NF.hdl.position.copyFrom(hd); NF.hdl.rotationQuaternion = q;
  const inFl = V.Distance(lp, LOOP_IN) < 0.3; setCol(NF.loop.material, inFl ? "#ffb070" : "#b8b2a8", inFl ? 0.7 : 0.2);
  // 불꽃 점들
  const N = 700, F = NF.fl, k = S.k;
  for (let j = 0; j < N; j++) {
    const L = 0.75, ph = WT + (j * L) / N, cyc = Math.floor(ph / L), a = ph - cyc * L, x = a / L, h1 = hsh(j, cyc), h2 = hsh(j, cyc, 2);
    const w = 0.36 * Math.pow(Math.sin(Math.PI * (0.12 + 0.88 * x)), 0.7) * (0.35 + 0.65 * h2), an = 2 * Math.PI * h1;
    const y = FTOP + 0.05 + 2.7 * x * (0.85 + 0.3 * hsh(j, cyc, 3)), sway = 0.06 * Math.sin(7 * WT + y * 3);
    const outer = h2 > 0.45 || x > 0.35, cc = outer && k > 0 ? S.c.map((c, q2) => lerp(FC.none[q2], c, k)) : FC.none;
    const alpha = (outer && k > 0 ? lerp(0.07, 0.22 * S.b, k) : 0.07) * (1 - x) * Math.min(1, x * 8);
    F.set(j, Math.cos(an) * w + sway, y, Math.sin(an) * w, cc, alpha, 0.42 * (1 - 0.5 * x) * (outer && k > 0 ? 1 + 0.5 * k : 1));
  }
  F.flush();
  // 코발트 유리
  const g = i === 4 ? smooth(3.2, 4.4, u) : 0; NF.glass.setEnabled(g > 0.001); NF.glass.position.x = lerp(-7, 0, g);
  // 원자 그림
  const on = i === 5; NF.atom.forEach((m) => m.setEnabled(on));
  if (on) {
    const R = [0.55, 1.1, 1.75, 2.55], sh = [2, 8, 1]; let n = 0, ve = null;
    const p = (u % 3.2) / 3.2, up = smooth(0.12, 0.28, p) - smooth(0.62, 0.72, p);
    sh.forEach((c, s) => { for (let q2 = 0; q2 < c; q2++) { const w = 1.3 / Math.pow(R[s], 1.2); let pt = ringPt(NF.ac, R[s], w * WT + (2 * Math.PI * q2) / c + s); if (s === 2) { pt = ringPt(NF.ac, lerp(R[2], R[3], up), 0.6 + 0.5 * WT); ve = pt; } NF.el.put(n++, pt, s === 2 ? 0.2 : 0.14, s === 2 ? COL.e : "#5fd0ff"); } });
    NF.el.flush(true, true);
    // 내려올 때 나오는 빛
    const ea = (p - 0.66) * 3.2; NF.phTag = null;
    for (let j = 0; j < 60; j++) {
      const s = ea * 3.2 - j * 0.045; if (ea < 0 || s < 0 || s > 5) { NF.ph.hide(j); continue; }
      const pos = ve ? NF.ac.add(v3(2.0 + s, 0.25 * Math.sin(s * 14), -0.0)) : NF.ac; NF.ph.set(j, pos.x, pos.y + 0.3, pos.z, [1, 0.8, 0.2], 0.9, 0.16);
      if (j === 0) NF.phTag = pos.add(v3(0, 0.9, 0));
    }
    NF.ph.flush();
  } else { NF.el.hideAll(); NF.el.flush(); NF.ph.hideAll(); NF.ph.flush(); NF.phTag = null; }
}
function wlCol(l, vivid) {   // 파장 → 대략의 색 (vivid: 선 스펙트럼의 밝은 선 — 눈에 잘 안 보이는 끝 파장도 또렷하게)
  let r = 0, g = 0, b = 0;
  if (l < 440) { r = -(l - 440) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = -(l - 510) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = -(l - 645) / 65; } else r = 1;
  let f = l < 420 ? 0.35 + 0.65 * (l - 380) / 40 : l > 700 ? 0.35 + 0.65 * (780 - l) / 80 : 1; f = Math.max(vivid ? 0.9 : 0.12, f);
  return `rgb(${Math.round(255 * r * f)},${Math.round(255 * g * f)},${Math.round(255 * b * f)})`;
}
function graphFlame(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  if (i === 5) {
    const L = 90, R = W - 30, T = 80, Bm = Hh - 40, Y = (e) => Bm - ((Bm - T) * e) / 5.4;
    [[0, "3s (바닥 상태)"], [2.1, "3p"], [3.19, "4s"], [5.14, "이온화"]].forEach(([e, n]) => { g.strokeStyle = e === 5.14 ? "#7c8ea4" : "#dfe8f5"; g.setLineDash(e === 5.14 ? [8, 6] : []); g.lineWidth = 3; g.beginPath(); g.moveTo(L, Y(e)); g.lineTo(R - 120, Y(e)); g.stroke(); g.setLineDash([]); g.fillStyle = "#cfdbe8"; g.font = `19px ${F}`; g.fillText(n, R - 110, Y(e) + 7); g.textAlign = "right"; g.fillStyle = "#9fb0c4"; g.fillText(`${e} eV`, L - 8, Y(e) + 7); g.textAlign = "left"; });
    const x1 = L + 80, x2 = L + 200; g.strokeStyle = "#ff9b5a"; g.lineWidth = 4; g.beginPath(); g.moveTo(x1, Y(0)); g.lineTo(x1, Y(2.1) + 12); g.stroke(); g.fillStyle = "#ff9b5a"; g.beginPath(); g.moveTo(x1, Y(2.1)); g.lineTo(x1 - 8, Y(2.1) + 14); g.lineTo(x1 + 8, Y(2.1) + 14); g.fill();
    g.font = `17px ${F}`; g.textAlign = "right"; g.fillText("열을 받아", x1 - 12, Y(1.05) + 6); g.textAlign = "left";
    g.strokeStyle = "#ffc21a"; g.beginPath(); for (let s = 0; s <= 60; s++) { const y = Y(2.1) + ((Y(0) - Y(2.1)) * s) / 60, x = x2 + 8 * Math.sin(s * 0.9); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = "#ffc21a"; g.beginPath(); g.moveTo(x2, Y(0)); g.lineTo(x2 - 8, Y(0) - 14); g.lineTo(x2 + 8, Y(0) - 14); g.fill();
    g.font = `bold 19px ${F}`; g.fillText("589 nm 빛", x2 + 16, Y(1.05) + 7);
    g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("나트륨의 에너지 준위", 14, 30); g.font = `17px ${F}`; g.fillStyle = "#9fb0c4"; g.fillText("λ = hc / ΔE = 1240 eV·nm ÷ 2.1 eV ≈ 589 nm", 14, 58);
    return;
  }
  const L = 40, R = W - 24, T = 120, Bm = Hh - 100, X = (l) => L + ((R - L) * (l - 380)) / 420;   // 380 ~ 800 nm: 칼륨의 766.5, 769.9 nm 선까지 들어간다
  for (let l = 380; l < 800; l += 2) { g.fillStyle = wlCol(l); g.globalAlpha = 0.22; g.fillRect(X(l), T, X(l + 2) - X(l) + 1, Bm - T); } g.globalAlpha = 1;
  g.strokeStyle = "#a9b9cc"; g.lineWidth = 1; g.strokeRect(L, T, R - L, Bm - T);
  g.font = `19px ${F}`; g.fillStyle = "#9fb0c4"; g.textAlign = "center"; for (let l = 400; l <= 800; l += 50) g.fillText(String(l), X(l), Bm + 26); g.textAlign = "right"; g.fillText("파장 (nm)", R, Bm + 54); g.textAlign = "left";
  const st = ST_F[i], keys = !st.s ? [] : st.s === "KNa" ? ["K", "Na"] : [st.s], FS = flameState(t);   // 선은 시료가 불꽃에 들어간 만큼(FS.k) 나타난다
  if (i === 4 && t - st.t0 > 3.6) { g.fillStyle = "rgba(10,20,60,.72)"; g.fillRect(X(520), T, X(690) - X(520), Bm - T); g.fillStyle = "#9fb4ff"; g.font = `17px ${F}`; g.fillText("코발트 유리가 흡수", X(527), T + 24); }
  keys.forEach((k) => LINES[k].forEach(([l, s]) => { const x = X(l), h = (Bm - T) * FS.k * (k === "Na" && i === 4 ? 0.95 * (1 - 0.92 * FS.g) : s); g.fillStyle = wlCol(l, 1); g.shadowColor = wlCol(l, 1); g.shadowBlur = 14; g.fillRect(x - 2.5, Bm - h, 5, h); g.shadowBlur = 0; g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x - 0.75, Bm - h, 1.5, h); }));
  keys.forEach((k) => { const l0 = LINES[k][0][0]; g.fillStyle = "#fff"; g.font = `bold 18px ${F}`; g.textAlign = "center"; g.fillText(`${k} ${l0}`, Math.min(R - 50, X(l0)), T - 10); g.textAlign = "left"; });
  if (keys.includes("K")) { g.fillStyle = "#fff"; g.font = `bold 18px ${F}`; g.fillText("K 404", X(404.4) - 18, T - 10); }
  if (keys.includes("Li")) { g.fillStyle = "#cfdbe8"; g.font = `17px ${F}`; g.textAlign = "center"; g.fillText("610", X(610.4), T - 10); g.textAlign = "left"; }
  g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText(!keys.length ? "버너 불꽃: 원소의 선이 없다" : "불꽃이 내는 빛의 선 스펙트럼", 14, 30);
  g.font = `17px ${F}`; g.fillStyle = "#9fb0c4"; g.fillText(!keys.length ? "니크롬선을 깨끗이 하면 색이 나지 않는다" : "분광기로 보면 원소마다 정해진 자리에 밝은 선이 보인다", 14, 58);
  if (keys.length) g.fillText("(선의 높이: 대략의 세기)", 14, 84);
}

// ═════════════════════════ ④ 직접 해 보기 ═════════════════════════
const NR = { k: "Na", a: 3 };
const SIZES = [2, 3, 5];
const ST_R = [
  { n: "과제 1: 리튬은 느린데 수소는 많다", t0: 0, p: ["Li", 3], d: H`리튬 3 mm 조각을 넣고 그래프를 보자. 나트륨·칼륨(점선)보다 훨씬 오래 걸리지만, 나오는 수소는 가장 많다. 리튬의 몰 질량(6.94 g/mol)이 작아 같은 부피 안에 원자가 가장 많기 때문이다.` },
  { n: "과제 2: 나트륨을 크게 하면", t0: 40, p: ["Na", 5], d: H`나트륨 조각을 5 mm로 키우면 열이 빠져나갈 틈이 없어 온도가 더 오르고, 수소에 불이 붙어 <b>노란 불꽃</b>이 생긴다. 끝에는 세게 튄다. 실험에서 조각을 쌀알보다 작게 쓰는 까닭이다.` },
  { n: "과제 3: 작은 칼륨도 불이 붙는다", t0: 80, p: ["K", 2], d: H`칼륨은 2 mm 조각이라도 곧바로 불이 붙는다. 녹는점이 낮아(64 °C) 금방 녹아 물과 닿는 면이 넓어지고, 전자를 내놓기도 가장 쉽기 때문이다.` },
  { n: "과제 4: 마음대로", t0: 120, p: ["Na", 3], d: H`금속과 크기를 마음대로 골라 보자. 그래프의 굵은 선이 고른 금속, 점선이 같은 크기의 다른 두 금속이다. 버튼을 누르면 새 조각으로 처음부터 다시 시작한다.` }];
const CAM_R = [v3(0, -0.6, -0.2), 6.8, -Math.PI / 2 - 0.2, 0.98];
// 조각이 다 반응하고 4초 뒤에는 새 물·새 조각으로 다시 넣는다(빈 수조로 오래 기다리지 않게). 시간만으로 정해진다.
function cycR(t) { const x = t - ST_R[stageIdx(t)].t0 - 0.6, P = DROP + (NR.tr ? NR.tr.T : 99) + 4; if (x < P) return { tau: x, rep: 0 }; const y = x - P, Q = P + 0.6; return { tau: (y % Q) - 0.6, rep: 1 + Math.floor(y / Q) }; }
const tauR = (t) => cycR(t).tau;
function buildFree() { sweep(); setGlow(0.7); bench(18, 15, -2); NR.tr = new Trough(0, NR.k, NR.a); NR.tg = [];
  NR.tg.push(tag("", () => (NR.tr.s > 0.01 && tauR(TL.t) > DROP + 0.3 ? NR.tr.pos.add(v3(0, NR.tr.burning(tauR(TL.t) - DROP) ? 2.0 : 1.0, 0)) : null), "val")); NR.lab = NR.tg[0];
  NR.tg.push(tag("", v3(0, YB + 0.35, -TD - 0.05), "big")); NR.name = NR.tg[1];
  NR.tg.push(tag("탁!", () => { const r = tauR(TL.t) - DROP - NR.tr.T; return NR.tr.popK && r > 0 && r < 0.9 ? NR.tr.pos.add(v3(0.4, 1.3, 0)) : null; }, "hot"));
  NR.tg.push(tag("새 물에 새 조각을 다시 넣는다", () => { const c = cycR(TL.t); return c.rep && c.tau < DROP + 0.8 ? v3(0, 1.5, 0) : null; }, "hot"));
  NR.gkey = ""; syncFree(); }
function applyR(i) { const p = ST_R[i].p; NR.k = p[0]; NR.a = p[1]; if (NR.tr) NR.tr.setMetal(NR.k, NR.a); syncFree(); }
function updFree(t, dt) {
  WT += dt; const tau = tauR(t); NR.tr.update(tau, null);
  if (!camTw) { const r0 = tau - DROP, c = CAM_R[0]; followCam(r0 > 0 && NR.tr.s > 0.004 ? V.Lerp(c, v3(NR.tr.pos.x, c.y, NR.tr.pos.z + c.z), 0.7) : c, dt); }
  const r = tau - DROP; NR.lab.el.textContent = NR.tr.burning(r) ? `${NR.k === "K" ? "보라색" : "노란"} 불꽃!` : r > 0 && r < NR.tr.T ? (NR.k === "Li" ? "천천히 거품" : "쉬익 — 돌아다닌다") : "";
}
function freeFacts(k, a) { const n = molOf(k, a), m = MET[k], T = m.T * (a / 3); return { n, V: h2mL(k, a), Q: n * -m.dH * 1000, pH: 14 + Math.log10(n / 0.5), T, burn: k === "K" || (k === "Na" && a >= 5) }; }
function syncFree() {
  if (NR.name) NR.name.el.innerHTML = `${MET[NR.k].n} <b>${NR.k}</b> · 한 변 ${NR.a} mm`;
  const p = $("panel"); if (!p) return;
  p.querySelectorAll("[data-mk]").forEach((b) => b.classList.toggle("on", b.dataset.mk === NR.k));
  p.querySelectorAll("[data-sz]").forEach((b) => b.classList.toggle("on", +b.dataset.sz === NR.a));
  const f = freeFacts(NR.k, NR.a), o = $("rOut"); if (!o) return;
  o.innerHTML = `조각 질량 <b>${(f.n * MET[NR.k].M * 1000).toFixed(1)} mg</b> (${(f.n * 1000).toFixed(2)} mmol) · 수소 <b>${f.V.toFixed(1)} mL</b> · 내는 열 <b>${Math.round(f.Q)} J</b><br>불꽃: <b>${f.burn ? (NR.k === "K" ? "보라색" : "노란색") : "없음"}</b> · 끝: <b>${NR.k === "Li" ? "조용히 사라진다" : f.burn ? "세게 튄다" : "작게 ‘탁’"}</b> · 물 500 mL의 pH 약 <b>${f.pH.toFixed(1)}</b>`;
  NR.gkey = "";
}
function graphFree(t) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  const a = NR.a, top = Math.max(...MK.map((k) => h2mL(k, a))), ym = Math.ceil(top / (a >= 5 ? 40 : a >= 3 ? 10 : 5)) * (a >= 5 ? 40 : a >= 3 ? 10 : 5);
  const L = 70, R = W - 20, T = 96, Bm = Hh - 62, ys = [0, ym / 2, ym].map((v) => [v, String(v)]);
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 36, 0, ym, [0, 10, 20, 30], ys, "넣은 뒤의 시간 (s)", null);
  for (const k of MK) {
    const Tk = MET[k].T * (a / 3), tot = h2mL(k, a), me = k === NR.k;
    g.setLineDash(me ? [] : [8, 7]); curve(g, (x) => tot * fracR(x, Tk), 0, 36, A.X, A.Y, GC[k], me ? 5 : 2.5, 240); g.setLineDash([]);
    g.fillStyle = GC[k]; g.font = `${me ? "bold " : ""}19px ${F}`; g.textAlign = "right"; g.fillText(`${k} ${tot.toFixed(1)} mL`, R, A.Y(tot) - 8); g.textAlign = "left";
  }
  const r = tauR(t) - DROP; if (r > 0) { const Tk = MET[NR.k].T * (a / 3), x = Math.min(36, r); g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(x), A.Y(h2mL(NR.k, a) * fracR(x, Tk)), 7, 0, 2 * Math.PI); g.fill(); }
  g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("발생한 수소의 부피 (mL)", 14, 30);
  g.font = `17px ${F}`; g.fillStyle = "#9fb0c4"; g.fillText(`한 변 ${a} mm 조각 · 굵은 선: 고른 금속`, 14, 58); g.fillText("리튬의 시간은 줄여서 그림", 14, 80);
}
function bindFree() {
  const p = $("panel");
  p.querySelectorAll("[data-mk]").forEach((b) => (b.onclick = () => { NR.k = b.dataset.mk; NR.tr.setMetal(NR.k, NR.a); TL.t = ST_R[stageIdx(TL.t)].t0 + 0.02; setPlay(true); syncFree(); }));
  p.querySelectorAll("[data-sz]").forEach((b) => (b.onclick = () => { NR.a = +b.dataset.sz; NR.tr.setMetal(NR.k, NR.a); TL.t = ST_R[stageIdx(TL.t)].t0 + 0.02; setPlay(true); syncFree(); }));
  syncFree();
}

// ═════════════════════════ ⑤ 안전하게 다루기 ═════════════════════════
const NS = {};
const SX = { jar: -7.2, cut: -1.6, size: 3.0, ppe: 7.6, eth: 12.2, fire: 16.6, oldK: 21.2 };
const ST_S = [
  { n: "석유 속에 보관", t0: 0, x: SX.jar, d: H`알칼리 금속은 공기 중의 산소·수증기와 반응하므로 <b>석유(등유)나 광유 속</b>에 담가 보관한다. 리튬은 석유보다도 가벼워(0.53 g/cm³) 떠오르므로 바셀린에 묻거나 아르곤 기체 속에 보관하기도 한다.` },
  { n: "핀셋으로 꺼내 칼로 자르기", t0: 9, x: SX.cut, d: H`<b>맨손으로 만지지 않는다</b> — 손의 땀(물기)과 반응해 강한 염기(NaOH, KOH)가 생겨 화상을 입는다. 핀셋으로 꺼내 여과지로 석유를 닦고, 타일 위에서 칼로 자른다. 자른 면은 은빛이다가 금방 흐려진다.` },
  { n: "쌀알만큼 작게", t0: 18, x: SX.size, d: H`물과의 반응에는 <b>쌀알 크기(한 변 약 3 mm) 이하</b>만 쓴다. 조각이 크면 열이 쌓여 수소에 불이 붙고 녹은 금속과 뜨거운 염기 용액이 튄다. 남은 큰 덩어리는 곧바로 석유병에 되돌려 넣는다.` },
  { n: "보안경과 가림막", t0: 26, x: SX.ppe, d: H`반드시 <b>보안경</b>을 쓰고, 수조와 학생 사이에 <b>투명 가림막</b>을 둔다. 수조는 넓고 물이 넉넉한 것을 쓰며, 얼굴을 수조 위로 내밀지 않는다. 반응이 끝날 때 ‘탁’ 튀는 것을 조심한다.` },
  { n: "남은 조각은 에탄올로", t0: 34, x: SX.eth, d: H`쓰고 남은 작은 조각은 물이나 쓰레기통에 버리지 않고 <b>에탄올</b>에 넣어 천천히 반응시켜 없앤다. 물보다 훨씬 느리게 수소를 낸다.<br>$2\text{Na} + 2\text{C}_2\text{H}_5\text{OH} \rightarrow 2\text{C}_2\text{H}_5\text{ONa} + \text{H}_2$` },
  { n: "불이 나면", t0: 43, x: SX.fire, d: H`알칼리 금속에 불이 붙으면 <b>물을 뿌리면 안 된다</b>(더 세게 반응해 수소가 나온다). 이산화 탄소 소화기도 안 된다 — 뜨거운 나트륨은 이산화 탄소와도 반응한다. <b>마른 모래</b>나 금속 화재용(D급) 소화기로 덮어 끈다.` },
  { n: "칼륨은 학교에서 쓰지 않는다", t0: 52, x: SX.oldK, d: H`칼륨은 물과의 반응이 너무 세고, 오래 보관하면 겉에 노란 <b>초과산화 칼륨</b>($\text{KO}_2$) 껍질이 생긴다. 이 껍질은 석유와 닿은 채 칼로 누르기만 해도 폭발할 수 있다. 그래서 많은 학교 안전 지침이 칼륨을 학생 실험에 쓰지 않도록 한다. 이 실험실에서 안전하게 보자.` }];
const camS = (i) => i === 1 ? [v3(SX.jar + 4.4, -1.4, -0.6), 11.0, -Math.PI / 2, 1.05] : [v3(ST_S[i].x, i === 2 ? -1.6 : -0.8, -0.6), [12, 7.5, 8, 10, 9.5, 10, 10][i], -Math.PI / 2 - 0.12, i === 2 ? 1.0 : 1.1];
const NAJ = SX.jar + 1.4;   // 나트륨 병(자르는 타일에 가까운 쪽)
// 단계마다 보이는 자리: 다른 자리의 소품은 치워 화면을 깔끔하게 한다
const S_SHOW = [["jarNa", "jarLi"], ["jarNa", "cut"], ["size"], ["ppe"], ["eth"], ["fire"], ["oldK"]];
function jar(x, liq, lidCol, info) {
  const g = glassMat(0.18), c = cyl(2.0, 2.8, v3(x, YBENCH + 1.4, 0), g, info, { tess: 48 }); c.alphaIndex = 4; noGlow(c);
  const l = cyl(1.9, 2.1, v3(x, YBENCH + 1.07, 0), liquidMat(liq, 0.35), null, { tess: 48 }); l.alphaIndex = 1; noGlow(l);
  const lid = cyl(2.1, 0.3, v3(x, YBENCH + 2.95, 0), solidMat(lidCol, { e: 0.1, s: 0.4 }), info); noGlow(lid);
  return { c, l, lid };
}
function buildSafe() {
  sweep(); setGlow(0.7); bench(60, 9); NS.tg = []; NS.grp = {}; NS.vis = -1;
  let m0 = scene.meshes.length; const grp = (name) => { NS.grp[name] = scene.meshes.slice(m0); m0 = scene.meshes.length; };
  const crust = (k) => solidMat(mixHex(MET[k].dull, "#000000", 0.35).toHexString(), { e: 0.05, s: 0.3, p: 30 });
  // ① 석유병 두 개
  const naC = crust("Na"), liC = crust("Li");
  jar(SX.jar - 1.4, "#e0b35a", "#5a3a22", INFO.oil);
  for (let j = 0; j < 4; j++) { const p = box(0.5, 0.35, 0.45, v3(SX.jar - 1.4 - 0.45 + 0.5 * (j % 3), YBENCH + 2.0, -0.25 + 0.4 * (j % 2)), liC, INFO.liFloat); p.rotation.y = 2 * j; noGlow(p); }
  grp("jarLi");
  jar(NAJ, "#e0b35a", "#5a3a22", INFO.oil);
  for (let j = 0; j < 5; j++) { const p = box(0.55, 0.45, 0.5, v3(NAJ - 0.5 + 0.5 * (j % 3), YBENCH + 0.3 + 0.45 * Math.floor(j / 3), -0.2 + 0.3 * (j % 2)), naC, INFO.stored); p.rotation.y = j; noGlow(p); }
  grp("jarNa");
  NS.tg.push(tag("나트륨: 석유 속에 가라앉아 있다", win(0, 9, () => v3(NAJ, YBENCH + 3.6, 0)), "val"));
  NS.tg.push(tag("리튬: 석유 위로 떠오른다", win(0, 9, () => v3(SX.jar - 1.4, YBENCH + 4.2, 0)), "val"));
  // ② 타일·칼·핀셋
  box(2.6, 0.12, 1.8, v3(SX.cut, YBENCH + 0.06, -0.4), solidMat("#e9edf2", { e: 0.12, s: 0.2 }), INFO.tile);
  NS.pc = box(1, 1, 1, v3(0, 0, 0), naC, INFO.piece); noGlow(NS.pc);
  NS.half = box(1, 1, 1, v3(0, 0, 0), naC, INFO.piece); noGlow(NS.half);
  NS.fm = solidMat(MET.Na.col, { e: 0.2, s: 1, p: 160 }); NS.face = B.MeshBuilder.CreatePlane("face", { size: 0.998 }, scene); NS.face.parent = NS.half; NS.face.position.z = -0.502; NS.face.material = NS.fm; NS.face.metadata = { info: INFO.fresh };
  NS.knife = box(1.5, 0.75, 0.04, v3(0, 0, 0), solidMat("#d5dce4", { e: 0.12, s: 1, p: 220 }), INFO.knife); noGlow(NS.knife);   // 칼날은 z 방향으로 자른다 → 뒤 조각의 자른 면이 카메라를 본다
  NS.kh = box(1.2, 0.25, 0.16, v3(0, 0, 0), solidMat("#2f2a26", { e: 0.08 }), INFO.knife); noGlow(NS.kh);
  const tm = solidMat("#c8ced6", { e: 0.15, s: 0.9 }); NS.tA = box(0.08, 0.08, 2.4, v3(0, 0, 0), tm, INFO.tongs); NS.tB = box(0.08, 0.08, 2.4, v3(0, 0, 0), tm, INFO.tongs); [NS.tA, NS.tB].forEach(noGlow);
  NS.tg.push(tag("맨손 ✕ → 핀셋", win(9.3, 12, () => NS.pc.position.add(v3(0, 1.0, 0))), "hot"));
  NS.tg.push(tag("자른 면: 은빛 → 흐려진다", win(13.3, 18, () => NS.half.position.add(v3(0, 0.75, -0.2))), "val"));
  grp("cut");
  // ③ 자와 조각
  const rl = box(5.0, 0.06, 0.7, v3(SX.size, YBENCH + 0.03, -0.9), solidMat("#e8d9a8", { e: 0.15, s: 0.2 }), INFO.ruler); noGlow(rl);
  const tk = emat("#3a3028");
  for (let mm = 0; mm <= 24; mm++) { const m = box(0.025, 0.02, mm % 5 ? 0.14 : 0.28, v3(SX.size - 2.4 + 0.2 * mm, YBENCH + 0.07, -1.25 + (mm % 5 ? 0.07 : 0.14)), tk, null); noGlow(m); }
  const pm = crust("Na"); [[2, -1.0], [3, 0.1], [5, 1.5]].forEach(([a, dx]) => { const s = 0.2 * a, p = box(s, s, s, v3(SX.size + dx, YBENCH + s / 2, 0), pm, INFO.piece); noGlow(p); NS.tg.push(tag(`${a} mm`, win(18, 26, () => v3(SX.size + dx, YBENCH + s + 0.3, 0)), "val")); });
  const rice = ball(1, v3(SX.size - 2.1, YBENCH + 0.13, 0), solidMat("#f3efe2", { e: 0.25, s: 0.3 }), INFO.rice); rice.scaling.set(1.0, 0.26, 0.42); rice.rotation.y = 0.3; noGlow(rice);
  NS.tg.push(tag("쌀알", win(18, 26, () => v3(SX.size - 2.1, YBENCH + 0.6, 0)), "val"));
  NS.tg.push(tag("이만큼 크면 물에 넣지 않는다 ✕", win(19.5, 26, () => v3(SX.size + 1.5, YBENCH + 1.85, 0)), "hot"));
  grp("size");
  // ④ 보안경·가림막
  const lens = solidMat("#7fd2ff", { e: 0.25, s: 1, p: 160, a: 0.5 }), frame = solidMat("#2b5b8f", { e: 0.12, s: 0.4 }), gx = SX.ppe - 1.6, gy = YBENCH + 0.48, gz = -1.3;
  [-0.52, 0.52].forEach((dx) => { const l = ball(1, v3(gx + dx, gy, gz), lens, INFO.goggles, 24); l.scaling.set(0.95, 0.72, 0.3); noGlow(l); const f = B.MeshBuilder.CreateTorus("gf", { diameter: 1.0, thickness: 0.1, tessellation: 40 }, scene); f.position.set(gx + dx, gy, gz); f.rotation.x = Math.PI / 2; f.scaling.set(0.98, 0.76, 1); f.material = frame; f.metadata = { info: INFO.goggles }; noGlow(f); });
  const strap = tube([v3(gx - 1.0, gy, gz), v3(gx - 1.15, gy, gz + 0.6), v3(gx - 0.6, gy, gz + 1.2), v3(gx + 0.6, gy, gz + 1.2), v3(gx + 1.15, gy, gz + 0.6), v3(gx + 1.0, gy, gz)], () => 0.07, frame, INFO.goggles, 10); noGlow(strap);
  const scr = box(3.4, 2.8, 0.06, v3(SX.ppe + 1.4, YBENCH + 1.4, -1.0), glassMat(0.2), INFO.screen); scr.alphaIndex = 4; noGlow(scr);
  [[-1.7, 0], [1.7, 0]].forEach(([dx]) => { const f = box(0.12, 2.8, 0.12, v3(SX.ppe + 1.4 + dx, YBENCH + 1.4, -1.0), solidMat("#5d6878", { e: 0.1 }), INFO.screen); noGlow(f); });
  const mini = box(2.6, 0.9, 1.4, v3(SX.ppe + 1.4, YBENCH + 0.45, 0.9), glassMat(0.15), INFO.trough); mini.alphaIndex = 4; noGlow(mini);
  const mw = box(2.5, 0.65, 1.3, v3(SX.ppe + 1.4, YBENCH + 0.34, 0.9), liquidMat(COL.water, 0.3), INFO.water); mw.alphaIndex = 1; noGlow(mw);
  NS.tg.push(tag("보안경", win(26, 34, () => v3(SX.ppe - 1.6, YBENCH + 1.3, -1.3)), "val"));
  NS.tg.push(tag("투명 가림막", win(26, 34, () => v3(SX.ppe + 1.4, YBENCH + 3.15, -1.0)), "val"));
  grp("ppe");
  // ⑤ 에탄올
  const bk = cyl(1.8, 2.4, v3(SX.eth, YBENCH + 1.2, 0), glassMat(0.18), INFO.ethanol, { tess: 48 }); bk.alphaIndex = 4; noGlow(bk);
  const et = cyl(1.7, 1.5, v3(SX.eth, YBENCH + 0.76, 0), liquidMat("#cfe4ff", 0.2), null, { tess: 48 }); et.alphaIndex = 1; noGlow(et);
  NS.ep = box(0.35, 0.35, 0.35, v3(SX.eth + 0.1, YBENCH + 0.2, 0.1), solidMat(MET.Na.col, { e: 0.15, s: 0.9 }), INFO.piece); noGlow(NS.ep);
  NS.eb = new Balls(40, bubbleMat(), null, 10); NS.eb.d.m.alphaIndex = 3; noGlow(NS.eb.d.m);
  NS.tg.push(tag("에탄올", win(34, 43, () => v3(SX.eth, YBENCH + 2.8, 0)), "val"));
  NS.tg.push(tag("천천히 수소", win(35, 43, () => v3(SX.eth + 1.4, YBENCH + 1.6, 0)), "val"));
  grp("eth");
  // ⑥ 불 끄기
  const tray = cyl(1.8, 0.16, v3(SX.fire - 0.8, YBENCH + 0.08, 0.2), solidMat("#7d858f", { e: 0.1, s: 0.8 }), INFO.tray); noGlow(tray);
  NS.sand = cyl(1.6, 1, v3(SX.fire - 0.8, YBENCH + 0.16, 0.2), solidMat("#c8a86a", { e: 0.15, s: 0.1 }), INFO.sand, { dt: 0.3 }); noGlow(NS.sand);
  NS.fire = new Cloud(260, true, 120); NS.grain = new Balls(70, solidMat("#d4b77a", { e: 0.2, s: 0.1 }), null, 6);
  const bucket = cyl(1.4, 1.2, v3(SX.fire + 1.0, YBENCH + 0.6, -1.4), solidMat("#8f979f", { e: 0.12, s: 0.7 }), INFO.sand, { db: 1.1 }); noGlow(bucket);
  const sandTop = cyl(1.3, 0.06, v3(SX.fire + 1.0, YBENCH + 1.15, -1.4), solidMat("#c8a86a", { e: 0.15, s: 0.1 }), INFO.sand); noGlow(sandTop);
  const ext = cyl(0.7, 2.2, v3(SX.fire + 2.4, YBENCH + 1.1, 1.0), solidMat("#d8342a", { e: 0.15, s: 0.8 }), INFO.co2); noGlow(ext);
  const noz = cyl(0.25, 0.4, v3(SX.fire + 2.4, YBENCH + 2.4, 1.0), solidMat("#222222", { e: 0.05 }), INFO.co2); noGlow(noz);
  const wb = cyl(0.7, 1.4, v3(SX.fire + 0.8, YBENCH + 0.7, 1.4), glassMat(0.3), INFO.waterBottle); noGlow(wb);
  const wbl = cyl(0.62, 1.0, v3(SX.fire + 0.8, YBENCH + 0.52, 1.4), liquidMat(COL.water, 0.4), INFO.waterBottle); noGlow(wbl);
  NS.tg.push(tag("물 ✕", win(43, 52, () => v3(SX.fire + 0.8, YBENCH + 1.75, 1.4)), "hot"));
  NS.tg.push(tag("이산화 탄소 소화기 ✕", win(43, 52, () => v3(SX.fire + 2.4, YBENCH + 3.0, 1.0)), "hot"));
  NS.tg.push(tag("마른 모래 ○", win(43, 52, () => v3(SX.fire + 1.0, YBENCH + 1.6, -1.4)), "val"));
  grp("fire");
  // ⑦ 오래된 칼륨
  jar(SX.oldK, "#e0b35a", "#5a3a22", INFO.oil);
  const kc = crust("K"), ko2 = solidMat("#e8b030", { e: 0.25, s: 0.3 });
  for (let j = 0; j < 4; j++) { const p = box(0.6, 0.5, 0.55, v3(SX.oldK - 0.45 + 0.55 * (j % 2), YBENCH + 0.32 + 0.5 * Math.floor(j / 2), -0.2 + 0.3 * j % 0.6), kc, INFO.oldK); p.rotation.y = 1.3 * j; noGlow(p);
    for (let q = 0; q < 6; q++) { const s = ball(0.16 + 0.12 * hsh(j, q), p.position.add(v3(0.32 * (hsh(j, q, 1) - 0.5) * 2, 0.24, 0.3 * (hsh(j, q, 2) - 0.5) * 2)), ko2, INFO.oldK, 8); s.scaling.y = 0.4; noGlow(s); } }
  NS.tg.push(tag("노란 껍질: $\\text{KO}_2$ — 자르면 폭발 위험", win(52, 62, () => v3(SX.oldK, YBENCH + 3.6, 0)), "hot"));
  grp("oldK");
}
function updSafe(t, dt) {
  WT += dt; const i = stageIdx(t), u = t - 9, top = YBENCH + 0.12;
  if (NS.vis !== i) { NS.vis = i; for (const nm in NS.grp) { const on = S_SHOW[i].includes(nm); NS.grp[nm].forEach((m) => m.setEnabled(on)); } }
  // ② 꺼내서 자르기
  const s0 = 0.75, jarTop = v3(NAJ, YBENCH + 3.4, 0), rest = v3(SX.cut + 0.3, top + s0 / 2, -0.4);
  let p, hold = false;
  if (u < 0) p = v3(NAJ, YBENCH + 0.5, 0);
  else if (u < 2.4) { const k = smooth(0, 2.4, u); p = k < 0.4 ? V.Lerp(v3(NAJ, YBENCH + 0.5, 0), jarTop, k / 0.4) : V.Lerp(jarTop, rest, (k - 0.4) / 0.6).add(v3(0, 1.4 * Math.sin(Math.PI * (k - 0.4) / 0.6), 0)); hold = true; }
  else p = rest;
  const cut = u - 2.6, sl = smooth(1.2, 1.9, cut);
  NS.pc.position.copyFrom(cut > 1.1 ? p.add(v3((s0 + 0.15) * sl, 0, -s0 / 4 - 0.12 * sl)) : p);
  const halfOn = cut > 1.1 && i <= 1; NS.half.setEnabled(halfOn); NS.pc.setEnabled(i <= 1);
  if (halfOn) { NS.pc.scaling.set(s0, s0, s0 / 2); NS.half.scaling.set(s0, s0, s0 / 2); NS.half.position.copyFrom(p.add(v3(0, 0, s0 / 4))); } else NS.pc.scaling.set(s0, s0, s0);
  NS.face.setEnabled(halfOn); const dull = 1 - Math.exp(-Math.max(0, cut - 1.1) / 2.5); setCol(NS.fm, mixHex(MET.Na.col, MET.Na.dull, dull * 0.92), 0.2 * (1 - dull) + 0.06);
  const kd = smooth(0.2, 1.0, cut) - smooth(1.3, 2.0, cut), kon = cut > 0 && cut < 2.4; NS.knife.setEnabled(kon); NS.kh.setEnabled(kon);
  if (kon) { NS.knife.position.set(p.x - 0.1, top + 0.375 + (s0 + 0.1) * (1 - kd), p.z); NS.kh.position.set(p.x + 1.25, NS.knife.position.y + 0.2, p.z); }
  const ton = hold; NS.tA.setEnabled(ton); NS.tB.setEnabled(ton);
  if (ton) { NS.tA.position.copyFrom(p.add(v3(-0.42, 0.05, -1.2))); NS.tB.position.copyFrom(p.add(v3(0.42, 0.05, -1.2))); NS.tA.rotation.y = 0.18; NS.tB.rotation.y = -0.18; }
  // ⑤ 에탄올 거품
  for (let k = 0; k < 40; k++) { const L = 2.6, ph = WT + (k * L) / 40, cyc = Math.floor(ph / L), a = ph - cyc * L; if (i < 4 || i > 4 || hsh(k, cyc) > 0.45) { NS.eb.hide(k); continue; } const an = 2 * Math.PI * hsh(k, cyc, 1); NS.eb.put(k, v3(SX.eth + 0.1 + 0.25 * Math.cos(an) + 0.05 * Math.sin(a * 5), YBENCH + 0.35 + a * 0.6, 0.1 + 0.25 * Math.sin(an)), 0.04 + 0.03 * hsh(k, cyc, 2)); }
  NS.eb.flush();
  // ⑥ 불과 모래
  const v = t - 43, burn = i === 5 ? 1 - smooth(3.4, 5.2, v) : 0, pour = i === 5 ? smooth(2.2, 5.0, v) : 0, fc = [1, 0.72, 0.2];
  for (let k = 0; k < 260; k++) {
    const L = 0.6, ph = WT + (k * L) / 260, cyc = Math.floor(ph / L), a = ph - cyc * L, x = a / L, an = 2 * Math.PI * hsh(k, cyc), w = 0.55 * (1 - x) * hsh(k, cyc, 1);
    if (burn <= 0.01) { NS.fire.hide(k); continue; }
    NS.fire.set(k, SX.fire - 0.8 + Math.cos(an) * w * 1.3, YBENCH + 0.3 + 1.0 * x * burn, 0.2 + Math.sin(an) * w, x < 0.15 ? [1, 0.95, 0.8] : fc, 0.45 * (1 - x) * burn, 0.5 * (1 - 0.4 * x));
  }
  NS.fire.flush();
  for (let k = 0; k < 70; k++) { const L = 0.7, ph = v + (k * L) / 70, a = ph % L; if (i !== 5 || v < 2.2 || v > 5.4) { NS.grain.hide(k); continue; } NS.grain.put(k, v3(SX.fire - 0.8 + 0.5 * (hsh(k, 1) - 0.5), YBENCH + 2.6 - 3.6 * a, 0.2 + 0.5 * (hsh(k, 2) - 0.5)), 0.05); }
  NS.grain.flush();
  const sh = i === 5 ? 0.02 + 0.6 * pour : i > 5 ? 0.62 : 0.02; NS.sand.scaling.y = sh; NS.sand.position.y = YBENCH + 0.16 + sh / 2;
}

// ═════════════════════════ 설명(누른 것) ═════════════════════════
const INFO = {
  trough: H`<b>유리 수조</b> — 물을 넉넉히 담는다. 물에는 페놀프탈레인 용액을 몇 방울 떨어뜨려 두었다.`,
  water: H`<b>물 + 페놀프탈레인</b> — 처음에는 무색이다. 금속이 반응해 $\text{OH}^-$ 이 생기면 염기성이 되어 분홍색으로 변한다.`,
  tile: H`<b>흰 타일</b> — 금속을 자르는 받침. 물기가 없어야 한다.`,
  piece: H`<b>알칼리 금속 조각</b> — 석유 속에 있던 겉은 산화물·수산화물 막으로 흐려져 있다. 칼로 쉽게 잘릴 만큼 무르다.`,
  fresh: H`<b>자른 면</b> — 막 자른 면은 은빛 금속 광택이 난다. 공기 중의 산소와 반응해 금방 흐려진다: $4\text{Na} + \text{O}_2 \rightarrow 2\text{Na}_2\text{O}$`,
  melt: H`<b>녹은 금속 공</b> — 반응열로 녹아 표면 장력 때문에 공 모양이 된다. 나트륨은 98 °C, 칼륨은 64 °C에서 녹는다.`,
  knife: H`<b>칼</b> — 알칼리 금속은 무척 물러서 칼로 버터처럼 잘린다.`,
  bench: H`<b>실험대</b>`,
  electron: H`<b>전자</b> — 노란 전자가 원자가 전자(가장 바깥 껍질의 전자)이다.`,
  nucleus: H`<b>원자핵</b> — 양성자 수만큼 (+) 전하를 띤다. Li +3, Na +11, K +19.`,
  ie: H`<b>이온화 에너지 기둥</b> — 높이가 첫째 이온화 에너지에 비례한다. Li 520, Na 496, K 419 kJ/mol.`,
  naAtom: H`<b>나트륨 원자 / 이온</b> — 회색은 금속 속의 나트륨 원자, 연보라색은 전자를 잃고 물에 녹아 들어간 $\text{Na}^+$ 이다.`,
  h2o: H`<b>물 분자 / 수산화 이온</b> — 빨간 공은 물 분자의 산소. 분홍 공은 전자를 받아 H를 내놓고 남은 $\text{OH}^-$ 의 산소이다.`,
  hAtom: H`<b>수소</b> — 물 분자의 H. 둘이 짝을 지으면 수소 분자($\text{H}_2$)가 되어 거품으로 빠져나간다.`,
  bar_mp: H`<b>녹는점</b> — Li 180.5 °C, Na 97.8 °C, K 63.5 °C. 녹는점이 낮을수록 반응열로 쉽게 녹아 물과 닿는 면이 넓어진다.`,
  bar_ie: H`<b>첫째 이온화 에너지</b> — 작을수록 전자를 쉽게 내놓는다.`,
  bar_dH: H`<b>반응열</b> — 금속 1 mol이 물과 반응할 때 내는 열. Li 223, Na 184, K 197 kJ (25 °C, 묽은 수용액이 될 때).`,
  burner: H`<b>가스버너</b> — 공기 구멍을 열면 거의 색이 없는 뜨거운 파란 불꽃이 된다.`,
  air: H`<b>공기 조절 고리</b> — 돌려서 공기 구멍을 열고 닫는다.`,
  dish: H`<b>시계 접시</b> — 시료(금속의 염화물 가루)를 담는다.`,
  salt: H`<b>염화물 가루</b> — 흰 가루라 눈으로는 구별되지 않지만 불꽃에 넣으면 색이 다르다.`,
  wire: H`<b>니크롬선(백금선)</b> — 끝의 고리에 시료를 묻혀 겉불꽃에 넣는다. 쓰기 전과 쓴 뒤에는 묽은 염산에 씻고 불꽃에 달군다.`,
  cobalt: H`<b>코발트 유리</b> — 푸른 유리. 나트륨의 노란빛을 흡수해 칼륨의 보라색을 볼 수 있게 한다.`,
  oil: H`<b>석유(등유)병</b> — 알칼리 금속을 공기와 물기로부터 막아 보관한다.`,
  stored: H`<b>석유 속 나트륨</b> — 나트륨(0.97 g/cm³)은 석유(약 0.8 g/cm³)보다 무거워 가라앉는다.`,
  liFloat: H`<b>석유 위의 리튬</b> — 리튬(0.53 g/cm³)은 석유보다 가벼워 떠오른다. 그래서 바셀린에 묻거나 아르곤 속에 보관하기도 한다.`,
  tongs: H`<b>핀셋</b> — 알칼리 금속은 손으로 만지지 않는다.`,
  ruler: H`<b>자</b> — 한 칸이 1 mm. 실험에는 한 변 3 mm 정도의 작은 조각만 쓴다.`,
  rice: H`<b>쌀알</b> — 크기를 견주어 보기 위한 것. 길이 약 5 mm.`,
  goggles: H`<b>보안경</b> — 튀는 금속과 염기 용액으로부터 눈을 지킨다.`,
  screen: H`<b>투명 가림막</b> — 수조와 사람 사이를 막는다.`,
  ethanol: H`<b>에탄올</b> — 남은 나트륨 조각을 천천히 반응시켜 없앤다.`,
  tray: H`<b>금속 쟁반</b> — 불붙은 금속.`,
  sand: H`<b>마른 모래</b> — 덮어서 공기를 막아 불을 끈다. 물기가 없어야 한다.`,
  co2: H`<b>이산화 탄소 소화기</b> — 알칼리 금속 화재에는 쓰면 안 된다. 뜨거운 나트륨은 이산화 탄소를 환원하며 계속 탄다.`,
  waterBottle: H`<b>물</b> — 알칼리 금속 화재에 물을 뿌리면 수소가 나와 더 위험해진다.`,
  oldK: H`<b>오래된 칼륨</b> — 겉의 노란 물질은 초과산화 칼륨($\text{KO}_2$). 유기물(석유)과 닿은 채 압력을 받으면 폭발할 수 있다.`,
};

// ═════════════════════════ 탭 ═════════════════════════
const fact = (q, a) => `<details class="fact"><summary>${q}</summary><p>${a}</p></details>`;
const eqCard = (title, list) => `<section class="card"><h3>${title}</h3>${list.map(([e, d]) => `<div class="eq">$$${e}$$${d ? `<small>${d}</small>` : ""}</div>`).join("")}</section>`;
const graphCard = `<section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>`;
const metalLg = () => lg(MK.map((k) => [GC[k], `${MET[k].n} ${k}`]));
const TABS = {
  water: { name: "① 물에 넣어 보기", unit: "s", build: buildWater, update: updWater, dur: 60, stages: ST_W, cam: CAM_W[0], onStage: (i) => camFit(CAM_W[i], 1300, i === 4 ? 1.15 : 0.85), graph: graphWater,
    ui: (t, i) => hlRows("wtab", i, (s) => s),
    meter: (t) => { const i = stageIdx(t); if (i === 0) return ["조각 크기", "한 변 3 mm"]; if (i === 4) return ["발생한 수소 (mL)", MK.map((k) => `${k} ${h2Now(k, t).toFixed(1)}`).join(" · ")]; const k = MK[i - 1]; return [`${MET[k].n}에서 나온 수소`, `${h2Now(k, t).toFixed(1)} mL`]; },
    panel: () => `<section class="card"><h2>알칼리 금속과 물</h2>
      <p>1족의 리튬, 나트륨, 칼륨 조각을 <b>페놀프탈레인</b>을 떨어뜨린 물에 넣는다. 세 금속 모두 물과 반응해 <b>수소 기체</b>와 <b>염기성 수산화물</b>을 만든다. 학교에서 하기 어려운 칼륨까지 안전하게 비교해 보자. (조각과 거품은 크게 그렸다.)</p>${metalLg()}</section>
      ${graphCard}${stagesCard()}
      <section class="card"><h3>세 금속의 관찰</h3><table class="cmp" id="wtab"><tr><th></th><th>리튬</th><th>나트륨</th><th>칼륨</th></tr>
        <tr data-s="0"><td>자른 면</td><td>천천히 흐려짐</td><td>금방 흐려짐</td><td>가장 빨리 흐려짐</td></tr>
        <tr data-s="1"><td>물에서</td><td>뜬다</td><td>뜬다</td><td>뜬다</td></tr>
        <tr data-s="2"><td>녹는가</td><td>녹지 않는다</td><td>녹아 공이 된다</td><td>곧바로 녹는다</td></tr>
        <tr data-s="3"><td>불꽃</td><td>없다</td><td>작은 조각은 대개 없다(크면 노란색)</td><td>보라색</td></tr>
        <tr data-s="4"><td>반응의 세기</td><td>약하다</td><td>세다</td><td>가장 세다</td></tr></table></section>
      ${eqCard("식", [[H`2\text{M} + 2\text{H}_2\text{O} \rightarrow 2\text{MOH} + \text{H}_2`, "M = Li, Na, K. 금속 2 mol에서 수소 1 mol이 나온다"], [H`\text{MOH} \rightarrow \text{M}^+ + \text{OH}^-`, "생긴 수산화물은 물에 녹아 염기성을 띤다 → 페놀프탈레인이 붉어진다"], [H`n_{\text{Li}} = \frac{0.534 \times 0.027}{6.94} = 2.08\ \text{mmol} \;\Rightarrow\; V_{\text{H}_2} = 1.04 \times 24.5 \approx 25\ \text{mL}`, "한 변 3 mm(0.027 cm³) 리튬 조각이 내는 수소 (25 °C, 1기압)"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("데이비의 춤 (1807)", "영국의 험프리 데이비는 살짝 축축하게 한 수산화 칼륨 덩어리에 강한 전기를 흘려 처음으로 칼륨을 얻었다. 작은 금속 알갱이가 껍질을 뚫고 나와 불꽃을 내며 타오르자, 그는 기뻐서 방 안을 춤추며 돌아다녔다고 한다. 며칠 뒤 같은 방법으로 나트륨도 얻었다.")}
        ${fact("‘알칼리’라는 이름", "아랍어 al-qily(식물을 태운 재)에서 왔다. 재를 물에 우려낸 잿물은 탄산 칼륨이 녹아 있어 미끈거리는 염기성 용액이다. 이 금속들의 수산화물이 강한 염기(알칼리)여서 알칼리 금속이라 부른다.")}
        ${fact("나트륨이 터지는 진짜 까닭 (2015)", "오랫동안 반응열로 수소에 불이 붙어 터진다고 여겼다. 2015년 메이슨 등은 초고속 카메라로 나트륨–칼륨 합금 방울이 물에 닿는 순간을 찍었다. 금속이 아주 짧은 시간에 전자를 물로 내보내 (+) 전하를 띠게 되고, 같은 전하끼리 밀어내 금속 표면이 가시처럼 터져 나갔다(쿨롱 폭발). 그 덕에 새 금속 면이 계속 드러나 반응이 폭발적으로 빨라진다.")}
        ${fact("칼륨이 나트륨보다 가볍다", "칼륨 원자는 나트륨보다 무겁지만(39.1 대 23.0) 훨씬 커서, 같은 부피에 든 원자 수가 적다. 그래서 밀도는 칼륨(0.86 g/cm³)이 나트륨(0.97 g/cm³)보다 작다. 세 금속 모두 물에 뜬다.")}
        ${fact("루비듐과 세슘은?", "주기율표에서 더 아래의 루비듐과 세슘은 물에 닿자마자 폭발한다. 세슘은 −116 °C의 얼음과도 반응한다고 알려져 있다. 영상으로만 보아야 하는 실험이다.")}
      </section>${selCard}` },
  atom: { name: "② 원자에서 보는 까닭", unit: "s", build: buildAtom, update: updAtom, dur: 68, stages: ST_A, cam: CAM_A.atoms, onStage: (i) => camFit(CAM_A[ST_A[i].k], 1300, ST_A[i].k === "micro" ? 0.85 : 1.3), graph: graphAtom,
    ui: (t, i) => hlRows("atab", i, (s) => s),
    panel: () => `<section class="card"><h2>원자에서 보는 까닭</h2>
      <p>세 금속의 성질이 비슷한 것은 원자가 전자가 1개씩이기 때문이고, 아래로 갈수록 반응성이 커지는 것은 원자가 전자를 더 쉽게 잃기 때문이다. 원자 → 이온 → 물과의 반응 순서로 보자.</p>${lg([["#ff7a52", "원자핵"], ["#5fd0ff", "안쪽 전자"], [COL.e, "원자가 전자"], ["#c9a3ff", "Na⁺"], [COL.o, "O (물)"], [COL.oh, "O (OH⁻)"]])}</section>
      ${graphCard}${stagesCard()}
      <section class="card"><h3>세 원소</h3><table class="cmp" id="atab"><tr><th></th><th>Li</th><th>Na</th><th>K</th></tr>
        <tr data-s="0"><td>전자 배치</td><td>2, 1</td><td>2, 8, 1</td><td>2, 8, 8, 1</td></tr>
        <tr data-s="1"><td>원자 반지름</td><td>152 pm</td><td>186 pm</td><td>227 pm</td></tr>
        <tr data-s="2"><td>이온화 에너지</td><td>520</td><td>496</td><td>419 kJ/mol</td></tr>
        <tr data-s="3"><td>이온 반지름</td><td>76 pm</td><td>102 pm</td><td>138 pm</td></tr>
        <tr data-s="6"><td>녹는점</td><td>180.5 °C</td><td>97.8 °C</td><td>63.5 °C</td></tr>
        <tr data-s="6"><td>밀도</td><td>0.534</td><td>0.968</td><td>0.862 g/cm³</td></tr></table></section>
      ${eqCard("식", [[H`\text{Na}(g) \rightarrow \text{Na}^+(g) + e^- \qquad E = 496\ \text{kJ/mol}`, "첫째 이온화 에너지"], [H`2\text{Na} + 2\text{H}_2\text{O} \rightarrow 2\text{Na}^+ + 2\text{OH}^- + \text{H}_2`, "산화: Na → Na⁺ + e⁻ / 환원: 2H₂O + 2e⁻ → H₂ + 2OH⁻"], [H`\text{pH} = 14 + \log[\text{OH}^-]`, "25 °C. [OH⁻] = 0.002 M이면 pH ≈ 11.3"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("산화와 환원", "물과의 반응에서 금속은 전자를 잃으므로 산화되고, 물의 수소는 전자를 얻어 수소 기체가 되므로 환원된다. 알칼리 금속은 전자를 매우 잘 내놓는 강한 환원제이다.")}
        ${fact("세슘은 손 위에서 녹는다?", "세슘의 녹는점은 28.5 °C로 체온보다 낮다. 그러나 공기 중에서 저절로 불이 붙고 물기와 폭발적으로 반응하므로 절대 손에 올릴 수 없다. 앰플(유리관)에 아르곤과 함께 밀봉해 보관한다.")}
        ${fact("이온화 에너지만으로는 부족하다", "물속에서 실제로 전자를 잃는 쉬움(표준 환원 전위)은 리튬이 오히려 가장 크다(−3.04 V). 작은 Li⁺ 이 물 분자에 강하게 둘러싸이며(수화) 큰 에너지를 내기 때문이다. 그런데도 리튬이 느린 것은 반응의 빠르기가 녹는점, 표면 상태 같은 다른 요인에 크게 좌우되기 때문이다.")}
      </section>${selCard}` },
  flame: { name: "③ 불꽃 반응", unit: "s", build: buildFlame, update: updFlame, dur: 52, stages: ST_F, cam: CAM_F[0], onStage: (i) => camFit(CAM_F[i], 1200), graph: graphFlame,
    ui: (t, i) => hlRows("ftab", i, (s) => s),
    meter: (t) => { const i = stageIdx(t), s = ST_F[i].s, k = flameState(t).k; return ["불꽃의 색", !s || k < 0.5 ? "거의 없음(파랑)" : s === "KNa" ? (t - ST_F[i].t0 > 4.2 ? "보라색 (유리를 통해)" : "노란색 (Na에 가려짐)") : MET[s].flameN]; },
    panel: () => `<section class="card"><h2>불꽃 반응</h2>
      <p>금속 원소가 들어 있는 물질을 불꽃에 넣으면 원소마다 정해진 색의 빛을 낸다. 아주 적은 양으로도 원소를 알아낼 수 있다. 알칼리 금속을 물에 넣지 않고도 안전하게 구별하는 방법이다.</p>${lg([[GC.Li, "리튬: 빨간색"], [GC.Na, "나트륨: 노란색"], [GC.K, "칼륨: 보라색"]])}</section>
      ${graphCard}${stagesCard()}
      <section class="card"><h3>알칼리 금속의 불꽃색</h3><table class="cmp" id="ftab"><tr><th></th><th>불꽃색</th><th>주된 빛의 파장</th></tr>
        <tr data-s="1"><td>리튬</td><td>빨간색</td><td>670.8 nm</td></tr>
        <tr data-s="2"><td>나트륨</td><td>노란색</td><td>589.0, 589.6 nm</td></tr>
        <tr data-s="3"><td>칼륨</td><td>보라색</td><td>766.5, 769.9 nm · 404 nm</td></tr>
        <tr data-s="0"><td>(참고) 구리</td><td>청록색</td><td></td></tr>
        <tr data-s="0"><td>(참고) 칼슘 · 스트론튬</td><td>주황색 · 빨간색</td><td></td></tr></table></section>
      ${eqCard("식", [[H`E = h\nu = \frac{hc}{\lambda}`, "전자가 높은 준위에서 낮은 준위로 내려오며 내는 빛의 에너지"], [H`\lambda = \frac{1240\ \text{eV}\cdot\text{nm}}{2.10\ \text{eV}} \approx 589\ \text{nm}`, "나트륨의 3p → 3s"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("불꽃으로 찾은 새 원소 (1860–1861)", "분젠과 키르히호프는 분광기로 광천수의 불꽃을 보다가 처음 보는 푸른 선 두 개를 찾아 새 원소를 세슘(라틴어 caesius, 하늘색)이라 했다. 이듬해에는 짙은 빨간 선으로 루비듐(rubidus, 짙은 빨강)을 찾았다.")}
        ${fact("주황빛 가로등", "예전 터널과 도로의 주황빛 가로등은 나트륨 등이다. 나트륨 증기가 589 nm 빛을 내며, 같은 전기로 아주 밝게 빛나지만 색을 구별하기 어렵다.")}
        ${fact("불꽃놀이의 색", "불꽃놀이 화약에는 금속 화합물을 섞는다. 스트론튬·리튬은 빨강, 나트륨은 노랑, 바륨은 초록, 구리는 파랑 계열의 색을 낸다.")}
      </section>${selCard}` },
  free: { name: "④ 직접 해 보기", unit: "s", build: buildFree, update: updFree, dur: 160, stages: ST_R, cam: CAM_R, onStage: (i) => { applyR(i); camFit(CAM_R, 1000); }, graph: (t) => graphFree(t), bind: bindFree,
    ui: (t, i) => hlRows("rtab", i, (s) => s),
    meter: (t) => { const r = tauR(t) - DROP; return ["발생한 수소", `${(h2mL(NR.k, NR.a) * fracR(r, NR.tr ? NR.tr.T : 1)).toFixed(1)} mL`]; },
    panel: () => `<section class="card"><h2>직접 해 보기</h2>
      <p>금속과 조각의 크기를 골라 물에 넣어 보자. 버튼을 누르면 새 조각으로 다시 시작한다.</p>
      <div class="man"><span style="min-width:44px">금속</span>${MK.map((k) => `<button type="button" data-mk="${k}">${MET[k].n} ${k}</button>`).join("")}</div>
      <div class="man"><span style="min-width:44px">크기</span>${SIZES.map((a) => `<button type="button" data-sz="${a}">한 변 ${a} mm</button>`).join("")}</div>
      <p id="rOut" class="out"></p>${metalLg()}</section>
      ${graphCard}${stagesCard()}
      ${eqCard("식", [[H`n = \frac{\rho\, a^3}{M}, \qquad V_{\text{H}_2} = \frac{n}{2}\times 24.5\ \text{L/mol}`, "a: 조각 한 변(cm), ρ: 밀도, M: 몰 질량"], [H`Q = n \times |\Delta H|`, "내는 열: 리튬 223, 나트륨 184, 칼륨 197 kJ/mol"]])}
      <section class="card"><h3>모형에 대해</h3><p style="font-size:13px">조각이 바깥부터 고르게 줄어든다고 보고, 반응이 끝나는 시간은 조각의 크기에 비례하게 했다(나트륨·칼륨은 실제와 비슷하게, 리튬은 실제보다 짧게). 불꽃이 붙는 조건은 대략적인 경향이다 — 실제로는 물의 온도, 조각의 모양, 수조 벽에 걸리는지 등에 따라 달라진다.</p></section>
      <section class="card"><h3>관련된 사실</h3>
        ${fact("수소가 많은데 왜 리튬이 안전할까?", "리튬은 같은 부피에서 수소를 가장 많이 내지만, 천천히 내놓아 수소가 쌓이지 않고 곧 공기 중으로 흩어진다. 불이 붙으려면 온도와 수소의 농도가 함께 맞아야 한다.")}
        ${fact("조각이 수조 벽에 걸리면", "나트륨 조각이 돌아다니지 못하고 한 곳에 머물면 열이 쌓여 불이 붙기 쉽다. 여과지 위에 올려 물에 띄우면 작은 나트륨도 노란 불꽃을 낸다.")}
      </section>${selCard}` },
  safe: { name: "⑤ 안전하게 다루기", unit: "s", build: buildSafe, update: updSafe, dur: 62, stages: ST_S, cam: camS(0), onStage: (i) => camFit(camS(i), 1300),
    ui: (t, i) => hlRows("stab", i, (s) => s),
    panel: () => `<section class="card"><h2>안전하게 다루기</h2>
      <p>알칼리 금속은 물·공기와 세게 반응하고, 반응하면 강한 염기와 불붙기 쉬운 수소가 생긴다. 학교 실험실에서 다루기 까다로운 까닭과 안전 수칙을 정리해 보자.</p></section>
      ${stagesCard()}
      <section class="card"><h3>안전 수칙</h3><table class="cmp" id="stab"><tr><th>할 것</th><th>하지 말 것</th></tr>
        <tr data-s="0"><td>석유 속에 보관</td><td>공기 중에 두기</td></tr>
        <tr data-s="1"><td>핀셋, 칼, 흰 타일</td><td>맨손으로 만지기</td></tr>
        <tr data-s="2"><td>쌀알 크기(3 mm) 이하</td><td>큰 덩어리를 물에 넣기</td></tr>
        <tr data-s="3"><td>보안경, 투명 가림막</td><td>수조 위로 얼굴 내밀기</td></tr>
        <tr data-s="4"><td>남은 조각은 에탄올로</td><td>개수대·쓰레기통에 버리기</td></tr>
        <tr data-s="5"><td>마른 모래, D급 소화기</td><td>물, 이산화 탄소 소화기</td></tr>
        <tr data-s="6"><td>오래된 칼륨은 전문가에게</td><td>노란 껍질이 생긴 칼륨 자르기</td></tr></table></section>
      ${eqCard("식", [[H`2\text{Na} + 2\text{C}_2\text{H}_5\text{OH} \rightarrow 2\text{C}_2\text{H}_5\text{ONa} + \text{H}_2`, "에탄올과는 물보다 천천히 반응한다"], [H`4\text{Na} + 3\text{CO}_2 \rightarrow 2\text{Na}_2\text{CO}_3 + \text{C}`, "뜨거운 나트륨은 이산화 탄소와도 반응한다"], [H`\text{K} + \text{O}_2 \rightarrow \text{KO}_2`, "칼륨은 공기 중에서 초과산화 칼륨을 만든다"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("리튬 전지 화재", "휴대 전화와 전기차의 리튬 이온 전지는 리튬 금속이 아니라 리튬 이온을 쓴다. 그래도 전지가 손상되면 열이 쌓여 불이 날 수 있고, 한번 붙으면 끄기 어렵다. 전지 화재에는 많은 물로 식히는 방법을 쓰는데, 리튬 ‘금속’ 화재와는 다르다.")}
        ${fact("나트륨은 원자로의 냉각재", "나트륨은 녹는점이 낮고(98 °C) 열을 잘 전해서, 고속 증식로 같은 원자로에서 액체 상태로 냉각재로 쓴다. 물과 만나면 위험하므로 배관 관리가 매우 엄격하다.")}
      </section>${selCard}` },
};
