const starCanvas = document.getElementById("stars");
const starContext = starCanvas.getContext("2d");
const sceneCanvas = document.getElementById("solar-scene");
const sceneContext = sceneCanvas.getContext("2d");
const minimapCanvas = document.getElementById("solar-minimap");
const minimapContext = minimapCanvas.getContext("2d");
const landing = document.getElementById("landing");
const termsPanel = document.getElementById("terms-panel");
const nicknamePanel = document.getElementById("nickname-panel");
const universeScreen = document.getElementById("universe-screen");
const termsCheck = document.getElementById("terms-check");
const termsNext = document.getElementById("terms-next");
const nicknameInput = document.getElementById("nickname");
const tooltip = document.getElementById("planet-tooltip");
const viewToggle = document.getElementById("view-toggle");

const GALACTIC_ORBIT_SECONDS = 60;
const GALACTIC_ORBIT_YEARS = 230000000;

const DAY_MS = 86400000;
const J2000 = Date.UTC(2000, 0, 1, 12);
const MAX_JD = 2817152.49999;
const planets = [
  { name: "수성", color: "#b9a998", period: 87.969, rotation: 58.646, radius: 4.2, coefficients: [0.38709843, 0, 0.20563661, 0.00002123, 7.00559432, -0.00590158, 252.25166724, 149472.67486623, 77.45771895, 0.15940013, 48.33961819, -0.12214182] },
  { name: "금성", color: "#e7bd82", period: 224.701, rotation: -243.025, radius: 5.2, coefficients: [0.72332102, -0.00000026, 0.00676399, -0.00005107, 3.39777545, 0.00043494, 181.97970850, 58517.81560260, 131.76755713, 0.05679648, 76.67261496, -0.27274174] },
  { name: "지구", color: "#79b9ff", period: 365.256, rotation: 0.99727, radius: 5.4, coefficients: [1.00000018, -0.00000003, 0.01673163, -0.00003661, -0.00054346, -0.01337178, 100.46691572, 35999.37306329, 102.93005885, 0.31795260, -5.11260389, -0.24123856] },
  { name: "화성", color: "#ed866d", period: 686.980, rotation: 1.02596, radius: 4.8, coefficients: [1.52371243, 0.00000097, 0.09336511, 0.00009149, 1.85181869, -0.00724757, -4.56813164, 19140.29934243, -23.91744784, 0.45223625, 49.71320984, -0.26852431] },
  { name: "목성", color: "#e3b88e", period: 4332.589, rotation: 0.41354, radius: 10.5, coefficients: [5.20248019, -0.00002864, 0.04853590, 0.00018026, 1.29861416, -0.00322699, 34.33479152, 3034.90371757, 14.27495244, 0.18199196, 100.29282654, 0.13024619], correction: [-0.00012452, 0.06064060, -0.35635438, 38.35125] },
  { name: "토성", color: "#dfce9d", period: 10759.22, rotation: 0.444, radius: 9.2, rings: true, coefficients: [9.54149883, -0.00003065, 0.05550825, -0.00032044, 2.49424102, 0.00451969, 50.07571329, 1222.11494724, 92.86136063, 0.54179478, 113.63998702, -0.25015002], correction: [0.00025899, -0.13434469, 0.87320147, 38.35125] },
  { name: "천왕성", color: "#8edbd5", period: 30688.5, rotation: -0.718, radius: 7.8, coefficients: [19.18797948, -0.00020455, 0.04685740, -0.00001550, 0.77298127, -0.00180155, 314.20276625, 428.49512595, 172.43404441, 0.09266985, 73.96250215, 0.05739699], correction: [0.00058331, -0.97731848, 0.17689245, 7.67025] },
  { name: "해왕성", color: "#7898ed", period: 60182, rotation: 0.671, radius: 7.9, coefficients: [30.06952752, 0.00006447, 0.00895439, 0.00000818, 1.77005520, 0.00022400, 304.22289287, 218.46515314, 46.68158724, 0.01009938, 131.78635853, -0.00606302], correction: [-0.00041348, 0.68346318, -0.10162547, 7.67025] }
];

