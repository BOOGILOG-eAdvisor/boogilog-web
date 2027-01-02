// @ts-nocheck
// 부기홈 3D 미니룸 (Three.js). 배치는 지금 브라우저 localStorage에 저장, 나중에 API로 바꿀 자리: load(), save()
import * as THREE from 'three';
import './room3d.css';

const TEMPLATE = '<div data-r="bar"><span data-r="hint">끌어서 옮기기 · 바닥, 가구 위·안, 벽에 놓기 · R 회전</span><button class="btn" data-r="grid" aria-pressed="false">칸 보기</button><button class="btn" data-r="rot" disabled>회전</button><button class="btn" data-r="out" disabled>방에서 빼기</button><button class="btn" data-r="reset">처음 배치</button></div><div data-r="wrap"><div data-r="load">방 불러오는 중</div><canvas data-r="stage" aria-label="3D 미니룸"></canvas><canvas data-r="over" aria-hidden="true"></canvas><div data-r="card"><b data-r="cName">오브젝트를 눌러보세요</b><p data-r="cInfo"></p></div><div data-r="msg" role="status"></div><div data-r="bubbles"></div></div><div data-r="tray"><div data-r="trayN"></div><div data-r="chips"></div></div>';

export function createRoom(root, opts = {}) {
const W = 8, D = 8, WALL_H = 3, KEY = opts.storageKey || 'boogi-room3d-v4';
let editable = !!opts.editable, destroyed = false, raf = 0;
const WY0 = 0.5, WSTEP = 0.5, WROWS = 4;           // 벽 칸: 0.5 높이부터 0.5씩 4줄
const C = { base: '#FBF6F5', side: '#F0E6E5', deep: '#DCCDCC', inner: '#E6D9D8', line: 0x7a6966,
  floor: '#F3E6D5', plank: '#E7D5BF', wood: '#E6C29C', woodD: '#CDA27D',
  blue: '#6F93D8', coral: '#F4A98F', mustard: '#F6CF78', sage: '#A3D1A0', sky: '#BFDDF4', lav: '#D4C1EC', kraft: '#E8C79E', ink: '#5E504D', pink: '#F6C5CE' };
root.classList.add('r3'); root.innerHTML = TEMPLATE;
const $ = id => root.querySelector('[data-r="' + id + '"]');
root.classList.toggle('r3-view', !editable);
const canvas = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// 캐릭터는 원래 해상도로 위 캔버스에 따로 그림 (도트 모드에서도 안 뭉개지게)
const r2 = new THREE.WebGLRenderer({ canvas: $('over'), antialias: true, alpha: true });
r2.autoClear = false; r2.outputColorSpace = THREE.SRGBColorSpace;
const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });
const pixel = false;
const HIDE = 2;  // 안 그리고 집기에만 쓰는 층
const hideLayer = o => { o.layers.set(HIDE); return o; };
const scene = new THREE.Scene();
const center = new THREE.Vector3(W / 2, 0.8, D / 2);
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
camera.position.copy(center).add(new THREE.Vector3(14, 13, 14));
camera.lookAt(center);

scene.add(new THREE.HemisphereLight(0xffffff, 0xf3ebe8, 2.2));
const sun = new THREE.DirectionalLight(0xfff6ee, 0.95);
sun.position.set(W + 5, 12, D + 3);
sun.target.position.copy(center);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
sun.shadow.bias = -0.0008;
scene.add(sun, sun.target);

// 모양 도우미: 면 + 외곽선
const mats = {}, lineMat = new THREE.LineBasicMaterial({ color: C.line });
const mat = (c, o) => mats[c + (o || '')] || (mats[c + (o || '')] = new THREE.MeshLambertMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, ...(o ? { transparent: true, opacity: o, depthWrite: false } : {}) }));
function add(geo, c, x, y, z, parent, edge = true, o) {
  const m = new THREE.Mesh(geo, mat(c, o));
  m.position.set(x, y, z);
  m.castShadow = !o; m.receiveShadow = true;
  if (edge) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), lineMat));
  parent.add(m);
  return m;
}
const box = (w, h, d, c, x, y, z, p, e, o) => add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, p, e, o);
const cyl = (rt, rb, h, c, x, y, z, p, seg = 24, e) => add(new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y + h / 2, z, p, e);

// 방
const room = new THREE.Group(); scene.add(room);
box(W, 0.2, D, C.floor, W / 2, -0.2, D / 2, room);
for (let i = 1; i < W; i++) box(0.02, 0.004, D, C.plank, i, 0, D / 2, room, false);
box(W + 0.2, WALL_H, 0.2, C.base, W / 2 - 0.1, -0.2, -0.1, room);
box(0.2, WALL_H, D, C.side, -0.1, -0.2, D / 2, room);
box(W, 0.2, 0.06, C.deep, W / 2, 0, 0.03, room);
box(0.06, 0.2, D, C.deep, 0.03, 0, D / 2, room);
const WIN = [2.3, 4.5];                                                    // 창문 (뒷벽 x 범위)
box(2.2, 1.5, 0.05, C.base, 3.4, 1.0, 0.03, room);
box(2.0, 1.3, 0.06, C.sky, 3.4, 1.1, 0.04, room);
box(0.05, 1.3, 0.08, C.base, 3.4, 1.1, 0.05, room);
box(2.0, 0.05, 0.08, C.base, 3.4, 1.73, 0.05, room);

// 벽에 거는 판 (보이지 않음, 끌 때 벽 찾기용)
const wallHit = {
  back: new THREE.Mesh(new THREE.PlaneGeometry(W, WALL_H), new THREE.MeshBasicMaterial({ visible: false })),
  left: new THREE.Mesh(new THREE.PlaneGeometry(D, WALL_H), new THREE.MeshBasicMaterial({ visible: false })),
};
wallHit.back.position.set(W / 2, WALL_H / 2, 0.01);
wallHit.left.position.set(0.01, WALL_H / 2, D / 2); wallHit.left.rotation.y = Math.PI / 2;
wallHit.back.userData.wall = 'back'; wallHit.left.userData.wall = 'left';
hideLayer(wallHit.back); hideLayer(wallHit.left);
scene.add(wallHit.back, wallHit.left);

// 칸 선 (바닥 + 벽)
const gp = [];
for (let x = 0; x <= W; x++) gp.push(x, 0.012, 0, x, 0.012, D);
for (let z = 0; z <= D; z++) gp.push(0, 0.012, z, W, 0.012, z);
const wp = [], top = WY0 + WROWS * WSTEP;
for (let u = 0; u <= W; u++) wp.push(u, WY0, 0.02, u, top, 0.02);
for (let r = 0; r <= WROWS; r++) wp.push(0, WY0 + r * WSTEP, 0.02, W, WY0 + r * WSTEP, 0.02);
for (let u = 0; u <= D; u++) wp.push(0.02, WY0, u, 0.02, top, u);
for (let r = 0; r <= WROWS; r++) wp.push(0.02, WY0 + r * WSTEP, 0, 0.02, WY0 + r * WSTEP, D);
const lines = (pts) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xa8958f, transparent: true, opacity: 0.6 })); l.visible = false; scene.add(l); return l; };
const grid = lines(gp), wgrid = lines(wp);

const mark = (geo) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x59b36b, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m; };
const foot = mark(new THREE.PlaneGeometry(1, 1)); foot.rotation.x = -Math.PI / 2;
const spot = mark(new THREE.CircleGeometry(0.32, 28)); spot.rotation.x = -Math.PI / 2;
const wmark = mark(new THREE.PlaneGeometry(1, 1));

