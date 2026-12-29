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
let lastFrame = 0;
let simulationTime = Date.now();
let simulationSpeed = 30;
let camera = { target: [0, 0, 0], yaw: -0.48, pitch: 1.08, scale: 13 };
let drag = null;
let pointerPosition = null;
let projectedPlanets = [];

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
  camera.scale = Math.min(camera.scale, Math.max(5, width / 70));
  stars = Array.from({ length: Math.min(220, Math.floor(width / 7)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.2,
    a: Math.random() * 0.7 + 0.15,
    s: Math.random() * 0.012 + 0.003
  }));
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
  const radius = planet.radius * Math.max(0.72, Math.min(1.4, projected.perspective));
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
  context.font = '11px "DM Mono", monospace';
  context.fillText("태양 · 원점", center.x + 12, center.y - 12);
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const year = date.getUTCFullYear();
  const yearText = year <= 0 ? `기원전 ${1 - year}년` : `${year}년`;
  return `${yearText} ${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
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

function updateTooltip(planet, position) {
  if (!planet || !position) {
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
  tooltip.style.left = `${Math.min(position.x + 18, window.innerWidth - 246)}px`;
  tooltip.style.top = `${Math.min(position.y + 18, window.innerHeight - 154)}px`;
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
    return { planet, ...drawPlanet(sceneContext, planet, point, project(point, width, height), false) };
  });
  if (pointerPosition && !drag) {
    const hit = projectedPlanets
      .map((item) => ({ item, distance: Math.hypot(item.x - pointerPosition.x, item.y - pointerPosition.y) }))
      .filter(({ item, distance }) => distance <= item.radius + 9)
      .sort((a, b) => a.distance - b.distance)[0];
    if (hit) {
      const item = hit.item;
      drawPlanet(sceneContext, item.planet, item.point, item, true);
      sceneContext.fillStyle = "#f5f0ff";
      sceneContext.font = '11px "DM Mono", monospace';
      sceneContext.fillText(item.planet.name, item.x + item.radius + 8, item.y - item.radius - 5);
      updateTooltip(item.planet, pointerPosition);
    } else {
      updateTooltip(null, null);
    }
  } else if (!drag) {
    updateTooltip(null, null);
  }
  drawMinimap(jd);
  setCoordinates();
  document.getElementById("simulation-date").textContent =
    `${formatDate(simulationTime)} · ${simulationSpeed.toLocaleString("ko-KR")}일/초`;
}

function animate(time) {
  const deltaSeconds = lastFrame ? Math.min((time - lastFrame) / 1000, 0.1) : 0;
  lastFrame = time;
  drawStars(time);
  if (entered) {
    const nextTime = simulationTime + deltaSeconds * simulationSpeed * DAY_MS;
    simulationTime = Math.min(nextTime, (MAX_JD - 2440587.5) * DAY_MS);
    drawScene();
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
document.getElementById("time-speed").addEventListener("change", (event) => {
  simulationSpeed = Number(event.currentTarget.value);
});
sceneCanvas.addEventListener("contextmenu", (event) => event.preventDefault());
sceneCanvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 && event.button !== 2) return;
  drag = { button: event.button, x: event.clientX, y: event.clientY };
  sceneCanvas.setPointerCapture(event.pointerId);
  sceneCanvas.classList.add(event.button === 2 ? "is-panning" : "is-rotating");
});
sceneCanvas.addEventListener("pointermove", (event) => {
  pointerPosition = { x: event.clientX, y: event.clientY };
  if (!drag) return;
  const deltaX = event.clientX - drag.x;
  const deltaY = event.clientY - drag.y;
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
  drag = null;
  sceneCanvas.classList.remove("is-panning", "is-rotating");
  if (sceneCanvas.hasPointerCapture(event.pointerId)) sceneCanvas.releasePointerCapture(event.pointerId);
}
sceneCanvas.addEventListener("pointerup", endDrag);
sceneCanvas.addEventListener("pointercancel", endDrag);
sceneCanvas.addEventListener("pointerleave", () => {
  if (!drag) {
    pointerPosition = null;
    updateTooltip(null, null);
  }
});
sceneCanvas.addEventListener("wheel", (event) => {
  event.preventDefault();
  camera.scale = Math.max(5, Math.min(48, camera.scale * Math.exp(-event.deltaY * 0.001)));
}, { passive: false });
