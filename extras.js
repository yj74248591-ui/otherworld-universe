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
  // 태양 둘레의 빛 (태양 자체는 3D 구로 그림)
  const c = project([0, 0, 0], width, height);
  if (c.depth <= 0) return;
  const r = Math.max(6, SUN_RADIUS * c.perspective);
  const glow = context.createRadialGradient(c.x, c.y, r, c.x, c.y, r * 1.8);
  glow.addColorStop(0, "rgba(255,183,91,.55)");
  glow.addColorStop(1, "rgba(255,164,83,0)");
  context.fillStyle = glow;
  context.beginPath(); context.arc(c.x, c.y, r * 1.8, 0, 2 * Math.PI); context.arc(c.x, c.y, r, 0, 2 * Math.PI, true); context.fill();
  context.fillStyle = "#f5ddb3";
  context.font = '11px "DM Mono", "Malgun Gothic", sans-serif';
  context.save();
  context.globalCompositeOperation = "destination-out";
  for (const item of projectedPlanets) {
    const planetRadius = item.planetRadius * item.perspective;
    if (item.depth <= 0 || item.depth >= c.depth
      || Math.hypot(item.x - c.x, item.y - c.y) > r + planetRadius) continue;
    context.beginPath();
    context.arc(item.x, item.y, Math.max(1, planetRadius), 0, 2 * Math.PI);
    context.fill();
  }
  context.restore();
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

let sizeScale = 1, focusName = null;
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

/* 태양·위성·명왕성도 행성과 같은 3D 구로 그리기 */
const KEYS = { "태양": "sun", "달": "moon", "이오": "io", "유로파": "europa", "가니메데": "ganymede", "칼리스토": "callisto", "포보스": "phobos", "데이모스": "deimos", "타이탄": "titan", "명왕성": "pluto" };
function drawnRadius(name, p) {
  const least = name === "태양" ? 6 : name === "명왕성" ? 3 : 2; // 최소 픽셀 크기
  return Math.max(bodyRadius(name), least / p.perspective);
}
function bodyModel(name, jd) {
  // 위성은 항상 같은 면이 행성을 향함
  let spin = 0;
  if (MOONS[name]) { const d = moonDirection(name, jd - 2451545, MOONS[name][2]); spin = Math.atan2(-d[1], -d[0]) * 180 / Math.PI; }
  if (name === "명왕성") {
    // 사진이 찍힌 면이 처음에 햇빛을 받게 두고, 자전 주기대로 회전
    const p = bodyPoint(name, jd);
    spin = Math.atan2(-p[1], -p[0]) * 180 / Math.PI - (jd - loadedDay) / 6.387 * 360;
  }
  if (name === "태양") spin = (jd - 2451545) / 25 * 360;
  return { key: KEYS[name], tint: [1, 1, 1], obliquity: 0, rings: false, primeMeridian: [spin % 360, 0] };
}
let visibleBodies = [];
const loadedDay = julianDay(simulationTime);
const baseRender = PlanetRenderer.prototype.render;
PlanetRenderer.prototype.render = function (states, cam, timestamp) {
  const jd = julianDay(simulationTime), width = window.innerWidth, height = window.innerHeight;
  visibleBodies = [];
  for (const name of Object.keys(KEYS)) {
    const position = bodyPoint(name, jd), p = project(position, width, height);
    if (p.depth <= 0) continue;
    if (MOONS[name] && name !== focusName) {
      const host = hostOf(name), h = project(currentPosition(host, jd), width, height);
      if (h.depth <= 0 || host.visualRadius * MOONS[name][1] * h.perspective < 14) continue;
    }
    const radius = drawnRadius(name, p);
    visibleBodies.push({ name, position, radius, x: p.x, y: p.y, r: radius * p.perspective, depth: p.depth });
  }
  baseRender.call(this, [...states, ...visibleBodies.map((b) => ({ planet: bodyModel(b.name, jd), position: b.position, radius: b.radius }))], cam, timestamp);
};

function orbitLine(points, hidden) {
  sceneContext.beginPath();
  let pen = false;
  for (const point of points) {
    const p = project(point, window.innerWidth, window.innerHeight);
    if (p.depth <= 0 || (hidden && hidden(p))) { pen = false; continue; }
    if (pen) sceneContext.lineTo(p.x, p.y); else sceneContext.moveTo(p.x, p.y);
    pen = true;
  }
  sceneContext.stroke();
}

