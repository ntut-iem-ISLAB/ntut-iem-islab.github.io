// 場景一：充電樁維運客服。樁體亮起警示 → 提問 → 查手冊 → 開出工單 → 恢復正常。
import {CatmullRomCurve3, CylinderGeometry, Group, MeshBasicMaterial, PlaneGeometry, TubeGeometry, Vector3} from '../vendor/three.js';
import {AMBER, box, mix, picture, pop, ramp, stroke, tile} from './scene-kit.js';

const INK = '#cfe0ff';
const GLASS = 'rgba(46, 98, 210, .34)';

export function createChargerScene(kit) {
  const group = new Group();
  const pile = new Group();
  pile.rotation.y = .34;
  group.add(pile);
  const {put, hologram} = kit;
  put(pile, box(1.5, .1, 1.1, .03), 'dark', 0, .05, 0);
  put(pile, box(1, 2.3, .62, .13), 'white', 0, 1.25, 0);
  put(pile, box(.8, 1.02, .06, .05), 'dark', 0, 1.78, .3);
  put(pile, box(.8, .05, .05, .02), 'accent', 0, 1.12, .3);
  put(pile, box(.035, 1.7, .03, .012), 'glow', -.44, 1.25, .312);
  put(pile, box(.035, 1.7, .03, .012), 'glow', .44, 1.25, .312);
  // 充電槍和線
  put(pile, box(.12, .34, .26, .04), 'dark', .54, 1.32, 0);
  const gun = new Group();
  put(gun, box(.12, .42, .15, .045), 'dark');
  put(gun, new CylinderGeometry(.075, .085, .2, 28).rotateX(Math.PI / 2), 'accent', 0, .2, .1);
  gun.position.set(.68, 1.34, 0);
  gun.rotation.z = -.16;
  pile.add(gun);
  const cable = new CatmullRomCurve3([[.71, 1.14, 0], [.95, .72, .1], [1.02, .2, .3], [.8, .08, .62], [.52, .3, .42], [.42, .5, .3]].map(p => new Vector3(...p)));
  put(pile, new TubeGeometry(cable, 60, .038, 12), 'dark');

  // 螢幕的三種狀態
  const face = (color, draw) => picture(68, 60, (pen, w, h) => {
    tile(pen, 0, 0, w, h, 0, color);
    pen.translate(w / 2, h / 2);
    draw(pen);
  });
  const screens = {
    alert: face(AMBER, pen => {
      stroke(pen, '#0c1c35', 9, [0, -24], [0, 5]);
      stroke(pen, '#0c1c35', 10, [0, 23], [0, 23.1]);
    }),
    search: face('#1d4fc4', pen => [-20, 0, 20].forEach(x => stroke(pen, '#fff', 11, [x, 0], [x, .1]))),
    solved: face('#23a36b', pen => stroke(pen, '#fff', 9, [-22, 2], [-6, 18], [24, -16]))
  };
  const screen = put(pile, new PlaneGeometry(.68, .6), kit.layered(new MeshBasicMaterial({map: screens.alert, toneMapped: false})), 0, 1.92, .334);
  screen.castShadow = screen.receiveShadow = false;

  // 全像面板：提問、手冊、工單
  const bubble = hologram(1, .72, (pen, w) => {
    tile(pen, 2, 2, w - 4, 48, 8, GLASS, INK);
    pen.beginPath();
    pen.moveTo(66, 50);
    pen.lineTo(82, 68);
    pen.lineTo(84, 50);
    pen.fillStyle = INK;
    pen.fill();
    stroke(pen, '#fff', 5, [16, 20], [80, 20]);
    stroke(pen, INK, 5, [16, 35], [56, 35]);
  });
  const manual = hologram(1, 1.3, (pen, w, h) => {
    tile(pen, 2, 2, w - 4, h - 4, 6, GLASS, INK);
    stroke(pen, '#fff', 6, [16, 20], [58, 20]);
    [36, 48, 96, 108].forEach((y, i) => stroke(pen, INK, 3.4, [16, y], [i % 2 ? 66 : 84, y]));
    tile(pen, 11, 58, 78, 27, 3, 'rgba(245, 166, 35, .85)');
    stroke(pen, '#0c1c35', 4, [18, 67], [80, 67]);
    stroke(pen, '#0c1c35', 4, [18, 77], [60, 77]);
  });
  const ticket = hologram(1, 1.16, (pen, w, h) => {
    tile(pen, 2, 2, w - 4, h - 4, 6, GLASS, INK);
    tile(pen, 2, 2, w - 4, 22, 6, 'rgba(141, 184, 255, .8)');
    stroke(pen, '#0c1c35', 5, [14, 13], [54, 13]);
    [40, 65, 90].forEach((y, i) => {
      tile(pen, 14, y - 8, 16, 16, 3, null, '#fff');
      stroke(pen, INK, 4.4, [42, y], [i === 1 ? 72 : 84, y]);
    });
  });
  const checks = [40, 65, 90].map(y => {
    const mark = hologram(.2, .2, pen => stroke(pen, '#58e0a0', 17, [18, 52], [42, 76], [86, 22]));
    mark.position.set(-.5 + .22, .58 - y / 100, .02);
    ticket.add(mark);
    return mark;
  });
  const panels = [
    {mesh: bubble, from: 1, x: -1.24, y: 2.28, z: .5},
    {mesh: manual, from: 2, x: 1.42, y: 1.74, z: .2},
    {mesh: ticket, from: 3.5, x: -1.26, y: 1.3, z: .7}
  ];
  panels.forEach(({mesh}) => group.add(mesh));

  /* t 從物件成形後開始算；live 降到 0 時面板收起來 */
  function update(t, live, camera) {
    const map = t < 1.9 ? screens.alert : t < 5 ? screens.search : screens.solved;
    screen.material.map = map;
    panels.forEach(({mesh, from, x, y, z}, i) => {
      const shown = pop(t, from, .6) * live;
      mesh.visible = shown > .01;
      mesh.quaternion.copy(camera.quaternion);
      mesh.rotateY(x > 0 ? -.22 : .22);
      mesh.position.set(mix(0, x, Math.min(shown, 1)), y + Math.sin(t * 1.3 + i * 2) * .035, z);
      mesh.scale.setScalar(Math.max(shown * .9, .001));
      mesh.material.opacity = ramp(shown, 0, .7);
    });
    bubble.material.opacity *= mix(1, .45, ramp(t, 2.6, 3.2));
    checks.forEach((mark, i) => {
      const shown = pop(t, 4 + i * .32, .35);
      mark.scale.setScalar(Math.max(shown, .001));
      mark.material.opacity = live;
    });
    kit.materials.glow.color.set(t < 5 ? (Math.sin(t * 7) > 0 && t < 1.9 ? AMBER : '#7fb0ff') : '#58e0a0');
  }
  return {group, update};
}