// 가구 (원점 기준, 앞면 +z). h: 벽을 가리는 높이
const FURN = {
  shelf: { name: '책장', w: 2, d: 1, h: 2.3, top: 2.3, slots: [[-0.45, 0, 2.3], [0.45, 0, 2.3], [-0.42, 0.05, 0.61], [0.42, 0.05, 0.61], [-0.42, 0.05, 1.65], [0.42, 0.05, 1.65]], build(g) {
    const c = C.base, t = 0.1;
    box(1.9, 2.3, 0.06, C.inner, 0, 0, -0.37, g);
    box(t, 2.3, 0.8, c, -0.9, 0, 0, g); box(t, 2.3, 0.8, c, 0.9, 0, 0, g);
    box(1.9, t, 0.8, c, 0, 2.2, 0, g); box(1.9, 0.12, 0.8, c, 0, 0, 0, g);
    box(1.7, 0.42, 0.74, c, 0, 0.12, 0.02, g);
    for (const x of [-0.42, 0.42]) { box(0.8, 0.36, 0.02, C.base, x, 0.15, 0.39, g); box(0.24, 0.05, 0.03, C.deep, x, 0.3, 0.41, g); }
    for (const y of [0.54, 0.98, 1.58]) box(1.7, 0.07, 0.74, c, 0, y, 0.02, g);
    [C.blue, C.coral, C.sky, C.mustard, C.sage, C.lav, C.pink, C.blue].forEach((b, i) => box(0.16, 0.4 + (i % 3) * 0.06, 0.5, b, -0.72 + i * 0.2, 1.05, 0.02, g));
  } },
  desk: { name: '책상', w: 2, d: 1, h: 1.45, top: 0.86, slots: [[-0.5, 0.05], [0.2, 0.05]], build(g) {
    box(1.9, 0.08, 0.9, C.wood, 0, 0.78, 0, g);
    for (const [x, z] of [[-0.85, -0.35], [0.85, -0.35], [-0.85, 0.35], [0.85, 0.35]]) box(0.08, 0.78, 0.08, C.woodD, x, 0, z, g);
    box(0.5, 0.5, 0.75, C.base, 0.6, 0.26, 0, g); box(0.2, 0.04, 0.02, C.deep, 0.6, 0.55, 0.38, g);
    cyl(0.1, 0.12, 0.05, C.ink, 0.75, 0.86, -0.3, g); cyl(0.02, 0.02, 0.4, C.ink, 0.75, 0.9, -0.3, g, 8, false);
    cyl(0.06, 0.16, 0.16, C.mustard, 0.75, 1.28, -0.3, g);
  } },
  table: { name: '라운드 테이블', w: 2, d: 2, h: 0.7, top: 0.7, slots: [[-0.35, -0.2], [0.35, 0.25]], build(g) {
    cyl(0.85, 0.85, 0.08, C.base, 0, 0.62, 0, g, 40);
    cyl(0.07, 0.07, 0.62, C.deep, 0, 0, 0, g, 12, false);
    cyl(0.4, 0.45, 0.04, C.deep, 0, 0, 0, g);
  } },
  chair: { name: '의자', w: 1, d: 1, h: 1.1, build(g) {
    box(0.6, 0.08, 0.6, C.sky, 0, 0.42, 0, g);
    box(0.6, 0.6, 0.08, C.sky, 0, 0.5, -0.26, g);
    for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) box(0.06, 0.42, 0.06, C.base, x, 0, z, g);
  } },
  plant: { name: '화분', w: 1, d: 1, h: 1.2, build(g) {
    cyl(0.28, 0.22, 0.45, C.coral, 0, 0, 0, g);
    for (let i = 0; i < 7; i++) {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat(i % 2 ? C.sage : '#BFE0B8'));
      const a = i / 7 * Math.PI * 2;
      l.position.set(Math.cos(a) * 0.16, 0.7 + (i % 3) * 0.14, Math.sin(a) * 0.16); l.scale.set(1, 1.3, 1); l.castShadow = true; g.add(l);
    }
  } },
  rug: { name: '러그', w: 2, d: 2, flat: true, build(g) { cyl(0.95, 0.95, 0.02, C.lav, 0, 0, 0, g, 40); cyl(0.7, 0.7, 0.025, '#E3D6F2', 0, 0, 0, g, 40, false); } },
  shelf_low: { name: '낮은 책장', w: 2, d: 1, h: 1.1, top: 1.1, slots: [[-0.45, 0, 1.1], [0.45, 0, 1.1], [-0.42, 0.05, 0.57], [0.42, 0.05, 0.57]], build(g) {
    const c = C.base;
    box(1.9, 1.1, 0.06, C.inner, 0, 0, -0.37, g);
    box(0.1, 1.1, 0.8, c, -0.9, 0, 0, g); box(0.1, 1.1, 0.8, c, 0.9, 0, 0, g);
    box(1.9, 0.1, 0.8, c, 0, 1.0, 0, g); box(1.9, 0.1, 0.8, c, 0, 0, 0, g);
    box(0.08, 0.9, 0.74, c, 0, 0.1, 0.02, g);
    box(1.7, 0.07, 0.74, c, 0, 0.5, 0.02, g);
    [C.sage, C.mustard, C.coral].forEach((b, i) => box(0.16, 0.34, 0.45, b, -0.75 + i * 0.19, 0.1, 0.02, g));
  } },
  shelf_narrow: { name: '좁은 책장', w: 1, d: 1, h: 2.3, top: 2.3, slots: [[0, 0, 2.3], [0, 0.05, 0.62], [0, 0.05, 1.22], [0, 0.05, 1.82]], build(g) {
    const c = C.base;
    box(0.9, 2.3, 0.06, C.inner, 0, 0, -0.37, g);
    box(0.08, 2.3, 0.8, c, -0.42, 0, 0, g); box(0.08, 2.3, 0.8, c, 0.42, 0, 0, g);
    box(0.9, 0.1, 0.8, c, 0, 2.2, 0, g); box(0.9, 0.12, 0.8, c, 0, 0, 0, g);
    for (const y of [0.55, 1.15, 1.75]) box(0.76, 0.07, 0.74, c, 0, y, 0.02, g);
    [C.lav, C.blue, C.pink].forEach((b, i) => box(0.14, 0.38, 0.45, b, -0.25 + i * 0.16, 0.12, 0.02, g));
  } },
  desk_small: { name: '작은 책상', w: 1, d: 1, h: 0.9, top: 0.86, slots: [[0, 0.05]], build(g) {
    box(0.92, 0.08, 0.85, C.base, 0, 0.78, 0, g);
    for (const [x, z] of [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]]) box(0.07, 0.78, 0.07, C.wood, x, 0, z, g);
    box(0.8, 0.14, 0.7, C.side, 0, 0.62, 0, g); box(0.2, 0.04, 0.02, C.deep, 0, 0.67, 0.36, g);
  } },
  side_table: { name: '사이드 테이블', w: 1, d: 1, h: 0.6, top: 0.6, slots: [[0, 0]], build(g) {
    cyl(0.38, 0.38, 0.06, C.wood, 0, 0.54, 0, g, 32);
    for (const a of [0, 2.1, 4.2]) { const l = box(0.05, 0.56, 0.05, C.woodD, Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22, g); l.rotation.z = Math.cos(a) * 0.12; l.rotation.x = -Math.sin(a) * 0.12; }
  } },
  coffee_table: { name: '낮은 테이블', w: 2, d: 1, h: 0.45, top: 0.45, slots: [[-0.45, 0], [0.45, 0]], build(g) {
    box(1.7, 0.08, 0.8, C.wood, 0, 0.37, 0, g);
    box(1.5, 0.05, 0.6, C.base, 0, 0.12, 0, g);
    for (const [x, z] of [[-0.75, -0.32], [0.75, -0.32], [-0.75, 0.32], [0.75, 0.32]]) box(0.07, 0.37, 0.07, C.woodD, x, 0, z, g);
  } },
  sofa: { name: '소파', w: 2, d: 1, h: 0.9, build(g) {
    box(1.9, 0.3, 0.85, C.pink, 0, 0.08, 0, g);
    box(1.9, 0.5, 0.22, C.pink, 0, 0.38, -0.32, g);
    box(0.2, 0.32, 0.85, '#EFB3BE', -0.85, 0.38, 0, g); box(0.2, 0.32, 0.85, '#EFB3BE', 0.85, 0.38, 0, g);
    box(0.7, 0.12, 0.6, '#FADCE2', -0.36, 0.38, 0.06, g); box(0.7, 0.12, 0.6, '#FADCE2', 0.36, 0.38, 0.06, g);
    for (const x of [-0.8, 0.8]) for (const z of [-0.32, 0.32]) box(0.08, 0.08, 0.08, C.woodD, x, 0, z, g);
    box(0.34, 0.3, 0.1, C.mustard, -0.5, 0.5, -0.15, g).rotation.x = -0.25;
  } },
  stool: { name: '스툴', w: 1, d: 1, h: 0.5, build(g) {
    cyl(0.26, 0.26, 0.1, C.mustard, 0, 0.42, 0, g, 28);
    for (const a of [0.5, 2.6, 4.7]) { const l = box(0.05, 0.44, 0.05, C.woodD, Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16, g); l.rotation.z = Math.cos(a) * 0.15; l.rotation.x = -Math.sin(a) * 0.15; }
  } },
  lamp: { name: '스탠드 조명', w: 1, d: 1, h: 1.7, build(g) {
    cyl(0.22, 0.25, 0.05, C.ink, 0, 0, 0, g, 24); cyl(0.025, 0.025, 1.3, C.ink, 0, 0.05, 0, g, 8, false);
    cyl(0.16, 0.3, 0.32, '#FFF1D6', 0, 1.3, 0, g, 28);
  } },
  boogi: { w: 1, d: 1, h: 0, build(g) {
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), new THREE.MeshBasicMaterial({ color: 0x3a2a22, transparent: true, opacity: 0.13, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.015; g.add(sh);
    const hit = hideLayer(new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.8, 0.7), new THREE.MeshBasicMaterial({ visible: false }))); hit.position.y = 0.9; g.add(hit);
    new THREE.TextureLoader().load(opts.charSrc || '/v2/char_female.png', t => {
      t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })), h = 1.8;
      s.scale.set(h * t.image.width / t.image.height, h, 1); s.position.y = h / 2; s.layers.set(1); g.add(s);
    });
  } },
};