// 천체 이름: 천체 위에 고정해서 표시하고, 이름을 클릭하면 이동
let nameBoxes = [];
function drawNames(jd) {
  const ctx = sceneContext, width = window.innerWidth, height = window.innerHeight;
  nameBoxes = [];
  const sun = project([0, 0, 0], width, height);
  const sunRadius = sun.depth > 0 ? Math.max(6, SUN_RADIUS * sun.perspective) : 0;
  const occludedBySun = (projected, radius) => sun.depth > 0
    && projected.depth > sun.depth
    && Math.hypot(projected.x - sun.x, projected.y - sun.y) <= sunRadius + radius;
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = '12px "Malgun Gothic", sans-serif';
  const write = (text, x, y, color, go) => {
    const w = ctx.measureText(text).width;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    nameBoxes.push({ x: x - w / 2 - 4, y: y - 12, w: w + 8, h: 16, go });
  };
  const above = (text, point, radius, color, go) => {
    const p = project(point, width, height);
    if (p.depth <= 0 || occludedBySun(p, radius * p.perspective)
      || p.x < 0 || p.x > width || p.y < 0 || p.y > height) return;
    write(text, p.x, Math.max(14, p.y - radius * p.perspective - 7), color, go);
  };
  above("태양", [0, 0, 0], SUN_RADIUS, "#f5ddb3", () => openBody("태양"));
  for (const item of projectedPlanets) {
    const planetScreenRadius = item.planetRadius * item.perspective;
    const hiddenBySun = occludedBySun(item, planetScreenRadius);
    if (!hiddenBySun && item.depth > 0 && planetScreenRadius < 3) {
      ctx.fillStyle = item.planet.color;
      ctx.beginPath(); ctx.arc(item.x, item.y, 3, 0, 2 * Math.PI); ctx.fill();
    }
    if (!hiddenBySun) above(item.planet.name, item.point, item.planetRadius, "#f5f0ff", () => choosePlanet(item.planet));
  }
  above("명왕성", currentPosition(pluto, jd), bodyRadius("명왕성"), "#d9c3a5", () => openBody("명왕성"));
  const slots = {};
  for (const [name, [key]] of Object.entries(MOONS)) {
    const host = projectedPlanets.find((item) => item.planet.key === key);
    const p = project(bodyPoint(name, jd), width, height);
    if (p.depth <= 0 || host.depth <= 0) continue;
    if (Math.hypot(p.x - host.x, p.y - host.y) > 28) {
      above(name, bodyPoint(name, jd), bodyRadius(name), "#c9c6c0", () => openBody(name));
    } else if (Math.hypot(host.x - sun.x, host.y - sun.y) > 60) { // 너무 몰려 있으면 확대할 때 표시
      slots[key] = (slots[key] || 0) + 1;
      write(name, host.x, host.y + 8 + 14 * slots[key], "#c9c6c0", () => openBody(name));
    }
  }
  for (const [text, a] of [["소행성대", 2.8], ["카이퍼대", 44]]) {
    const point = [a * Math.cos(2.4), a * Math.sin(2.4), 0]; // 고정된 위치
    above(text, point, 0, "#b7a98f", () => {
      if (text === "소행성대") return openAsteroidBelt();
      choosePlanet(null);
      camera.target = point;
      camera.distance = a / 3;
    });
  }
  ctx.restore();
}
const nameAt = (e) => nameBoxes.find((b) => e.clientX >= b.x && e.clientX <= b.x + b.w && e.clientY >= b.y && e.clientY <= b.y + b.h);

const planetScene = drawScene;
drawScene = function () {
  const jd = julianDay(simulationTime);
  if (focusName && !selectedPlanet) {
    const position = bodyPoint(focusName, jd);
    camera.target = position.map((value, index) => value + (camera.focusOffset?.[index] || 0));
  }
  planetScene();
  const ctx = sceneContext;
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(215,210,200,.4)";
  // 위성 궤도
  for (const [name, [key, far, period]] of Object.entries(MOONS)) {
    const host = projectedPlanets.find((item) => item.planet.key === key);
    const orbit = host.planetRadius * far;
    if (host.depth <= 0 || orbit * host.perspective < 14) continue;
    orbitLine(Array.from({ length: 97 }, (_, i) => {
      const dir = moonDirection(name, jd - 2451545 + i * period / 96, period);
      return host.point.map((v, k) => v + dir[k] * orbit);
    }), (p) => p.depth > host.depth && Math.hypot(p.x - host.x, p.y - host.y) < host.planetRadius * host.perspective);
  }
  orbitLine(Array.from({ length: 241 }, (_, i) => currentPosition(pluto, jd + i * 90560 / 240)));
  ctx.font = '11px "Malgun Gothic", sans-serif';
  ctx.fillStyle = "#e4e0da";
  drawNames(jd);
};

