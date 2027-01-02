const starCanvas = document.getElementById("stars");
const starContext = starCanvas.getContext("2d");
const sceneCanvas = document.getElementById("solar-scene");
const sceneContext = sceneCanvas.getContext("2d");
const globeCanvas = document.getElementById("planet-globe");
const landing = document.getElementById("landing");
const termsPanel = document.getElementById("terms-panel");
const nicknamePanel = document.getElementById("nickname-panel");
const universeScreen = document.getElementById("universe-screen");
const termsCheck = document.getElementById("terms-check");
const termsNext = document.getElementById("terms-next");
const nicknameInput = document.getElementById("nickname");
const tooltip = document.getElementById("planet-tooltip");
const rateSelect = document.getElementById("time-rate");
const countrySearch = document.getElementById("country-search");
const countrySearchResults = document.getElementById("country-search-results");
const countrySearchStatus = document.getElementById("country-search-status");
const countryClocks = document.getElementById("country-clocks");
const earthTimeControls = document.getElementById("earth-time-controls");
const earthDataStatus = document.getElementById("earth-data-status");
const audioVolume = document.getElementById("audio-volume");
const audioMute = document.getElementById("audio-mute");
const audioStatus = document.getElementById("audio-status");
const ambientAudio = document.getElementById("ambient-audio");
const photo = document.getElementById("planet-photo");
const photoStatus = document.getElementById("planet-photo-status");
const photoCredit = document.getElementById("planet-photo-credit");
const sceneAssetStatus = document.getElementById("scene-asset-status");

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
const CAMERA_PITCH_LIMIT = 1.35;
const CAMERA_DISTANCE_LIMITS = [0.00005, 1e6];
const CAMERA_WORLD_LIMIT = 1e6;
const WASD_MIN_SPEED_AU_PER_SECOND = 1;
const WASD_MAX_SPEED_AU_PER_SECOND = 20;
const WASD_PLANET_DISTANCE_LIMITS = [0.5, 50];
let cameraCurrent = { target: [0, 0, 0], yaw: -0.48, pitch: 1.08, distance: 72, focusOffset: null };
let cameraGoal = { target: [0, 0, 0], yaw: -0.48, pitch: 1.08, distance: 72, focusOffset: null };
const camera = new Proxy(cameraCurrent, {
  set(target, property, value) {
    if (property === "target") {
      cameraGoal.target = clampCameraPoint(value);
    } else if (property === "focusOffset") {
      cameraGoal.focusOffset = value ? clampCameraPoint(value) : null;
    } else if (property === "pitch") {
      cameraGoal.pitch = Math.max(-CAMERA_PITCH_LIMIT, Math.min(CAMERA_PITCH_LIMIT, Number(value) || 0));
    } else if (property === "distance") {
      cameraGoal.distance = Math.max(CAMERA_DISTANCE_LIMITS[0], Math.min(CAMERA_DISTANCE_LIMITS[1], Number(value) || CAMERA_DISTANCE_LIMITS[0]));
    } else {
      target[property] = value;
    }
    return true;
  }
});
let drag = null;
let pointerPosition = null;
let projectedPlanets = [];
let selectedPlanet = null;
let renderer = null;
let selectedSurface = null;
let selectedPhotoKey = null;
let timezoneData = [];
let countryOptions = [];
let filteredCountries = [];
let selectedCountryCode = "KR";
let countryGeoJson = null;
let clockInterval = null;
let textureStatuses = new Map();
const textureCount = 10;
let timezoneDataFailed = false;
let countryDataFailed = false;
let activeProjectionFrame = null;
const movementKeys = new Set();
const MOVEMENT_KEY_CODES = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);
const MOVEMENT_EDITABLE_SELECTOR = "input:not([type='range']), select, textarea, [contenteditable='true']";
let audioMuted = false;