// 벽 장식 (벽 전용, 앞면 +z, 원점 = 칸 가운데)
const WALLDECO = {
  pennant: { name: '학교 깃발', ww: 1, wh: 2, build(g) { box(0.05, 0.9, 0.05, C.woodD, -0.3, -0.45, 0.03, g); const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.6, -0.15); f.lineTo(0, -0.3); const m = add(new THREE.ExtrudeGeometry(f, { depth: 0.02, bevelEnabled: false }), C.blue, -0.28, 0.42, 0.03, g); void m; } },
  corkboard: { name: '메모판', ww: 2, wh: 2, build(g) { box(1.6, 0.9, 0.05, C.woodD, 0, -0.45, 0.01, g); box(1.48, 0.78, 0.02, C.kraft, 0, -0.39, 0.05, g, false); [[C.mustard, -0.5, 0.15], [C.pink, -0.15, -0.05], [C.sky, 0.25, 0.18], [C.sage, 0.5, -0.1], [C.base, -0.45, -0.22]].forEach(([c, x, y]) => box(0.24, 0.24, 0.01, c, x, y - 0.12, 0.07, g)); } },
  clock: { name: '벽시계', ww: 1, wh: 1, build(g) { const r = cyl(0.22, 0.22, 0.05, C.base, 0, 0, 0, g, 32); r.rotation.x = Math.PI / 2; r.position.set(0, 0, 0.03); const f = cyl(0.19, 0.19, 0.01, '#FFFFFF', 0, 0, 0, g, 32, false); f.rotation.x = Math.PI / 2; f.position.set(0, 0, 0.06); box(0.02, 0.13, 0.01, C.ink, 0, 0, 0.07, g, false); box(0.1, 0.02, 0.01, C.ink, 0.05, 0, 0.07, g, false); } },
};

