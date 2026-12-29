const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");
let stars = [];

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
