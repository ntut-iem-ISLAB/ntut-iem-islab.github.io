// 首頁主視覺：粒子從雜訊聚成物件，輪流生成三個實驗室正在做的生成式 AI 題目。
// 每一輪的順序是：雜訊 → 粒子聚成形狀 → 由下往上長成實體 → 表演 → 由上往下散回雜訊。
// 整個畫面由時間 t 決定，所以可以停在任何一刻。
import {
  ACESFilmicToneMapping, AdditiveBlending, BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, Mesh, PCFShadowMap, PMREMGenerator,
  PerspectiveCamera, PlaneGeometry, PointLight, Points, RoomEnvironment, Scene, ShaderMaterial, ShadowMaterial, Sprite, SpriteMaterial, Vector3, WebGLRenderer
} from '../vendor/three.js';
import {AMBER, BLUE, SKY, clamp, createKit, ease, glowPicture, mix, ramp, wrap} from './scene-kit.js';
import {createChargerScene} from './scene-charger.js';
import {createPapersScene} from './scene-papers.js';
import {CYCLE, createArmScene} from './scene-arm.js';

const FORM = 4.3; // 成形完成、開始表演的秒數
const LEAVE = 2; // 最後幾秒散開
// 每一場：表演幾秒、物件多高、畫面半寬（攝影機會退到剛好放得下）、看向的高度。順序和 data/research.js 的 HERO_EXAMPLES 相同。
const ACTS = [
  {create: createChargerScene, act: 6.4, top: 2.75, reach: 1.85, look: 1.22},
  {create: createPapersScene, act: 7.2, top: 2.6, reach: 2, look: 1.3},
  {create: createArmScene, act: CYCLE + .3, top: 2.95, reach: 2.25, look: 1.1}
].map(act => ({...act, length: FORM + act.act + LEAVE}));
const TOTAL = ACTS.reduce((sum, act) => sum + act.length, 0);

export const POSTER = FORM + 4.5; // 停住時顯示每一場的第幾秒
export const startOf = index => ACTS.slice(0, index).reduce((sum, act) => sum + act.length, 0);
export function locate(time) {
  let local = wrap(time, TOTAL);
  let index = 0;
  while (local >= ACTS[index].length) local -= ACTS[index++].length;
  return {index, local, length: ACTS[index].length, formed: FORM};
}

function random(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/* 在物件表面平均撒點，當作粒子要聚過去的位置 */
function sample(root, count, next) {
  root.updateMatrixWorld(true);
  const corners = [];
  const areas = [];
  let total = 0;
  const [a, b, c, u, v] = Array.from({length: 5}, () => new Vector3());
  const walk = node => {
    if (node.userData.air || !node.visible) return;
    if (node.isMesh) {
      const {position} = node.geometry.attributes;
      const {index} = node.geometry;
      const size = index ? index.count : position.count;
      for (let i = 0; i < size; i += 3) {
        [a, b, c].forEach((corner, k) => corner.fromBufferAttribute(position, index ? index.getX(i + k) : i + k).applyMatrix4(node.matrixWorld));
        const distant = a.z < -3.4 ? .25 : 1;
        total += u.subVectors(b, a).cross(v.subVectors(c, a)).length() * distant;
        corners.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
        areas.push(total);
      }
    }
    node.children.forEach(walk);
  };
  walk(root);
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const pick = next() * total;
    let low = 0;
    let high = areas.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (areas[middle] < pick) low = middle + 1;
      else high = middle;
    }
    let s = next();
    let r = next();
    if (s + r > 1) [s, r] = [1 - s, 1 - r];
    for (let k = 0; k < 3; k++) {
      const base = corners[low * 9 + k];
      points[i * 3 + k] = base + (corners[low * 9 + 3 + k] - base) * s + (corners[low * 9 + 6 + k] - base) * r;
    }
  }
  return points;
}