// 활동 오브젝트 18종. place: floor(바닥) / small(바닥·가구 위) / wall(벽)
const OBJ = {
  BOOK_STACK: ['책 더미', '웹프로그래밍 과제 회고', 'small', g => [C.blue, C.mustard, C.coral, C.sage].forEach((b, i) => { box(0.5 - i * 0.04, 0.1, 0.36, b, 0, i * 0.1, 0, g).rotation.y = i % 2 ? 0.2 : -0.1; })],
  SKETCHBOOK: ['스케치북', 'UX 스케치 모음', 'small', g => { box(0.5, 0.05, 0.38, C.base, 0, 0, 0, g); box(0.5, 0.02, 0.38, C.sage, 0, 0.05, 0, g); for (let i = 0; i < 6; i++) cyl(0.025, 0.025, 0.04, C.ink, -0.2 + i * 0.08, 0.05, -0.17, g, 8, false); box(0.22, 0.005, 0.14, C.coral, 0.05, 0.07, 0.04, g, false); }],
  PRACTICE_KIT: ['실습 도구함', '아두이노 실습 정리', 'small', g => { box(0.5, 0.26, 0.3, C.coral, 0, 0, 0, g); box(0.52, 0.04, 0.32, '#E8947A', 0, 0.26, 0, g); box(0.04, 0.12, 0.04, C.ink, -0.12, 0.3, 0, g); box(0.04, 0.12, 0.04, C.ink, 0.12, 0.3, 0, g); box(0.28, 0.04, 0.04, C.ink, 0, 0.42, 0, g); box(0.08, 0.06, 0.02, C.mustard, 0, 0.14, 0.16, g); }],
  LAPTOP: ['노트북', '학식 메뉴 알림 웹 프로젝트', 'small', g => { box(0.56, 0.03, 0.38, C.deep, 0, 0, 0.02, g); const s = new THREE.Group(); s.position.set(0, 0.03, -0.17); s.rotation.x = -0.28; g.add(s); box(0.56, 0.38, 0.025, C.deep, 0, 0, 0, s); box(0.5, 0.32, 0.01, C.blue, 0, 0.03, 0.015, s, false); }],
  IDEA_BOARD: ['아이디어 보드', '해커톤 아이디어 회의', 'floor', g => { for (const x of [-0.3, 0.3]) box(0.05, 1.1, 0.05, C.woodD, x, 0, 0, g); box(0.75, 0.5, 0.04, C.base, 0, 0.55, 0.03, g); [[C.mustard, -0.2, 0.92], [C.coral, 0, 0.82], [C.sky, 0.18, 0.95], [C.sage, -0.08, 0.66], [C.lav, 0.2, 0.68]].forEach(([c, x, y]) => box(0.12, 0.12, 0.01, c, x, y - 0.06, 0.055, g, false)); }],
  PROTOTYPE_BOX: ['시제품 상자', '캡스톤 시제품 제작기', 'small', g => { box(0.5, 0.36, 0.42, C.kraft, 0, 0, 0, g); const f = box(0.5, 0.02, 0.2, '#DDB88A', 0, 0.36, 0.2, g); f.rotation.x = 0.6; }],
  ENTRY_BADGE: ['명찰', '2026 SW 해커톤 참가', 'small', g => { box(0.2, 0.04, 0.14, C.ink, 0, 0, 0, g); box(0.28, 0.36, 0.02, C.base, 0, 0.04, 0, g).rotation.x = -0.15; box(0.22, 0.08, 0.005, C.blue, 0, 0.3, 0.03, g, false).rotation.x = -0.15; }],
  ENTRY_FRAME: ['액자', '공모전 출품작', 'wall', g => { box(0.62, 0.42, 0.04, C.wood, 0, -0.21, 0.02, g); box(0.5, 0.3, 0.01, C.sky, 0, -0.15, 0.045, g, false); }, 1, 1],
  TROPHY: ['트로피', '2026 창의설계 경진대회 장려상', 'small', g => { box(0.36, 0.12, 0.36, C.ink, 0, 0, 0, g); cyl(0.05, 0.05, 0.22, C.mustard, 0, 0.12, 0, g, 12); cyl(0.22, 0.08, 0.3, C.mustard, 0, 0.34, 0, g); box(0.24, 0.05, 0.01, C.base, 0, 0.04, 0.185, g, false); }],
  WORKBOOK: ['문제집', '데이터베이스설계 기말 정리', 'small', g => { box(0.44, 0.07, 0.32, C.base, 0, 0, 0, g); box(0.46, 0.02, 0.34, C.lav, 0, 0.07, 0, g); box(0.4, 0.06, 0.3, C.base, 0.03, 0.09, 0.01, g); box(0.42, 0.02, 0.32, C.mustard, 0.03, 0.15, 0.01, g); }],
  EXAM_TIMER: ['시험 타이머', 'SQLD 시험 준비', 'small', g => { const b = cyl(0.2, 0.2, 0.1, C.coral, 0, 0, 0, g, 28); b.rotation.x = Math.PI / 2; b.position.set(0, 0.2, 0); const f = cyl(0.16, 0.16, 0.01, '#FFFFFF', 0, 0, 0, g, 28, false); f.rotation.x = Math.PI / 2; f.position.set(0, 0.2, 0.055); box(0.02, 0.11, 0.005, C.ink, 0, 0.2, 0.065, g, false); for (const x of [-0.12, 0.12]) cyl(0.06, 0.07, 0.05, C.mustard, x, 0.37, 0, g, 16).rotation.z = x > 0 ? -0.4 : 0.4; box(0.04, 0.05, 0.04, C.ink, -0.1, 0, 0.02, g); box(0.04, 0.05, 0.04, C.ink, 0.1, 0, 0.02, g); }],
  LICENSE_FRAME: ['자격증 액자', '정보처리기능사 합격', 'wall', g => { box(0.8, 0.6, 0.04, C.ink, 0, -0.3, 0.02, g); box(0.68, 0.48, 0.01, '#FFFFFF', 0, -0.24, 0.045, g, false); box(0.4, 0.04, 0.005, C.blue, 0, 0.08, 0.05, g, false); const s = cyl(0.06, 0.06, 0.01, C.mustard, 0, 0, 0, g, 16, false); s.rotation.x = Math.PI / 2; s.position.set(0.2, -0.12, 0.052); }, 1, 2],
  EVENT_POSTER: ['행사 포스터', '전공 박람회 운영', 'wall', g => { box(0.72, 1.2, 0.02, C.mustard, 0, -0.6, 0.015, g); box(0.58, 0.28, 0.01, C.blue, 0, 0.18, 0.03, g, false); box(0.58, 0.4, 0.01, C.base, 0, -0.35, 0.03, g, false); box(0.3, 0.06, 0.01, C.coral, 0, -0.5, 0.03, g, false); }, 1, 3],
  ACTIVITY_BADGE: ['활동 배지', '코딩특강 완주', 'small', g => { box(0.22, 0.04, 0.14, C.wood, 0, 0, 0, g); const m = cyl(0.16, 0.16, 0.03, C.mustard, 0, 0, 0, g, 28); m.rotation.x = Math.PI / 2 - 0.15; m.position.set(0, 0.24, 0); const i = cyl(0.1, 0.1, 0.01, C.blue, 0, 0, 0, g, 24, false); i.rotation.x = Math.PI / 2 - 0.15; i.position.set(0, 0.24, 0.02); }],
  PHOTO_ALBUM: ['사진 앨범', '학술동아리 MT', 'small', g => { box(0.46, 0.12, 0.36, C.coral, 0, 0, 0, g); box(0.42, 0.1, 0.02, C.base, 0, 0.01, 0.17, g, false); box(0.2, 0.005, 0.15, C.sky, 0, 0.12, 0, g, false); }],
  BLUEPRINT: ['설계도', '서비스 구조 설계', 'small', g => { box(0.5, 0.01, 0.36, C.sky, 0, 0, 0.04, g); box(0.3, 0.004, 0.02, '#FFFFFF', -0.02, 0.012, 0, g, false); for (const [x, c] of [[-0.12, C.blue], [0.06, '#DCE9F5']]) { const r = cyl(0.045, 0.045, 0.46, c, 0, 0, 0, g, 14); r.rotation.z = Math.PI / 2; r.position.set(0, 0.05, x - 0.12); } }],
  RESULT_STAND: ['결과물 전시대', '졸업작품 전시', 'floor', g => { box(0.62, 0.7, 0.62, C.base, 0, 0, 0, g); box(0.68, 0.05, 0.68, C.deep, 0, 0.7, 0, g); box(0.24, 0.16, 0.24, C.blue, 0, 0.75, 0, g); cyl(0.07, 0.07, 0.12, C.mustard, 0, 0.91, 0, g, 16); box(0.5, 0.45, 0.5, '#E3F1F8', 0, 0.75, 0, g, true, 0.3); }],
  PROJECT_BOARD: ['프로젝트 보드', '부기로그 프로젝트 보드', 'floor', g => { box(0.5, 0.8, 0.03, C.base, 0, 0, 0, g); for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.25, 0, 0); p.rotation.y = -s * 0.55; g.add(p); box(0.32, 0.72, 0.03, C.side, s * 0.16, 0, 0, p); box(0.22, 0.14, 0.01, s > 0 ? C.sage : C.coral, s * 0.16, 0.45, 0.02, p, false); } box(0.36, 0.14, 0.01, C.blue, 0, 0.6, 0.02, g, false); box(0.3, 0.26, 0.01, C.mustard, 0, 0.22, 0.02, g, false); }],
};

// 시안 기본 배치. 바닥: x,z,rot / 가구 위: on=가구 id, slot / 벽: on='back'|'left', u, v / null = 보관함
// 게시글을 써서 받은 오브젝트 (종류별로 여러 개)
const OWN = {
  BOOK_STACK: ['웹프로그래밍 과제 회고', '자료구조 스터디 정리', '알고리즘 100일 풀이'],
  TROPHY: ['2026 창의설계 경진대회 장려상'],
  LAPTOP: ['학식 메뉴 알림 웹 프로젝트', '포트폴리오 사이트 만들기'],
  EXAM_TIMER: ['SQLD 시험 준비'],
  ACTIVITY_BADGE: ['코딩특강 완주', '한성튜터링 참여', '진로 캠프 수료'],
  PHOTO_ALBUM: ['학술동아리 MT', '해커톤 현장 사진'],
  WORKBOOK: ['데이터베이스설계 기말 정리', '운영체제 중간 정리'],
  PROJECT_BOARD: ['부기로그 프로젝트 보드'],
  RESULT_STAND: ['졸업작품 전시'],
  IDEA_BOARD: ['해커톤 아이디어 회의'],
  LICENSE_FRAME: ['정보처리기능사 합격'],
  EVENT_POSTER: ['전공 박람회 운영'],
  SKETCHBOOK: ['UX 스케치 모음'],
  PRACTICE_KIT: ['아두이노 실습 정리'],
  PROTOTYPE_BOX: ['캡스톤 시제품 제작기'],
  ENTRY_BADGE: ['2026 SW 해커톤 참가', '교내 창업 경진대회 참가'],
  ENTRY_FRAME: ['공모전 출품작'],
  BLUEPRINT: ['서비스 구조 설계', 'DB ERD 설계'],
};
const OWNED = opts.own || OWN;
// 일반 가구·벽 장식은 가방에서 얼마든지 꺼낼 수 있음
const FURN_CAT = ['shelf', 'shelf_low', 'shelf_narrow', 'desk', 'desk_small', 'table', 'side_table', 'coffee_table', 'chair', 'stool', 'sofa', 'lamp', 'plant', 'rug'];
const DECO_CAT = Object.keys(WALLDECO);

// 시안 기본 배치. 바닥: x,z,rot / 가구 위·안: on=가구 id, slot / 벽: on='back'|'left', u, v
const START = [
  { id: 'rug', type: 'rug', x: 3, z: 4, rot: 0 },
  { id: 'shelf', type: 'shelf', x: 0, z: 0, rot: 0 },
  { id: 'desk', type: 'desk', x: 5, z: 0, rot: 0 },
  { id: 'table', type: 'table', x: 3, z: 4, rot: 0 },
  { id: 'chair1', type: 'chair', x: 2, z: 4, rot: 3 },
  { id: 'chair2', type: 'chair', x: 4, z: 3, rot: 0 },
  { id: 'plant', type: 'plant', x: 0, z: 7, rot: 0 },
  { id: 'boogi', type: 'boogi', x: 3, z: 2, rot: 0 },
  { id: 'pennant', deco: 'pennant', on: 'left', u: 3, v: 1 },
  { id: 'corkboard', deco: 'corkboard', on: 'left', u: 5, v: 1 },
  { id: 'clock', deco: 'clock', on: 'back', u: 7, v: 3 },
  { id: 'LICENSE_FRAME-1', on: 'back', u: 5, v: 2 },
  { id: 'EVENT_POSTER-1', on: 'left', u: 1, v: 0 },
  { id: 'TROPHY-1', on: 'shelf', slot: 0 }, { id: 'ACTIVITY_BADGE-1', on: 'shelf', slot: 1 },
  { id: 'LAPTOP-1', on: 'desk', slot: 0 }, { id: 'EXAM_TIMER-1', on: 'desk', slot: 1 },
  { id: 'PHOTO_ALBUM-1', on: 'table', slot: 0 }, { id: 'WORKBOOK-1', on: 'table', slot: 1 },
  { id: 'BOOK_STACK-1', on: 'floor', x: 2, z: 0, rot: 0 }, { id: 'PROJECT_BOARD-1', on: 'floor', x: 7, z: 2, rot: 3 },
  { id: 'RESULT_STAND-1', on: 'floor', x: 7, z: 6, rot: 0 }, { id: 'IDEA_BOARD-1', on: 'floor', x: 7, z: 1, rot: 3 },
];

