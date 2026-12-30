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

/* 목성 트로이 소행성 */
for (let i = 0; i < 400; i++) rocks.push({ a: 5.2026, color: "rgba(190,170,145,.65)", z: (Math.random() - 0.5) * 0.8, trojan: true,
  angle: (34.335 + (i % 2 ? 60 : -60) + (Math.random() - 0.5) * 30) * Math.PI / 180 });
const ringRocks = rocks.filter((rock, i) => !rock.trojan && i % 30 === 0);

const image = (src) => Object.assign(new Image(), { src });
const sunImage = image("sun.jpg");
const textures = { "달": image("moon-globe.jpg"), "타이탄": image("titan-globe.jpg") };
function disc(ctx, img, x, y, r, color) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.clip();
  ctx.fillStyle = color; ctx.fill();
  if (img && img.naturalWidth) ctx.drawImage(img, x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
}

drawSun = function (context, width, height) {
  const jd = julianDay(simulationTime);
  // 소행성 궤도 (분포를 보여주는 표현)
  context.strokeStyle = "rgba(180,165,145,.13)";
  context.lineWidth = 1;
  for (const rock of camera.distance > 1.5 ? ringRocks : []) {
    context.beginPath();
    let pen = false;
    for (let i = 0; i <= 72; i++) {
      const t = i * Math.PI / 36;
      const p = project([rock.a * Math.cos(t), rock.a * Math.sin(t), rock.z * Math.sin(t)], width, height);
      if (p.depth <= 0) { pen = false; continue; }
      if (pen) context.lineTo(p.x, p.y); else context.moveTo(p.x, p.y);
      pen = true;
    }
    context.stroke();
  }
  for (const rock of rocks) {
    const t = rock.angle + (jd - 2451545) * 2 * Math.PI / (365.25 * rock.a ** 1.5);
    const p = project([rock.a * Math.cos(t), rock.a * Math.sin(t), rock.z * Math.sin(t)], width, height);
    if (p.depth <= 0) continue;
    context.fillStyle = rock.color;
    context.fillRect(p.x, p.y, 1.5, 1.5);
  }
  const c = project([0, 0, 0], width, height);
  if (c.depth <= 0) return;
  const r = Math.max(6, SUN_RADIUS * c.perspective);
  const glow = context.createRadialGradient(c.x, c.y, r * 0.9, c.x, c.y, r * 1.8);
  glow.addColorStop(0, "rgba(255,183,91,.55)");
  glow.addColorStop(1, "rgba(255,164,83,0)");
  context.fillStyle = glow;
  context.beginPath(); context.arc(c.x, c.y, r * 1.8, 0, 2 * Math.PI); context.fill();
  disc(context, sunImage, c.x, c.y, r, "#ffb43c");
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

/* 위성: 거리는 보이도록 줄임. [행성, 표시 거리(행성 반지름 배), 공전일, 반지름 km, 질량(지구=1), 중력, 평균 기온, 하루(시간), 속도 km/s, 실제 거리 km, NASA 사진, 출처] */
const MOONS = {
  "달": ["earth", 2.2, 27.32, 1737, "0.0123", 1.62, "약 -20°C", 708.7, 1.02, "384,400", "PIA00405", "NASA/JPL/USGS"],
  "포보스": ["mars", 1.5, 0.319, 11, "0.0000000018", 0.0057, "모름", 7.7, 2.14, "9,376", "PIA10368", "NASA/JPL-Caltech/University of Arizona"],
  "데이모스": ["mars", 2, 1.263, 6, "0.00000000025", 0.003, "모름", 30.3, 1.35, "23,463", "PIA11826", "NASA/JPL-Caltech/University of Arizona"],
  "이오": ["jupiter", 1.4, 1.769, 1822, "0.015", 1.8, "약 -140°C", 42.5, 17.33, "421,700", "PIA02308", "NASA/JPL/University of Arizona"],
  "유로파": ["jupiter", 1.7, 3.551, 1561, "0.008", 1.31, "약 -170°C", 85.3, 13.74, "671,000", "PIA00502", "NASA/JPL/DLR"],
  "가니메데": ["jupiter", 2.05, 7.155, 2634, "0.025", 1.43, "약 -160°C", 171.7, 10.88, "1,070,000", "PIA00716", "NASA/JPL"],
  "칼리스토": ["jupiter", 2.4, 16.69, 2410, "0.018", 1.24, "약 -140°C", 400.5, 8.2, "1,883,000", "PIA03456", "NASA/JPL/DLR"],
  "타이탄": ["saturn", 2.6, 15.95, 2575, "0.0225", 1.35, "약 -179°C", 382.7, 5.57, "1,222,000", "PIA06230", "NASA/JPL/Space Science Institute"]
};
function moonDirection(name, days, period) {
  const rad = Math.PI / 180;
  if (name !== "달") { const t = days / period * 2 * Math.PI; return [Math.cos(t), Math.sin(t), 0]; }
  const lon = (218.316 + 13.176396 * days + 6.289 * Math.sin((134.963 + 13.064993 * days) * rad)) * rad;
  const lat = 5.128 * Math.sin((93.272 + 13.22935 * days) * rad) * rad;
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
}

const pluto = { coefficients: [39.48211675, -0.00031596, 0.2488273, 0.0000517, 17.14001206, 0.00004818,
  238.92903833, 145.20780515, 224.06891629, -0.04062942, 110.30393684, -0.01183482] };

let sizeScale = 1, focusName = null, moonHits = [];
const basePlanetRadius = Object.fromEntries(planets.map((p) => [p.key, p.visualRadius]));
const hostOf = (name) => planets.find((p) => p.key === MOONS[name][0]);
function bodyPoint(name, jd) {
  if (name === "태양") return [0, 0, 0];
  if (name === "명왕성") return currentPosition(pluto, jd);
  const [, far, period] = MOONS[name], host = hostOf(name);
  const dir = moonDirection(name, jd - 2451545, period);
  return currentPosition(host, jd).map((v, i) => v + dir[i] * host.visualRadius * far);
}
function bodyRadius(name) {
  if (name === "태양") return SUN_RADIUS;
  return SUN_RADIUS * (name === "명왕성" ? 1188 : MOONS[name][3]) / 696340 * sizeScale;
}

const planetScene = drawScene;
drawScene = function () {
  const jd = julianDay(simulationTime);
  if (focusName && !selectedPlanet) camera.target = bodyPoint(focusName, jd);
  planetScene();
  const width = window.innerWidth, height = window.innerHeight, ctx = sceneContext;
  ctx.font = '11px "Malgun Gothic", sans-serif';
  moonHits = [];
  for (const [name, [key, far]] of Object.entries(MOONS)) {
    const host = projectedPlanets.find((item) => item.planet.key === key);
    const orbit = host.planetRadius * far;
    if (name !== focusName && (host.depth <= 0 || orbit * host.perspective < 14)) continue;
    const p = project(bodyPoint(name, jd), width, height);
    if (p.depth <= 0 || (p.depth > host.depth && Math.hypot(p.x - host.x, p.y - host.y) < host.planetRadius * host.perspective)) continue;
    const r = Math.max(2, bodyRadius(name) * p.perspective);
    moonHits.push({ name, x: p.x, y: p.y, r });
    disc(ctx, textures[name], p.x, p.y, r, "#c9c6c0");
    ctx.fillStyle = "#e4e0da";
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
    const r = Math.max(3, bodyRadius("명왕성") * p.perspective);
    disc(ctx, null, p.x, p.y, r, "#d9c3a5");
    ctx.fillStyle = "#d9c3a5";
    ctx.fillText("명왕성", p.x + r + 4, p.y + 4);
  }
};

/* 태양·명왕성·위성 정보창 */
const bodyPanel = document.createElement("aside");
bodyPanel.className = "planet-tooltip";
bodyPanel.hidden = true;
universeScreen.append(bodyPanel);

const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener" style="color:#d8c5f3">${text}</a>`;
const SSS = `${link("https://www.solarsystemscope.com/textures/", "Solar System Scope")} · ${link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")}`;
function bodyPhoto(name) {
  if (name === "태양") return ["sun.jpg", `텍스처: ${SSS} (구 모양으로 가공)`];
  if (name === "달") return ["moon-globe.jpg", `텍스처: ${SSS} (구 모양으로 가공)`];
  const [id, credit] = name === "명왕성" ? ["PIA19952", "NASA/JHUAPL/SwRI (색 강조)"] : MOONS[name].slice(10);
  const note = name === "타이탄" ? "<br>지도 위 타이탄 텍스처는 직접 만든 표현 (실제 관측 지도 아님)" : "";
  return [`https://images-assets.nasa.gov/image/${id}/${id}~medium.jpg`, `사진: ${link(`https://images.nasa.gov/details/${id}`, `${credit} · ${id}`)}${note}`];
}

function facts(name) {
  const jd = julianDay(simulationTime), point = bodyPoint(name, jd);
  const utc = formatDate(simulationTime);
  if (name === "태양") return `공전 주기　약 2억 3천만 년 (은하 중심)\n공전 속도　약 230 km/s\n지구에서의 거리　${fromEarth(point)}\n하루(자전)　약 25일 (적도)\n반지름　696,340 km\n질량　지구의 약 333,000배\n표면중력　274 m/s²\n표면 온도　약 5,500°C\n현지 시각　정해진 시간대 없음\n기준 시각　${utc}`;
  if (name === "명왕성") {
    const speed = 29.78 * Math.sqrt(2 / Math.hypot(...point) - 1 / 39.48);
    return `공전 주기　약 248년\n현재 공전 속도　${speed.toFixed(2)} km/s\n지구에서의 거리　${fromEarth(point)}\n하루 길이　153.3시간\n반지름　1,188 km\n질량　지구의 0.0022배\n표면중력　0.62 m/s²\n평균 기온　약 -225°C\n자전 주기　6.387일 · 역행 자전\n현지 태양시　모름 (계산 안 함)\n기준 시각　${utc}`;
  }
  const [, , period, km, mass, gravity, temp, day, speed, far] = MOONS[name];
  const host = hostOf(name);
  let local = "모름 (위치가 실제와 다른 표현)";
  if (name === "달") {
    const earth = currentPosition(host, jd), dir = moonDirection(name, jd - 2451545, period);
    const angle = Math.atan2(-dir[1], -dir[0]) - Math.atan2(-earth[1], -earth[0]);
    const hour = ((12 + angle * 12 / Math.PI) % 24 + 24) % 24;
    local = `앞면 중앙 약 ${Math.floor(hour)}시 (추정)`;
  }
  // 위성과 지구 사이 거리는 그 행성까지의 거리로 근사 (달은 평균 거리)
  const distance = name === "달" ? "평균 384,400 km" : `약 ${fromEarth(currentPosition(host, jd))}`;
  return `공전 주기　${period}일 (${host.name} 둘레)\n평균 공전 속도　${speed} km/s\n지구에서의 거리　${distance}\n행성과의 거리　${far} km\n하루 길이　${day}시간\n반지름　${km.toLocaleString("ko-KR")} km\n질량　지구의 ${mass}배\n표면중력　${gravity} m/s²\n평균 기온　${temp}\n자전 주기　${period}일 (공전과 같음)\n현지 태양시　${local}\n기준 시각　${utc}`;
}

function closeBody() {
  bodyPanel.hidden = true;
  focusName = null;
  window.focusRadius = 0;
}

function openBody(name) {
  choosePlanet(null);
  focusName = name;
  const jd = julianDay(simulationTime), radius = bodyRadius(name);
  window.focusRadius = radius;
  camera.target = bodyPoint(name, jd);
  camera.distance = radius * (name === "태양" ? 7 : 8);
  if (MOONS[name]) {
    const dir = moonDirection(name, jd - 2451545, MOONS[name][2]);
    camera.yaw = Math.atan2(dir[1], dir[0]) + 0.5;
    camera.pitch = 0.3;
  }
  const [src, credit] = bodyPhoto(name);
  bodyPanel.innerHTML = `<button class="planet-info-close" type="button" aria-label="닫기">×</button><strong>${name}</strong>
<img src="${src}" alt="${name}" style="display:block;width:100%;max-height:200px;object-fit:contain;background:#000">
<small>${credit}</small><span class="body-facts" style="white-space:pre-line;line-height:1.8"></span>
<small>수치: ${link("https://nssdc.gsfc.nasa.gov/planetary/factsheet/", "NASA 행성 자료")} 기준 근삿값 · 공전 요소: ${link("https://ssd.jpl.nasa.gov/planets/approx_pos.html", "NASA/JPL")}</small>`;
  const img = bodyPanel.querySelector("img");
  img.onerror = () => img.replaceWith("사진을 불러오지 못했어요. 출처 링크에서 볼 수 있습니다.");
  bodyPanel.querySelector("button").onclick = closeBody;
  bodyPanel.querySelector(".body-facts").textContent = facts(name);
  bodyPanel.hidden = false;
}
setInterval(() => { if (!bodyPanel.hidden) bodyPanel.querySelector(".body-facts").textContent = facts(focusName); }, 1000);

const planetChoose = choosePlanet;
choosePlanet = function (planet) {
  closeBody();
  planetChoose(planet);
  if (planet && Object.values(MOONS).some((m) => m[0] === planet.key)) camera.distance = planet.visualRadius * 9;
};

let downAt = null;
sceneCanvas.addEventListener("pointerdown", (e) => { downAt = [e.clientX, e.clientY]; });
sceneCanvas.addEventListener("pointerup", (e) => {
  if (e.button !== 0 || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const near = (x, y, r) => Math.hypot(e.clientX - x, e.clientY - y) <= Math.max(12, r + 3);
  const moon = moonHits.find((m) => near(m.x, m.y, m.r));
  if (moon) return openBody(moon.name);
  for (const name of ["태양", "명왕성"]) {
    const p = project(bodyPoint(name, julianDay(simulationTime)), window.innerWidth, window.innerHeight);
    if (p.depth > 0 && near(p.x, p.y, bodyRadius(name) * p.perspective)) return openBody(name);
  }
});

/* 행성 크기 조절: 0 = 실제 비율 */
const sizeBox = document.createElement("div");
sizeBox.style.cssText = "position:absolute;z-index:4;left:28px;top:245px;width:190px;display:grid;gap:6px;padding:10px;border:1px solid rgba(226,214,245,.2);background:rgba(13,11,22,.9);color:#f1eee7;font-size:11px";
sizeBox.innerHTML = `<label for="size-range">UI 크기 (태양 제외) <output>0</output></label><input id="size-range" type="range" min="0" max="100" value="0">`;
universeScreen.append(sizeBox);
sizeBox.querySelector("input").oninput = (e) => {
  const next = 1 + Number(e.target.value) * 0.3;
  if (selectedPlanet || (focusName && focusName !== "태양")) camera.distance *= next / sizeScale;
  sizeScale = next;
  sizeBox.querySelector("output").textContent = e.target.value;
  for (const p of planets) p.visualRadius = basePlanetRadius[p.key] * sizeScale;
  if (focusName) window.focusRadius = bodyRadius(focusName);
};

const factsBox = document.createElement("span");
factsBox.style.cssText = "white-space:pre-line;line-height:1.8";
document.getElementById("tooltip-distance").after(factsBox);

const baseUpdateTooltip = updateTooltip;
updateTooltip = function (planet) {
  baseUpdateTooltip(planet);
  if (!planet) return;
  const [km, mass, gravity, temp, day] = FACTS[planet.key];
  document.getElementById("tooltip-distance").textContent =
    planet.key === "earth" ? "지구에서의 거리　0 (여기가 지구)" : `지구에서의 거리　${fromEarth(currentPosition(planet, julianDay(simulationTime)))}`;
  factsBox.textContent = `하루 길이　${day}시간\n반지름　${km.toLocaleString("ko-KR")} km\n질량　지구의 ${mass}배\n표면중력　${gravity} m/s²\n평균 기온　${temp}°C`;
};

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
layout.textContent = "@media (max-width:700px){#size-range{width:100%}}@media (min-width:701px){.planet-tooltip{top:200px;max-height:calc(100vh - 430px)}}";
document.head.append(layout);