try {
  const savedVolume = localStorage.getItem("otherworldAudioVolume");
  if (savedVolume !== null && Number.isFinite(Number(savedVolume)) && Number(savedVolume) >= 0 && Number(savedVolume) <= 100) {
    audioVolume.value = savedVolume;
  }
  audioMuted = localStorage.getItem("otherworldAudioMuted") === "true";
} catch (error) {
  console.warn("음악 설정을 불러오지 못했습니다.", error);
}

function persistAudioSettings() {
  try {
    localStorage.setItem("otherworldAudioVolume", audioVolume.value);
    localStorage.setItem("otherworldAudioMuted", String(audioMuted));
  } catch (error) {
    console.warn("음악 설정을 저장하지 못했습니다.", error);
  }
}

function updateAudioLevel() {
  const volume = Number(audioVolume.value);
  ambientAudio.volume = volume / 100;
  ambientAudio.muted = audioMuted || volume === 0;
  const audioOff = audioMuted || volume === 0;
  const action = audioOff || ambientAudio.paused ? "음악 켜기" : "음악 끄기";
  audioMute.title = action;
  audioMute.setAttribute("aria-pressed", String(!audioOff && !ambientAudio.paused));
  audioVolume.style.setProperty("--audio-volume-percent", `${volume}%`);
}

async function startAmbientAudio() {
  ambientAudio.loop = true;
  updateAudioLevel();
  if (audioMuted || Number(audioVolume.value) === 0) {
    audioStatus.textContent = "";
    return;
  }
  try {
    await ambientAudio.play();
    audioStatus.textContent = "";
    updateAudioLevel();
  } catch (error) {
    audioStatus.textContent = "우주 배경 음악 재생을 시작하지 못했습니다.";
    console.error("우주 배경 음악을 시작하지 못했습니다.", error);
    updateAudioLevel();
  }
}

ambientAudio.loop = true;
updateAudioLevel();