const items = [];
const byId = id => items.find(i => i.id === id);
let seq = 0;
const newId = p => p + '-' + Date.now().toString(36) + (seq++);
function addSurfaces(it) {
  it.surfaces = [];
  for (const y of [...new Set(it.furn.slots.map(sl => sl[2] ?? it.furn.top))]) {
    const inside = y < it.furn.top - 0.01;
    const s = new THREE.Mesh(new THREE.BoxGeometry(it.w - (inside ? 0.3 : 0.1), 0.04, it.d - (inside ? 0.25 : 0.1)), new THREE.MeshBasicMaterial({ visible: false }));
    hideLayer(s); s.position.set(0, y, inside ? 0.05 : 0); s.userData.surfaceOf = it; s.userData.y = y; it.inner.add(s); it.surfaces.push(s);
  }
}
function make(def) {
  let it, build;
  if (def.obj) { const o = OBJ[def.obj]; it = { id: def.id, obj: true, kind: def.obj, name: o[0], post: def.post, place: o[2], w: 1, d: 1, ww: o[4] || 1, wh: o[5] || 1, h: 1 }; build = o[3]; }
  else if (def.deco) { const o = WALLDECO[def.deco]; it = { id: def.id, deco: true, kind: def.deco, name: o.name, place: 'wall', ww: o.ww, wh: o.wh }; build = o.build; }
  else { const f = FURN[def.type]; it = { id: def.id, type: def.type, kind: def.type, name: def.type === 'boogi' ? (opts.charName || '내 캐릭터') : f.name, w: f.w, d: f.d, h: f.h ?? 1, furn: f, place: 'floor' }; build = f.build; }
  it.g = new THREE.Group(); it.g.userData.item = it;
  it.inner = new THREE.Group(); it.g.add(it.inner);
  build(it.inner);
  if (it.furn?.slots) addSurfaces(it);
  items.push(it);
  return it;
}
function destroy(it) { it.g.parent?.remove(it.g); items.splice(items.indexOf(it), 1); }

const isWall = on => on === 'back' || on === 'left';
const canRot = it => it && (it.furn ? it.type !== 'boogi' && it.type !== 'rug' : it.place !== 'wall');
function size(it, rot = it.rot) { return rot % 2 ? [it.d, it.w] : [it.w, it.d]; }
function floorItems() { return items.filter(i => !i.furn?.flat && i.on === 'floor'); }
function overlap(a, b) { return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]; }
function valid(it, x, z, rot) {
  const [fw, fd] = size(it, rot);
  if (x < 0 || z < 0 || x + fw > W || z + fd > D) return false;
  if (it.furn?.flat) return true;
  const me = [x, z, x + fw, z + fd];
  if (floorItems().some(o => { if (o === it) return false; const [ow, od] = size(o); return overlap(me, [o.x, o.z, o.x + ow, o.z + od]); })) return false;
  // 벽에 걸린 것 앞을 키 큰 가구가 가리지 않게
  return !items.some(o => isWall(o.on) && blocksWall(it, x, z, rot, o.on, o.u, o.v, o.ww, o.wh));
}
function blocksWall(f, x, z, rot, wall, u, v, ww, wh) {
  const [fw, fd] = size(f, rot), hgt = f.h || 1;
  if (WY0 + v * WSTEP >= hgt) return false;
  if (wall === 'back') return z === 0 && u < x + fw && u + ww > x;
  return x === 0 && u < z + fd && u + ww > z;
}
function wallValid(it, wall, u, v) {
  const len = wall === 'back' ? W : D;
  if (u < 0 || v < 0 || u + it.ww > len || v + it.wh > WROWS) return false;
  if (wall === 'back' && u < WIN[1] && u + it.ww > WIN[0]) return false;
  const me = [u, v, u + it.ww, v + it.wh];
  if (items.some(o => o !== it && o.on === wall && overlap(me, [o.u, o.v, o.u + o.ww, o.v + o.wh]))) return false;
  return !floorItems().some(f => f !== it && blocksWall(f, f.x, f.z, f.rot, wall, u, v, it.ww, it.wh));
}
function wallPos(wall, u, v, ww, wh, out = new THREE.Vector3()) {
  const a = u + ww / 2, y = WY0 + (v + wh) * WSTEP - 0.05;
  return wall === 'back' ? out.set(a, y, 0.02) : out.set(0.02, y, a);
}
const slotY = (f, i) => f.furn.slots[i][2] ?? f.furn.top;
function slotTaken(f, slot, except) { return items.some(o => o !== except && o.on === f.id && o.slot === slot); }
function setRot(it, rot) { it.rot = rot; it.inner.rotation.y = it.type === 'boogi' ? 0 : -rot * Math.PI / 2; }
function toFloor(it, x, z, rot, snap) {
  const [fw, fd] = size(it, rot);
  scene.attach(it.g); it.g.rotation.set(0, 0, 0);
  Object.assign(it, { on: 'floor', x, z, slot: null, u: null, v: null, tx: x + fw / 2, ty: 0, tz: z + fd / 2 });
  setRot(it, rot);
  if (snap) it.g.position.set(it.tx, 0, it.tz);
  it.g.visible = true;
}
function toSlot(it, f, slot) {
  f.inner.add(it.g); it.g.rotation.set(0, 0, 0);
  const [sx, sz] = f.furn.slots[slot];
  it.g.position.set(sx, slotY(f, slot), sz);
  Object.assign(it, { on: f.id, slot, x: null, z: null, u: null, v: null, tx: null });
  setRot(it, it.rot || 0);
  it.g.visible = true;
}
function toWall(it, wall, u, v, snap) {
  scene.attach(it.g);
  it.g.rotation.set(0, wall === 'left' ? Math.PI / 2 : 0, 0);
  const p = wallPos(wall, u, v, it.ww, it.wh);
  Object.assign(it, { on: wall, u, v, x: null, z: null, slot: null, tx: p.x, ty: p.y, tz: p.z, rot: 0 });
  if (snap) it.g.position.copy(p);
  it.g.visible = true;
}
function toTray(it) { scene.attach(it.g); it.g.visible = false; Object.assign(it, { on: null, slot: null, x: null, z: null, u: null, v: null, tx: null }); }

