const starCanvas = document.getElementById("stars");
const starContext = starCanvas.getContext("2d");
const sceneCanvas = document.getElementById("solar-scene");
const sceneContext = sceneCanvas.getContext("2d");
const globeCanvas = document.getElementById("planet-globe");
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
const rateSelect = document.getElementById("time-rate");
const countrySelect = document.getElementById("timezone-country");
const countrySearch = document.getElementById("country-search");
const countrySearchOptions = document.getElementById("country-search-options");
const countrySearchStatus = document.getElementById("country-search-status");
const countryClocks = document.getElementById("country-clocks");
const earthTimeControls = document.getElementById("earth-time-controls");
const earthDataStatus = document.getElementById("earth-data-status");
const photo = document.getElementById("planet-photo");
const photoStatus = document.getElementById("planet-photo-status");
const photoCredit = document.getElementById("planet-photo-credit");
const sceneAssetStatus = document.getElementById("scene-asset-status");

const GALACTIC_ORBIT_SECONDS = 60;
const GALACTIC_ORBIT_YEARS = 230000000;

const DAY_MS = 86400000;
const J2000 = Date.UTC(2000, 0, 1, 12);
const MAX_JD = 2817152.49999;
const MAX_SIMULATION_TIME = (MAX_JD - 2440587.5) * DAY_MS;
const AU_KM = 149597870.7;
const SUN_MU_KM3_S2 = 1.32712440018e11;
const planets = [
  { key: "mercury", name: "수성", color: "#b9a998", tint: [1, 1, 1], period: 87.969, rotation: 58.646, obliquity: 0.034, primeMeridian: [329.5988, 6.1385108], visualRadius: 0.0209, image: "mercury-globe.jpg", imageTitle: "수성 렌더링", imageCredit: "Solar System Scope 텍스처 · CC BY 4.0", coefficients: [0.38709843, 0, 0.20563661, 0.00002123, 7.00559432, -0.00590158, 252.25166724, 149472.67486623, 77.45771895, 0.15940013, 48.33961819, -0.12214182] },
  { key: "venus", name: "금성", color: "#e7bd82", tint: [1, 1, 1], period: 224.701, rotation: -243.025, obliquity: 2.64, primeMeridian: [160.20, -1.4813688], visualRadius: 0.0519, image: "assets/photos/venus.jpg", imageTitle: "Global view of Venus from Magellan, Pioneer, and Venera data", imageCredit: "NASA/JPL · Venera 13/14 자료 기반 색상 포함", nasaId: "S91-50688", coefficients: [0.72332102, -0.00000026, 0.00676399, -0.00005107, 3.39777545, 0.00043494, 181.97970850, 58517.81560260, 131.76755713, 0.05679648, 76.67261496, -0.27274174] },
  { key: "earth", name: "지구", color: "#79b9ff", tint: [1, 1, 1], period: 365.256, rotation: 0.99727, obliquity: 23.439, primeMeridian: [190.147, 360.9856235], visualRadius: 0.0547, image: "assets/photos/earth.jpg", imageTitle: "Blue Marble 2012", imageCredit: "NASA/NOAA/GSFC/Suomi NPP/VIIRS/Norman Kuring", nasaId: "GSFC_20171208_Archive_e001386", coefficients: [1.00000018, -0.00000003, 0.01673163, -0.00003661, -0.00054346, -0.01337178, 100.46691572, 35999.37306329, 102.93005885, 0.31795260, -5.11260389, -0.24123856] },
  { key: "mars", name: "화성", color: "#ed866d", tint: [1, 1, 1], period: 686.980, rotation: 1.02596, obliquity: 25.19, primeMeridian: [176.630, 350.89198226], visualRadius: 0.0291, image: "mars-globe.jpg", imageTitle: "화성 렌더링", imageCredit: "Solar System Scope 텍스처 · CC BY 4.0", coefficients: [1.52371243, 0.00000097, 0.09336511, 0.00009149, 1.85181869, -0.00724757, -4.56813164, 19140.29934243, -23.91744784, 0.45223625, 49.71320984, -0.26852431] },
  { key: "jupiter", name: "목성", color: "#e3b88e", tint: [1, 1, 1], period: 4332.589, rotation: 0.41354, obliquity: 3.13, primeMeridian: [284.95, 870.5360000], visualRadius: 0.6000, image: "assets/photos/jupiter.jpg", imageTitle: "First Close-up Image of Jupiter from Voyager 1", imageCredit: "NASA/JPL", nasaId: "PIA00029", coefficients: [5.20248019, -0.00002864, 0.04853590, 0.00018026, 1.29861416, -0.00322699, 34.33479152, 3034.90371757, 14.27495244, 0.18199196, 100.29282654, 0.13024619], correction: [-0.00012452, 0.06064060, -0.35635438, 38.35125] },
  { key: "saturn", name: "토성", color: "#dfce9d", tint: [1, 1, 1], period: 10759.22, rotation: 0.444, obliquity: 26.73, primeMeridian: [38.90, 810.7939024], visualRadius: 0.4998, rings: true, image: "assets/photos/saturn.jpg", imageTitle: "Voyager 1 photograph of Saturn", imageCredit: "NASA/Ames Research Center · Voyager 1", nasaId: "ARC-1980-AC80-7003", coefficients: [9.54149883, -0.00003065, 0.05550825, -0.00032044, 2.49424102, 0.00451969, 50.07571329, 1222.11494724, 92.86136063, 0.54179478, 113.63998702, -0.25015002], correction: [0.00025899, -0.13434469, 0.87320147, 38.35125] },
  { key: "uranus", name: "천왕성", color: "#8edbd5", tint: [1, 1, 1], period: 30688.5, rotation: -0.718, obliquity: 82.23, primeMeridian: [203.81, -501.1600928], visualRadius: 0.2177, image: "assets/photos/uranus.jpg", imageTitle: "Uranus as seen by NASA Voyager 2", imageCredit: "NASA/JPL-Caltech", nasaId: "PIA18182", coefficients: [19.18797948, -0.00020455, 0.04685740, -0.00001550, 0.77298127, -0.00180155, 314.20276625, 428.49512595, 172.43404441, 0.09266985, 73.96250215, 0.05739699], correction: [0.00058331, -0.97731848, 0.17689245, 7.67025] },
  { key: "neptune", name: "해왕성", color: "#7898ed", tint: [1, 1, 1], period: 60182, rotation: 0.671, obliquity: 28.32, primeMeridian: [253.18, 536.3128492], visualRadius: 0.2113, image: "assets/photos/neptune.jpg", imageTitle: "Neptune from Voyager 2", imageCredit: "NASA/JPL", nasaId: "PIA01492", coefficients: [30.06952752, 0.00006447, 0.00895439, 0.00000818, 1.77005520, 0.00022400, 304.22289287, 218.46515314, 46.68158724, 0.01009938, 131.78635853, -0.00606302], correction: [-0.00041348, 0.68346318, -0.10162547, 7.67025] }
];