function setCanvasSize(canvas, context, width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function clampCameraPoint(point) {
  return [0, 1, 2].map((index) => {
    const value = Number(point?.[index]);
    return Number.isFinite(value) ? Math.max(-CAMERA_WORLD_LIMIT, Math.min(CAMERA_WORLD_LIMIT, value)) : 0;
  });
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  setCanvasSize(starCanvas, starContext, width, height);
  setCanvasSize(sceneCanvas, sceneContext, width, height);
  if (renderer) renderer.resize();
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
    if (selectedSurface?.countryCode
      && selectedCountryCode !== selectedSurface.countryCode
      && countryOptions.some(({ code }) => code === selectedSurface.countryCode)) {
      selectedCountryCode = selectedSurface.countryCode;
      syncCountrySearch();
      renderer?.setSelectedCountry(selectedCountryCode);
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
  const countryCode = selectedCountryCode;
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
  selectedCountryCode = countries.has("KR") ? "KR" : countryOptions[0]?.code || "";
  syncCountrySearch();
}

function syncCountrySearch() {
  showCountryMatches(countrySearch.value);
}

function showCountryMatches(query) {
  const normalizedQuery = query.trim().toLocaleLowerCase("ko").normalize("NFC");
  filteredCountries = countryOptions.filter(({ code, label, fallback }) =>
    !normalizedQuery || [label, fallback, code].some((value) => value.toLocaleLowerCase("ko").normalize("NFC").includes(normalizedQuery))
  );
  countrySearchResults.replaceChildren();
  for (const country of filteredCountries) {
    const option = document.createElement("button");
    option.type = "button";
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", String(country.code === selectedCountryCode));
    option.dataset.countryCode = country.code;
    option.textContent = country.label;
    option.addEventListener("click", () => selectCountry(country.code));
    countrySearchResults.append(option);
  }
  countrySearch.setAttribute("aria-expanded", "true");
  const selectedCountry = countryOptions.find(({ code }) => code === selectedCountryCode);
  const results = normalizedQuery ? `검색 결과 ${filteredCountries.length}개` : `${filteredCountries.length}개 국가`;
  countrySearchStatus.textContent = `${selectedCountry ? `${selectedCountry.label} 선택됨 · ` : ""}${results}`;
  if (!normalizedQuery && selectedCountry) {
    countrySearchResults.querySelector(`[data-country-code="${selectedCountryCode}"]`)?.scrollIntoView({ block: "nearest" });
  }
}

function focusCountry(countryCode) {
  if (selectedPlanet?.key !== "earth" || !renderer || !countryGeoJson) return;
  const direction = renderer.countryDirection(countryCode, selectedPlanet, simulationTime);
  if (!direction) return;
  const position = currentPosition(selectedPlanet, julianDay(simulationTime));
  const focusOffset = direction.map((component) => component * selectedPlanet.visualRadius * 1.02);
  camera.focusOffset = focusOffset;
  camera.target = position.map((component, index) => component + focusOffset[index]);
  camera.yaw = Math.atan2(direction[1], direction[0]);
  camera.pitch = Math.max(-CAMERA_PITCH_LIMIT, Math.min(CAMERA_PITCH_LIMIT, Math.asin(Math.max(-1, Math.min(1, direction[2])))));
  camera.distance = selectedPlanet.visualRadius * 2.6;
}

function selectCountry(countryCode) {
  if (!countryOptions.some(({ code }) => code === countryCode)) return;
  selectedCountryCode = countryCode;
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
    earthDataStatus.textContent = "국가 경계 자료를 불러오지 못했습니다. 국가 이름 검색은 사용할 수 있지만 지구 클릭으로 국가는 찾지 못합니다.";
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
        renderer?.setSelectedCountry(selectedCountryCode);
        focusCountry(selectedCountryCode);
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
  if (planet) movementKeys.clear();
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
    const focusOffset = right.map((value, index) =>
      value * planetRadius * 0.45
        - cameraUp[index] * planetRadius * (window.innerWidth <= 700 ? 1 : 0)
    );
    camera.focusOffset = focusOffset;
    camera.target = position.map((value, index) => value + focusOffset[index]);
    camera.distance = planetRadius * 6.5;
    if (planet.key === "earth" && timezoneData.length) {
      selectedCountryCode = countryOptions.some(({ code }) => code === "KR") ? "KR" : selectedCountryCode;
      syncCountrySearch();
      renderer?.setSelectedCountry(selectedCountryCode);
      focusCountry(selectedCountryCode);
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
  projectedPlanets = planets.map((planet) => {
    const point = currentPosition(planet, jd);
    const projected = project(point, width, height);
    const planetRadius = visualRadiusAt(planet, jd);
    return { planet, point, planetRadius, ...projected, radius: Math.max(11, planetRadius * projected.perspective) };
  });
  drawSun(sceneContext, width, height);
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
  setCoordinates();
  document.getElementById("simulation-date").textContent = formatDate(simulationTime);
}

function animate(time) {
  drawStars(time);
  const elapsed = lastFrameTime === null ? 0 : Math.min(100, time - lastFrameTime);
  lastFrameTime = time;
  if (entered) {
    simulationTime = Math.min(MAX_SIMULATION_TIME, simulationTime + elapsed * simulationRate);
    const seconds = elapsed / 1000;
    updateCameraMovement(seconds);
    updateCameraPose(seconds);
    drawScene();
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
  audioMuted = false;
  if (Number(audioVolume.value) === 0) audioVolume.value = "18";
  persistAudioSettings();
  updateAudioLevel();
  startAmbientAudio();
  resize();
}

function planetDetailPanelOpen() {
  return selectedPlanet !== null
    || document.querySelector("#universe-screen > .planet-tooltip:not([hidden])") !== null;
}

function updateCameraMovement(seconds) {
  if (seconds <= 0) return;
  if (planetDetailPanelOpen()) {
    movementKeys.clear();
    return;
  }
  if (document.activeElement instanceof HTMLElement
    && document.activeElement.matches(MOVEMENT_EDITABLE_SELECTOR)) {
    movementKeys.clear();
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
  const cosPitch = Math.cos(cameraGoal.pitch);
  const cameraEye = [
    cameraGoal.target[0] + cameraGoal.distance * cosPitch * Math.cos(cameraGoal.yaw),
    cameraGoal.target[1] + cameraGoal.distance * cosPitch * Math.sin(cameraGoal.yaw),
    cameraGoal.target[2] + cameraGoal.distance * Math.sin(cameraGoal.pitch)
  ];
  const jd = julianDay(simulationTime);
  let nearestPlanetDistance = Infinity;
  for (const planet of planets) {
    const position = currentPosition(planet, jd);
    nearestPlanetDistance = Math.min(nearestPlanetDistance,
      Math.hypot(...cameraEye.map((value, index) => value - position[index]))
    );
  }
  const zoomProgress = Math.max(0, Math.min(1,
    (nearestPlanetDistance - WASD_PLANET_DISTANCE_LIMITS[0])
      / (WASD_PLANET_DISTANCE_LIMITS[1] - WASD_PLANET_DISTANCE_LIMITS[0])
  ));
  const speed = WASD_MIN_SPEED_AU_PER_SECOND
    + (WASD_MAX_SPEED_AU_PER_SECOND - WASD_MIN_SPEED_AU_PER_SECOND) * zoomProgress;
  if ((selectedPlanet || window.focusRadius > 0) && cameraGoal.focusOffset) {
    cameraGoal.focusOffset = clampCameraPoint(cameraGoal.focusOffset.map((value, index) =>
      value + direction[index] / length * speed * seconds
    ));
  } else {
    cameraGoal.target = clampCameraPoint(cameraGoal.target.map((value, index) =>
      value + direction[index] / length * speed * seconds
    ));
  }
}

function updateCameraPose(seconds) {
  if (seconds <= 0) return;
  const blend = 1 - Math.exp(-seconds / 0.05);
  const yawDifference = ((cameraGoal.yaw - cameraCurrent.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  cameraCurrent.yaw += yawDifference * blend;
  cameraCurrent.pitch += (cameraGoal.pitch - cameraCurrent.pitch) * blend;
  cameraCurrent.distance += (cameraGoal.distance - cameraCurrent.distance) * blend;
  for (let index = 0; index < 3; index += 1) {
    cameraCurrent.target[index] += (cameraGoal.target[index] - cameraCurrent.target[index]) * blend;
  }
  if (cameraGoal.focusOffset) {
    if (!cameraCurrent.focusOffset) cameraCurrent.focusOffset = [0, 0, 0];
    for (let index = 0; index < 3; index += 1) {
      cameraCurrent.focusOffset[index] += (cameraGoal.focusOffset[index] - cameraCurrent.focusOffset[index]) * blend;
    }
  } else {
    cameraCurrent.focusOffset = null;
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
  const unitsPerPixel = camera.distance * 2 * Math.tan(24 * Math.PI / 180) / window.innerHeight * 0.25;
  deltaX = Math.max(-60, Math.min(60, deltaX));
  deltaY = Math.max(-60, Math.min(60, deltaY));
  const offset = selectedPlanet && cameraGoal.focusOffset ? cameraGoal.focusOffset : cameraGoal.target;
  const next = offset.slice();
  for (let axis = 0; axis < 3; axis += 1) {
    next[axis] += (-deltaX * right[axis] + deltaY * up[axis]) * unitsPerPixel;
  }
  if (selectedPlanet && cameraGoal.focusOffset) {
    cameraGoal.focusOffset = clampCameraPoint(next);
  } else {
    cameraGoal.target = clampCameraPoint(next);
  }
}

function zoomCameraAt(event, factor) {
  const previousDistance = cameraGoal.distance;
  const nextDistance = Math.max(CAMERA_DISTANCE_LIMITS[0], Math.min(CAMERA_DISTANCE_LIMITS[1], previousDistance * factor));
  const zoomRatio = nextDistance / previousDistance;
  const right = [-Math.sin(camera.yaw), Math.cos(camera.yaw), 0];
  const up = [
    -Math.cos(camera.yaw) * Math.sin(camera.pitch),
    -Math.sin(camera.yaw) * Math.sin(camera.pitch),
    Math.cos(camera.pitch)
  ];
  const unitsPerPixel = camera.distance * 2 * Math.tan(24 * Math.PI / 180) / window.innerHeight;
  const screenX = event.clientX - window.innerWidth / 2;
  const screenY = window.innerHeight / 2 - event.clientY;
  const offset = selectedPlanet && cameraGoal.focusOffset ? cameraGoal.focusOffset : cameraGoal.target;
  const nextOffset = offset.map((value, index) =>
    value + (right[index] * screenX + up[index] * screenY) * unitsPerPixel * (1 - zoomRatio)
  );
  if (selectedPlanet && cameraGoal.focusOffset) cameraGoal.focusOffset = clampCameraPoint(nextOffset);
  else cameraGoal.target = clampCameraPoint(nextOffset);
  cameraGoal.distance = nextDistance;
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
document.getElementById("planet-info-close").addEventListener("click", () => {
  movementKeys.clear();
  selectedPlanet = null;
  selectedSurface = null;
  renderer?.setSelectedCountry(null);
  camera.focusOffset = null;
  updateTooltip(null);
});
rateSelect.addEventListener("change", () => {
  simulationRate = Number(rateSelect.value);
});
countrySearch.addEventListener("input", () => {
  showCountryMatches(countrySearch.value);
});
countrySearch.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" && filteredCountries.length) {
    event.preventDefault();
    countrySearchResults.querySelector("button")?.focus();
  } else if (event.key === "Escape") {
    syncCountrySearch();
  } else if (event.key === "Enter" && countrySearch.value.trim() && filteredCountries.length) {
    event.preventDefault();
    const query = countrySearch.value.trim().toLocaleLowerCase("ko").normalize("NFC");
    const match = filteredCountries.find(({ label, fallback, code }) =>
      [label, fallback, code].some((value) => value.toLocaleLowerCase("ko").normalize("NFC") === query)
    ) || filteredCountries[0];
    selectCountry(match.code);
  }
});
audioVolume.addEventListener("input", () => {
  persistAudioSettings();
  if (!audioMuted && Number(audioVolume.value) > 0) startAmbientAudio();
  updateAudioLevel();
});
audioMute.addEventListener("click", () => {
  if (audioMuted || ambientAudio.paused || Number(audioVolume.value) === 0) {
    audioMuted = false;
    persistAudioSettings();
    updateAudioLevel();
    startAmbientAudio();
    return;
  }
  audioMuted = true;
  persistAudioSettings();
  audioStatus.textContent = "";
  updateAudioLevel();
});
ambientAudio.addEventListener("play", updateAudioLevel);
ambientAudio.addEventListener("pause", updateAudioLevel);
ambientAudio.addEventListener("ended", () => {
  if (!audioMuted && Number(audioVolume.value) > 0) startAmbientAudio();
});
ambientAudio.addEventListener("error", () => {
  audioStatus.textContent = "우주 배경 음악 파일을 불러오지 못했습니다.";
  updateAudioLevel();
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
    cameraGoal.yaw += deltaX * 0.0014;
    cameraGoal.pitch = Math.max(-CAMERA_PITCH_LIMIT, Math.min(CAMERA_PITCH_LIMIT, cameraGoal.pitch + deltaY * 0.0014));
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
  const multiplier = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
    : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
  const delta = Math.max(-220, Math.min(220, event.deltaY * multiplier));
  zoomCameraAt(event, Math.exp(delta * 0.0005));
}, { passive: false });

window.addEventListener("keydown", (event) => {
  if (!entered || !MOVEMENT_KEY_CODES.has(event.code)) return;
  if (planetDetailPanelOpen()) {
    movementKeys.clear();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target instanceof Element && event.target.closest(MOVEMENT_EDITABLE_SELECTOR)) return;
  event.preventDefault();
  movementKeys.add(event.code);
});
window.addEventListener("keyup", (event) => {
  if (MOVEMENT_KEY_CODES.has(event.code)) movementKeys.delete(event.code);
});
window.addEventListener("blur", () => movementKeys.clear());