// 방 전체를 목록대로 다시 만든다
function build(list) {
  [...items].forEach(destroy);
  for (const [k, posts] of Object.entries(OWNED)) posts.forEach((post, n) => make({ id: k + '-' + (n + 1), obj: k, post }));
  for (const s of list) if (s.type || s.deco) make(s);
  if (!byId('boogi')) make({ id: 'boogi', type: 'boogi' });
  const get = id => list.find(s => s.id === id);
  for (const it of items.filter(i => i.furn)) {
    const s = get(it.id) || START.find(s => s.id === it.id);
    if (s && s.x != null) toFloor(it, s.x, s.z, s.rot === 3 ? 3 : 0, true); else destroy(it);
  }
  for (const it of items.filter(i => i.deco)) { const s = get(it.id); if (s && wallValid(it, s.on, s.u, s.v)) toWall(it, s.on, s.u, s.v, true); else destroy(it); }
  for (const it of items.filter(i => i.obj)) {
    const s = get(it.id);
    it.rot = s?.rot === 3 ? 3 : 0;
    if (!s || s.on == null) toTray(it);
    else if (isWall(s.on) && it.place === 'wall' && wallValid(it, s.on, s.u, s.v)) toWall(it, s.on, s.u, s.v, true);
    else if (s.on === 'floor' && it.place !== 'wall' && valid(it, s.x, s.z, it.rot)) toFloor(it, s.x, s.z, it.rot, true);
    else if (byId(s.on)?.furn?.slots && it.place === 'small' && !slotTaken(byId(s.on), s.slot, it)) toSlot(it, byId(s.on), s.slot);
    else toTray(it);
  }
  autoPlace();
}
/** 배치에 없는 물건(새로 받은 물건 등)을 빈자리에 알아서 놓는다: 작은 건 가구 위, 벽걸이는 벽, 나머지는 바닥 */
function autoPlace() {
  for (const it of items.filter(i => i.obj && i.on == null)) {
    let done = false;
    if (it.place === 'small') {
      for (const f of items.filter(i => i.furn?.slots && i.on === 'floor')) {
        const free = f.furn.slots.findIndex((_, n) => !slotTaken(f, n, it));
        if (free >= 0) { toSlot(it, f, free); done = true; break; }
      }
    }
    if (!done && it.place === 'wall') {
      for (const wall of ['back', 'left']) {
        for (let v = 2; v >= 0 && !done; v--) for (let u = 0; u < W && !done; u++) if (wallValid(it, wall, u, v)) { toWall(it, wall, u, v, true); done = true; }
        if (done) break;
      }
    }
    if (!done && it.place !== 'wall') {
      for (let z = 0; z < D && !done; z++) for (let x = W - 1; x >= 0 && !done; x--) if (valid(it, x, z, 0)) { toFloor(it, x, z, 0, true); done = true; }
    }
  }
}
function load() { if (opts.readOnly) return null; if (Array.isArray(opts.saved) && opts.saved.some(s => s.type === 'boogi')) return opts.saved; try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) && l.some(s => s.type === 'boogi') ? l : null; } catch { return null; } }
let shotTimer = 0;
function snapImage() {
  renderer.render(scene, camera);
  r2.clear();
  scene.overrideMaterial = depthOnly; r2.render(scene, camera); scene.overrideMaterial = null;
  camera.layers.set(1); r2.render(scene, camera); camera.layers.set(0);
  const out = document.createElement('canvas'); out.width = canvas.width; out.height = canvas.height;
  const g = out.getContext('2d'); g.fillStyle = '#F7F4F2'; g.fillRect(0, 0, out.width, out.height); g.drawImage(canvas, 0, 0); g.drawImage($('over'), 0, 0, out.width, out.height);
  return out.toDataURL('image/jpeg', 0.85);
}
function save() {
  if (!opts.readOnly) {
    const data = items.map(({ id, type, deco, kind, on, x, z, rot, slot, u, v }) => ({ id, type: type || undefined, deco: deco ? kind : undefined, on: on ?? null, x, z, rot, slot, u, v }));
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
    if (opts.onSave) try { opts.onSave(data); } catch {}
    if (opts.onShot) { clearTimeout(shotTimer); shotTimer = setTimeout(() => { if (!destroyed) try { opts.onShot(snapImage()); } catch {} }, 1500); }
  }
  renderTray();
}
build(load() || opts.layout || START);
if (floorItems().some(i => !valid(i, i.x, i.z, i.rot))) build(START);

// 가방 썸네일: 종류마다 모형을 작은 그림으로 한 번 찍어둔다
const TS = 72, tr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
tr.setSize(TS, TS); tr.setPixelRatio(1); tr.outputColorSpace = THREE.SRGBColorSpace;
const tscene = new THREE.Scene(); tscene.add(new THREE.HemisphereLight(0xffffff, 0xf3ebe8, 2.4)); const tl = new THREE.DirectionalLight(0xffffff, 0.9); tl.position.set(3, 5, 4); tscene.add(tl);
const tcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50), bb = new THREE.Box3(), bc = new THREE.Vector3(), bs = new THREE.Vector3(), thumbs = {};
function thumb(key, buildFn) {
  if (thumbs[key]) return thumbs[key];
  const c = new THREE.Group(); buildFn(c); tscene.add(c);
  bb.makeEmpty(); c.traverseVisible(o => { if (o.isMesh) bb.expandByObject(o); });
  bb.getCenter(bc); bb.getSize(bs);
  const r = Math.max(bs.x, bs.y, bs.z) * 0.78;
  tcam.left = -r; tcam.right = r; tcam.top = r; tcam.bottom = -r; tcam.updateProjectionMatrix();
  tcam.position.copy(bc).add(new THREE.Vector3(6, 5, 6)); tcam.lookAt(bc);
  tr.render(tscene, tcam);
  thumbs[key] = tr.domElement.toDataURL();
  tscene.remove(c);
  return thumbs[key];
}

// 놓을 빈자리 찾기
function placeNew(it) {
  if (it.place === 'wall') {
    for (const wall of ['back', 'left']) for (let v = 0; v < WROWS; v++) for (let u = 0; u < W; u++) if (wallValid(it, wall, u, v)) { toWall(it, wall, u, v, true); return true; }
  } else {
    for (const rot of [0, 3]) for (let r = 0; r < D; r++) for (let c = 0; c < W; c++) { const x = (c + 4) % W, z = (r + 3) % D; if (valid(it, x, z, rot)) { toFloor(it, x, z, rot, true); return true; } }
  }
  return false;
}

// 가방 (전체 / 게시글 오브젝트 / 가구 / 벽 장식)
let tab = 'all';
const ICON = {
  all: '<b>ALL</b>',
  obj: '<svg viewBox="0 0 24 24"><path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/></svg>',
  furn: '<svg viewBox="0 0 24 24"><path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M5 17v2M19 17v2"/></svg>',
  deco: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="1"/><path d="M4 16l5-5 4 4 2-2 5 5"/><circle cx="15.5" cy="9.5" r="1.5"/></svg>',
};
const TABS = [['all', '전체'], ['obj', '게시글 오브젝트'], ['furn', '가구'], ['deco', '벽 장식']];
function cards(k) {
  const out = [];
  if (k === 'all' || k === 'obj') for (const key of Object.keys(OWNED)) {
    const left = items.filter(i => i.kind === key && i.obj && i.on == null);
    if (left.length) out.push({ key, name: OBJ[key][0], n: left.length, earned: true, img: () => thumb('o-' + key, OBJ[key][3]),
      take: () => { const it = left[0]; if (placeNew(it)) { save(); select(it); } else toast('빈 자리가 없어요'); } });
  }
  if (k === 'all' || k === 'furn') for (const type of FURN_CAT) out.push({ key: type, name: FURN[type].name, img: () => thumb('f-' + type, FURN[type].build),
    take: () => { const it = make({ id: newId(type), type }); if (placeNew(it)) { save(); select(it); } else { destroy(it); toast('빈 자리가 없어요'); } } });
  if (k === 'all' || k === 'deco') for (const d of DECO_CAT) out.push({ key: d, name: WALLDECO[d].name, img: () => thumb('d-' + d, WALLDECO[d].build),
    take: () => { const it = make({ id: newId(d), deco: d }); if (placeNew(it)) { save(); select(it); } else { destroy(it); toast('빈 벽이 없어요'); } } });
  return out;
}
function renderTray() {
  $('trayN').innerHTML = '';
  const objLeft = items.filter(i => i.obj && i.on == null).length;
  for (const [k, label] of TABS) {
    const b = document.createElement('button'); b.className = 'tab' + (k === tab ? ' on' : '');
    b.innerHTML = ICON[k] + (k === 'obj' && objLeft ? '<i>' + objLeft + '</i>' : '');
    b.setAttribute('aria-label', label); b.title = label; b.setAttribute('aria-pressed', k === tab);
    b.onclick = () => { tab = k; renderTray(); };
    $('trayN').append(b);
  }
  const list = cards(tab);
  $('chips').innerHTML = list.length ? '' : '<em>비어 있음</em>';
  for (const c of list) {
    const b = document.createElement('button'); b.className = 'card' + (c.earned ? ' earned' : '');
    b.title = c.name + (c.earned ? ' · 게시글로 받음 ' + c.n + '개' : ''); b.setAttribute('aria-label', b.title + ' 꺼내기');
    const img = new Image(); img.alt = ''; img.src = c.img(); b.append(img);
    if (c.earned) { const n = document.createElement('i'); n.textContent = c.n; b.append(n); }
    const sp = document.createElement('span'); sp.textContent = c.name; b.append(sp);
    b.onclick = c.take;
    $('chips').append(b);
  }
}
renderTray();