let stars = [];
let entered = false;
let simulationTime = Date.now();
let camera = { target: [0, 0, 0], yaw: -0.48, pitch: 1.08, scale: 25 };
let drag = null;
let pointerPosition = null;
let projectedPlanets = [];
let selectedPlanet = null;
let galaxyMode = false;
let galaxyStartedAt = 0;
let galaxyStars = [];

function setCanvasSize(canvas, context, width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  setCanvasSize(starCanvas, starContext, width, height);
  setCanvasSize(sceneCanvas, sceneContext, width, height);
  const mapBounds = minimapCanvas.getBoundingClientRect();
  setCanvasSize(minimapCanvas, minimapContext, mapBounds.width, mapBounds.height);
  camera.scale = Math.min(camera.scale, Math.max(16, width / 35));
  stars = Array.from({ length: Math.min(220, Math.floor(width / 7)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.2,
    a: Math.random() * 0.7 + 0.15,
    s: Math.random() * 0.012 + 0.003
  }));
  galaxyStars = Array.from({ length: 520 }, (_, index) => {
    const angle = index * 2.399963229728653;
    const radius = Math.sqrt((index + 0.5) / 520) * 68;
    return {
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle) * 0.58,
      radius: Math.random() * 1.4 + 0.25,
      alpha: Math.random() * 0.55 + 0.12
    };
  });
}

function drawStars(time) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  starContext.clearRect(0, 0, width, height);
  for (const star of stars) {
    const alpha = star.a + Math.sin(time * star.s) * 0.18;
    starContext.beginPath();
    starContext.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    starContext.fillStyle = `rgba(220, 214, 231, ${Math.max(0.05, alpha)})`;
    starContext.fill();
  }
}

function julianDay(timestamp) {
  return timestamp / DAY_MS + 2440587.5;
}

function elementsAt(planet, jd) {
  const T = (jd - 2451545) / 36525;
  const c = planet.coefficients;
  let longitude = c[6] + c[7] * T;
  if (planet.correction) {
    const [b, cosine, sine, frequency] = planet.correction;
    const angle = frequency * T * Math.PI / 180;
    longitude += b * T * T + cosine * Math.cos(angle) + sine * Math.sin(angle);
  }
  return {
    a: c[0] + c[1] * T,
    e: c[2] + c[3] * T,
    inclination: c[4] + c[5] * T,
    longitude,
    perihelion: c[8] + c[9] * T,
    node: c[10] + c[11] * T
  };
}

function orbitalPosition(elements, eccentricAnomaly) {
  const { a, e, inclination, perihelion, node } = elements;
  const xOrbit = a * (Math.cos(eccentricAnomaly) - e);
  const yOrbit = a * Math.sqrt(1 - e * e) * Math.sin(eccentricAnomaly);
  const argument = (perihelion - node) * Math.PI / 180;
  const inc = inclination * Math.PI / 180;
  const ascendingNode = node * Math.PI / 180;
  const xPlane = xOrbit * Math.cos(argument) - yOrbit * Math.sin(argument) * Math.cos(inc);
  const yPlane = xOrbit * Math.sin(argument) + yOrbit * Math.cos(argument) * Math.cos(inc);
  return [
    xPlane * Math.cos(ascendingNode) - yPlane * Math.sin(ascendingNode),
    xPlane * Math.sin(ascendingNode) + yPlane * Math.cos(ascendingNode),
    yOrbit * Math.sin(argument) * Math.sin(inc)
  ];
}

function solveKepler(meanAnomaly, eccentricity) {
  let eccentricAnomaly = meanAnomaly;
  for (let i = 0; i < 12; i += 1) {
    const delta = (eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly)
      / (1 - eccentricity * Math.cos(eccentricAnomaly));
    eccentricAnomaly -= delta;
    if (Math.abs(delta) < 1e-10) break;
  }
  return eccentricAnomaly;
}