const particleMaterial = () => new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  uniforms: {time: {value: 0}, gather: {value: 0}, cut: {value: 0}, size: {value: 1}, cool: {value: new Color(BLUE)}, pale: {value: new Color(SKY)}, warm: {value: new Color(AMBER)}},
  vertexShader: `attribute vec3 goal; attribute vec4 seed; varying float vAlpha; varying float vMix; varying float vWarm;
    uniform float time; uniform float gather; uniform float cut; uniform float size;
    void main(){
      // 一部分粒子永遠留在外圍流動
      float free = step(.88, seed.w);
      float p = clamp(gather * 1.7 - seed.y * .7, 0., 1.); p = p * p * (3. - 2. * p) * (1. - free);
      float spin = time * mix(.55, .16, seed.x) + seed.z * 6.283;
      vec3 noise = position;
      noise.xz = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * noise.xz;
      noise += .2 * sin(noise.yzx * vec3(2.6, 2.1, 2.9) + time * vec3(.9, 1.1, .8));
      noise.y += 1.42;
      vec3 halo = vec3(cos(spin) * (1.9 + seed.x * 1.3), .25 + seed.y * 2.7, sin(spin) * (1.9 + seed.x * 1.3));
      noise = mix(noise, halo, free);
      vec3 w = mix(noise, goal, p);
      w += sin(p * 3.1416) * .42 * vec3(sin(seed.y * 40. + time), cos(seed.x * 37. + time * 1.3), sin(seed.z * 43. - time));
      w += p * .006 * sin(seed.xyz * 90. + time * 5.);
      float buried = p * (1. - smoothstep(-.02, .1, goal.y - cut));
      vAlpha = mix(mix(.3, .85, seed.x), .9, p) * (1. - buried) * mix(1., .55, free);
      float heart = smoothstep(1.7, .2, length(w - vec3(0., 1.42, 0.))) * (1. - p);
      vMix = max(max(seed.x * .6, heart), smoothstep(.35, 0., abs(goal.y - cut)) * p);
      vWarm = step(.9, seed.z) * (1. - free);
      vec4 e = viewMatrix * vec4(w, 1.);
      gl_Position = projectionMatrix * e;
      gl_PointSize = size * mix(.6, 1.9, pow(seed.x, 5.)) * mix(1., 1.25, heart) * mix(1., .72, p) / -e.z;
    }`,
  fragmentShader: `varying float vAlpha; varying float vMix; varying float vWarm; uniform vec3 cool; uniform vec3 pale; uniform vec3 warm;
    void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .15, d) * vAlpha; if (a < .01) discard; gl_FragColor = vec4(mix(mix(cool, pale, vMix), warm * 1.15, vWarm), a); }`
});

/* 問句化成光點，從左邊的輸入框飛向雜訊 */
const streamMaterial = () => new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  uniforms: {time: {value: 0}, flow: {value: 0}, size: {value: 1}, origin: {value: new Vector3(-4.6, .9, 1.6)}, tint: {value: new Color(SKY)}},
  vertexShader: `attribute vec4 seed; varying float vAlpha; uniform float time; uniform float flow; uniform float size; uniform vec3 origin;
    void main(){ float p = fract(time * .55 + seed.w); vec3 end = vec3(0., 1.42, 0.); vec3 bend = mix(origin, end, .5) + vec3(0., 1.25, .5);
      vec3 w = mix(mix(origin, bend, p), mix(bend, end, p), p); float open = sin(p * 3.1416); w += (seed.xyz - .5) * vec3(.3, .55, .5) * (.25 + open);
      vAlpha = flow * open * mix(.35, 1., seed.x); vec4 e = viewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * e; gl_PointSize = size * mix(.7, 1.5, seed.y) / -e.z; }`,
  fragmentShader: 'varying float vAlpha; uniform vec3 tint; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(tint, smoothstep(1., .1, d) * vAlpha); }'
});

const WORLD = 'varying vec3 vWorld; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';