// 화면 높이가 아니라 너비 기준으로 방 크기를 정한다 (창이 아주 길어도 확대되지 않게)
function resize() {
  const w = $('wrap').clientWidth || 800;
  const h = Math.round(Math.max(320, Math.min(w * 0.62, opts.maxHeight || 560)));
  canvas.style.height = h + 'px';
  const a = w / h;
  renderer.setPixelRatio(pixel ? 0.42 : Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h, false);
  canvas.classList.toggle('pix', pixel);
  r2.setPixelRatio(Math.min(devicePixelRatio, 2)); r2.setSize(w, h, false); $('over').style.height = h + 'px';
  const view = Math.max(9.6, 12.4 / a);
  camera.left = -view * a / 2; camera.right = view * a / 2; camera.top = view / 2 + 0.3; camera.bottom = -view / 2 - 0.5;
  camera.updateProjectionMatrix();
}
const ro = new ResizeObserver(resize); ro.observe($('wrap')); resize();

// 끌기
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hp = new THREE.Vector3(), v3 = new THREE.Vector3();
ray.params.Line.threshold = 0.001;  // 외곽선은 집히지 않게
ray.layers.enableAll();
let sel = null, drag = null, showGrid = false;
function setPtr(e) { const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, camera); }
function pick() {
  for (const h of ray.intersectObjects(items.filter(i => i.g.visible).map(i => i.g), true)) {
    if (h.object.userData.surfaceOf || h.object.isLineSegments) continue;
    let o = h.object; while (o && !o.userData.item) o = o.parent; if (o) return o.userData.item;
  }
  return null;
}
function color(m, ok, c) { m.material.color.set(c || (ok ? 0x59b36b : 0xd9574a)); }
function hideMarks() { foot.visible = spot.visible = wmark.visible = false; }
function showFoot(it, x, z, rot, ok, c) { const [fw, fd] = size(it, rot); hideMarks(); foot.visible = true; foot.scale.set(fw, fd, 1); foot.position.set(x + fw / 2, 0.02, z + fd / 2); color(foot, ok, c); }
function showSpot(pos, ok, c) { hideMarks(); spot.visible = true; spot.position.copy(pos).setY(pos.y + 0.012); color(spot, ok, c); }
function showWall(it, wall, u, v, ok, c) {
  hideMarks(); wmark.visible = true; wmark.scale.set(it.ww, it.wh * WSTEP, 1);
  const a = u + it.ww / 2, y = WY0 + (v + it.wh / 2) * WSTEP;
  if (wall === 'back') { wmark.position.set(a, y, 0.015); wmark.rotation.set(0, 0, 0); } else { wmark.position.set(0.015, y, a); wmark.rotation.set(0, Math.PI / 2, 0); }
  color(wmark, ok, c);
}

