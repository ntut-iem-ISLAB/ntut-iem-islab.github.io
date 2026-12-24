// 場景三：機械手臂夾取。實體手臂把零件搬到另一條輸送帶，藍色虛影是數位雙生，會早一步先走一次。
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, EdgesGeometry,
  ExtrudeGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial, PlaneGeometry, Points, ShaderMaterial, Shape,
  TubeGeometry, Vector3
} from '../vendor/three.js';
import {AMBER, BLUE, box, clamp, disc, mix, ramp, wrap} from './scene-kit.js';

const UPPER = 1.35;
const FORE = 1.2;
const TOOL = .5;
const SHOULDER = .95;
export const CYCLE = 5.4;
const PITCH = 1.5;
const BELT_X = 1.62;
const STATION_Z = .35;
const BOX = .44;
const BELT_Y = .62;
const LEAD = .55;

/* 手臂末端在一個循環裡的位置：下降、夾取、抬起、轉到另一側、放下、回程。 */
function pose(time) {
  const t = wrap(time, CYCLE);
  const low = BELT_Y + BOX + TOOL;
  const swing = ramp(t, 1.15, 2.4) - ramp(t, 3.5, 4.8);
  const down = Math.max(ramp(t, 0, .55) * (1 - ramp(t, .8, 1.3)), ramp(t, 2.3, 2.85) * (1 - ramp(t, 3.05, 3.6)), ramp(t, 5, 5.4) * .25);
  const reach = Math.hypot(BELT_X, STATION_Z);
  const start = Math.PI - Math.atan2(STATION_Z, BELT_X);
  const end = Math.atan2(STATION_Z, BELT_X);
  return {
    angle: mix(start, end, swing),
    radius: reach - Math.sin(Math.PI * swing) * .28,
    height: low + (1 - down) * .5 + Math.sin(Math.PI * swing) * .32,
    turn: mix(-Math.PI, 0, swing),
    grip: ramp(t, .5, .75) * (1 - ramp(t, 2.85, 3.05))
  };
}

const tip = ({angle, radius, height}, target) => target.set(Math.cos(angle) * radius, height - TOOL, Math.sin(angle) * radius);

/* 上下粗細不同的臂身 */
function link(bottom, top, length, depth) {
  const shape = new Shape();
  shape.absarc(0, 0, bottom, Math.PI, 0, false);
  shape.lineTo(top, length);
  shape.absarc(0, length, top, 0, Math.PI, false);
  shape.lineTo(-bottom, 0);
  const geometry = new ExtrudeGeometry(shape, {depth: depth - .06, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 4, curveSegments: 20});
  geometry.userData.plain = new ExtrudeGeometry(shape, {depth, bevelEnabled: false, curveSegments: 20}).translate(0, 0, -depth / 2);
  return geometry.translate(0, 0, -(depth - .06) / 2);
}
const hose = new TubeGeometry(new CatmullRomCurve3([[-.2, .02, .2], [-.34, .35, .2], [-.3, .85, .19], [-.16, 1.25, .2]].map(p => new Vector3(...p))), 30, .026, 8);
const PARTS = {
  base: [
    ['dark', new CylinderGeometry(.5, .54, .1, 48), 0, .05, 0],
    ['white', new CylinderGeometry(.37, .43, .24, 48), 0, .21, 0],
    ['glow', new CylinderGeometry(.376, .376, .02, 48), 0, .345, 0]
  ],
  turret: [
    ['white', new CylinderGeometry(.4, .4, .22, 48), 0, .1, 0],
    ['white', box(.5, .56, .56, .09), 0, .38, 0],
    ['dark', new CylinderGeometry(.14, .14, .34, 32), -.3, .34, 0]
  ],
  upper: [
    ['white', disc(.27, .66)],
    ['dark', disc(.19, .7)],
    ['accent', disc(.215, .675)],
    ['white', link(.23, .175, UPPER, .3)],
    ['dark', hose]
  ],
  fore: [
    ['white', disc(.215, .5)],
    ['dark', disc(.15, .54)],
    ['accent', disc(.17, .515)],
    ['white', link(.185, .115, FORE, .23)],
    ['dark', box(.24, .3, .2, .04), -.06, -.24, 0]
  ],
  hand: [
    ['white', disc(.13, .3)],
    ['accent', disc(.085, .32)]
  ],
  grip: [
    ['dark', new CylinderGeometry(.085, .085, .2, 32), 0, .14, 0],
    ['white', box(.56, .1, .2, .03), 0, .28, 0]
  ],
  finger: [['dark', box(.045, .3, .16, .015), 0, .43, 0]]
};