/* 태양·명왕성·위성 정보창 */
const bodyPanel = document.createElement("aside");
bodyPanel.className = "planet-tooltip";
bodyPanel.hidden = true;
universeScreen.append(bodyPanel);

const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener" style="color:#d8c5f3">${text}</a>`;
const SSS = `${link("https://www.solarsystemscope.com/textures/", "Solar System Scope")} · ${link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")}`;
const celestia = link("https://github.com/CelestiaProject/CelestiaContent", "CelestiaContent");
const cc = (path, text) => link(`https://creativecommons.org/${path}/`, text);
const CREDITS = {
  "달": `텍스처: ${SSS} (가공)`,
  "이오": `텍스처: ${celestia} · ItzImcool, AstroChara, NASA/JPL 외 · ${cc("licenses/by/4.0", "CC BY 4.0")} (크기 조정)`,
  "가니메데": `텍스처: ${celestia} · Askaniy Anpilogov, NASA/JPL, Björn Jónsson 외 · ${cc("licenses/by/3.0", "CC BY 3.0")} (크기 조정)`,
  "포보스": `텍스처: ${celestia} · Askaniy Anpilogov, P. Stooke · ${cc("licenses/by/3.0", "CC BY 3.0")} (크기 조정, 실제 모양은 울퉁불퉁함)`,
  "데이모스": `텍스처: ${celestia} · P. Stooke · ${cc("publicdomain/zero/1.0", "CC0")} (실제 모양은 울퉁불퉁함)`,
  "명왕성": `사진: ${link("https://images.nasa.gov/details/PIA19952", "NASA/JHUAPL/SwRI")} (색 강조) · 3D 지도: 이 사진을 구에 입히고, 안 찍힌 면은 ${celestia} (Askaniy Anpilogov) 지도 가공 · ${cc("licenses/by-nc-sa/3.0", "CC BY-NC-SA 3.0, 비상업용")}`
};
const SMALL_BODY_PHOTOS = {
  "달": ["moon-galileo.jpg", "Earth Moon", "Galileo 촬영 이미지"],
  "포보스": ["phobos-mro.jpg", "Phobos from 6,800 Kilometers Color", "Mars Reconnaissance Orbiter/HiRISE 촬영 이미지"],
  "데이모스": ["deimos-mro.jpg", "Martian Moon Deimos in High Resolution", "Mars Reconnaissance Orbiter 촬영 이미지"],
  "이오": ["io-galileo.jpg", "Global image of Io true color", "Galileo 관측 기반 전구 컬러 이미지"],
  "유로파": ["europa-galileo.jpg", "Natural and False Color Views of Europa", "Galileo 촬영 두 장면 · 자연색/가색 비교 합성"],
  "가니메데": ["ganymede-galileo.jpg", "Ganymede Color Global", "Galileo 자연색 관측 이미지"],
  "칼리스토": ["callisto-galileo.jpg", "Global Callisto in Color", "Galileo 관측 기반 전구 컬러 이미지"],
  "타이탄": ["titan-cassini.jpg", "Cassini View of Titan: Natural Color Composite", "Cassini 자연색 합성 이미지"]
};
const NOTICE = "※ 사진·지도·위치는 실제와 다를 수 있습니다.";
const arrow = (href, text) => `<a class="planet-photo-credit" href="${href}" target="_blank" rel="noopener">${text} ↗</a>`;
const SSS_PAGE = "https://www.solarsystemscope.com/textures/";
// [이미지 파일, 출처 링크, 대체 텍스트]
function bodyPhoto(name) {
  if (name === "태양") return ["sun.jpg", arrow(SSS_PAGE, "태양 텍스처 · Solar System Scope · CC BY 4.0 · 출처"), "태양 · Solar System Scope 텍스처"];
  if (name === "명왕성") return ["pluto-globe.jpg?v=2", arrow("https://images.nasa.gov/details/PIA19952", "New Horizons 명왕성 (색 강조) · NASA/JHUAPL/SwRI · NASA 출처"), "명왕성 · New Horizons 색 강조 이미지"];
  if (SMALL_BODY_PHOTOS[name]) {
    const [file, title, description] = SMALL_BODY_PHOTOS[name];
    const nasaId = MOONS[name][10];
    const credit = MOONS[name][11];
    return [`assets/photos/${file}`, arrow(`https://images.nasa.gov/details/${nasaId}`, `${title} · ${credit} · ${description}`), `${name} · ${title} · ${description}`];
  }
  const src = `${KEYS[name]}-globe.jpg`;
  if (CREDITS[name]) return [src, arrow("https://github.com/CelestiaProject/CelestiaContent", `${name} 3D 표면 지도 렌더링 · CelestiaContent · 출처`), `${name} · CelestiaContent 표면 지도 렌더링`];
  return [src, `<span class="planet-photo-credit">${name} · 이 사이트에서 직접 만든 표현 (실제 관측 사진 아님)</span>`, `${name} · 이 사이트에서 직접 만든 표현 (실제 관측 사진 아님)`];
}

