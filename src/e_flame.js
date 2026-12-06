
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