function armature(make, standing = true) {
  const add = (parent, name) => PARTS[name].forEach(([kind, geometry, x = 0, y = 0, z = 0]) => {
    const part = make(geometry, kind);
    part.position.set(x, y, z);
    parent.add(part);
  });
  const root = new Group();
  const yaw = new Group();
  const upper = new Group();
  const fore = new Group();
  const hand = new Group();
  const grip = new Group();
  const fingers = [new Group(), new Group()];
  yaw.position.y = .36;
  upper.position.y = SHOULDER - .36;
  fore.position.y = UPPER;
  hand.position.y = FORE;
  if (standing) {
    add(root, 'base');
    add(yaw, 'turret');
  }
  add(upper, 'upper');
  add(fore, 'fore');
  add(hand, 'hand');
  add(grip, 'grip');
  for (const finger of fingers) add(finger, 'finger');
  root.add(yaw.add(upper.add(fore.add(hand.add(grip.add(...fingers))))));
  return {
    root,
    set(p) {
      const h = p.height - SHOULDER;
      const reach = Math.min(Math.hypot(p.radius, h), UPPER + FORE - .01);
      const lean = Math.atan2(p.radius, h) - Math.acos((UPPER ** 2 + reach ** 2 - FORE ** 2) / (2 * UPPER * reach));
      const bend = Math.PI - Math.acos((UPPER ** 2 + FORE ** 2 - reach ** 2) / (2 * UPPER * FORE));
      yaw.rotation.y = -p.angle;
      upper.rotation.z = -lean;
      fore.rotation.z = -bend;
      hand.rotation.z = lean + bend - Math.PI;
      grip.rotation.y = -p.angle - p.turn;
      const open = mix(.265, BOX / 2 + .02, p.grip);
      fingers[0].position.x = open;
      fingers[1].position.x = -open;
    }
  };
}

function belt(make, x) {
  const group = new Group();
  const put = (kind, geometry, px, y, z) => {
    const part = make(geometry, kind);
    part.position.set(px, y, z);
    group.add(part);
  };
  const length = 9.4;
  const middle = -3.6;
  put('belt', box(.72, .1, length, .04), 0, BELT_Y - .06, middle);
  for (const side of [-1, 1]) put('white', box(.07, .16, length, .025), side * .4, BELT_Y - .05, middle);
  for (const z of [.7, -1.6, -3.9, -6.2]) {
    for (const side of [-1, 1]) put('dark', box(.07, BELT_Y - .12, .07, .01), side * .4, (BELT_Y - .12) / 2, z);
  }
  group.position.x = x;
  return group;
}

/* 數位雙生的半透明藍色外殼，邊緣比較亮 */
const ghostMaterial = () => new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  uniforms: {time: {value: 0}, strength: {value: 1}, tint: {value: new Color('#6aa0ff')}},
  vertexShader: 'varying vec3 vN; varying vec3 vE; varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vY = w.y; vec4 e = viewMatrix * w; vE = normalize(-e.xyz); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * e; }',
  fragmentShader: 'varying vec3 vN; varying vec3 vE; varying float vY; uniform float time; uniform float strength; uniform vec3 tint; void main(){ float rim = pow(1. - abs(dot(normalize(vN), normalize(vE))), 1.7); float scan = .78 + .22 * sin(vY * 60. - time * 6.); gl_FragColor = vec4(tint, (rim * .95 + .09) * scan * strength); }'
});

const sheetMaterial = () => new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: DoubleSide,
  blending: AdditiveBlending,
  uniforms: {time: {value: 0}, tint: {value: new Color(BLUE)}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying vec2 vUv; uniform float time; uniform vec3 tint; void main(){ float beam = pow(1. - abs(vUv.y - (.5 + .48 * sin(time * 2.6))), 26.); gl_FragColor = vec4(tint, .1 + beam * .75); }'
});