/* 地面格線，和沿著格線流動的資料光點 */
const floorMaterial = () => new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: {time: {value: 0}, line: {value: new Color('#6f93d6')}, pulse: {value: new Color(BLUE)}},
  vertexShader: WORLD,
  fragmentShader: `varying vec3 vWorld; uniform float time; uniform vec3 line; uniform vec3 pulse;
    float hash(float n){ return fract(sin(n * 91.7) * 43758.5); }
    float grid(float c){ float w = fwidth(c); return 1. - smoothstep(0., 1.4, abs(fract(c - .5) - .5) / w); }
    float flow(float along, float id){ float s = fract(abs(along) * .11 + time * (.1 + hash(id) * .12) + hash(id + 3.)); return pow(s, 22.) * step(.45, hash(id + 7.)); }
    void main(){
      vec2 p = vWorld.xz / .9; float gx = grid(p.x); float gz = grid(p.y);
      float f = gx * flow(p.y, floor(p.x + .5)) + gz * flow(p.x, floor(p.y + .5) + 40.);
      float d = length(vWorld.xz - vec2(0., -1.)); float fade = 1. - smoothstep(3., 12., d);
      gl_FragColor = vec4(mix(line, pulse * 1.7, clamp(f * 1.6, 0., 1.)), (max(gx, gz) * .2 + f * 1.1) * fade);
    }`
});

/* 成形時往上掃的光圈 */
const sweepMaterial = () => new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: DoubleSide,
  blending: AdditiveBlending,
  uniforms: {strength: {value: 0}, tint: {value: new Color(BLUE)}},
  vertexShader: WORLD,
  fragmentShader: 'varying vec3 vWorld; uniform float strength; uniform vec3 tint; void main(){ float d = length(vWorld.xz); float ring = smoothstep(.05, 0., abs(d - 2.25)) + .5 * smoothstep(.03, 0., abs(d - 2.42)); float fill = smoothstep(2.25, 0., d) * .16; gl_FragColor = vec4(tint * 1.6, (ring + fill) * strength); }'
});