/* 표면 클릭: 그 지점의 태양시 추정 */
let surfaceText = "";
function inspectBody(name, event) {
  if (name === "태양") { surfaceText = "태양에는 태양시가 없습니다."; return; }
  const body = visibleBodies.find((b) => b.name === name), jd = julianDay(simulationTime);
  const frame = createProjectionFrame(window.innerWidth, window.innerHeight);
  const mid = project(camera.target, window.innerWidth, window.innerHeight);
  const ray = normalizeVector(frame.forward.map((v, i) => v * frame.focalLength + frame.right[i] * (event.clientX - mid.x) + frame.up[i] * (mid.y - event.clientY)));
  const from = frame.eye.map((v, i) => v - body.position[i]);
  const along = dotVector(from, ray), inside = along * along - dotVector(from, from) + body.radius ** 2;
  if (inside < 0) return;
  const n = normalizeVector(from.map((v, i) => v + ray[i] * (-along - Math.sqrt(inside))));
  const pole = name === "명왕성" ? [-0.678, 0.624, -0.387] : [0, 0, 1];
  const flat = (v) => normalizeVector(v.map((c, i) => c - pole[i] * dotVector(v, pole)));
  const angle = (a, b) => Math.atan2(dotVector(crossVector(flat(a), flat(b)), pole), dotVector(flat(a), flat(b)));
  const sun = normalizeVector(body.position.map((v) => -v));
  const minutes = Math.round((((12 + angle(sun, n) * 12 / Math.PI) % 24 + 24) % 24) * 60) % 1440;
  const clock = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  const lat = (Math.asin(dotVector(n, pole)) * 180 / Math.PI).toFixed(1);
  const lon = MOONS[name] ? `${(angle(moonDirection(name, jd - 2451545, MOONS[name][2]).map((v) => -v), n) * 180 / Math.PI).toFixed(1)}° (행성 쪽이 0°)` : "모름";
  surfaceText = `추정 현지 태양시 ${clock} · ${dotVector(n, sun) > 0 ? "낮" : "밤"} · 위도 ${lat}°, 경도 ${lon}`;
}

function facts(name) {
  const jd = julianDay(simulationTime), point = bodyPoint(name, jd);
  const rows = (period, speed, distance, day, radius, mass, gravity, temp, spin) =>
    `공전 주기　${period}\n${speed}\n지구에서의 거리　${distance}\n\n하루 길이　${day}\n반지름　${radius} km\n질량　지구의 ${mass}배\n표면중력　${gravity} m/s²\n평균 기온　${temp}\n\n자전 주기　${spin}\n3D 텍스처 준비됨`;
  if (name === "태양") return rows("약 2억 3천만 년 (은하 중심)", "공전 속도　약 230 km/s", fromEarth(point), "약 25일 (적도 자전)", "696,340", "약 333,000", 274, "약 5,500°C (표면)", "약 25일 (적도)");
  if (name === "명왕성") {
    const speed = 29.78 * Math.sqrt(2 / Math.hypot(...point) - 1 / 39.48);
    return rows("약 248년", `현재 공전 속도　${speed.toFixed(2)} km/s`, fromEarth(point), "153.3시간", "1,188", "0.0022", 0.62, "약 -225°C", "6.387일 · 역행 자전");
  }
  const [, , period, km, mass, gravity, temp, day, speed, far] = MOONS[name];
  const host = hostOf(name);
  // 위성과 지구 사이 거리는 그 행성까지의 거리로 근사 (달은 평균 거리)
  const distance = name === "달" ? "평균 384,400 km" : `약 ${fromEarth(currentPosition(host, jd))}`;
  return rows(`${period}일 (${host.name} 둘레)`, `평균 공전 속도　${speed} km/s`, `${distance}\n행성과의 거리　${far} km`, `${day}시간`,
    km.toLocaleString("ko-KR"), mass, gravity, temp, `${period}일 (공전과 같음)`);
}

