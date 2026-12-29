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

const landing = document.getElementById("landing");
const termsPanel = document.getElementById("terms-panel");
const nicknamePanel = document.getElementById("nickname-panel");
const termsCheck = document.getElementById("terms-check");
const termsNext = document.getElementById("terms-next");
const nicknameInput = document.getElementById("nickname");

function enterUniverse(nickname) {
  localStorage.setItem("otherworldNickname", nickname);
  nicknamePanel.hidden = true;
  document.body.classList.add("in-universe");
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

resize();
requestAnimationFrame(draw);
addEventListener("resize", resize);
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
