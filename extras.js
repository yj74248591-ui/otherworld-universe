/* 태양, 소행성대, 행성 정보 */
const SUN_RADIUS = 0.2; // 행성과 같은 비율 (696,340 km)
// [평균 반지름 km, 질량(지구=1), 표면중력 m/s², 평균 기온 °C, 하루(태양일) 시간]
const FACTS = {
  mercury: [2440, "0.055", 3.7, 167, 4222.6], venus: [6052, "0.815", 8.9, 464, 2802],
  earth: [6371, "1", 9.8, 15, 24], mars: [3390, "0.107", 3.7, -65, 24.7],
  jupiter: [69911, "317.8", 23.1, -110, 9.9], saturn: [58232, "95.2", 9.0, -140, 10.7],
  uranus: [25362, "14.5", 8.7, -195, 17.2], neptune: [24622, "17.1", 11.0, -200, 16.1]
};
for (const p of planets) p.visualRadius = SUN_RADIUS * FACTS[p.key][0] / 696340;

function fromEarth(point) {
  const earth = currentPosition(planets.find((p) => p.key === "earth"), julianDay(simulationTime));
  const au = Math.hypot(...point.map((v, i) => v - earth[i]));
  return `${au.toFixed(3)} AU (약 ${Math.round(au * 14959.8).toLocaleString("ko-KR")}만 km)`;
}

// 소행성대·카이퍼대: 개별 천체의 실제 위치가 아니라 분포를 나타낸 점
const rocks = [[1800, 2.15, 3.3, 0.18, "rgba(190,170,145,.65)"], [900, 39, 48, 0.2, "rgba(140,170,200,.55)"]]
  .flatMap(([count, inner, outer, tilt, color]) => Array.from({ length: count }, () => {
    const a = inner + Math.random() * (outer - inner);
    return { a, color, angle: Math.random() * 2 * Math.PI, z: (Math.random() - 0.5) * tilt * a };
  }));

const sunImage = new Image();
sunImage.src = "sun.jpg";
drawSun = function (context, width, height) {
  const jd = julianDay(simulationTime);
  for (const rock of rocks) {
    const t = rock.angle + (jd - 2451545) * 2 * Math.PI / (365.25 * rock.a ** 1.5);
    const p = project([rock.a * Math.cos(t), rock.a * Math.sin(t), rock.z * Math.sin(t)], width, height);
    if (p.depth <= 0) continue;
    context.fillStyle = rock.color;
    context.fillRect(p.x, p.y, 1.3, 1.3);
  }
  const c = project([0, 0, 0], width, height);
  if (c.depth <= 0) return;
  const r = Math.max(6, SUN_RADIUS * c.perspective);
  const glow = context.createRadialGradient(c.x, c.y, r * 0.9, c.x, c.y, r * 1.8);
  glow.addColorStop(0, "rgba(255,183,91,.55)");
  glow.addColorStop(1, "rgba(255,164,83,0)");
  context.fillStyle = glow;
  context.beginPath(); context.arc(c.x, c.y, r * 1.8, 0, 2 * Math.PI); context.fill();
  context.save();
  context.beginPath(); context.arc(c.x, c.y, r, 0, 2 * Math.PI); context.clip();
  context.fillStyle = "#ffb43c"; context.fill();
  if (sunImage.naturalWidth) {
    const s = sunImage.naturalWidth * 0.1;
    context.drawImage(sunImage, s, s, sunImage.naturalWidth - 2 * s, sunImage.naturalHeight - 2 * s, c.x - r, c.y - r, 2 * r, 2 * r);
  }
  context.restore();
  // 태양보다 앞에 있는 행성은 가리지 않기
  context.save();
  context.globalCompositeOperation = "destination-out";
  for (const planet of planets) {
    const p = project(currentPosition(planet, jd), width, height);
    if (p.depth <= 0 || p.depth >= c.depth || Math.hypot(p.x - c.x, p.y - c.y) > r * 1.8) continue;
    context.beginPath(); context.arc(p.x, p.y, planet.visualRadius * p.perspective, 0, 2 * Math.PI); context.fill();
  }
  context.restore();
  context.fillStyle = "#f5ddb3";
  context.font = '11px "DM Mono", "Malgun Gothic", sans-serif';
  context.fillText("태양", c.x + r + 6, c.y - 6);
};

const baseDrawScene = drawScene;
drawScene = function () {
  baseDrawScene();
  sceneContext.font = '11px "Malgun Gothic", sans-serif';
  for (const item of projectedPlanets) {
    if (item.depth <= 0 || item.planetRadius * item.perspective >= 3) continue;
    sceneContext.fillStyle = item.planet.color;
    sceneContext.beginPath(); sceneContext.arc(item.x, item.y, 3, 0, 2 * Math.PI); sceneContext.fill();
    sceneContext.fillText(item.planet.name, item.x + 7, item.y + 4);
  }
};

