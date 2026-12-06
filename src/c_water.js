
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
