/* Otherworld Moon Surface Explorer
 * Front-end prototype. No account, server, or multiplayer connection is created here.
 * Three.js is loaded from jsDelivr; keep this file beside index.html.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const style = document.createElement('style');
style.textContent = `
  .planet-tooltip { top: 126px !important; max-height: calc(100vh - 160px) !important; }
  #moon-join-button { display:block; width:100%; min-height:42px; margin:2px 0 7px; padding:0 14px; border:1px solid rgba(226,214,245,.55); background:#c6b1e3; color:#17111f; font:700 11px Manrope, sans-serif; text-align:left; cursor:pointer; }
  #moon-join-button:hover { background:#e1d2f3; }
  #moon-world { position:fixed; inset:0; z-index:30; display:none; overflow:hidden; background:#000; color:#f2eee7; font-family:Manrope, sans-serif; }
  #moon-world.is-active { display:block; }
  #moon-world canvas { display:block; width:100%; height:100%; }
  #moon-hud { position:absolute; inset:0; pointer-events:none; }
  #moon-topline { position:absolute; top:22px; left:24px; padding:12px 15px; border:1px solid #ffffff22; background:#09090bd9; backdrop-filter:blur(8px); }
  #moon-topline strong { display:block; font-size:15px; letter-spacing:.04em; }
  #moon-topline small { display:block; margin-top:5px; color:#aaa; font-size:10px; }
  #moon-readout { position:absolute; bottom:22px; left:24px; padding:10px 13px; border:1px solid #ffffff22; background:#09090bd9; color:#d7d1c7; font:10px/1.8 'DM Mono',monospace; }
  #moon-controls { position:absolute; right:22px; bottom:22px; max-width:270px; padding:12px 14px; border:1px solid #ffffff22; background:#09090bd9; color:#c6c1b8; font-size:10px; line-height:1.8; }
  #moon-exit { position:absolute; top:22px; right:22px; min-height:38px; padding:0 14px; border:1px solid #ffffff55; background:#09090bd9; color:#fff; font:600 11px Manrope,sans-serif; cursor:pointer; pointer-events:auto; }
  #moon-exit:hover { background:#29252f; }
  #moon-center-dot { position:absolute; top:50%; left:50%; width:4px; height:4px; border-radius:50%; background:#fff; box-shadow:0 0 5px #fff; transform:translate(-50%,-50%); }
  #moon-notice { position:absolute; top:82px; left:24px; color:#bdb5a9; font-size:10px; text-shadow:0 1px 4px #000; }
  #moon-network { position:absolute; top:105px; left:24px; padding:8px 11px; border:1px solid #ffffff22; background:#09090bd9; color:#c9c3b9; font:10px/1.6 'DM Mono',monospace; }
  #moon-network[data-state='online'] { color:#9ce5b0; }
  #moon-network[data-state='error'] { color:#f0b1a8; }
  @media(max-width:650px) { #moon-topline{top:10px;left:10px} #moon-exit{top:10px;right:10px} #moon-readout{left:10px;bottom:10px} #moon-controls{right:10px;bottom:10px;max-width:180px;font-size:9px} #moon-notice{top:74px;left:10px;max-width:70vw} #moon-network{top:110px;left:10px} }
`;
document.head.append(style);


const world = document.createElement('section');
world.id = 'moon-world';
world.setAttribute('aria-label', '3D 달 표면 탐사');
world.innerHTML = `
  <div id="moon-hud">
    <div id="moon-topline"><strong>달 표면 탐사</strong><small>NEAR SIDE · 가상 탐사 구역</small></div>
    <div id="moon-notice">대기가 없는 달: 낮에도 검은 하늘 · 지구는 달 앞면에서만 관측 가능</div>
    <div id="moon-network" data-state="offline">멀티플레이: 서버 주소 미설정 · 혼자 탐험 중</div>
    <div id="moon-readout">위치 <span id="moon-position">0 m / 0 m</span><br>이동 <span id="moon-speed">정지</span></div>
    <div id="moon-controls">W A S D 이동 · 마우스 시점<br>Shift 달리기 · 클릭하면 시점 고정<br>Esc 시점 해제 · 버튼으로 나가기</div>
    <div id="moon-center-dot"></div>
    <button id="moon-exit" type="button">← 태양계로 돌아가기</button>
  </div>`;
document.body.append(world);

let renderer, scene, camera, avatar, animationFrame = 0, running = false;
let yaw = 0, pitch = -0.12;
const keys = new Set();
const velocity = new THREE.Vector3();
const clock = new THREE.Clock();
let playerX = 0, playerZ = 0;
let earthObject = null;
let multiplayerSocket = null;
let multiplayerId = null;
let networkAccumulator = 0;
const remotePlayers = new Map();

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const rand = seededRandom(74248591);
function terrainHeight(x, z) {
  let h = 0.9 * Math.sin(x * 0.018) * Math.cos(z * 0.014) + 0.45 * Math.sin((x + z) * 0.043);
  const craters = [[-32,-48,17],[45,-72,24],[82,22,18],[-95,40,31],[12,95,14],[-150,-120,48],[155,130,55],[210,-40,35],[-220,180,60]];
  for (const [cx, cz, r] of craters) {
    const d = Math.hypot(x-cx,z-cz);
    const bowl = Math.exp(-Math.pow(d/(r*.72),2));
    const rim = Math.exp(-Math.pow((d-r)/(r*.12),2));
    h -= 8.5 * bowl;
    h += 2.1 * rim;
  }
  return h;
}
function makeTerrain() {
  const size = 600, segments = 220;
  const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI/2);
  const pos = geometry.attributes.position;
  const colors = [];
  const c1 = new THREE.Color('#77736d'), c2 = new THREE.Color('#aaa49a'), c3 = new THREE.Color('#514e49');
  for (let i=0;i<pos.count;i++) {
    const x=pos.getX(i), z=pos.getZ(i), h=terrainHeight(x,z);
    pos.setY(i,h);
    const shade = THREE.MathUtils.clamp(.48 + h*.018 + (rand()-.5)*.09, .18, .82);
    const col = c1.clone().lerp(c2,shade);
    if (h < -5) col.lerp(c3,.24);
    colors.push(col.r,col.g,col.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});
  const ground = new THREE.Mesh(geometry,material);
  ground.receiveShadow=true;
  scene.add(ground);
  // Scattered angular regolith rocks.
  const rockGeo = new THREE.DodecahedronGeometry(1,0);
  const rockMat = new THREE.MeshStandardMaterial({color:'#77736c',roughness:1,flatShading:true});
  const rocks = new THREE.InstancedMesh(rockGeo,rockMat,900);
  const dummy = new THREE.Object3D();
  for(let i=0;i<900;i++) {
    const x=(rand()-.5)*560, z=(rand()-.5)*560;
    const s=.25+Math.pow(rand(),3)*3.2;
    dummy.position.set(x,terrainHeight(x,z)+s*.38,z);
    dummy.rotation.set(rand()*2,rand()*Math.PI,rand()*2);
    dummy.scale.set(s*(.7+rand()),s*(.45+rand()*.5),s*(.7+rand()));
    dummy.updateMatrix(); rocks.setMatrixAt(i,dummy.matrix);
  }
  scene.add(rocks);
}
function makeSkyObjects() {
  // Hard white sunlight; no atmospheric scattering or blue sky.
  const sun = new THREE.Mesh(new THREE.SphereGeometry(7,24,16),new THREE.MeshBasicMaterial({color:0xfff2d2}));
  sun.position.set(-220,145,-520); scene.add(sun);
  const sunGlow = new THREE.PointLight(0xffe6bd,3.2,0,1.5);
  sunGlow.position.copy(sun.position); scene.add(sunGlow);
  // Stylized, cloud-free Earth. Fixed in the sky for this near-side demo.
  const earthGroup = new THREE.Group();
  const earth = new THREE.Mesh(new THREE.SphereGeometry(13,40,28),new THREE.MeshStandardMaterial({color:0x276a9b,roughness:1,metalness:0}));
  earthGroup.add(earth);
  const land = new THREE.Mesh(new THREE.SphereGeometry(13.08,32,22),new THREE.MeshBasicMaterial({color:0x66856a,wireframe:true,transparent:true,opacity:.12}));
  earthGroup.add(land);
  earthGroup.position.set(120,112,-650);
  earthGroup.rotation.z=.28;
  scene.add(earthGroup); earthObject=earthGroup;
  const ambient = new THREE.HemisphereLight(0x777b85,0x24211d,.34); scene.add(ambient);
  const sunlight = new THREE.DirectionalLight(0xffe8c7,3.0); sunlight.position.copy(sun.position); sunlight.castShadow=true; scene.add(sunlight);
}
function createAvatarGroup(displayName = '') {
  const group = new THREE.Group();
  const suit = new THREE.MeshStandardMaterial({color:0xd8d6cf,roughness:.82,metalness:.05});
  const dark = new THREE.MeshStandardMaterial({color:0x252a31,roughness:.8});
  const gold = new THREE.MeshStandardMaterial({color:0x9b8050,metalness:.35,roughness:.5});
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.05,2.1,5,10),suit); torso.position.y=2.45; group.add(torso);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(.83,20,16),dark); helmet.position.y=4.35; group.add(helmet);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(.68,20,14,0,Math.PI*2,0,Math.PI*.52),new THREE.MeshStandardMaterial({color:0x8db6c7,metalness:.72,roughness:.18}));
  visor.position.set(0,4.4,-.34); visor.rotation.x=-.22; group.add(visor);
  for(const side of [-1,1]) {
    const leg=new THREE.Mesh(new THREE.BoxGeometry(.72,1.8,.78),suit); leg.position.set(side*.48,.95,0); group.add(leg);
    const boot=new THREE.Mesh(new THREE.BoxGeometry(.78,.45,1.05),dark); boot.position.set(side*.48,.25,-.12); group.add(boot);
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.34,1.45,4,8),suit); arm.position.set(side*1.35,2.55,0); arm.rotation.z=side*.13; group.add(arm);
    const pack=new THREE.Mesh(new THREE.BoxGeometry(.5,1.7,.8),gold); pack.position.set(side*.28,2.65,.62); group.add(pack);
  }
  if (displayName) {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(8,8,12,.78)'; ctx.fillRect(10,18,492,92);
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.strokeRect(10,18,492,92);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 42px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(displayName.slice(0,20),256,66,460);
    const texture = new THREE.CanvasTexture(canvas);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
    label.scale.set(13,3.25,1); label.position.y=7.5; group.add(label);
  }
  return group;
}
function makeAvatar() {
  avatar = createAvatarGroup();
  avatar.position.set(0,terrainHeight(0,0),0); scene.add(avatar);
}
function updateNetworkStatus(message, state = 'offline') {
  const el = document.getElementById('moon-network');
  if (!el) return;
  el.dataset.state = state;
  const count = remotePlayers.size + (multiplayerId ? 1 : 0);
  el.textContent = state === 'online' ? `멀티플레이 연결됨 · 주변 ${count}명 · 표시 범위 100m` : message;
}
function updatePlayerCount() {
  if (multiplayerId) updateNetworkStatus('', 'online');
}
function addRemotePlayer(data) {
  if (!data || !data.id || data.id === multiplayerId) return;
  let remote = remotePlayers.get(data.id);
  if (!remote) {
    const group = createAvatarGroup(String(data.name || '탐험가'));
    scene.add(group);
    remote = { group, targetX: Number(data.x)||0, targetZ: Number(data.z)||0, targetYaw: Number(data.yaw)||0 };
    remotePlayers.set(data.id, remote);
  }
  remote.targetX = Number(data.x)||0;
  remote.targetZ = Number(data.z)||0;
  remote.targetYaw = Number(data.yaw)||0;
  updatePlayerCount();
}
function removeRemotePlayer(id) {
  const remote = remotePlayers.get(id);
  if (!remote) return;
  scene.remove(remote.group);
  remote.group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const material of materials) { material.map?.dispose(); material.dispose(); }
    }
  });
  remotePlayers.delete(id);
  updatePlayerCount();
}
function clearRemotePlayers() {
  for (const id of [...remotePlayers.keys()]) removeRemotePlayer(id);
}
function handleMultiplayerMessage(event) {
  let data;
  try { data = JSON.parse(event.data); } catch { return; }
  if (data.type === 'connected') {
    const name = localStorage.getItem('otherworldNickname') || document.getElementById('explorer-name')?.textContent || '탐험가';
    multiplayerSocket?.send(JSON.stringify({ type:'hello', name }));
  } else if (data.type === 'welcome') {
    multiplayerId = data.id;
    if (Number.isFinite(Number(data.x)) && Number.isFinite(Number(data.z))) {
      playerX = Number(data.x); playerZ = Number(data.z);
      if (avatar) avatar.position.set(playerX, terrainHeight(playerX, playerZ), playerZ);
    }
    for (const player of data.players || []) addRemotePlayer(player);
    updateNetworkStatus('', 'online');
  } else if (data.type === 'player:join' || data.type === 'player:state') {
    addRemotePlayer(data.player);
  } else if (data.type === 'player:leave') {
    removeRemotePlayer(data.id);
  } else if (data.type === 'error') {
    updateNetworkStatus(data.message || '멀티플레이 접속 제한', 'error');
  }
}
function connectMultiplayer() {
  const endpoint = window.OTHERWORLD_MULTIPLAYER_URL;
  if (!endpoint || !/^wss:\/\//i.test(endpoint)) {
    updateNetworkStatus('멀티플레이: 서버 주소 미설정 · 혼자 탐험 중', 'offline');
    return;
  }
  try {
    multiplayerSocket = new WebSocket(endpoint);
    multiplayerSocket.addEventListener('open', () => updateNetworkStatus('멀티플레이 서버에 접속됨 · 참가자 확인 중', 'online'));
    multiplayerSocket.addEventListener('message', handleMultiplayerMessage);
    multiplayerSocket.addEventListener('error', () => updateNetworkStatus('멀티플레이 연결 오류 · 혼자 탐험 중', 'error'));
    multiplayerSocket.addEventListener('close', () => {
      multiplayerId = null;
      clearRemotePlayers();
      updateNetworkStatus('멀티플레이 연결 종료 · 혼자 탐험 중', 'offline');
    });
  } catch (error) {
    console.warn('멀티플레이 연결을 시작하지 못했습니다.', error);
    updateNetworkStatus('멀티플레이 연결 실패 · 혼자 탐험 중', 'error');
  }
}
function disconnectMultiplayer() {
  if (multiplayerSocket) {
    multiplayerSocket.close(1000, 'Leaving Moon');
    multiplayerSocket = null;
  }
  multiplayerId = null;
  clearRemotePlayers();
  updateNetworkStatus('멀티플레이 종료 · 혼자 탐험 중', 'offline');
}
function sendNetworkState(dt) {
  networkAccumulator += dt;
  if (networkAccumulator < .5) return;
  networkAccumulator = 0;
  if (!multiplayerId || multiplayerSocket?.readyState !== WebSocket.OPEN) return;
  multiplayerSocket.send(JSON.stringify({ type:'state', x:playerX, z:playerZ, yaw:avatar.rotation.y }));
}

function initWorld() {
  if(renderer) return;
  renderer = new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
  renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  world.prepend(renderer.domElement);
  scene=new THREE.Scene(); scene.background=new THREE.Color(0x020204);
  camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,3000);
  makeTerrain(); makeSkyObjects(); makeAvatar();
  window.addEventListener('resize',resize);
  renderer.domElement.addEventListener('click',()=>{ if(running && document.pointerLockElement!==renderer.domElement) renderer.domElement.requestPointerLock?.(); });
  document.addEventListener('pointerlockchange',()=>{ if(document.pointerLockElement!==renderer.domElement) keys.clear(); });
  document.addEventListener('mousemove',onMouseMove);
  document.addEventListener('keydown',onKeyDown);
  document.addEventListener('keyup',onKeyUp);
}
function resize(){ if(!renderer||!camera)return; camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight); }
function onMouseMove(e){ if(!running||document.pointerLockElement!==renderer?.domElement)return; yaw-=e.movementX*.0022; pitch-=e.movementY*.0018; pitch=THREE.MathUtils.clamp(pitch,-.85,.55); }
function onKeyDown(e){ if(!running)return; if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();keys.add(e.code);} }
function onKeyUp(e){keys.delete(e.code);}
function animate(){
  if(!running)return;
  animationFrame=requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const move=new THREE.Vector3();
  if(keys.has('KeyW'))move.add(forward); if(keys.has('KeyS'))move.sub(forward);
  if(keys.has('KeyD'))move.add(right); if(keys.has('KeyA'))move.sub(right);
  const moving=move.lengthSq()>0;
  if(moving)move.normalize();
  const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight'))?12:4.5;
  playerX+=move.x*speed*dt; playerZ+=move.z*speed*dt;
  // Keep the prototype in a finite near-side survey area.
  playerX=THREE.MathUtils.clamp(playerX,-270,270); playerZ=THREE.MathUtils.clamp(playerZ,-270,270);
  const groundY=terrainHeight(playerX,playerZ);
  avatar.position.set(playerX,groundY,playerZ);
  if(moving)avatar.rotation.y=Math.atan2(move.x,move.z)+Math.PI;
  const lookDir=new THREE.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
  const target=new THREE.Vector3(playerX,groundY+3.2,playerZ);
  const camPos=target.clone().addScaledVector(lookDir,-9); camPos.y+=2.2;
  camera.position.lerp(camPos,1-Math.pow(.001,dt));
  camera.lookAt(target.clone().addScaledVector(lookDir,8));
  document.getElementById('moon-position').textContent=`${playerX.toFixed(1)} m / ${playerZ.toFixed(1)} m`;
  document.getElementById('moon-speed').textContent=moving?(speed===12?'달리기':'걷기'):'정지';
  sendNetworkState(dt);
  for (const remote of remotePlayers.values()) {
    remote.group.position.x += (remote.targetX - remote.group.position.x) * Math.min(1, dt * 8);
    remote.group.position.z += (remote.targetZ - remote.group.position.z) * Math.min(1, dt * 8);
    remote.group.position.y = terrainHeight(remote.group.position.x, remote.group.position.z);
    const yawDelta = Math.atan2(Math.sin(remote.targetYaw - remote.group.rotation.y), Math.cos(remote.targetYaw - remote.group.rotation.y));
    remote.group.rotation.y += yawDelta * Math.min(1, dt * 8);
  }
  renderer.render(scene,camera);
}
function enterMoon(){
  initWorld();
  const universe=document.getElementById('universe-screen');
  if(universe) universe.style.visibility='hidden';
  world.classList.add('is-active');
  running=true; networkAccumulator=0; clock.start(); connectMultiplayer(); animate();
  document.getElementById('moon-position').textContent=`${playerX.toFixed(1)} m / ${playerZ.toFixed(1)} m`;
}
function exitMoon(){
  running=false; cancelAnimationFrame(animationFrame); disconnectMultiplayer();
  if(document.pointerLockElement)document.exitPointerLock?.();
  world.classList.remove('is-active');
  const universe=document.getElementById('universe-screen');
  if(universe)universe.style.visibility='';
  keys.clear();
}
document.getElementById('moon-exit').addEventListener('click',exitMoon);

// extras.js creates a second .planet-tooltip dynamically for moons and dwarf planets.
// Watch the whole solar-system screen so the join button is added to the active panel.
function attachMoonJoinButtons(){
  document.querySelectorAll('.planet-tooltip').forEach(panel=>{
    const heading=panel.querySelector('strong');
    if(!heading)return;
    const name=(heading.textContent||'').trim();
    const isMoon=name==='달'||name.toLowerCase()==='moon';
    let button=panel.querySelector('.moon-join-button');
    if(!isMoon){ if(button)button.remove(); return; }
    if(!button){
      button=document.createElement('button');
      button.className='moon-join-button';
      button.id='moon-join-button';
      button.type='button';
      button.textContent='달 표면 탐사 참가하기  ↗';
      button.addEventListener('click',enterMoon);
      heading.insertAdjacentElement('afterend',button);
    }
  });
}
const solarScreen=document.getElementById('universe-screen');
if(solarScreen){
  const observer=new MutationObserver(attachMoonJoinButtons);
  observer.observe(solarScreen,{childList:true,subtree:true,characterData:true});
  attachMoonJoinButtons();
}
