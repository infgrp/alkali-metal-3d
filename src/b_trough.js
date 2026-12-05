
// ═════════════════════════ 수조: 조각 하나가 물과 반응하는 모습 (①, ④가 함께 쓴다) ═════════════════════════
// 시간 τ(조각을 집어 든 뒤의 시간)만으로 모든 모습을 정하므로, 시간 막대를 어디로 옮겨도 같은 장면이 나온다.
const TW = 3.0, TD = 2.0, YB = -2.4, YTOP = 0.7, YBENCH = -2.46, ZTILE = -3.5;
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
    this.cx = cx; this.o = o; const objs = (this.objs = []), push = (m) => { objs.push(m); return m; };
    const gm = glassMat(0.12), th = 0.08, hh = YTOP - YB, yc = (YTOP + YB) / 2;
    [[0, yc, -TD - th / 2, 2 * TW + 2 * th, hh, th], [0, yc, TD + th / 2, 2 * TW + 2 * th, hh, th], [-TW - th / 2, yc, 0, th, hh, 2 * TD], [TW + th / 2, yc, 0, th, hh, 2 * TD], [0, YB - th / 2, 0, 2 * TW + 2 * th, th, 2 * TD + 2 * th]]
      .forEach(([x, y, z, w, h, d], j) => { const m = push(box(w, h, d, v3(cx + x, y, z), gm, j === 4 ? INFO.trough : null)); m.alphaIndex = 4; noGlow(m); });
    this.wm = liquidMat(COL.water, 0.22);
    this.water = push(box(2 * TW - 0.02, -YB - 0.02, 2 * TD - 0.02, v3(cx, YB / 2 - 0.01, 0), this.wm, INFO.water)); this.water.alphaIndex = 1; noGlow(this.water);
    this.tile = push(box(1.9, 0.12, 1.3, v3(cx, YBENCH + 0.06, ZTILE), solidMat("#e9edf2", { e: 0.12, s: 0.2 }), INFO.tile)); noGlow(this.tile);
    // 조각: 겉(흐린 막) 상자 + 자른 면 + 녹은 공
    this.crust = solidMat("#888888", { e: 0.08, s: 0.3, p: 30 }); this.fresh = solidMat("#ffffff", { e: 0.2, s: 1, p: 160 }); this.shiny = solidMat("#ffffff", { e: 0.16, s: 1, p: 180 });
    this.pc = push(box(1, 1, 1, v3(cx, 0, 0), this.crust, INFO.piece)); noGlow(this.pc);
    this.face = push(B.MeshBuilder.CreatePlane("face", { size: 0.998 }, scene)); this.face.parent = this.pc; this.face.position.x = -0.502; this.face.rotation.y = Math.PI / 2; this.face.material = this.fresh; this.face.metadata = { info: INFO.fresh }; noGlow(this.face);
    this.other = push(box(1, 1, 1, v3(cx, 0, 0), this.crust, INFO.piece)); noGlow(this.other);
    this.ball = push(ball(1, v3(cx, 0, 0), this.shiny, INFO.melt, 32)); noGlow(this.ball);
    this.knife = push(box(0.05, 1.3, 2.2, v3(cx, 0, ZTILE), solidMat("#cfd6de", { e: 0.15, s: 1, p: 200 }), INFO.knife)); noGlow(this.knife);
    this.flash = push(ball(1, v3(cx, 0, 0), emat("#fff1c4", 0.8), null, 20));
    this.bub = new Balls(90, bubbleMat(), null, 10); this.bub.d.m.alphaIndex = 3; noGlow(this.bub.d.m); push(this.bub);
    this.fire = new Cloud(420, true, 120); this.fire.m.alphaIndex = 5; push(this.fire);
    this.plume = new Cloud(360, false, 170); this.plume.m.alphaIndex = 2; push(this.plume);
    this.setMetal(k, a);
  }
  setMetal(k, a) {
    this.k = k; this.m = MET[k]; this.a = a; this.T = this.m.T * (a / 3); this.s0 = 0.2 * a;
    this.burnAt = k === "K" ? 0.15 : k === "Na" && a >= 5 ? 1.5 : Infinity;
    this.popK = k === "K" ? 1 : k === "Na" ? (a >= 5 ? 0.9 : 0.45) : 0;
    this.nrel = molOf(k, a) / molOf("Li", 3);
    setCol(this.crust, mixHex(this.m.dull, "#000000", 0.12), 0.08); setCol(this.shiny, this.m.col, 0.16);
    this.flame = FLAME_MIX[k];
  }
  burning(r) { return r >= this.burnAt && r < this.T; }
  // 반응 시간 r에서 조각의 가운데·크기
  sizeAt(r) { return r >= this.T ? 0 : this.s0 * (1 - Math.max(0, r) / this.T); }
  posAt(r) {
    const s = this.sizeAt(r), m = meltOf(this.k, r), tr = trajOf(this.k, r);
    const yBox = s * (0.5 - this.m.rho), yBall = 0.12 * 1.24 * s;
    return v3(this.cx + tr[0], lerp(yBox, yBall, m), tr[1]);
  }
  // tau: 집어 든 뒤의 시간(음수면 아직 타일 위), cut: 자르기 시작 뒤의 시간(null이면 자르는 장면 없이 이미 잘린 조각)
  update(tau, cut) {
    const k = this.k, s0 = this.s0, r = tau - DROP, top = YBENCH + 0.12;
    const showCut = cut !== null && cut !== undefined, slide = showCut ? smooth(1.6, 2.4, cut) : 1;
    const rest = v3(this.cx + s0 / 2 + 0.12 * slide, top + s0 / 2, ZTILE);
    // ── 남은 반쪽과 칼(자르기 장면)
    this.other.setEnabled(showCut);
    if (showCut) { this.other.scaling.set(s0, s0, s0); this.other.position.set(this.cx - s0 / 2 - 0.25 * slide, top + s0 / 2, ZTILE); }
    this.knife.setEnabled(showCut && cut > 0.3 && cut < 2.6);
    if (this.knife.isEnabled()) { const d = smooth(0.6, 1.5, cut) - smooth(1.8, 2.5, cut); this.knife.scaling.set(1, 1, Math.max(1, s0 / 0.6)); this.knife.position.set(this.cx, top + 0.52 + (s0 + 0.1) * (1 - d), ZTILE); }
    // 자른 면: 처음엔 은빛, 공기와 만나 흐려진다(보기 좋게 실제보다 빠르게)
    const tt = { Li: 6, Na: 2.5, K: 0.9 }[k], dull = showCut ? 1 - Math.exp(-Math.max(0, cut - 1.5) / tt) : 1;
    this.face.setEnabled(showCut && cut >= 1.5);
    setCol(this.fresh, mixHex(this.m.col, this.m.dull, dull * 0.92), 0.2 * (1 - dull) + 0.06);
    // ── 조각
    const melt = r > 0 ? meltOf(k, r) : 0;
    let p, s = r > 0 ? this.sizeAt(r) : s0, rotY = 0;
    if (tau < 0) p = showCut && cut < 1.6 ? v3(this.cx + s0 / 2, top + s0 / 2, ZTILE) : rest;
    else if (tau < DROP) { const u = smooth(0, 1, tau / DROP), e = this.posAt(0), c = v3((rest.x + e.x) / 2, 2.8, (rest.z + e.z) / 2); p = rest.scale((1 - u) ** 2).add(c.scale(2 * u * (1 - u))).add(e.scale(u * u)); }
    else { p = this.posAt(r); rotY = trajOf(k, r)[2]; }
    this.pos = p; this.s = s;
    const live = s > 0.004;
    this.pc.setEnabled(live && melt < 0.999); this.ball.setEnabled(live && melt > 0.001);
    if (live) {
      const bs = s * (1 - melt); this.pc.position.copyFrom(p); this.pc.scaling.set(bs, bs, bs); this.pc.rotation.y = rotY;
      const d = 1.24 * s * melt; this.ball.position.copyFrom(p); this.ball.scaling.set(d, d * 0.92, d);
      const hot = this.burning(r) ? 0.5 : 0; setCol(this.shiny, this.m.col, 0.16 + hot);
    }
    // ── 물빛(분홍): 생긴 OH⁻ 의 양에 비례
    const f = r > 0 ? fracR(r, this.T) : 0, pk = Math.min(0.85, 0.6 * this.nrel * f);
    setCol(this.wm, mixHex(COL.water, COL.pink, pk * 0.75), 0.16 + 0.15 * pk); this.wm.alpha = 0.22 + 0.12 * pk;
    this.updBubbles(r); this.updFire(r); this.updPlume(r);
  }
  updBubbles(r) {
    const N = 90, L = 0.55, b = this.bub;
    for (let k = 0; k < N; k++) {
      const ph = r + (k * L) / N, cyc = Math.floor(ph / L), age = ph - cyc * L, birth = r - age;
      if (r <= 0 || birth < 0 || birth >= this.T || age > L * 0.92 || hsh(k, cyc) > this.m.I * Math.sqrt(Math.max(0, 1 - birth / this.T)) + 0.08) { b.hide(k); continue; }
      const sb = this.sizeAt(birth), c = this.posAt(birth), an = 2 * Math.PI * hsh(k, cyc, 1), rad = sb * 0.6 + 0.3 * hsh(k, cyc, 2);
      const y = Math.min(0.03, c.y - 0.25 * sb + age * 0.7), rr = (0.03 + 0.06 * hsh(k, cyc, 3)) * Math.min(1, age * 8) * (0.7 + 0.5 * this.s0);
      b.put(k, v3(c.x + Math.cos(an) * rad, y, c.z + Math.sin(an) * rad), rr);
    }
    b.flush();
  }
  updFire(r) {
    const F = this.fire, fl = this.flame, s0 = this.s0;
    // 불꽃 0..219
    for (let k = 0; k < 220; k++) {
      const L = 0.5, ph = r + (k * L) / 220, cyc = Math.floor(ph / L), age = ph - cyc * L, birth = r - age;
      if (r <= 0 || birth < 0 || !this.burning(birth)) { F.hide(k); continue; }
      const sb = this.sizeAt(birth), c = this.posAt(birth), u = age / L, h1 = hsh(k, cyc, 4), h2 = hsh(k, cyc, 5), ramp = smooth(this.burnAt, this.burnAt + 0.3, birth);
      const an = 2 * Math.PI * h1, rad = sb * 0.35 * (1 - u) * h2;
      const col = [lerp(1, fl[0], smooth(0.03, 0.25, u)), lerp(0.85, fl[1], smooth(0.03, 0.25, u)), lerp(0.85, fl[2], smooth(0.03, 0.25, u))];
      F.set(k, c.x + Math.cos(an) * rad + 0.12 * Math.sin(9 * age + k), c.y + 0.3 * sb + age * (1.4 + 1.2 * h2) * (0.6 + 0.6 * s0), c.z + Math.sin(an) * rad, col, 0.3 * (1 - u) * ramp, (0.5 - 0.3 * u) * (0.5 + 0.8 * sb));
    }
    // 김 220..309
    const stI = { Li: 0.3, Na: 0.75, K: 1 }[this.k];
    for (let k = 220; k < 310; k++) {
      const L = 1.6, ph = r + ((k - 220) * L) / 90, cyc = Math.floor(ph / L), age = ph - cyc * L, birth = r - age;
      if (r <= 0 || birth < 0 || birth >= this.T) { F.hide(k); continue; }
      const c = this.posAt(birth), u = age / L, an = 2 * Math.PI * hsh(k, cyc, 6), rad = 0.2 + 0.6 * u * hsh(k, cyc, 7), rate = Math.sqrt(1 - birth / this.T);
      F.set(k, c.x + Math.cos(an) * rad, c.y + 0.15 + age * 0.9, c.z + Math.sin(an) * rad, [0.85, 0.9, 0.95], 0.1 * (1 - u) * stI * rate * Math.min(1, age * 4), 0.5 + 0.7 * u);
    }
    // 끝에 튀는 불티 310..419
    const pa = r - this.T, P = this.popK ? this.posAt(this.T - 0.02) : null;
    for (let k = 310; k < 420; k++) {
      const q = k - 310, life = 0.45 + 0.6 * hsh(q, 8);
      if (!this.popK || pa < 0 || pa > life || q > 110 * this.popK) { F.hide(k); continue; }
      const th = 2 * Math.PI * hsh(q, 9), el = 0.25 * Math.PI + 0.45 * Math.PI * hsh(q, 10), sp = (2.2 + 3.2 * hsh(q, 11)) * (0.5 + 0.6 * this.popK) * (0.7 + 0.4 * s0);
      const y = P.y + sp * Math.sin(el) * pa - 4.9 * pa * pa; if (y < -0.03) { F.hide(k); continue; }
      const c = hsh(q, 12) < 0.5 ? this.flame : [1, 0.75, 0.35];
      F.set(k, P.x + sp * Math.cos(el) * Math.cos(th) * pa, y, P.z + sp * Math.cos(el) * Math.sin(th) * pa, c, 0.95 * (1 - pa / life), 0.13);
    }
    F.flush();
    const fa = r - this.T, on = this.popK > 0 && fa >= 0 && fa < 0.3; this.flash.setEnabled(on);
    if (on) { const d = this.s0 * (2 + 4 * this.popK) * Math.sqrt(fa / 0.3) + 0.05; this.flash.position.copyFrom(P); this.flash.scaling.setAll(d); this.flash.material.alpha = 0.85 * (1 - fa / 0.3); }
  }
  updPlume(r) {
    const N = 360, Pl = this.plume, A = 0.13 * Math.min(1.8, this.nrel), pc = RGB(COL.pink);
    for (let k = 0; k < N; k++) {
      const rb = ((k + 0.5) / N) * this.T;
      if (r <= 0 || r < rb) { Pl.hide(k); continue; }
      const age = r - rb, b = this.posAt(rb), an = 2 * Math.PI * hsh(k, 13), hs = 0.2 + 1.5 * (1 - Math.exp(-age / 6)) * hsh(k, 14), sink = (0.2 + 1.7 * hsh(k, 15)) * (1 - Math.exp(-age / 5));
      const x = clamp(b.x + Math.cos(an) * hs, this.cx - TW + 0.2, this.cx + TW - 0.2), z = clamp(b.z + Math.sin(an) * hs, -TD + 0.2, TD - 0.2), y = Math.max(YB + 0.2, -0.12 - sink);
      Pl.set(k, x, y, z, pc, A * Math.min(1, age / 0.5), 0.45 + 0.9 * (1 - Math.exp(-age / 4)));
    }
    Pl.flush();
  }
  dispose() { dropObjs(this.objs); this.objs = []; }
}