const factsBox = document.createElement("span");
factsBox.style.cssText = "white-space:pre-line;line-height:1.8";
document.getElementById("tooltip-distance").after(factsBox);

const sunPanel = document.createElement("aside");
sunPanel.className = "planet-tooltip";
sunPanel.hidden = true;
sunPanel.innerHTML = `<button class="planet-info-close" type="button" aria-label="닫기">×</button><strong>태양</strong>
<img src="sun.jpg" alt="태양 상상도" style="width:100%;border-radius:50%;aspect-ratio:1;object-fit:cover">
<small>이미지: 이 사이트용으로 만든 상상도 (실제 관측 사진 아님)</small>
<span id="sun-facts" style="white-space:pre-line;line-height:1.8"></span>
<small>자료: <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html" target="_blank" rel="noopener" style="color:#d8c5f3">NASA Sun Fact Sheet</a></small>`;
universeScreen.append(sunPanel);
sunPanel.querySelector("button").onclick = () => { sunPanel.hidden = true; };

const baseUpdateTooltip = updateTooltip;
updateTooltip = function (planet) {
  baseUpdateTooltip(planet);
  if (!planet) return;
  sunPanel.hidden = true;
  const [km, mass, gravity, temp, day] = FACTS[planet.key];
  document.getElementById("tooltip-distance").textContent =
    planet.key === "earth" ? "지구에서의 거리　0 (여기가 지구)" : `지구에서의 거리　${fromEarth(currentPosition(planet, julianDay(simulationTime)))}`;
  factsBox.textContent = `하루 길이　${day}시간\n반지름　${km.toLocaleString("ko-KR")} km\n질량　지구의 ${mass}배\n표면중력　${gravity} m/s²\n평균 기온　${temp}°C`;
};

let downAt = null;
sceneCanvas.addEventListener("pointerdown", (e) => { downAt = [e.clientX, e.clientY]; });
sceneCanvas.addEventListener("pointerup", (e) => {
  if (e.button !== 0 || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const c = project([0, 0, 0], window.innerWidth, window.innerHeight);
  if (c.depth <= 0 || Math.hypot(e.clientX - c.x, e.clientY - c.y) > Math.max(12, SUN_RADIUS * c.perspective)) return;
  choosePlanet(null);
  camera.target = [0, 0, 0];
  camera.distance = 1.4;
  document.getElementById("sun-facts").textContent = `은하 공전 주기　약 2억 3천만 년\n자전 주기　약 25일 (적도)\n지구에서의 거리　${fromEarth([0, 0, 0])}\n반지름　696,340 km\n질량　지구의 약 333,000배\n표면중력　274 m/s²\n표면 온도　약 5,500°C`;
  sunPanel.hidden = false;
});

/* 달(위성): 크기는 실제 비율, 행성과의 거리는 보이도록 줄임 */
// [행성, 이름, 표시 거리(행성 반지름 배), 공전 일수, 반지름 km]
const MOONS = [["earth", "달", 2.2, 27.32, 1737], ["mars", "포보스", 1.5, 0.319, 11], ["mars", "데이모스", 2, 1.263, 6],
  ["jupiter", "이오", 1.4, 1.769, 1822], ["jupiter", "유로파", 1.7, 3.551, 1561], ["jupiter", "가니메데", 2.05, 7.155, 2634],
  ["jupiter", "칼리스토", 2.4, 16.69, 2410], ["saturn", "타이탄", 2.6, 15.95, 2575]];

function moonDirection(name, days, period) {
  const rad = Math.PI / 180;
  if (name !== "달") { const t = days / period * 2 * Math.PI; return [Math.cos(t), Math.sin(t), 0]; }
  const lon = (218.316 + 13.176396 * days + 6.289 * Math.sin((134.963 + 13.064993 * days) * rad)) * rad;
  const lat = 5.128 * Math.sin((93.272 + 13.22935 * days) * rad) * rad;
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
}

/* 목성 트로이 소행성 */
for (let i = 0; i < 400; i++) {
  rocks.push({ a: 5.2026, color: "rgba(190,170,145,.65)", z: (Math.random() - 0.5) * 0.8,
    angle: (34.335 + (i % 2 ? 60 : -60) + (Math.random() - 0.5) * 30) * Math.PI / 180 });
}

/* 명왕성 */
const pluto = { coefficients: [39.48211675, -0.00031596, 0.2488273, 0.0000517, 17.14001206, 0.00004818,
  238.92903833, 145.20780515, 224.06891629, -0.04062942, 110.30393684, -0.01183482] };
const plutoPanel = document.createElement("aside");
plutoPanel.className = "planet-tooltip";
plutoPanel.hidden = true;
plutoPanel.innerHTML = `<button class="planet-info-close" type="button" aria-label="닫기">×</button><strong>명왕성 (왜소행성)</strong>
<span id="pluto-facts" style="white-space:pre-line;line-height:1.8"></span>
<small>자료: <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html" target="_blank" rel="noopener" style="color:#d8c5f3">NASA Pluto Fact Sheet</a> </small>`;
universeScreen.append(plutoPanel);
plutoPanel.querySelector("button").onclick = () => { plutoPanel.hidden = true; };

const sceneWithMarkers = drawScene;
drawScene = function () {
  sceneWithMarkers();
  const width = window.innerWidth, height = window.innerHeight;
  const jd = julianDay(simulationTime), ctx = sceneContext;
  ctx.font = '11px "Malgun Gothic", sans-serif';
  moonHits = [];
  for (const [key, name, far, period, km] of MOONS) {
    const host = projectedPlanets.find((item) => item.planet.key === key);
    const orbit = host.planetRadius * far;
    if (host.depth <= 0 || orbit * host.perspective < 14) continue;
    const dir = moonDirection(name, jd - 2451545, period);
    const p = project(host.point.map((v, i) => v + dir[i] * orbit), width, height);
    if (p.depth > host.depth && Math.hypot(p.x - host.x, p.y - host.y) < host.planetRadius * host.perspective) continue;
    const r = Math.max(2, SUN_RADIUS * km / 696340 * p.perspective);
    moonHits.push({ name, x: p.x, y: p.y, r });
    ctx.fillStyle = "#c9c6c0";
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 2 * Math.PI); ctx.fill();
    if (orbit * host.perspective > 30) ctx.fillText(name, p.x + r + 4, p.y + 4);
  }
  ctx.strokeStyle = "rgba(200,180,160,.35)";
  ctx.beginPath();
  for (let i = 0; i <= 240; i++) {
    const p = project(currentPosition(pluto, jd + i * 90560 / 240), width, height);
    if (i && p.depth > 0) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
  }
  ctx.stroke();
  const p = project(currentPosition(pluto, jd), width, height);
  if (p.depth > 0) {
    ctx.fillStyle = "#d9c3a5";
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(3, SUN_RADIUS * 1188 / 696340 * p.perspective), 0, 2 * Math.PI); ctx.fill();
    ctx.fillText("명왕성", p.x + 7, p.y + 4);
  }
};