// 지구 정보창 아래쪽과 같은 출처·안내 묶음
function bodySources(name) {
  const orbit = name === "명왕성" ? link("https://ssd.jpl.nasa.gov/planets/approx_pos.html", "NASA/JPL 근사 행성 위치")
    : name === "달" ? "평균 궤도 근사식 (방향은 추정)"
    : name === "태양" ? "지도의 원점 (은하 공전 수치는 근삿값)" : "공전 주기만 반영 (현재 위치는 실제와 다름)";
  const texture = name === "태양" ? `텍스처: ${SSS}` : CREDITS[name] || "텍스처: 이 사이트에서 직접 만든 표현";
  return `<div class="planet-data-credits"><small>3D ${texture}</small><small>공전 요소: ${orbit}</small>
<small>수치: ${link("https://nssdc.gsfc.nasa.gov/planetary/factsheet/", "NASA GSFC 행성 자료")} (근삿값)</small></div>
<small class="planet-approximation">크기 비율은 실제와 같지만 잘 보이도록 궤도에 비해 확대했고, 위성과 행성 사이 거리는 줄였습니다. 태양시는 시각화를 바탕으로 한 추정이며 시민 시각이 아닙니다.</small>`;
}

function closeBody() {
  if (focusName && cameraGoal.focusOffset) {
    const position = bodyPoint(focusName, julianDay(simulationTime));
    camera.target = position.map((value, index) => value + cameraGoal.focusOffset[index]);
    camera.focusOffset = null;
  }
  bodyPanel.hidden = true;
  focusName = null;
  window.focusRadius = 0;
}

function openBody(name) {
  choosePlanet(null);
  focusName = name;
  surfaceText = "";
  const jd = julianDay(simulationTime), radius = bodyRadius(name);
  window.focusRadius = radius;
  camera.focusOffset = [0, 0, 0];
  camera.target = bodyPoint(name, jd);
  camera.distance = radius * (name === "태양" ? 7 : 8);
  if (MOONS[name]) {
    const dir = moonDirection(name, jd - 2451545, MOONS[name][2]);
    // 햇빛 받는 면이 보이는 쪽에서 시작 (행성 속으로 들어가면 반대쪽으로)
    const p = bodyPoint(name, jd), sunward = Math.atan2(-p[1], -p[0]), toHost = Math.atan2(-dir[1], -dir[0]);
    camera.yaw = sunward + 0.6;
    if (Math.cos(camera.yaw - toHost) > 0.6) camera.yaw = sunward - 0.9;
    camera.pitch = 0.3;
  }
  if (name === "명왕성") {
    camera.yaw = bodyModel(name, jd).primeMeridian[0] * Math.PI / 180;
    camera.pitch = 0.12;
  }
  const [src, credit, photoAlt] = bodyPhoto(name);
  bodyPanel.innerHTML = `<button class="planet-info-close" type="button" aria-label="닫기">×</button><strong>${name}</strong>
<span class="body-sun"></span>
<small>${NOTICE}</small>
<div class="planet-photo-frame"><img id="body-photo" src="${src}" alt="${photoAlt}" style="display:block;width:100%;max-height:180px;object-fit:contain;background:#000"></div>
${credit}
<span class="body-facts" style="white-space:pre-line;line-height:1.8"></span>
${bodySources(name)}`;
  const img = bodyPanel.querySelector("img");
  img.onerror = () => img.replaceWith("사진을 불러오지 못했어요. 출처 링크에서 볼 수 있습니다.");
  bodyPanel.querySelector("button").onclick = closeBody;
  showFacts();
  bodyPanel.hidden = false;
}