export function createHeroScene(canvas, {count = 15000} = {}) {
  const renderer = new WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = .92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new Scene();
  const studio = new PMREMGenerator(renderer);
  scene.environment = studio.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .3;
  studio.dispose();

  const key = new DirectionalLight('#fff0d8', 2.7);
  key.position.set(4.5, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {left: -4, right: 4, top: 4.5, bottom: -3, near: 2, far: 18});
  key.shadow.bias = -.0004;
  key.shadow.normalBias = .02;
  const rim = new DirectionalLight('#5b8dff', 6.5);
  rim.position.set(-6, 4, -6);
  const fill = new PointLight(AMBER, 9, 9);
  fill.position.set(3.4, 1.2, 2.6);
  scene.add(key, rim, fill);

  const floor = floorMaterial();
  const ground = new Mesh(new PlaneGeometry(40, 40).rotateX(-Math.PI / 2), floor);
  const shade = new Mesh(new PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new ShadowMaterial({opacity: .5, color: '#030814'}));
  shade.position.y = .003;
  shade.receiveShadow = true;
  const sweep = sweepMaterial();
  const halo = new Mesh(new PlaneGeometry(6, 6).rotateX(-Math.PI / 2), sweep);
  scene.add(ground, shade, halo);

  const camera = new PerspectiveCamera(30, 1, .1, 60);
  camera.position.set(4, 3, 8);
  const kit = createKit();
  const next = random(20261224);
  const acts = ACTS.map(({create}) => {
    const act = create(kit);
    act.update(0, 0, camera);
    scene.add(act.group);
    act.goals = new BufferAttribute(sample(act.group, count, next), 3);
    act.group.visible = false;
    return act;
  });

  const start = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const around = next() * Math.PI * 2;
    const up = next() * 2 - 1;
    const radius = 1.55 * (.35 + .65 * next() ** .45);
    const flat = Math.sqrt(1 - up * up) * radius;
    start.set([Math.cos(around) * flat, up * radius * .82, Math.sin(around) * flat], i * 3);
    seeds.set([next(), next(), next(), next()], i * 4);
  }
  const cloud = new BufferGeometry();
  cloud.setAttribute('position', new BufferAttribute(start, 3));
  cloud.setAttribute('seed', new BufferAttribute(seeds, 4));
  cloud.setAttribute('goal', acts[0].goals);
  const particles = particleMaterial();
  const points = new Points(cloud, particles);
  points.frustumCulled = false;

  const beads = new BufferGeometry();
  beads.setAttribute('position', new BufferAttribute(new Float32Array(260 * 3), 3));
  beads.setAttribute('seed', new BufferAttribute(seeds.slice(0, 260 * 4), 4));
  const stream = streamMaterial();
  const river = new Points(beads, stream);
  river.frustumCulled = false;
  const core = new Sprite(new SpriteMaterial({map: glowPicture(), blending: AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false}));
  core.position.set(0, 1.42, 0);
  scene.add(core, points, river);

  const look = new Vector3();
  const pointer = {x: 0, y: 0, toX: 0, toY: 0};
  let width = 0;
  let height = 0;
  let wide = true;
  let room = .56; // 右側可以放 3D 的寬度比例

  /* left 是左側文字佔到畫面的幾成，3D 只用剩下的空間 */
  function resize(density, left = .44) {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    wide = width > 860;
    renderer.setPixelRatio(density);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    room = 1 - Math.min(Math.max(left, .44), .7);
    // 桌機把主角放在右側空間的正中央，左邊留給標題
    if (wide) camera.setViewOffset(width, height, -width * (.5 - room / 2), 0, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    const unit = height * density;
    particles.uniforms.size.value = unit * .062;
    stream.uniforms.size.value = unit * .085;
    acts[2].setPointSize(unit * .13);
  }

  function render(t, step = 0) {
    const {index, local, length} = locate(t);
    const {act, top, reach, look: aim} = ACTS[index];
    const end = length - local;
    const gather = ramp(local, 1.2, 3.1) * ease(clamp((end - .1) / 1.1));
    const rise = ramp(local, 2.8, FORM);
    const fall = 1 - ease(clamp((end - 1) / 1));
    const cut = mix(-.08, top, rise) * (1 - fall) - .08 * fall;

    pointer.x += (pointer.toX - pointer.x) * Math.min(1, step * 3);
    pointer.y += (pointer.toY - pointer.y) * Math.min(1, step * 3);
    // 攝影機在雜訊階段悄悄換到下一場的距離
    const before = ACTS[wrap(index - 1, ACTS.length)];
    const settle = ramp(local, 0, 2.2);
    const far = Math.max(mix(before.reach, reach, settle) * 2 / ((wide ? room : .98) * .536 * camera.aspect), 7.4);
    const orbit = .5 + Math.sin(t * .16) * .13 + pointer.x * .22;
    camera.position.set(Math.sin(orbit) * far, 3.3 - pointer.y * .8 + Math.sin(t * .21) * .2, Math.cos(orbit) * far);
    camera.lookAt(look.set(0, mix(before.look, aim, settle), -.2));

    acts.forEach((item, i) => { item.group.visible = i === index && cut > -.04; });
    kit.setCut(cut);
    kit.materials.glow.color.set('#7fb0ff');
    const live = ramp(local, FORM - .3, FORM + .3) * ramp(end, LEAVE - .3, LEAVE + .4);
    acts[index].update(Math.min(Math.max(local - FORM, 0), act), live, camera);

    if (cloud.attributes.goal !== acts[index].goals) cloud.setAttribute('goal', acts[index].goals);
    particles.uniforms.time.value = stream.uniforms.time.value = floor.uniforms.time.value = t;
    particles.uniforms.gather.value = gather;
    particles.uniforms.cut.value = cut;
    stream.uniforms.flow.value = wide ? ramp(local, .1, .7) * (1 - ramp(local, 2.1, 2.9)) : 0;
    const haze = 1 - gather;
    core.visible = haze > .01;
    core.scale.setScalar(mix(1.4, 4.4, haze) + Math.sin(t * 2.2) * .18);
    core.material.opacity = haze * .75;
    halo.position.y = Math.max(cut, .02);
    sweep.uniforms.strength.value = Math.max(Math.sin(Math.PI * rise), end < 2 ? Math.sin(Math.PI * fall) : 0);
    renderer.render(scene, camera);
  }

  return {
    render,
    resize,
    point(x, y) {
      pointer.toX = x;
      pointer.toY = y;
    },
    lighten() {
      key.castShadow = false;
      cloud.setDrawRange(0, Math.round(count / 2));
    }
  };
}
