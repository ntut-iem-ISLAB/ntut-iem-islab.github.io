// 場景二：論文閱讀。一圈論文繞著核心轉，模型抽出一篇、標出重點，再整理成三張摘要。
import {AdditiveBlending, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Sprite, SpriteMaterial} from '../vendor/three.js';
import {box, clamp, glowPicture, mix, picture, pop, ramp, stroke, tile} from './scene-kit.js';

const COUNT = 10;
const WIDTH = .92;
const TALL = 1.24;
const STEP = Math.PI * 2 / COUNT;

function sheetPicture(kind) {
  return picture(WIDTH, TALL, (pen, w, h) => {
    tile(pen, 0, 0, w, h, 0, '#f7f9fd');
    stroke(pen, '#1e3a5f', 4.6, [12, 13], [82, 13]);
    stroke(pen, '#1e3a5f', 4.6, [12, 21], [58, 21]);
    stroke(pen, '#9fb0c8', 2.4, [12, 31], [46, 31]);
    const lines = (x0, x1, from, to) => {
      for (let y = from; y <= to; y += 6.2) stroke(pen, '#a9b7cc', 2.3, [x0, y], [x1 - ((y * 7) % 9), y]);
    };
    if (kind === 0) {
      lines(12, 47, 42, h - 12);
      lines(54, 88, 42, 74);
      tile(pen, 54, 84, 34, 38, 1, '#dbe6fb');
      [[58, 12], [66, 22], [74, 17], [82, 29]].forEach(([x, tall]) => stroke(pen, '#3f7bf5', 4.4, [x, 117], [x, 117 - tall]));
    } else if (kind === 1) {
      tile(pen, 12, 40, 76, 34, 1, '#e4ebf6');
      stroke(pen, '#f5a623', 3, [18, 66], [32, 56], [46, 60], [62, 47], [82, 50]);
      lines(12, 47, 84, h - 12);
      lines(54, 88, 84, h - 12);
    } else lines(12, 88, 42, h - 12);
  });
}

export function createPapersScene(kit) {
  const group = new Group();
  const textures = [0, 1, 2].map(sheetPicture);
  const slab = box(WIDTH, TALL, .025, .008);
  const face = new PlaneGeometry(WIDTH - .02, TALL - .02);
  const prints = textures.map(map => kit.layered(new MeshStandardMaterial({map, roughness: .6, metalness: 0})));
  const sheets = Array.from({length: COUNT}, (_, i) => {
    const sheet = new Group();
    kit.put(sheet, slab, 'white');
    kit.put(sheet, face, prints[i % 3], 0, 0, .0135).castShadow = false;
    group.add(sheet);
    return sheet;
  });
  kit.put(group, box(1.05, .1, 1.05, .05), 'dark', 0, .05, 0);
  kit.put(group, box(.7, .05, .7, .02), 'glow', 0, .12, 0);

  // 被選中那一頁上的螢光筆
  const chosen = sheets[0];
  const marks = [[46, 35], [58.4, 35], [70.8, 35], [95.6, 35]].map(([y, w]) => {
    const mark = new Mesh(new PlaneGeometry(w / 100 * WIDTH, .075), new MeshBasicMaterial({color: '#f5a623', transparent: true, opacity: .55, depthWrite: false, toneMapped: false}));
    mark.userData.air = true;
    mark.position.set((12 / 100 - .5) * WIDTH, TALL / 2 - y / 100 * WIDTH, .017);
    chosen.add(mark);
    return {mark, half: w / 200 * WIDTH};
  });

  const core = new Sprite(new SpriteMaterial({
    map: glowPicture(),
    blending: AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false
  }));
  core.userData.air = true;
  core.position.set(0, 1.45, 0);
  group.add(core);

  const cards = [0, 1, 2].map(i => {
    const card = kit.hologram(1.15, .42, (pen, w, h) => {
      tile(pen, 1.5, 1.5, w - 3, h - 3, 5, 'rgba(16, 40, 92, .94)', '#8db8ff');
      tile(pen, 8, h / 2 - 7, 14, 14, 7, ['#f5a623', '#8db8ff', '#58e0a0'][i]);
      stroke(pen, '#fff', 4.6, [31, h / 2 - 5.5], [i === 1 ? 74 : 88, h / 2 - 5.5]);
      stroke(pen, '#cfe0ff', 3.6, [31, h / 2 + 6.5], [i === 1 ? 86 : 64, h / 2 + 6.5]);
    });
    group.add(card);
    return card;
  });
  const color = new Color();

  function update(t, live, camera) {
    // 先轉兩格停下來，選頁、標重點、出摘要，最後再轉兩格
    const turn = STEP * COUNT * (ramp(t, 0, 2) * .5 + ramp(t, 5.6, 7) * .5);
    const pull = ramp(t, 1.7, 2.6) * (1 - ramp(t, 5.4, 6.2));
    sheets.forEach((sheet, i) => {
      const angle = i * STEP + turn;
      const radius = 1.72 - pull * .3;
      sheet.position.set(Math.sin(angle) * radius, 1.42 + Math.sin(angle * 2 + t * .8 * live) * .07 * live, Math.cos(angle) * radius - pull * 1.3);
      sheet.rotation.set(0, angle, 0);
      sheet.scale.setScalar(1);
    });
    if (pull > 0) {
      const from = chosen.position.clone();
      chosen.position.set(mix(from.x, -.6, pull), mix(from.y, 1.55, pull), mix(from.z, 1.5, pull));
      const spin = Math.atan2(Math.sin(turn), Math.cos(turn));
      chosen.rotation.y = mix(spin, Math.atan2(camera.position.x, camera.position.z) + .12, pull);
      chosen.scale.setScalar(mix(1, 1.25, pull));
    }
    marks.forEach(({mark, half}, i) => {
      const drawn = ramp(t, 2.7 + i * .22, 3.05 + i * .22) * (1 - ramp(t, 5.3, 5.6));
      mark.visible = drawn > .01;
      mark.scale.x = Math.max(drawn, .001);
      mark.position.x = (12 / 100 - .5) * WIDTH + half * drawn;
    });
    cards.forEach((card, i) => {
      const shown = pop(t, 3.7 + i * .26, .6) * live * (1 - ramp(t, 5.6, 6.1));
      card.visible = shown > .01;
      card.quaternion.copy(camera.quaternion);
      card.position.set(mix(-.2, 1.08, clamp(shown)), 2.12 - i * .5 + Math.sin(t * 1.4 + i) * .02, mix(1.7, 1.15, clamp(shown)));
      card.scale.setScalar(Math.max(shown, .001));
      card.material.opacity = clamp(shown * 1.4);
    });
    core.scale.setScalar(1.9 + Math.sin(t * 2.4) * .12);
    core.material.color.copy(color.setScalar(live));
    core.visible = live > .01;
  }
  return {group, update};
}