export function createArmScene(kit) {
  const group = new Group();
  const real = kit.solid;
  const ghostSkin = ghostMaterial();
  const sheet = sheetMaterial();
  const arm = armature(real);
  const twin = armature(geometry => new Mesh(geometry, ghostSkin), false);
  twin.root.userData.air = true;
  group.add(arm.root, twin.root, belt(real, -BELT_X), belt(real, BELT_X));

  // 進料端的掃描門
  const gate = new Group();
  for (const side of [-1, 1]) {
    const post = real(box(.09, 1.5, .14, .03), 'white');
    post.position.set(side * .56, .75, 0);
    const strip = real(box(.02, 1.1, .03, .008), 'glow');
    strip.position.set(side * .505, .86, 0);
    gate.add(post, strip);
  }
  const lintel = real(box(1.21, .11, .16, .03), 'white');
  lintel.position.y = 1.53;
  const curtain = new Mesh(new PlaneGeometry(1, .86), sheet);
  curtain.userData.air = true;
  curtain.position.y = BELT_Y + .43;
  gate.add(lintel, curtain);
  gate.position.set(-BELT_X, 0, STATION_Z - 1.05);
  group.add(gate);

  // 後方還在虛擬環境裡的工作站
  const edges = new Map();
  const cells = [[-5.4, -4.4, .3, 1.7], [0, -7.4, .2, 3.4], [5.4, -4.4, .3, .6]].map(([x, z, opacity, offset]) => {
    const material = new LineBasicMaterial({color: BLUE, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false});
    const unit = armature(geometry => {
      if (!edges.has(geometry)) edges.set(geometry, new EdgesGeometry(geometry.userData.plain || geometry, 28));
      return new LineSegments(edges.get(geometry), material);
    });
    unit.root.position.set(x, 0, z);
    unit.root.userData.air = true;
    group.add(unit.root);
    return {unit, offset, material, opacity};
  });

  // 零件：同一個箱子從進料、夾取到出料都維持同一個顏色
  const crate = box(BOX, BOX, BOX, .05);
  const band = box(BOX + .012, .07, BOX + .012, .012);
  const paints = [AMBER, '#e9eef8', BLUE].map(color => kit.layered(new MeshStandardMaterial({color, roughness: .38, metalness: .05})));
  const makeCrate = () => {
    const item = new Group();
    item.add(real(crate, 'white'), real(band, 'dark'));
    group.add(item);
    return item;
  };
  const incoming = Array.from({length: 5}, makeCrate);
  const outgoing = Array.from({length: 5}, makeCrate);
  const held = makeCrate();
  const place = (item, id, x, y, z) => {
    item.children[0].material = paints[wrap(id, 3)];
    item.position.set(x, y, z);
    item.rotation.y = 0;
    const near = clamp((z + 7.6) / 1.4);
    item.scale.setScalar(Math.max(near, .001));
    item.visible = near > .01;
  };

  // 虛影接下來要走的路徑
  const COUNT = 46;
  const trail = new BufferGeometry();
  trail.setAttribute('position', new BufferAttribute(new Float32Array(COUNT * 3), 3));
  trail.setAttribute('order', new BufferAttribute(Float32Array.from({length: COUNT}, (_, i) => i / COUNT), 1));
  const dots = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {tint: {value: new Color('#7fb0ff')}, size: {value: 1}},
    vertexShader: 'attribute float order; varying float vFade; uniform float size; void main(){ vFade = 1. - order; vec4 e = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * e; gl_PointSize = size * (.55 + .45 * vFade) / -e.z; }',
    fragmentShader: 'varying float vFade; uniform vec3 tint; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(tint, smoothstep(1., .1, d) * vFade * .9); }'
  });
  const path = new Points(trail, dots);
  path.frustumCulled = false;
  path.userData.air = true;
  group.add(path);

  const spot = new Vector3();
  /* t 是手臂的動作時間，live 是虛影、軌跡和背景線框的明顯程度 */
  function update(t, live) {
    const cycle = Math.floor(t / CYCLE);
    const u = t - cycle * CYCLE;
    const now = pose(t);
    arm.set(now);
    const ahead = pose(t + LEAD);
    twin.set(ahead);
    // 兩支手臂重疊時把虛影調淡，分開時才看得清楚
    ghostSkin.uniforms.strength.value = live * ramp(Math.abs(ahead.angle - now.angle) * now.radius + Math.abs(ahead.height - now.height), .04, .5);
    for (const {unit, offset, material, opacity} of cells) {
      unit.set(pose(t + offset));
      material.opacity = opacity * live;
      unit.root.visible = live > .01;
    }

    const feed = ramp(u, 1.4, 3.3);
    const leave = ramp(u, 3.25, 5);
    incoming.forEach((item, i) => place(item, cycle + i + 1, -BELT_X, BELT_Y + BOX / 2, STATION_Z - (i + 1 - feed) * PITCH));
    outgoing.forEach((item, i) => place(item, cycle - i - 1, BELT_X, BELT_Y + BOX / 2, STATION_Z - (i + 1 + leave) * PITCH));
    if (u < .78) place(held, cycle, -BELT_X, BELT_Y + BOX / 2, STATION_Z);
    else if (u > 2.85) place(held, cycle, BELT_X, BELT_Y + BOX / 2, STATION_Z - leave * PITCH);
    else {
      tip(now, spot);
      place(held, cycle, spot.x, spot.y - BOX / 2, spot.z);
      held.rotation.y = now.turn;
    }

    const points = trail.attributes.position;
    for (let i = 0; i < COUNT; i++) {
      tip(pose(t + .12 + i * .034), spot);
      points.setXYZ(i, spot.x, spot.y, spot.z);
    }
    points.needsUpdate = true;
    ghostSkin.uniforms.time.value = sheet.uniforms.time.value = t;

    dots.uniforms.tint.value.set('#7fb0ff').multiplyScalar(live);
    path.visible = twin.root.visible = curtain.visible = live > .01;
    sheet.uniforms.tint.value.set(BLUE).multiplyScalar(live);
  }
  return {group, update, setPointSize: size => { dots.uniforms.size.value = size; }};
}
