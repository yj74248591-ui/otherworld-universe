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

function enterUniverse() {
  document.body.classList.add("in-universe");
  setTimeout(() => document.getElementById("landing").remove(), 450);
}

resize();
requestAnimationFrame(draw);
addEventListener("resize", resize);
document.getElementById("start-button").addEventListener("click", enterUniverse);