let stars = [];
let entered = false;
let simulationTime = Date.now();
let simulationRate = 1;
let lastFrameTime = null;
let camera = { target: [0, 0, 0], yaw: -0.48, pitch: 1.08, distance: 72, focusOffset: null };
let drag = null;
let pointerPosition = null;
let projectedPlanets = [];
let selectedPlanet = null;
let galaxyMode = false;
let galaxyStartedAt = 0;
let galaxyStars = [];
let renderer = null;
let selectedSurface = null;
let selectedPhotoKey = null;
let timezoneData = [];
let countryOptions = [];
let countryGeoJson = null;
let clockInterval = null;
let textureStatuses = new Map();
const textureCount = 10;
let timezoneDataFailed = false;
let countryDataFailed = false;
let activeProjectionFrame = null;
const movementKeys = new Set();
const MOVEMENT_KEY_CODES = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);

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
  if (renderer) renderer.resize();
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
    (xOrbit * Math.sin(argument) + yOrbit * Math.cos(argument)) * Math.sin(inc)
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

function visualRadiusAt(planet, jd) {
  return planet.visualRadius; // 행성끼리의 크기 비율은 실제 평균 반지름과 같음
}

function project(point, width, height) {
  const frame = activeProjectionFrame || createProjectionFrame(width, height);
  const dx = point[0] - frame.eye[0];
  const dy = point[1] - frame.eye[1];
  const dz = point[2] - frame.eye[2];
  const depth = dx * frame.forward[0] + dy * frame.forward[1] + dz * frame.forward[2];
  if (depth <= 0) return { x: Number.NaN, y: Number.NaN, perspective: 0, depth };
  const perspective = frame.focalLength / depth;
  return {
    x: width / 2 + (dx * frame.right[0] + dy * frame.right[1] + dz * frame.right[2]) * perspective,
    y: height / 2 - (dx * frame.up[0] + dy * frame.up[1] + dz * frame.up[2]) * perspective,
    perspective,
    depth
  };
}

function createProjectionFrame(width, height) {
  const cosPitch = Math.cos(camera.pitch);
  const eye = [
    camera.target[0] + camera.distance * cosPitch * Math.cos(camera.yaw),
    camera.target[1] + camera.distance * cosPitch * Math.sin(camera.yaw),
    camera.target[2] + camera.distance * Math.sin(camera.pitch)
  ];
  const forward = normalizeVector(camera.target.map((value, index) => value - eye[index]));
  const right = normalizeVector(crossVector(forward, [0, 0, 1]));
  return {
    eye,
    forward,
    right,
    up: crossVector(right, forward),
    focalLength: height / (2 * Math.tan(24 * Math.PI / 180))
  };
}

