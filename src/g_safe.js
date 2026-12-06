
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