function currentPosition(planet, jd) {
  const elements = elementsAt(planet, jd);
  const meanAnomaly = (elements.longitude - elements.perihelion) * Math.PI / 180;
  const normalizedAnomaly = ((meanAnomaly + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return orbitalPosition(elements, solveKepler(normalizedAnomaly, elements.e));
}

function project(point, width, height) {
  const dx = point[0] - camera.target[0];
  const dy = point[1] - camera.target[1];
  const dz = point[2] - camera.target[2];
  const yawX = dx * Math.cos(camera.yaw) - dy * Math.sin(camera.yaw);
  const yawY = dx * Math.sin(camera.yaw) + dy * Math.cos(camera.yaw);
  const vertical = yawY * Math.sin(camera.pitch) + dz * Math.cos(camera.pitch);
  const depth = yawY * Math.cos(camera.pitch) - dz * Math.sin(camera.pitch);
  const focalLength = Math.max(800, Math.min(width, height) * 1.3);
  const perspective = focalLength / Math.max(260, focalLength + depth * camera.scale);
  return {
    x: width / 2 + yawX * camera.scale * perspective,
    y: height / 2 - vertical * camera.scale * perspective,
    perspective,
    depth
  };
}

function drawOrbit(context, planet, jd, width, height) {
  const elements = elementsAt(planet, jd);
  context.beginPath();
  for (let step = 0; step <= 180; step += 1) {
    const point = orbitalPosition(elements, step / 180 * Math.PI * 2);
    const projected = project(point, width, height);
    if (step === 0) context.moveTo(projected.x, projected.y);
    else context.lineTo(projected.x, projected.y);
  }
  context.strokeStyle = `${planet.color}65`;
  context.lineWidth = 1;
  context.stroke();
}

function drawPlanet(context, planet, point, projected, hovered) {
  const radius = Math.max(7, planet.radius * 1.65 * Math.max(0.72, Math.min(1.4, projected.perspective)));
  context.save();
  context.shadowColor = planet.color;
  context.shadowBlur = hovered ? 22 : 11;
  context.beginPath();
  context.arc(projected.x, projected.y, radius + (hovered ? 2 : 0), 0, Math.PI * 2);
  context.fillStyle = planet.color;
  context.fill();
  context.shadowBlur = 0;
  context.beginPath();
  context.arc(projected.x - radius * 0.28, projected.y - radius * 0.25, radius * 0.68, 0, Math.PI * 2);
  context.fillStyle = "rgba(255,255,255,.24)";
  context.fill();
  if (planet.rings) {
    context.translate(projected.x, projected.y);
    context.rotate(-0.22);
    context.beginPath();
    context.ellipse(0, 0, radius * 1.85, radius * 0.52, 0, 0, Math.PI * 2);
    context.strokeStyle = "rgba(244,224,172,.76)";
    context.lineWidth = 2;
    context.stroke();
  }
  context.restore();
  return { ...projected, radius, point };
}

function drawSun(context, width, height) {
  const center = project([0, 0, 0], width, height);
  const glow = context.createRadialGradient(center.x, center.y, 1, center.x, center.y, 34);
  glow.addColorStop(0, "rgba(255,231,171,.95)");
  glow.addColorStop(0.2, "rgba(255,183,91,.38)");
  glow.addColorStop(1, "rgba(255,164,83,0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(center.x, center.y, 34, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(center.x, center.y, 7, 0, Math.PI * 2);
  context.fillStyle = "#fff0b9";
  context.shadowColor = "#ffb650";
  context.shadowBlur = 20;
  context.fill();
  context.shadowBlur = 0;
  context.fillStyle = "#f5ddb3";
  context.font = '11px "DM Mono", "Malgun Gothic", sans-serif';
  context.fillText("태양 · 원점", center.x + 12, center.y - 12);
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const year = date.getUTCFullYear();
  const yearText = year <= 0 ? `기원전 ${1 - year}년` : `${year}년`;
  const time = date.toLocaleTimeString("ko-KR", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  return `${yearText} ${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일 · ${time} UTC`;
}

function drawMinimap(jd) {
  const bounds = minimapCanvas.getBoundingClientRect();
  const width = bounds.width;
  const height = bounds.height;
  if (!width || !height) return;
  minimapContext.clearRect(0, 0, width, height);
  const centerX = width / 2;
  const centerY = height / 2;
  const scale = Math.min((width - 28) / 68, (height - 24) / 68);
  for (const planet of planets) {
    const elements = elementsAt(planet, jd);
    minimapContext.beginPath();
    for (let step = 0; step <= 120; step += 1) {
      const point = orbitalPosition(elements, step / 120 * Math.PI * 2);
      const x = centerX + point[0] * scale;
      const y = centerY - point[1] * scale;
      if (step === 0) minimapContext.moveTo(x, y);
      else minimapContext.lineTo(x, y);
    }
    minimapContext.strokeStyle = `${planet.color}50`;
    minimapContext.lineWidth = 0.8;
    minimapContext.stroke();
    const point = currentPosition(planet, jd);
    minimapContext.beginPath();
    minimapContext.arc(centerX + point[0] * scale, centerY - point[1] * scale, 2.3, 0, Math.PI * 2);
    minimapContext.fillStyle = planet.color;
    minimapContext.fill();
  }
  minimapContext.beginPath();
  minimapContext.arc(centerX, centerY, 3.2, 0, Math.PI * 2);
  minimapContext.fillStyle = "#fff0b9";
  minimapContext.fill();
}

function setCoordinates() {
  const [x, y, z] = camera.target;
  document.getElementById("view-coordinates").textContent =
    `X ${x >= 0 ? "+" : ""}${x.toFixed(2)} AU　Y ${y >= 0 ? "+" : ""}${y.toFixed(2)} AU　Z ${z >= 0 ? "+" : ""}${z.toFixed(2)} AU`;
}

function dayPhase(planet, timestamp) {
  const daysFromJ2000 = (timestamp - J2000) / DAY_MS;
  const hours = ((daysFromJ2000 / planet.rotation * 24) % 24 + 24) % 24;
  const phase = hours < 5 ? "새벽" : hours < 12 ? "오전" : hours < 18 ? "오후" : "밤";
  return `추정 태양시 ${Math.floor(hours).toString().padStart(2, "0")}시 · ${phase}`;
}

function updateTooltip(planet) {
  if (!planet) {
    tooltip.hidden = true;
    return;
  }
  const jd = julianDay(simulationTime);
  const distance = Math.hypot(...currentPosition(planet, jd));
  document.getElementById("tooltip-name").textContent = planet.name;
  document.getElementById("tooltip-period").textContent = `공전 주기　${planet.period.toLocaleString("ko-KR")}일`;
  document.getElementById("tooltip-distance").textContent = `태양 거리　${distance.toFixed(3)} AU`;
  document.getElementById("tooltip-dayphase").textContent = dayPhase(planet, simulationTime);
  tooltip.hidden = false;
}

function hitTestPlanet(x, y) {
  return projectedPlanets
    .map((item) => ({ item, distance: Math.hypot(item.x - x, item.y - y) }))
    .filter(({ item, distance }) => distance <= item.radius + 12)
    .sort((a, b) => a.distance - b.distance)[0]?.item ?? null;
}

function drawScene() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  sceneContext.clearRect(0, 0, width, height);
  const jd = julianDay(simulationTime);
  for (const planet of planets) drawOrbit(sceneContext, planet, jd, width, height);
  drawSun(sceneContext, width, height);
  projectedPlanets = planets.map((planet) => {
    const point = currentPosition(planet, jd);
    const projected = project(point, width, height);
    return { planet, point, ...projected, radius: Math.max(7, planet.radius * 1.65 * Math.max(0.72, Math.min(1.4, projected.perspective))) };
  });
  const hovered = pointerPosition && !drag ? hitTestPlanet(pointerPosition.x, pointerPosition.y) : null;
  for (const item of projectedPlanets) {
    const isHovered = hovered === item;
    const isSelected = selectedPlanet === item.planet;
    drawPlanet(sceneContext, item.planet, item.point, item, isHovered || isSelected);
    if (isSelected || (isHovered && !selectedPlanet)) {
      sceneContext.fillStyle = "#f5f0ff";
      sceneContext.font = '600 12px system-ui, "Malgun Gothic", sans-serif';
      sceneContext.fillText(item.planet.name, item.x + item.radius + 9, item.y - item.radius - 6);
    }
  }
  updateTooltip(selectedPlanet);
  drawMinimap(jd);
  setCoordinates();
  document.getElementById("simulation-date").textContent =
    formatDate(simulationTime);
}

function drawGalaxyScene(time) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  sceneContext.clearRect(0, 0, width, height);

  const centerX = width / 2;
  const centerY = height / 2;
  const orbitRadius = Math.min(width, height) * 0.32;
  const verticalScale = 0.58;
  const scale = orbitRadius / 26.6;
  const angle = ((time - galaxyStartedAt) / 1000 / GALACTIC_ORBIT_SECONDS) * Math.PI * 2;
  const galaxyX = centerX - Math.cos(angle) * orbitRadius;
  const galaxyY = centerY - Math.sin(angle) * orbitRadius * verticalScale;

  const halo = sceneContext.createRadialGradient(galaxyX, galaxyY, 0, galaxyX, galaxyY, scale * 68);
  halo.addColorStop(0, "rgba(255,220,175,.34)");
  halo.addColorStop(0.12, "rgba(221,174,255,.2)");
  halo.addColorStop(0.42, "rgba(102,122,218,.09)");
  halo.addColorStop(1, "rgba(48,62,120,0)");
  sceneContext.fillStyle = halo;
  sceneContext.fillRect(0, 0, width, height);

  sceneContext.save();
  sceneContext.globalCompositeOperation = "screen";
  for (let arm = 0; arm < 4; arm += 1) {
    sceneContext.beginPath();
    for (let step = 0; step <= 140; step += 1) {
      const radius = 2 + step / 140 * 65;
      const spiralAngle = arm * Math.PI / 2 + radius * 0.105;
      const x = galaxyX + Math.cos(spiralAngle) * radius * scale;
      const y = galaxyY + Math.sin(spiralAngle) * radius * scale * verticalScale;
      if (step === 0) sceneContext.moveTo(x, y);
      else sceneContext.lineTo(x, y);
    }
    sceneContext.strokeStyle = arm % 2 ? "rgba(130,162,255,.12)" : "rgba(228,175,255,.14)";
    sceneContext.lineWidth = scale * 2.1;
    sceneContext.lineCap = "round";
    sceneContext.stroke();
    sceneContext.strokeStyle = "rgba(224,219,255,.18)";
    sceneContext.lineWidth = Math.max(1, scale * 0.34);
    sceneContext.stroke();
  }
  sceneContext.restore();

  sceneContext.save();
  sceneContext.setLineDash([4, 8]);
  sceneContext.beginPath();
  sceneContext.ellipse(galaxyX, galaxyY, orbitRadius, orbitRadius * verticalScale, 0, 0, Math.PI * 2);
  sceneContext.strokeStyle = "rgba(255,216,158,.42)";
  sceneContext.lineWidth = 1.5;
  sceneContext.stroke();
  sceneContext.restore();

  for (const star of galaxyStars) {
    const x = galaxyX + star.x * scale;
    const y = galaxyY + star.y * scale;
    if (x < -3 || x > width + 3 || y < -3 || y > height + 3) continue;
    sceneContext.beginPath();
    sceneContext.arc(x, y, star.radius, 0, Math.PI * 2);
    sceneContext.fillStyle = `rgba(228,225,255,${star.alpha})`;
    sceneContext.fill();
  }

  const core = sceneContext.createRadialGradient(galaxyX, galaxyY, 1, galaxyX, galaxyY, scale * 11);
  core.addColorStop(0, "rgba(255,244,215,.92)");
  core.addColorStop(0.12, "rgba(255,211,174,.48)");
  core.addColorStop(1, "rgba(255,189,147,0)");
  sceneContext.fillStyle = core;
  sceneContext.beginPath();
  sceneContext.arc(galaxyX, galaxyY, scale * 11, 0, Math.PI * 2);
  sceneContext.fill();
  sceneContext.beginPath();
  sceneContext.arc(galaxyX, galaxyY, Math.max(3, scale * 0.8), 0, Math.PI * 2);
  sceneContext.fillStyle = "#fff2d8";
  sceneContext.fill();

  const sunGlow = sceneContext.createRadialGradient(centerX, centerY, 1, centerX, centerY, 28);
  sunGlow.addColorStop(0, "rgba(255,241,192,.95)");
  sunGlow.addColorStop(0.2, "rgba(255,187,100,.42)");
  sunGlow.addColorStop(1, "rgba(255,164,83,0)");
  sceneContext.fillStyle = sunGlow;
  sceneContext.beginPath();
  sceneContext.arc(centerX, centerY, 28, 0, Math.PI * 2);
  sceneContext.fill();
  sceneContext.beginPath();
  sceneContext.arc(centerX, centerY, 5.5, 0, Math.PI * 2);
  sceneContext.fillStyle = "#fff1bc";
  sceneContext.shadowColor = "#ffb650";
  sceneContext.shadowBlur = 18;
  sceneContext.fill();
  sceneContext.shadowBlur = 0;

  sceneContext.font = '600 12px system-ui, "Malgun Gothic", sans-serif';
  sceneContext.fillStyle = "#fff2d8";
  sceneContext.fillText("은하 중심", galaxyX + 12, galaxyY - 12);
  sceneContext.fillStyle = "#fff1bc";
  sceneContext.fillText("태양", centerX + 12, centerY - 10);
}

function setGalaxyMode(enabled) {
  galaxyMode = enabled;
  galaxyStartedAt = performance.now();
  universeScreen.classList.toggle("galaxy-mode", enabled);
  document.getElementById("scene-eyebrow").textContent = enabled
    ? "은하수 탐사 · 태양의 은하 공전"
    : "태양계 탐사 · 태양 중심 좌표";
  document.getElementById("scene-title").textContent = enabled ? "우리 은하" : "태양계 지도";
  document.getElementById("scene-caption").textContent = enabled
    ? `은하 중심을 도는 태양 · 시각화 속도 ${GALACTIC_ORBIT_SECONDS}초/1회전 · 은하 형태는 개념도`
    : "기원전 3000~기원후 3000년 NASA/JPL 근사 요소 · 행성 크기 확대 표시";
  document.getElementById("galaxy-period").textContent =
    `실제 공전 주기 약 ${GALACTIC_ORBIT_YEARS.toLocaleString("ko-KR")}년`;
  viewToggle.innerHTML = enabled
    ? '태양계로 돌아가기 <span aria-hidden="true">↙</span>'
    : '태양 공전 보기 <span aria-hidden="true">↗</span>';
}

function animate(time) {
  drawStars(time);
  if (entered) {
    simulationTime = Math.min(Date.now(), (MAX_JD - 2440587.5) * DAY_MS);
    if (galaxyMode) drawGalaxyScene(time);
    else drawScene();
  }
  requestAnimationFrame(animate);
}

function enterUniverse(nickname) {
  localStorage.setItem("otherworldNickname", nickname);
  simulationTime = Date.now();
  document.getElementById("explorer-name").textContent = nickname;
  nicknamePanel.hidden = true;
  universeScreen.hidden = false;
  entered = true;
  document.body.classList.add("in-universe");
  resize();
}

function showTerms() {
  landing.hidden = true;
  termsPanel.hidden = false;
}

function continueToNickname() {
  if (!termsCheck.checked) return;
  termsPanel.hidden = true;
  nicknamePanel.hidden = false;
  nicknameInput.focus();
}

function panCamera(deltaX, deltaY) {
  const right = [Math.cos(camera.yaw), -Math.sin(camera.yaw), 0];
  const up = [
    Math.sin(camera.yaw) * Math.sin(camera.pitch),
    Math.cos(camera.yaw) * Math.sin(camera.pitch),
    Math.cos(camera.pitch)
  ];
  const focalLength = Math.max(800, Math.min(window.innerWidth, window.innerHeight) * 1.3);
  const unitsPerPixel = (focalLength + camera.scale * camera.target[1]) / (focalLength * camera.scale);
  for (let axis = 0; axis < 3; axis += 1) {
    camera.target[axis] += (-deltaX * right[axis] + deltaY * up[axis]) * unitsPerPixel;
  }
}

resize();
requestAnimationFrame(animate);
window.addEventListener("resize", resize);
document.getElementById("start-button").addEventListener("click", showTerms);
termsCheck.addEventListener("change", () => {
  termsNext.disabled = !termsCheck.checked;
});
termsNext.addEventListener("click", continueToNickname);
nicknameInput.addEventListener("input", () => nicknameInput.setCustomValidity(""));
document.getElementById("nickname-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const nickname = nicknameInput.value.trim();
  if (!nickname) {
    nicknameInput.setCustomValidity("닉네임을 입력해 주세요.");
    nicknameInput.reportValidity();
    return;
  }
  enterUniverse(nickname);
});
viewToggle.addEventListener("click", () => {
  setGalaxyMode(!galaxyMode);
});
document.getElementById("planet-info-close").addEventListener("click", () => {
  selectedPlanet = null;
  updateTooltip(null);
});
sceneCanvas.addEventListener("contextmenu", (event) => event.preventDefault());
sceneCanvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 && event.button !== 2) return;
  drag = { button: event.button, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
  sceneCanvas.setPointerCapture(event.pointerId);
  sceneCanvas.classList.add(event.button === 2 ? "is-panning" : "is-rotating");
});
sceneCanvas.addEventListener("pointermove", (event) => {
  pointerPosition = { x: event.clientX, y: event.clientY };
  if (!drag) return;
  const deltaX = event.clientX - drag.x;
  const deltaY = event.clientY - drag.y;
  if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 5) drag.moved = true;
  if (drag.button === 2) {
    panCamera(deltaX, deltaY);
  } else {
    camera.yaw += deltaX * 0.006;
    camera.pitch = Math.max(0.12, Math.min(1.48, camera.pitch + deltaY * 0.006));
  }
  drag.x = event.clientX;
  drag.y = event.clientY;
});
function endDrag(event) {
  if (!drag) return;
  const wasClick = event.type === "pointerup" && drag.button === 0 && !drag.moved;
  drag = null;
  sceneCanvas.classList.remove("is-panning", "is-rotating");
  if (sceneCanvas.hasPointerCapture(event.pointerId)) sceneCanvas.releasePointerCapture(event.pointerId);
  if (wasClick) {
    const hit = hitTestPlanet(event.clientX, event.clientY);
    selectedPlanet = hit ? hit.planet : null;
    updateTooltip(selectedPlanet);
  }
}
sceneCanvas.addEventListener("pointerup", endDrag);
sceneCanvas.addEventListener("pointercancel", endDrag);
sceneCanvas.addEventListener("pointerleave", () => {
  if (!drag) {
    pointerPosition = null;
  }
});
sceneCanvas.addEventListener("wheel", (event) => {
  event.preventDefault();
  camera.scale = Math.max(8, Math.min(80, camera.scale * Math.exp(-event.deltaY * 0.001)));
}, { passive: false });
