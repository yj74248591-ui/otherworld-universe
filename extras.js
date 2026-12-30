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
