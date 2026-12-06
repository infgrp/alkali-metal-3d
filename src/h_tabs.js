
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
