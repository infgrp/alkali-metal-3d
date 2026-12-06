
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