function openAsteroidBelt() {
  choosePlanet(null);
  focusName = null;
  window.focusRadius = 0;
  camera.focusOffset = null;
  camera.target = [2.8 * Math.cos(2.4), 2.8 * Math.sin(2.4), 0];
  camera.distance = 2.8 / 3;
  bodyPanel.innerHTML = `<button class="planet-info-close" type="button" aria-label="닫기">×</button><strong>소행성대 · 실제 탐사선 사진</strong>
<small>점들은 실제 소행성의 위치가 아닌 분포 시각화입니다. 아래는 소행성대 전체 사진이 아니라 NEAR Shoemaker가 촬영한 실제 소행성 433 에로스의 대표 사진입니다.</small>
<div class="planet-photo-frame"><img src="assets/photos/eros.jpg" alt="NEAR Shoemaker가 촬영한 소행성 433 에로스의 대형 분화구" style="display:block;width:100%;max-height:180px;object-fit:contain;background:#000"></div>
${arrow("https://images.nasa.gov/details/PIA02481", "Large Crater on Eros · NASA/JPL/JHUAPL · NEAR Shoemaker 실제 관측 사진")}
<small>사진 촬영: 2000-06-10 · 사진 설명과 제작자 정보는 NASA 이미지 자료 레코드에서 확인했습니다.</small>`;
  bodyPanel.querySelector("button").onclick = closeBody;
  bodyPanel.querySelector("img").onerror = (event) => {
    event.currentTarget.replaceWith("사진을 불러오지 못했어요. 출처 링크에서 확인해 주세요.");
  };
  bodyPanel.hidden = false;
}

function showFacts() {
  bodyPanel.querySelector(".body-sun").textContent = surfaceText || "표면을 클릭하면 해당 위치의 태양시를 추정합니다.";
  bodyPanel.querySelector(".body-facts").textContent = facts(focusName);
}
setInterval(() => { if (!bodyPanel.hidden) showFacts(); }, 1000);

const planetChoose = choosePlanet;
choosePlanet = function (planet) {
  if (blockPlanet) return;
  closeBody();
  planetChoose(planet);
  if (planet && Object.values(MOONS).some((m) => m[0] === planet.key)) camera.distance = planet.visualRadius * 9;
};

let downAt = null, blockPlanet = false;
// 가장 앞에 있는 태양·위성·명왕성을 클릭했는지 확인
function bodyHit(e) {
  const near = (x, y, r) => Math.hypot(e.clientX - x, e.clientY - y) <= Math.max(12, r + 3);
  const hit = visibleBodies.filter((b) => near(b.x, b.y, b.r)).sort((a, b) => a.depth - b.depth)[0];
  const covered = hit && projectedPlanets.some((p) => p.depth > 0 && p.depth < hit.depth && Math.hypot(e.clientX - p.x, e.clientY - p.y) < p.planetRadius * p.perspective);
  return covered ? null : hit;
}
// 뒤에 있는 행성이 대신 선택되지 않게 먼저 확인
sceneCanvas.addEventListener("pointerup", (e) => { blockPlanet = Boolean(nameAt(e) || bodyHit(e)); }, true);
sceneCanvas.addEventListener("pointerdown", (e) => { downAt = [e.clientX, e.clientY]; });
sceneCanvas.addEventListener("pointerup", (e) => {
  if (e.button !== 0 || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  const label = nameAt(e);
  const hit = label ? null : bodyHit(e);
  blockPlanet = false;
  if (label) return label.go();
  if (!hit) return;
  if (hit.name !== focusName) return openBody(hit.name);
  inspectBody(hit.name, e);
  showFacts();
});

/* 행성 크기 조절: 0 = 실제 비율 */
const sizeBox = document.createElement("div");
sizeBox.style.cssText = "position:absolute;z-index:4;left:28px;top:245px;width:190px;display:grid;gap:6px;padding:10px;border:1px solid rgba(226,214,245,.2);background:rgba(13,11,22,.9);color:#f1eee7;font-size:11px";
sizeBox.innerHTML = `<label for="size-range">행성 크기 <output>0</output></label><input id="size-range" type="range" min="0" max="100" value="0">`;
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
layout.textContent = "@media (max-width:700px){#size-range{width:100%}}@media (min-width:701px){.planet-tooltip{top:200px;max-height:calc(100vh - 230px)}}";
document.head.append(layout);


/* 안내 문구, 태양시 줄을 위로 */
const notice = document.createElement("small");
notice.textContent = NOTICE;
document.querySelector("#planet-tooltip .planet-photo-frame").before(notice);
document.getElementById("tooltip-name").after(document.getElementById("tooltip-dayphase"));
sceneCanvas.addEventListener("pointermove", (e) => { if (!e.buttons && nameAt(e)) sceneCanvas.style.cursor = "pointer"; });
