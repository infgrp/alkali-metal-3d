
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