function normalizeVector(vector) {
  const length = Math.hypot(...vector) || 1;
  return vector.map((component) => component / length);
}

function dotVector(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function crossVector(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

function drawOrbit(context, planet, jd, width, height) {
  const elements = elementsAt(planet, jd);
  let hasVisiblePoint = false;
  context.beginPath();
  for (let step = 0; step <= 180; step += 1) {
    const point = orbitalPosition(elements, step / 180 * Math.PI * 2);
    const projected = project(point, width, height);
    if (projected.depth <= 0) {
      hasVisiblePoint = false;
      continue;
    }
    if (!hasVisiblePoint) context.moveTo(projected.x, projected.y);
    else context.lineTo(projected.x, projected.y);
    hasVisiblePoint = true;
  }
  context.strokeStyle = `${planet.color}65`;
  context.lineWidth = 1;
  context.stroke();
}

function drawSun(context, width, height) {
  const center = project([0, 0, 0], width, height);
  if (center.depth <= 0) return;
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

function solarTimeAtLocation(planet, surface, position, timestamp) {
  if (!surface || !renderer) return null;
  const sunDirection = normalizeVector(position.map((value) => -value));
  const localSun = renderer.worldToLocal(sunDirection, planet, timestamp);
  const subsolarLongitude = Math.atan2(-localSun[2], localSun[0]) * 180 / Math.PI;
  const hourAngle = ((surface.longitude - subsolarLongitude + 180) % 360 + 360) % 360 - 180;
  const hours = ((12 + hourAngle / 15) % 24 + 24) % 24;
  const hour = Math.floor(hours);
  const minutes = Math.floor((hours - hour) * 60);
  const phase = hours < 5 || hours >= 19 ? "밤" : hours < 7 ? "새벽" : hours < 12 ? "오전" : hours < 18 ? "오후" : "밤";
  return `추정 현지 태양시 ${String(hour).padStart(2, "0")}:${String(minutes).padStart(2, "0")} · ${phase}`;
}

function orbitalSpeed(planet, distanceAu) {
  const semiMajorAxisKm = planet.coefficients[0] * AU_KM;
  const currentDistanceKm = distanceAu * AU_KM;
  return Math.sqrt(SUN_MU_KM3_S2 * (2 / currentDistanceKm - 1 / semiMajorAxisKm));
}

function updateTooltip(planet) {
  universeScreen.classList.toggle("planet-selected", Boolean(planet));
  if (!planet) {
    tooltip.hidden = true;
    earthTimeControls.hidden = true;
    selectedSurface = null;
    selectedPhotoKey = null;
    if (clockInterval) window.clearInterval(clockInterval);
    clockInterval = null;
    return;
  }
  const jd = julianDay(simulationTime);
  const position = currentPosition(planet, jd);
  const distance = Math.hypot(...position);
  document.getElementById("tooltip-name").textContent = planet.name;
  document.getElementById("tooltip-period").textContent = `공전 주기　${planet.period.toLocaleString("ko-KR")}일`;
  document.getElementById("tooltip-speed").textContent = `현재 실제 공전 속도　${orbitalSpeed(planet, distance).toFixed(2)} km/s`;
  document.getElementById("tooltip-distance").textContent = `태양 거리　${distance.toFixed(3)} AU`;
  const rotation = Math.abs(planet.rotation);
  const direction = planet.rotation < 0 ? "역행 자전" : "순행 자전";
  document.getElementById("tooltip-rotation").textContent = `자전 주기　${rotation.toLocaleString("ko-KR")}일 · ${direction}`;
  document.getElementById("tooltip-dayphase").textContent = selectedSurface
    ? `${solarTimeAtLocation(planet, selectedSurface, position, simulationTime)} · 위도 ${selectedSurface.latitude.toFixed(1)}°, 경도 ${selectedSurface.longitude.toFixed(1)}°`
    : "표면을 클릭하면 해당 위치의 태양시를 추정합니다.";
  document.getElementById("planet-texture-status").textContent = textureStatuses.has(planet.key)
    ? textureStatuses.get(planet.key) ? "3D 텍스처 준비됨" : "3D 텍스처를 불러오지 못했습니다. 단색 대체 표시 중입니다."
    : "3D 텍스처를 불러오는 중…";
  if (selectedPhotoKey !== planet.key) {
    selectedPhotoKey = planet.key;
    photo.hidden = true;
    photoStatus.hidden = false;
    photoStatus.textContent = "NASA 이미지를 불러오는 중…";
    photo.alt = `${planet.name} · ${planet.imageTitle}`;
    photo.onload = () => {
      photo.hidden = false;
      photoStatus.hidden = true;
    };
    photo.onerror = () => {
      photo.hidden = true;
      photoStatus.hidden = false;
      photoStatus.textContent = "NASA 이미지를 불러오지 못했습니다. 원본 출처 페이지에서 확인해 주세요.";
    };
    photo.src = planet.image;
    photoCredit.href = planet.nasaId ? `https://images.nasa.gov/details/${encodeURIComponent(planet.nasaId)}` : "https://www.solarsystemscope.com/textures/";
    photoCredit.textContent = `${planet.imageTitle} · ${planet.imageCredit} · ${planet.nasaId ? "NASA 출처" : "출처"} ↗`;
  }
  earthTimeControls.hidden = planet.key !== "earth";
  if (planet.key === "earth") {
    if (selectedSurface?.countryCode && countrySelect.querySelector(`option[value="${selectedSurface.countryCode}"]`)) {
      countrySelect.value = selectedSurface.countryCode;
    }
    updateCountryClocks();
  } else if (clockInterval) {
    window.clearInterval(clockInterval);
    clockInterval = null;
  }
  tooltip.hidden = false;
}

function updateCountryClocks() {
  if (selectedPlanet?.key !== "earth" || !timezoneData.length) return;
  const countryCode = countrySelect.value;
  if (!countryCode) return;
  if (clockInterval && clockCountryCode === countryCode) return;
  if (clockInterval) window.clearInterval(clockInterval);
  clockCountryCode = countryCode;
  const zones = timezoneData.filter((zone) => zone.countryCode === countryCode);
  const render = () => {
    countryClocks.replaceChildren();
    const now = new Date();
    for (const zone of zones) {
      let timeText = "이 브라우저에서 지원하지 않는 시간대";
      try {
        timeText = new Intl.DateTimeFormat("ko-KR", {
          timeZone: zone.name,
          month: "numeric",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hourCycle: "h23",
          timeZoneName: "short"
        }).format(now);
      } catch (error) {
        console.warn(`IANA 시간대를 표시할 수 없습니다: ${zone.name}`, error);
      }
      const item = document.createElement("div");
      item.className = "country-clock";
      const label = document.createElement("span");
      const cities = zone.mainCities.filter(Boolean).join(", ");
      label.textContent = `${zone.alternativeName}${cities ? ` · ${cities}` : ""}`;
      const time = document.createElement("time");
      time.dateTime = now.toISOString();
      time.textContent = timeText;
      item.append(label, time);
      countryClocks.append(item);
    }
    if (!zones.length) {
      const empty = document.createElement("span");
      empty.className = "country-clock-empty";
      empty.textContent = "이 국가의 시간대 자료가 없습니다.";
      countryClocks.append(empty);
    }
  };
  render();
  clockInterval = window.setInterval(render, 1000);
}

let clockCountryCode = null;
let earthDataLoadPromise = null;

function localizedCountryName(code, fallback) {
  try {
    return new Intl.DisplayNames(["ko"], { type: "region" }).of(code) || fallback;
  } catch {
    return fallback;
  }
}

function populateCountries() {
  const countries = new Map();
  for (const zone of timezoneData) {
    if (!zone.countryCode || !countries.has(zone.countryCode)) {
      if (zone.countryCode) countries.set(zone.countryCode, zone.countryName);
    }
  }
  countryOptions = Array.from(countries, ([code, fallback]) => ({
    code,
    fallback,
    label: localizedCountryName(code, fallback)
  })).sort((a, b) => a.label.localeCompare(b.label, "ko"));
  countrySelect.replaceChildren();
  countrySearchOptions.replaceChildren();
  for (const country of countryOptions) {
    const option = document.createElement("option");
    option.value = country.code;
    option.textContent = country.label;
    countrySelect.append(option);
    for (const label of new Set([country.label, country.fallback])) {
      const searchOption = document.createElement("option");
      searchOption.value = label;
      countrySearchOptions.append(searchOption);
    }
  }
  countrySelect.value = countries.has("KR") ? "KR" : countryOptions[0]?.code || "";
  syncCountrySearch();
}

function syncCountrySearch() {
  const country = countryOptions.find(({ code }) => code === countrySelect.value);
  if (country) countrySearch.value = country.label;
  countrySearchStatus.textContent = country
    ? `${country.label} 선택됨 · ${countryOptions.length}개 국가 검색 가능`
    : countryOptions.length ? `${countryOptions.length}개 국가 검색 가능` : "국가 자료를 불러오는 중…";
}

function focusCountry(countryCode) {
  if (selectedPlanet?.key !== "earth" || !renderer || !countryGeoJson) return;
  const direction = renderer.countryDirection(countryCode, selectedPlanet, simulationTime);
  if (!direction) return;
  const position = currentPosition(selectedPlanet, julianDay(simulationTime));
  camera.focusOffset = direction.map((component) => component * selectedPlanet.visualRadius * 1.02);
  camera.target = position.map((component, index) => component + camera.focusOffset[index]);
  camera.yaw = Math.atan2(direction[1], direction[0]);
  camera.pitch = Math.max(-1.52, Math.min(1.52, Math.asin(Math.max(-1, Math.min(1, direction[2])))));
  camera.distance = selectedPlanet.visualRadius * 2.6;
}

function selectCountry(countryCode) {
  if (!countryOptions.some(({ code }) => code === countryCode)) return;
  countrySelect.value = countryCode;
  if (selectedSurface) selectedSurface.countryCode = countryCode;
  syncCountrySearch();
  renderer?.setSelectedCountry(countryCode);
  focusCountry(countryCode);
  clockCountryCode = null;
  updateCountryClocks();
}

function updateEarthDataStatus() {
  if (timezoneDataFailed && countryDataFailed) {
    earthDataStatus.textContent = "시간대와 국가 경계 자료를 불러오지 못했습니다. 다시 불러오거나 다른 행성은 계속 탐사할 수 있습니다.";
  } else if (timezoneDataFailed) {
    earthDataStatus.textContent = "IANA 시간대 자료를 불러오지 못했습니다. 국가별 시계를 표시할 수 없습니다.";
  } else if (countryDataFailed) {
    earthDataStatus.textContent = "국가 경계 자료를 불러오지 못했습니다. 아래 국가 선택은 사용할 수 있지만 지구 클릭으로 국가는 찾지 못합니다.";
  } else if (timezoneData.length && countryGeoJson) {
    earthDataStatus.textContent = "국가 경계: Natural Earth · 시간대/서머타임: IANA tzdb · 시계는 실제 현재 시각";
  } else {
    earthDataStatus.textContent = "국가 경계와 IANA 시간대 자료를 불러오는 중…";
  }
}

async function loadEarthData() {
  if (earthDataLoadPromise) return earthDataLoadPromise;
  earthDataLoadPromise = (async () => {
    const [timezoneResult, boundaryResult] = await Promise.allSettled([
      fetch("assets/data/raw-time-zones.json").then((response) => {
        if (!response.ok) throw new Error(`시간대 자료 HTTP ${response.status}`);
        return response.json();
      }),
      fetch("assets/data/ne_110m_admin_0_countries.geojson").then((response) => {
        if (!response.ok) throw new Error(`국가 경계 HTTP ${response.status}`);
        return response.json();
      })
    ]);
    if (timezoneResult.status === "fulfilled") {
      timezoneData = timezoneResult.value;
      populateCountries();
    } else {
      timezoneDataFailed = true;
      console.error("IANA 시간대 자료를 불러오지 못했습니다.", timezoneResult.reason);
    }
    if (boundaryResult.status === "fulfilled") {
      countryGeoJson = boundaryResult.value;
      try {
        renderer?.setCountryBoundaries(countryGeoJson);
        renderer?.setSelectedCountry(countrySelect.value);
        focusCountry(countrySelect.value);
      } catch (error) {
        countryGeoJson = null;
        countryDataFailed = true;
        console.error("국가 경계 지오메트리를 준비하지 못했습니다.", error);
      }
    } else {
      countryDataFailed = true;
      console.error("국가 경계 자료를 불러오지 못했습니다.", boundaryResult.reason);
    }
    updateEarthDataStatus();
    if (selectedPlanet?.key === "earth") updateCountryClocks();
  })();
  return earthDataLoadPromise;
}

function findCountryCode(longitude, latitude) {
  if (!countryGeoJson) return null;
  const pointInRing = (ring) => {
    const longitudes = ring.map(([ringLongitude]) => ringLongitude);
    const crossesAntimeridian = Math.max(...longitudes) - Math.min(...longitudes) > 180;
    let coordinates = ring;
    let testLongitude = longitude;
    if (crossesAntimeridian) {
      let previousLongitude = ring[0][0];
      coordinates = ring.map(([ringLongitude, ringLatitude], index) => {
        if (index === 0) return [ringLongitude, ringLatitude];
        while (ringLongitude - previousLongitude > 180) ringLongitude -= 360;
        while (ringLongitude - previousLongitude < -180) ringLongitude += 360;
        previousLongitude = ringLongitude;
        return [ringLongitude, ringLatitude];
      });
      const center = coordinates.reduce((sum, point) => sum + point[0], 0) / coordinates.length;
      const shift = Math.round((longitude - center) / 360) * 360;
      coordinates = coordinates.map(([ringLongitude, ringLatitude]) => [ringLongitude + shift, ringLatitude]);
      testLongitude += shift;
    }
    let inside = false;
    for (let index = 0, previous = coordinates.length - 1; index < coordinates.length; previous = index, index += 1) {
      const first = coordinates[previous];
      const second = coordinates[index];
      const crosses = (first[1] > latitude) !== (second[1] > latitude)
        && testLongitude < ((second[0] - first[0]) * (latitude - first[1])) / (second[1] - first[1]) + first[0];
      if (crosses) inside = !inside;
    }
    return inside;
  };
  for (const feature of countryGeoJson.features || []) {
    const geometry = feature.geometry;
    if (!geometry) continue;
    const polygons = geometry.type === "Polygon" ? [geometry.coordinates]
      : geometry.type === "MultiPolygon" ? geometry.coordinates : [];
    const contains = polygons.some((polygon) =>
      pointInRing(polygon[0]) && !polygon.slice(1).some(pointInRing)
    );
    if (!contains) continue;
    const properties = feature.properties || {};
    const code = properties.ISO_A2_EH && properties.ISO_A2_EH !== "-99"
      ? properties.ISO_A2_EH
      : properties.ISO_A2 && properties.ISO_A2 !== "-99" ? properties.ISO_A2 : properties.POSTAL;
    if (timezoneData.some((zone) => zone.countryCode === code)) return code;
  }
  return null;
}

function choosePlanet(planet) {
  selectedPlanet = planet;
  selectedSurface = null;
  renderer?.setSelectedCountry(null);
  if (planet) {
    const jd = julianDay(simulationTime);
    const position = currentPosition(planet, jd);
    const planetRadius = visualRadiusAt(planet, jd);
    const right = [-Math.sin(camera.yaw), Math.cos(camera.yaw), 0];
    const cameraUp = [
      -Math.cos(camera.yaw) * Math.sin(camera.pitch),
      -Math.sin(camera.yaw) * Math.sin(camera.pitch),
      Math.cos(camera.pitch)
    ];
    camera.focusOffset = right.map((value, index) =>
      value * planetRadius * 0.45
        - cameraUp[index] * planetRadius * (window.innerWidth <= 700 ? 1 : 0)
    );
    camera.target = position.map((value, index) => value + camera.focusOffset[index]);
    camera.distance = planetRadius * 6.5;
    if (planet.key === "earth" && timezoneData.length) {
      countrySelect.value = countryOptions.some(({ code }) => code === "KR") ? "KR" : countrySelect.value;
      renderer?.setSelectedCountry(countrySelect.value);
      focusCountry(countrySelect.value);
    } else {
      renderer?.setSelectedCountry(null);
    }
    if (planet.key === "earth" && !earthDataLoadPromise) loadEarthData();
  }
  updateTooltip(planet);
}

function inspectSurface(planet, worldNormal) {
  if (!planet || !renderer) return;
  const local = renderer.worldToLocal(worldNormal, planet, simulationTime);
  const latitude = Math.asin(Math.max(-1, Math.min(1, local[1]))) * 180 / Math.PI;
  const longitude = Math.atan2(-local[2], local[0]) * 180 / Math.PI;
  const countryCode = planet.key === "earth" ? findCountryCode(longitude, latitude) : null;
  selectedSurface = { latitude, longitude, countryCode };
  if (countryCode && countryOptions.some(({ code }) => code === countryCode)) selectCountry(countryCode);
  updateTooltip(planet);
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
  if (selectedPlanet) {
    const position = currentPosition(selectedPlanet, jd);
    camera.target = position.map((value, index) => value + (camera.focusOffset?.[index] || 0));
  }
  activeProjectionFrame = createProjectionFrame(width, height);
  for (const planet of planets) drawOrbit(sceneContext, planet, jd, width, height);
  drawSun(sceneContext, width, height);
  projectedPlanets = planets.map((planet) => {
    const point = currentPosition(planet, jd);
    const projected = project(point, width, height);
    const planetRadius = visualRadiusAt(planet, jd);
    return { planet, point, planetRadius, ...projected, radius: Math.max(11, planetRadius * projected.perspective) };
  });
  if (renderer) {
    try {
      renderer.render(projectedPlanets.map(({ planet, point, planetRadius }) => ({
        planet,
        position: point,
        radius: planetRadius
      })), camera, simulationTime);
    } catch (error) {
      console.error("3D 장면을 그리지 못했습니다.", error);
      sceneAssetStatus.hidden = false;
      sceneAssetStatus.textContent = `3D 장면을 그리지 못했습니다: ${error.message}`;
      renderer = null;
    }
  }
  const hovered = pointerPosition && !drag ? hitTestPlanet(pointerPosition.x, pointerPosition.y) : null;
  for (const item of projectedPlanets) {
    const isHovered = hovered === item;
    const isSelected = selectedPlanet === item.planet;
    if (isSelected || (isHovered && !selectedPlanet)) {
      sceneContext.fillStyle = "#f5f0ff";
      sceneContext.font = '600 12px system-ui, "Malgun Gothic", sans-serif';
      // 이름은 extras.js에서 항상 표시
    }
  }
  updateTooltip(selectedPlanet);
  drawMinimap(jd);
  setCoordinates();
  document.getElementById("simulation-date").textContent = formatDate(simulationTime);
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
    : "기원전 3000~기원후 3000년 NASA/JPL 근사 요소 · 행성끼리 크기 비율은 실제 (궤도 대비 확대)";
  document.getElementById("galaxy-period").textContent =
    `실제 공전 주기 약 ${GALACTIC_ORBIT_YEARS.toLocaleString("ko-KR")}년`;
  viewToggle.innerHTML = enabled
    ? '태양계로 돌아가기 <span aria-hidden="true">↙</span>'
    : '태양 공전 보기 <span aria-hidden="true">↗</span>';
}

function animate(time) {
  drawStars(time);
  const elapsed = lastFrameTime === null ? 0 : Math.min(250, time - lastFrameTime);
  lastFrameTime = time;
  if (entered) {
    simulationTime = Math.min(MAX_SIMULATION_TIME, simulationTime + elapsed * simulationRate);
    if (!galaxyMode) updateCameraMovement(elapsed / 1000);
    if (galaxyMode) drawGalaxyScene(time);
    else drawScene();
  }
  requestAnimationFrame(animate);
}

function enterUniverse(nickname) {
  localStorage.setItem("otherworldNickname", nickname);
  simulationTime = Date.now();
  lastFrameTime = null;
  document.getElementById("explorer-name").textContent = nickname;
  nicknamePanel.hidden = true;
  universeScreen.hidden = false;
  entered = true;
  document.body.classList.add("in-universe");
  resize();
}

function updateCameraMovement(seconds) {
  if (!movementKeys.size || seconds <= 0) return;
  if (document.activeElement instanceof HTMLElement
    && document.activeElement.matches("input, select, textarea, button, [contenteditable='true']")) {
    movementKeys.clear();
    return;
  }
  const right = [-Math.sin(camera.yaw), Math.cos(camera.yaw), 0];
  const forward = [-Math.cos(camera.yaw), -Math.sin(camera.yaw), 0];
  const direction = [0, 0, 0];
  for (let index = 0; index < 3; index += 1) {
    if (movementKeys.has("KeyW")) direction[index] += forward[index];
    if (movementKeys.has("KeyS")) direction[index] -= forward[index];
    if (movementKeys.has("KeyD")) direction[index] += right[index];
    if (movementKeys.has("KeyA")) direction[index] -= right[index];
  }
  const length = Math.hypot(...direction);
  if (!length) return;
  const offset = selectedPlanet && camera.focusOffset ? camera.focusOffset : camera.target;
  const distance = camera.distance * 0.8 * seconds / length;
  for (let index = 0; index < 3; index += 1) {
    offset[index] += direction[index] / length * distance;
  }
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
  const cosPitch = Math.cos(camera.pitch);
  const eye = [
    camera.target[0] + camera.distance * cosPitch * Math.cos(camera.yaw),
    camera.target[1] + camera.distance * cosPitch * Math.sin(camera.yaw),
    camera.target[2] + camera.distance * Math.sin(camera.pitch)
  ];
  const forward = normalizeVector(camera.target.map((value, index) => value - eye[index]));
  const right = normalizeVector(crossVector(forward, [0, 0, 1]));
  const up = crossVector(right, forward);
  const unitsPerPixel = camera.distance * 2 * Math.tan(24 * Math.PI / 180) / window.innerHeight;
  const offset = selectedPlanet && camera.focusOffset ? camera.focusOffset : camera.target;
  for (let axis = 0; axis < 3; axis += 1) {
    offset[axis] += (-deltaX * right[axis] + deltaY * up[axis]) * unitsPerPixel;
  }
}

function updateTextureStatus(key, loaded) {
  textureStatuses.set(key, loaded);
  if (textureStatuses.size < textureCount) {
    sceneAssetStatus.hidden = false;
    sceneAssetStatus.textContent = `3D 행성 텍스처 불러오는 중 · ${textureStatuses.size}/${textureCount}`;
    return;
  }
  const failures = Array.from(textureStatuses).filter(([, success]) => !success).map(([name]) => name);
  sceneAssetStatus.hidden = failures.length === 0;
  sceneAssetStatus.textContent = failures.length
    ? `일부 3D 텍스처를 불러오지 못했습니다 (${failures.join(", ")}). 해당 행성은 단색으로 표시됩니다.`
    : "3D 행성 텍스처 준비 완료";
  if (selectedPlanet) updateTooltip(selectedPlanet);
}

try {
  renderer = new PlanetRenderer(globeCanvas, updateTextureStatus);
} catch (error) {
  console.error("3D 행성 렌더러를 시작하지 못했습니다.", error);
  sceneAssetStatus.hidden = false;
  sceneAssetStatus.textContent = `3D 렌더링을 시작하지 못했습니다: ${error.message}`;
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
  selectedSurface = null;
  renderer?.setSelectedCountry(null);
  camera.focusOffset = null;
  camera.target = [0, 0, 0];
  camera.distance = 72;
  updateTooltip(null);
});
rateSelect.addEventListener("change", () => {
  simulationRate = Number(rateSelect.value);
});
countrySelect.addEventListener("change", () => {
  selectCountry(countrySelect.value);
});
countrySearch.addEventListener("input", () => {
  const query = countrySearch.value.trim().toLocaleLowerCase();
  if (!query) {
    countrySearchStatus.textContent = `${countryOptions.length}개 국가 검색 가능`;
    return;
  }
  const matches = countryOptions.filter(({ code, label, fallback }) =>
    [code, label, fallback].some((value) => value.toLocaleLowerCase().includes(query))
  );
  const exact = matches.find(({ code, label, fallback }) =>
    [code, label, fallback].some((value) => value.toLocaleLowerCase() === query)
  );
  if (exact) {
    selectCountry(exact.code);
    return;
  }
  if (query.length > 1 && matches.length === 1) {
    selectCountry(matches[0].code);
    return;
  }
  countrySearchStatus.textContent = matches.length
    ? `검색 결과 ${matches.length}개 · 목록에서 국가를 선택하세요`
    : "검색 결과가 없습니다.";
});
countrySearch.addEventListener("change", () => {
  const query = countrySearch.value.trim().toLocaleLowerCase();
  const match = countryOptions.find(({ code, label, fallback }) =>
    [code, label, fallback].some((value) => value.toLocaleLowerCase() === query)
  );
  if (match) selectCountry(match.code);
});
sceneCanvas.addEventListener("contextmenu", (event) => event.preventDefault());
sceneCanvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 && event.button !== 2) return;
  sceneCanvas.focus({ preventScroll: true });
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
    camera.pitch = Math.max(-1.52, Math.min(1.52, camera.pitch + deltaY * 0.006));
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
    const states = projectedPlanets.map(({ planet, point, planetRadius }) => ({
      planet,
      position: point,
      radius: planetRadius
    }));
    const globeHit = renderer?.pick(event.clientX, event.clientY, states, camera);
    const hit = globeHit?.planet || hitTestPlanet(event.clientX, event.clientY)?.planet;
    if (hit) {
      if (hit === selectedPlanet && globeHit?.planet === selectedPlanet) inspectSurface(hit, globeHit.worldNormal);
      else choosePlanet(hit);
    }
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
  const factor = Math.exp(Math.max(-50, Math.min(50, event.deltaY * 0.001)));
  camera.distance = Math.max(1e-12, Math.min(1e6, camera.distance * factor));
}, { passive: false });

window.addEventListener("keydown", (event) => {
  if (!entered || galaxyMode || !MOVEMENT_KEY_CODES.has(event.code)) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target instanceof Element && event.target.closest("input, select, textarea, button, [contenteditable='true']")) return;
  event.preventDefault();
  movementKeys.add(event.code);
});
window.addEventListener("keyup", (event) => {
  if (MOVEMENT_KEY_CODES.has(event.code)) movementKeys.delete(event.code);
});
window.addEventListener("blur", () => movementKeys.clear());

minimapCanvas.addEventListener("click", (event) => {
  const bounds = minimapCanvas.getBoundingClientRect();
  const jd = julianDay(simulationTime);
  const width = bounds.width;
  const height = bounds.height;
  const scale = Math.min((width - 28) / 68, (height - 24) / 68);
  const x = event.clientX - bounds.left - width / 2;
  const y = height / 2 - (event.clientY - bounds.top);
  const nearest = planets.map((planet) => {
    const position = currentPosition(planet, jd);
    return { planet, distance: Math.hypot(x - position[0] * scale, y - position[1] * scale) };
  }).sort((a, b) => a.distance - b.distance)[0];
  if (nearest && nearest.distance <= 10) choosePlanet(nearest.planet);
});