canvas.addEventListener('pointerdown', e => {
  setPtr(e);
  const it = pick(); select(it);
  if (!it || !editable) return;
  ray.ray.intersectPlane(ground, hp);
  const from = { on: it.on, x: it.x, z: it.z, slot: it.slot, rot: it.rot, u: it.u, v: it.v };
  const onFloor = it.on === 'floor';
  drag = { it, sx: e.clientX, sy: e.clientY, moved: false, ox: onFloor ? hp.x - it.x : 0.5, oz: onFloor ? hp.z - it.z : 0.5, from, target: null };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  setPtr(e);
  if (!drag) { canvas.style.cursor = pick() ? (editable ? 'grab' : 'pointer') : 'default'; return; }
  const it = drag.it;
  if (!drag.moved) {
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 5) return;
    drag.moved = true; canvas.style.cursor = 'grabbing';
    (it.place === 'wall' ? wgrid : grid).visible = true;
    if (it.g.parent !== scene) { scene.attach(it.g); it.g.rotation.set(0, 0, 0); setRot(it, it.rot || 0); }
    it.tx = it.g.position.x; it.ty = it.g.position.y; it.tz = it.g.position.z;
  }
  if (it.place === 'wall') {
    const h = ray.intersectObjects([wallHit.back, wallHit.left], false)[0];
    if (!h) return;
    const wall = h.object.userData.wall, len = wall === 'back' ? W : D;
    const a = wall === 'back' ? h.point.x : h.point.z;
    const u = Math.max(0, Math.min(len - it.ww, Math.round(a - it.ww / 2)));
    const v = Math.max(0, Math.min(WROWS - it.wh, Math.round((h.point.y - WY0) / WSTEP - it.wh / 2)));
    const ok = wallValid(it, wall, u, v);
    drag.target = { wall, u, v, ok };
    it.g.rotation.set(0, wall === 'left' ? Math.PI / 2 : 0, 0);
    wallPos(wall, u, v, it.ww, it.wh, v3); it.tx = v3.x + (wall === 'left' ? 0.15 : 0); it.ty = v3.y; it.tz = v3.z + (wall === 'back' ? 0.15 : 0);
    showWall(it, wall, u, v, ok);
    return;
  }
  if (it.place === 'small') {
    const sh = ray.intersectObjects(items.filter(i => i.surfaces && i.on === 'floor').flatMap(i => i.surfaces), false)[0];
    if (sh) {
      const f = sh.object.userData.surfaceOf, ly = sh.object.userData.y;
      let best = -1, bd = Infinity;
      f.furn.slots.forEach(([sx, sz], i) => { if (Math.abs(slotY(f, i) - ly) > 0.01) return; f.inner.localToWorld(v3.set(sx, ly, sz)); const dd = v3.distanceTo(sh.point); if (dd < bd) { bd = dd; best = i; } });
      f.inner.localToWorld(v3.set(f.furn.slots[best][0], ly, f.furn.slots[best][1]));
      const ok = !slotTaken(f, best, it);
      drag.target = { f, slot: best, ok };
      it.tx = v3.x; it.ty = v3.y + (ly < f.furn.top - 0.01 ? 0.05 : 0.25); it.tz = v3.z;
      showSpot(v3, ok);
      return;
    }
  }
  if (!ray.ray.intersectPlane(ground, hp)) return;
  const [fw, fd] = size(it);
  const x = Math.max(0, Math.min(W - fw, Math.round(hp.x - drag.ox))), z = Math.max(0, Math.min(D - fd, Math.round(hp.z - drag.oz)));
  const ok = valid(it, x, z, it.rot || 0);
  drag.target = { x, z, ok };
  it.tx = x + fw / 2; it.ty = 0.35; it.tz = z + fd / 2;
  showFoot(it, x, z, it.rot || 0, ok);
});
function restore(it, f) {
  if (isWall(f.on)) toWall(it, f.on, f.u, f.v);
  else if (f.on === 'floor') toFloor(it, f.x, f.z, f.rot || 0);
  else if (f.on) toSlot(it, byId(f.on), f.slot);
}
function endDrag() {
  if (!drag) return;
  const { it, target, moved, from } = drag;
  if (moved) {
    if (target?.ok && target.wall) toWall(it, target.wall, target.u, target.v);
    else if (target?.ok && target.f) toSlot(it, target.f, target.slot);
    else if (target?.ok) toFloor(it, target.x, target.z, it.rot || 0);
    else { restore(it, from); toast(target?.wall ? '여기는 걸 수 없어요' : target?.f ? '이미 놓인 자리예요' : '다른 가구랑 겹쳐요'); }
    save();
  }
  drag = null; grid.visible = wgrid.visible = showGrid; canvas.style.cursor = 'default';
  select(it);
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

const SEL = 0x6f93d8;
function select(it) {
  sel = it;
  $('rot').disabled = !canRot(it);
  $('out').disabled = !it || it.type === 'boogi';
  hideMarks();
  $('card').style.display = editable ? '' : 'none';
  if (!it) { $('cName').textContent = '가구나 물건을 고르세요'; $('cInfo').textContent = ''; return; }
  if (isWall(it.on)) showWall(it, it.on, it.u, it.v, true, SEL);
  else if (it.on === 'floor') showFoot(it, it.x, it.z, it.rot || 0, true, SEL);
  else if (it.on) { it.g.getWorldPosition(v3); showSpot(v3, true, SEL); }
  $('cName').textContent = it.name;
  const p = $('cInfo'); p.textContent = '';
  const where = isWall(it.on) ? (it.on === 'back' ? '뒷벽 · ' : '왼벽 · ') : it.on && it.on !== 'floor' ? byId(it.on).name + (it.g.position.y < byId(it.on).furn.top - 0.01 ? ' 안 · ' : ' 위 · ') : '';
  if (it.post) {
    p.append(where + '연결된 글 · ');
    const a = document.createElement('a'); a.href = '#'; a.textContent = it.post;
    a.onclick = ev => { ev.preventDefault(); if (opts.onPost) opts.onPost(it.post); else toast(it.post, true); };
    p.append(a);
  } else p.textContent = where + (it.deco ? '벽 장식' : it.type === 'boogi' ? '내 캐릭터' : it.furn?.slots ? '가구 · 오브젝트 ' + it.furn.slots.length + '자리' : '가구');
}
// 회전: 앞면이 보이는 두 방향만 (오른쪽 아래 / 왼쪽 아래)
function rotate() {
  const it = sel;
  if (!canRot(it)) return;
  const r = (it.rot || 0) === 3 ? 0 : 3;
  if (it.obj && it.on !== 'floor') { setRot(it, r); save(); return; }
  const [fw, fd] = size(it, r), x = Math.min(it.x, W - fw), z = Math.min(it.z, D - fd);
  if (valid(it, x, z, r)) { toFloor(it, x, z, r); save(); select(it); } else toast('돌릴 자리가 좁아요');
}
$('rot').onclick = rotate;
$('out').onclick = () => { if (!sel || sel.type === 'boogi') return; items.filter(o => o.on === sel.id).forEach(toTray); if (sel.obj) toTray(sel); else destroy(sel); save(); select(null); };
const onKey = e => { if (!editable || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return; if (e.key === 'r' || e.key === 'R') rotate(); if (e.key === 'Escape') select(null); };
addEventListener('keydown', onKey);
$('grid').onclick = () => { showGrid = !showGrid; grid.visible = wgrid.visible = showGrid; $('grid').classList.toggle('on', showGrid); $('grid').setAttribute('aria-pressed', showGrid); };
$('reset').onclick = () => { build(START); save(); select(null); };

/** 글로 받은 물건은 반짝이는 점으로 표시하고, 그 물건을 누르면 위에 말풍선(누르면 그 글). 꾸미는 중에는 숨김 */
const bubbleEls = new Map();
const bv = new THREE.Vector3();
function placeBubbles() {
  const box = $('bubbles');
  if (!box) return;
  const show = !editable;
  const live = new Set();
  const rect = canvas.getBoundingClientRect();
  for (const it of items) {
    if (!show || !it.post || !it.g.visible || it.on == null) continue;
    live.add(it.id);
    let pair = bubbleEls.get(it.id);
    if (!pair) {
      const spark = document.createElement('span');
      spark.className = 'r3-spark';
      const el = document.createElement('div');
      el.className = 'r3-bubble';
      el.setAttribute('role', 'dialog');
      el.onclick = ev => ev.stopPropagation();
      el.onpointerdown = ev => ev.stopPropagation();
      box.append(spark, el);
      pair = { spark, el };
      bubbleEls.set(it.id, pair);
    }
    it.g.getWorldPosition(bv); bv.y += (it.h || 1) * 0.55 + 0.2;
    bv.project(camera);
    const x = Math.round((bv.x + 1) / 2 * rect.width), y = Math.round((1 - bv.y) / 2 * rect.height);
    const hidden = bv.z > 1;
    pair.spark.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    pair.spark.style.display = hidden || sel === it ? 'none' : '';
    // 방 위쪽·옆으로 잘리면 물건 아래로 내리고 좌우는 방 안에 맞춘다
    const h = pair.el.offsetHeight || 150, w = pair.el.offsetWidth || 240;
    const below = y - 6 - h < 4;
    const cx = Math.max(w / 2 + 6, Math.min(rect.width - w / 2 - 6, x));
    pair.el.classList.toggle('below', below);
    pair.el.style.setProperty('--arrow', `${Math.round(x - cx + w / 2)}px`);
    pair.el.style.transform = below ? `translate(${cx}px, ${y + 16}px) translate(-50%, 0)` : `translate(${cx}px, ${y - 6}px) translate(-50%, -100%)`;
    const open = !hidden && sel === it;
    if (open && pair.shown !== it.post) { fillCard(pair.el, it.post); pair.shown = it.post; }
    if (!open) pair.shown = null;
    pair.el.style.display = open ? '' : 'none';
  }
  for (const [id, pair] of bubbleEls) if (!live.has(id)) { pair.spark.remove(); pair.el.remove(); bubbleEls.delete(id); }
}

/** 말풍선 안 글 카드: 분류 · 날짜 / 제목 / AI 요약 / 글 보기 */
function fillCard(el, title) {
  const info = (opts.postInfo && opts.postInfo(title)) || {};
  el.textContent = '';
  const add = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; n.textContent = text; el.append(n); return n; };
  const meta = [info.cat, info.date].filter(Boolean).join(' · ');
  if (meta) add('span', 'r3-bc-meta', meta);
  add('b', 'r3-bc-title', title);
  if (info.sum) { const p = add('p', 'r3-bc-sum', ''); const t = document.createElement('span'); t.className = 'r3-bc-ai'; t.textContent = 'AI 요약'; p.append(t, document.createTextNode(info.sum.length > 90 ? info.sum.slice(0, 88) + '…' : info.sum)); }
  const go = add('button', 'r3-bc-go', '글 보기 →');
  go.onclick = ev => { ev.stopPropagation(); if (opts.onPost) opts.onPost(title); else toast(title, true); };
}

let tt;
function toast(t, info) { const m = $('msg'); m.textContent = t; m.style.background = info ? '#6f93d8' : '#d06552'; m.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => m.classList.remove('show'), 1600); }

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function tick() {
  for (const it of items) {
    if (it.g.parent !== scene || it.tx == null) continue;
    const p = it.g.position, k = reduce ? 1 : 0.28;
    p.x += (it.tx - p.x) * k; p.z += (it.tz - p.z) * k; p.y += (it.ty - p.y) * k;
  }
  renderer.render(scene, camera);
  placeBubbles();
  r2.clear();
  scene.overrideMaterial = depthOnly; r2.render(scene, camera); scene.overrideMaterial = null;
  camera.layers.set(1); r2.render(scene, camera); camera.layers.set(0);
  if (!destroyed) raf = requestAnimationFrame(tick);
}
$('load').remove();
tick();
if (opts.onShot && opts.shotOnLoad) shotTimer = setTimeout(() => { if (!destroyed) try { opts.onShot(snapImage()); } catch {} }, 2000);
select(null);
return {
  setEditable(on) { editable = !!on; root.classList.toggle('r3-view', !editable); if (!editable) { drag = null; select(null); } else select(sel); },
  snapshot() { return JSON.stringify(items.map(({ id, type, deco, kind, on, x, z, rot, slot, u, v }) => ({ id, type: type || undefined, deco: deco ? kind : undefined, on: on ?? null, x, z, rot, slot, u, v }))); },
  /** 지금 모습을 그림으로 (탐색 카드용) */
  image() { return snapImage(); },
  restore(json) { try { build(JSON.parse(json)); save(); select(null); } catch { /* 무시 */ } },
  destroy() { destroyed = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', onKey); renderer.dispose(); r2.dispose(); tr.dispose(); root.innerHTML = ''; root.classList.remove('r3', 'r3-view'); },
};
}
