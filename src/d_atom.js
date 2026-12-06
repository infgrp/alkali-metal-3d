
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