const baseChoosePlanet = choosePlanet;
choosePlanet = function (planet) {
  plutoPanel.hidden = true;
  baseChoosePlanet(planet);
  if (planet) sunPanel.hidden = true;
  if (planet && MOONS.some((m) => m[0] === planet.key)) camera.distance = planet.visualRadius * 9;
};

sceneCanvas.addEventListener("pointerup", (e) => {
  if (e.button !== 0 || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const position = currentPosition(pluto, julianDay(simulationTime));
  const p = project(position, window.innerWidth, window.innerHeight);
  if (p.depth <= 0 || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12) return;
  choosePlanet(null);
  sunPanel.hidden = true;
  document.getElementById("pluto-facts").textContent = `공전 주기　약 248년\n하루 길이　153.3시간\n지구에서의 거리　${fromEarth(position)}\n반지름　1,188 km\n질량　지구의 0.0022배\n표면중력　0.7 m/s²\n평균 기온　-225°C`;
  plutoPanel.hidden = false;
});

/* 시간 조작 */
for (const [value, label] of [[0, "일시정지"], [3600, "1시간/초"], [86400, "1일/초"], [31557600, "1년/초"], [-86400, "거꾸로 1일/초"]]) {
  rateSelect.add(new Option(label, value));
}
const timeBox = document.createElement("div");
timeBox.style.cssText = "display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:4px";
timeBox.innerHTML = `<input id="go-year" type="number" min="1" max="2999" aria-label="년" placeholder="년">
<input id="go-month" type="number" min="1" max="12" aria-label="월" placeholder="월">
<input id="go-day" type="number" min="1" max="31" aria-label="일" placeholder="일">
<button id="go-date" type="button">날짜 이동</button><button id="go-now" type="button" style="grid-column:span 2">초기화 (지금)</button>`;
for (const el of timeBox.children) el.style.cssText += ";min-width:0;width:100%;padding:6px;background:#14111f;color:#f1eee7;border:1px solid rgba(226,214,245,.25);font-size:11px";
document.getElementById("simulation-date").after(timeBox);
const field = (id) => document.getElementById(id);
field("go-date").onclick = () => {
  const year = Number(field("go-year").value);
  if (!(year >= 1 && year <= 2999)) { field("go-year").value = ""; field("go-year").placeholder = "1~2999"; return; }
  const date = new Date(simulationTime);
  date.setUTCFullYear(year, (Number(field("go-month").value) || 1) - 1, Number(field("go-day").value) || 1);
  simulationTime = date.getTime();
};
field("go-now").onclick = () => {
  simulationTime = Date.now();
  rateSelect.value = "1";
  simulationRate = 1;
  for (const id of ["go-year", "go-month", "go-day"]) field(id).value = "";
};
const layout = document.createElement("style");
layout.textContent = "@media (min-width:701px){.planet-tooltip{top:200px;max-height:calc(100vh - 430px)}}";
document.head.append(layout);

/* 위성·명왕성 사진과 정보 */
var moonHits = [];
// 이름: [NASA 사진 번호, 출처, 반지름 km, 행성과의 거리 km, 공전 일수, 표면중력 m/s²]
const MOON_INFO = {
  "달": ["PIA00405", "NASA/JPL/USGS", "1,737", "384,400", 27.32, 1.62],
  "포보스": ["PIA10368", "NASA/JPL-Caltech/University of Arizona", "약 11", "9,376", 0.319, 0.0057],
  "데이모스": ["PIA11826", "NASA/JPL-Caltech/University of Arizona", "약 6", "23,463", 1.263, 0.003],
  "이오": ["PIA02308", "NASA/JPL/University of Arizona", "1,822", "421,700", 1.769, 1.8],
  "유로파": ["PIA00502", "NASA/JPL/DLR", "1,561", "671,000", 3.551, 1.31],
  "가니메데": ["PIA00716", "NASA/JPL", "2,634", "1,070,000", 7.155, 1.43],
  "칼리스토": ["PIA03456", "NASA/JPL/DLR", "2,410", "1,883,000", 16.69, 1.24],
  "타이탄": ["PIA06230", "NASA/JPL/Space Science Institute", "2,575", "1,222,000", 15.95, 1.35]
};

function photoBlock(id, credit, name) {
  const box = document.createElement("div");
  box.innerHTML = `<img alt="${name}" style="display:block;width:100%;max-height:220px;object-fit:contain;background:#000">
<a target="_blank" rel="noopener" href="https://images.nasa.gov/details/${id}" style="color:#d8c5f3;font-size:10px">출처: ${credit} · ${id} ↗</a>`;
  const img = box.querySelector("img");
  const base = `https://images-assets.nasa.gov/image/${id}/${id}`;
  const urls = [`${base}~medium.jpg`, `${base}~small.jpg`, `${base}~orig.jpg`, `https://photojournal.jpl.nasa.gov/jpeg/${id}.jpg`];
  img.onerror = () => {
    if (urls.length) img.src = urls.shift();
    else img.replaceWith("사진을 불러오지 못했어요. 아래 출처 링크에서 볼 수 있습니다.");
  };
  img.src = urls.shift();
  return box;
}

const moonPanel = document.createElement("aside");
moonPanel.className = "planet-tooltip";
moonPanel.hidden = true;
universeScreen.append(moonPanel);
layout.textContent += " .moon-open #planet-tooltip{visibility:hidden}";
function closeMoon() { moonPanel.hidden = true; universeScreen.classList.remove("moon-open"); }

plutoPanel.querySelector("strong").after(photoBlock("PIA19952", "NASA/JHUAPL/SwRI (색 강조 사진)", "명왕성"));

const chooseWithMoon = choosePlanet;
choosePlanet = function (planet) { closeMoon(); chooseWithMoon(planet); };

sceneCanvas.addEventListener("pointerup", (e) => {
  if (e.button !== 0 || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const hit = moonHits.find((m) => Math.hypot(e.clientX - m.x, e.clientY - m.y) <= Math.max(12, m.r + 3));
  if (!hit) return;
  const [id, credit, km, far, period, gravity] = MOON_INFO[hit.name];
  moonPanel.innerHTML = `<button class="planet-info-close" type="button" aria-label="닫기">×</button><strong>${hit.name}</strong>`;
  moonPanel.querySelector("button").onclick = closeMoon;
  const facts = document.createElement("span");
  facts.style.cssText = "white-space:pre-line;line-height:1.8";
  facts.textContent = `반지름　${km} km\n행성과의 평균 거리　${far} km\n공전 주기　${period}일\n표면중력　${gravity} m/s²`;
  moonPanel.append(photoBlock(id, credit, hit.name), facts);
  sunPanel.hidden = true;
  plutoPanel.hidden = true;
  moonPanel.hidden = false;
  universeScreen.classList.add("moon-open");
});
