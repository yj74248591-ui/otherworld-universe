const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");
let stars = [];

const onboarding = document.getElementById("onboarding");
const onboardingSteps = document.querySelectorAll(".onboarding-step");
const activeNickname = document.getElementById("active-nickname");
const nicknameInput = document.getElementById("nickname");
document.body.classList.add("onboarding-active");

function showOnboardingStep(stepId, titleId) {
  onboardingSteps.forEach((step) => {
    step.hidden = step.id !== stepId;
  });
  onboarding.setAttribute("aria-labelledby", titleId);
}

function enterUniverse(nickname) {
  activeNickname.textContent = `EXPLORER / ${nickname}`;
  activeNickname.hidden = false;
  const welcome = document.getElementById("explorer-welcome");
  welcome.textContent = `WELCOME, ${nickname}`;
  welcome.hidden = false;
  onboarding.hidden = true;
  document.body.classList.remove("onboarding-active");
}

const savedNickname = localStorage.getItem("otherworldNickname");
if (savedNickname) {
  enterUniverse(savedNickname);
}

document.getElementById("start-button").addEventListener("click", () => {
  showOnboardingStep("step-terms", "terms-title");
});

document.getElementById("terms-back").addEventListener("click", () => {
  showOnboardingStep("step-start", "start-title");
});

document.getElementById("terms-check").addEventListener("change", (event) => {
  document.getElementById("terms-next").disabled = !event.target.checked;
});

document.getElementById("terms-next").addEventListener("click", () => {
  if (document.getElementById("terms-check").checked) {
    showOnboardingStep("step-nickname", "nickname-title");
    nicknameInput.focus();
  }
});

document.getElementById("nickname-back").addEventListener("click", () => {
  showOnboardingStep("step-terms", "terms-title");
});

document.getElementById("nickname-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const nickname = nicknameInput.value.trim();
  if (!nickname) {
    nicknameInput.focus();
    return;
  }
  localStorage.setItem("otherworldNickname", nickname);
  enterUniverse(nickname);
});

function resize() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  stars = Array.from({ length: Math.min(220, Math.floor(innerWidth / 7)) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.2,
    a: Math.random() * .7 + .15,
    s: Math.random() * .012 + .003
  }));
}

function draw(time) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const star of stars) {
    const alpha = star.a + Math.sin(time * star.s) * .18;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(220, 214, 231, ${Math.max(.05, alpha)})`;
    ctx.fill();
  }
  requestAnimationFrame(draw);
}

resize();
requestAnimationFrame(draw);
addEventListener("resize", resize);

const planet = document.getElementById("planet");
addEventListener("mousemove", (event) => {
  const x = (event.clientX / innerWidth - .5) * 12;
  const y = (event.clientY / innerHeight - .5) * 12;
  planet.style.transform = `translate(-50%, -50%) rotateX(${-y}deg) rotateY(${x}deg)`;
  document.getElementById("axis").textContent = `${x >= 0 ? "+" : ""}${(-x * .35).toFixed(2)}`;
});

const worlds = [
  { id: "OW–091", name: "Kepler-186f", distance: "582 ly", coords: "RA 23H 14M / DEC +18°" },
  { id: "OW–204", name: "Proxima b", distance: "4.24 ly", coords: "RA 14H 29M / DEC −62°" },
  { id: "OW–317", name: "The Glass Moon", distance: "1,208 ly", coords: "RA 06H 42M / DEC +11°" }
];
let worldIndex = 0;

function setWorld(index) {
  const card = document.getElementById("destination");
  card.style.opacity = "0";
  card.style.transform = "translateY(8px)";
  setTimeout(() => {
    const world = worlds[index];
    document.getElementById("world-id").textContent = world.id;
    document.getElementById("world-name").textContent = world.name;
    document.getElementById("world-distance").textContent = world.distance;
    document.getElementById("coords").textContent = world.coords;
    card.style.opacity = "1";
    card.style.transform = "translateY(0)";
  }, 220);
}

document.querySelector(".nav-index").addEventListener("click", () => {
  worldIndex = (worldIndex + 1) % worlds.length;
  setWorld(worldIndex);
});

document.getElementById("enter-world").addEventListener("click", () => {
  document.body.classList.add("entering");
  setTimeout(() => {
    document.body.classList.remove("entering");
    worldIndex = (worldIndex + 1) % worlds.length;
    setWorld(worldIndex);
  }, 650);
});

document.getElementById("begin").addEventListener("click", () => {
  worldIndex = (worldIndex + 1) % worlds.length;
  setWorld(worldIndex);
  document.getElementById("archive").scrollIntoView({ behavior: "smooth" });
});
