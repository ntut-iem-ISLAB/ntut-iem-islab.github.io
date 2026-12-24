// 首頁三則研究故事的動畫。每一則有 markup（畫面）、length（一輪幾秒）、steps（下方三格說明各從第幾秒亮起）、
// poster（停住時顯示第幾秒），以及 animate(svg)，它回傳一個「給時間就畫出那一刻」的函式。
const svg = body => `<svg class="art" viewBox="0 0 520 300" aria-hidden="true">${body}</svg>`;
const clamp = x => Math.min(1, Math.max(0, x));
const smooth = x => x * x * (3 - 2 * x);
const ramp = (t, a, b) => smooth(clamp((t - a) / (b - a)));
const pop = (t, a, d = .45) => {
  const x = clamp((t - a) / d);
  return x === 0 ? 0 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
};
const mix = (a, b, x) => a + (b - a) * x;
const set = (node, values) => {
  for (const name in values) node.setAttribute(name, values[name]);
};
const move = (node, x, y, scale = 1, turn = 0) => node.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(2)}) scale(${Math.max(scale, .001).toFixed(3)})`);
// 把線畫到某個比例；圓頭線條長度是 0 時會剩一個點，所以直接藏起來。
const trace = (node, amount, opacity = 1) => set(node, {'stroke-dasharray': `${amount.toFixed(3)} 2`, opacity: amount > .004 ? opacity : 0});
const all = (root, selector) => [...root.querySelectorAll(selector)];

const SHAPES = [
  '<circle class="blue" r="8.5"/>',
  '<path class="navy" d="M-8 -8H8V8H-8z"/>',
  '<path class="amber" d="M0 -10L10 7.500H-10z"/>'
];

/* ---------- 日常服務：掃描混在一起的顧客，認出三種需求，再各自對應不同建議 ---------- */
const CROWD = [[52, 62], [118, 40], [168, 84], [86, 104], [36, 142], [138, 130], [184, 158], [98, 166], [46, 208], [152, 200], [112, 234], [188, 226], [72, 262], [162, 264], [30, 98]];
const KINDS = [2, 0, 1, 0, 2, 1, 0, 2, 0, 1, 2, 0, 1, 1, 2];
const LANE = [66, 150, 234];

const sorting = {
  length: 10,
  steps: [0, 1.2, 5.4],
  poster: 7.6,
  markup: svg(`
    <defs><linearGradient id="sweep"><stop offset="0" stop-color="#2563eb" stop-opacity="0"/><stop offset="1" stop-color="#2563eb" stop-opacity=".32"/></linearGradient></defs>
    ${CROWD.map((_, i) => `<path class="thread thread-${KINDS[i]}" pathLength="1"/>`).join('')}
    <g class="sweep"><path fill="url(#sweep)" d="M-64 18H0V284H-64z"/><path class="beam" d="M0 18V284"/></g>
    ${LANE.map((y, kind) => `<g class="offer"><path class="card" d="M-34 -28H34V28H-34z"/><g transform="translate(-17 -9) scale(.72)">${SHAPES[kind]}</g><path class="rule" pathLength="1" d="M0 -9H24"/><path class="rule" pathLength="1" d="M-24 9H24"/><path class="rule" pathLength="1" d="M-24 18H6"/></g>`).join('')}
    ${CROWD.map((_, i) => `<g class="person"><circle class="unknown" r="8.5"/><g>${SHAPES[KINDS[i]]}</g><circle class="ping" r="9"/></g>`).join('')}`),
  animate(root) {
    const threads = all(root, '.thread');
    const people = all(root, '.person');
    const offers = all(root, '.offer');
    const sweep = root.querySelector('.sweep');
    const seen = [0, 0, 0];
    const crowd = CROWD.map(([x, y], i) => {
      const kind = KINDS[i];
      const toX = 296 + seen[kind]++ * 26;
      const toY = LANE[kind];
      const curve = [x, y, x + 110, y, toX - 120, toY, toX, toY];
      threads[i].setAttribute('d', `M${x} ${y}C${curve.slice(2).join(' ')}`);
      return {x, y, curve, seenAt: 1.2 + (x + 20) / 230 * 1.5, leaveAt: 2.9 + ((i * 7) % 15) * .1};
    });
    const along = ([x0, y0, x1, y1, x2, y2, x3, y3], p) => {
      const q = 1 - p;
      const [a, b, c, d] = [q * q * q, 3 * q * q * p, 3 * q * p * p, p * p * p];
      return [a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3];
    };
    return t => {
      const out = ramp(t, 9.2, 9.8);
      move(sweep, mix(-10, 262, clamp((t - 1.1) / 1.9)), 0);
      sweep.setAttribute('opacity', ramp(t, 1.05, 1.3) * (1 - ramp(t, 2.6, 3)));
      crowd.forEach((person, i) => {
        const go = ramp(t, person.leaveAt, person.leaveAt + 1.35);
        const [x, y] = along(person.curve, go);
        const sway = (1 - go) * 4.5;
        const known = pop(t, person.seenAt);
        const beat = t > 6 ? Math.max(0, Math.sin((t - 6) * 4.2 - KINDS[i] * 1.4 - (person.curve[6] - 296) * .02)) * .16 * (1 - out) : 0;
        move(people[i], x + Math.sin(t * 1.3 + i * 2.1) * sway, y + Math.cos(t * 1.1 + i * 1.7) * sway, (1 - out) * ramp(t, 0, .5) + beat);
        set(people[i].children[0], {opacity: 1 - ramp(t, person.seenAt, person.seenAt + .15)});
        move(people[i].children[1], 0, 0, known);
        const ring = clamp((t - person.seenAt) / .7);
        set(people[i].children[2], {r: 9 + ring * 15, opacity: ring ? (1 - ring) * .8 : 0});
        set(threads[i], {'stroke-dashoffset': 1 - go, opacity: .42 * (1 - out)});
      });
      offers.forEach((offer, kind) => {
        const shown = pop(t, 5.4 + kind * .22, .5);
        move(offer, mix(486, 462, clamp(shown)), LANE[kind], .8 + shown * .2);
        offer.setAttribute('opacity', clamp(shown) * (1 - out));
        all(offer, '.rule').forEach((rule, i) => rule.setAttribute('stroke-dashoffset', 1 - ramp(t, 5.9 + kind * .22 + i * .18, 6.4 + kind * .22 + i * .18)));
      });
    };
  }
};

/* ---------- 智慧製造：虛擬手臂先試，第一條路撞到、第二條路通過，實體手臂再照著做 ---------- */
const FLOOR = 262;
const HOME = [140, 106];
const PICK = [108, 176];
const DROP = [214, 176];
const LINK = 98;
const PIVOT = [46, 176];
const LOW = [[108, 176], [108, 160], [130, 158], [133, 158]];
const HIGH = [[108, 176], [108, 118], [162, 74], [214, 118], [214, 176]];

function bend(points, p) {
  let list = points;
  while (list.length > 1) list = list.slice(1).map((point, i) => [mix(list[i][0], point[0], p), mix(list[i][1], point[1], p)]);
  return list[0];
}
const follow = points => Array.from({length: 25}, (_, i) => bend(points, i / 24));
const cell = kind => `<g class="cell ${kind}">
  <path class="route" pathLength="1"/>
  <path class="stand" d="M84 ${FLOOR}V238H132V${FLOOR}M190 ${FLOOR}V238H238V${FLOOR}"/>
  <path class="block" d="M149 ${FLOOR}V164H173V${FLOOR}z"/>
  <path class="crate" d="M-12 0H12V24H-12z"/>
  <path class="foot" d="M20 ${FLOOR}V${PIVOT[1] + 14}H72V${FLOOR}z"/>
  <path class="limb"/><path class="limb-inner"/>
  <path class="claw"/><circle class="pivot" r="12"/><circle class="pivot" r="10"/><circle class="pivot" r="7.5"/>
</g>`;

const twin = {
  length: 11.5,
  steps: [0, .5, 7],
  poster: 8.6,
  markup: svg(`<path class="floor" d="M12 ${FLOOR}H508"/><path class="divide" d="M260 26V${FLOOR}"/>
    <g transform="translate(4 0)">${cell('real')}</g><g transform="translate(262 0)">${cell('virtual')}
      <g class="crash"><circle r="19"/><path d="M-7 -7L7 7M7 -7L-7 7"/></g><g class="pass"><circle r="17"/><path d="M-7 0l5 6 10 -11"/></g></g>
    ${Array.from({length: 9}, () => '<circle class="packet" r="3.5"/>').join('')}`),
  animate(root) {
    const rig = side => {
      const group = root.querySelector('.' + side);
      const [upper, inner] = [group.querySelector('.limb'), group.querySelector('.limb-inner')];
      const pivots = all(group, '.pivot');
      const claw = group.querySelector('.claw');
      const crate = group.querySelector('.crate');
      const block = group.querySelector('.block');
      const route = group.querySelector('.route');
      return {
        block,
        route,
        draw([x, y], open, box, fade, shake = 0) {
          const dx = x - PIVOT[0];
          const dy = y - PIVOT[1];
          const reach = Math.min(Math.hypot(dx, dy), LINK * 2 - 1);
          const angle = Math.atan2(dy, dx) - Math.acos(reach / (2 * LINK));
          const ex = PIVOT[0] + Math.cos(angle) * LINK;
          const ey = PIVOT[1] + Math.sin(angle) * LINK;
          const d = `M${PIVOT[0]} ${PIVOT[1]}L${ex.toFixed(1)} ${ey.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`;
          upper.setAttribute('d', d);
          inner.setAttribute('d', d);
          [PIVOT, [ex, ey], [x, y]].forEach(([cx, cy], i) => set(pivots[i], {cx: cx.toFixed(1), cy: cy.toFixed(1)}));
          const w = mix(20, 14.5, open);
          claw.setAttribute('d', `M${x} ${y}v20M${x - w} ${y + 44}V${y + 24}H${x + w}V${y + 44}`);
          move(crate, box[0] + shake, box[1]);
          crate.setAttribute('opacity', fade);
        }
      };
    };
    const [real, virtual] = [rig('real'), rig('virtual')];
    const crash = root.querySelector('.crash');
    const pass = root.querySelector('.pass');
    const packets = all(root, '.packet');
    const line = points => 'M' + points.map(point => point.map(n => n.toFixed(1)).join(' ')).join('L');
    const low = line(follow(LOW).map(([x, y]) => [x, y + 50]));
    const high = line(follow(HIGH).map(([x, y]) => [x, y + 50]));
    real.route.setAttribute('d', high);
    const hold = [0, 38];

    // 從原點過去夾取、沿著路徑搬運、放下後回原點
    const deliver = (t, start) => {
      const reachIn = ramp(t, start, start + .6);
      const grip = ramp(t, start + .6, start + .8);
      const carry = ramp(t, start + .85, start + 2.25);
      const release = ramp(t, start + 2.3, start + 2.5);
      const back = ramp(t, start + 2.5, start + 3.2);
      let point = [mix(HOME[0], PICK[0], reachIn), mix(HOME[1], PICK[1], reachIn)];
      if (carry > 0) point = bend(HIGH, carry);
      const box = [point[0] + hold[0], point[1] + hold[1]];
      if (back > 0) point = [mix(DROP[0], HOME[0], back), mix(DROP[1], HOME[1], back) - Math.sin(back * Math.PI) * 46];
      return {
        point,
        grip: grip * (1 - release),
        box: carry === 0 ? [PICK[0], PICK[1] + 38] : release > 0 ? [DROP[0], DROP[1] + 38] : box,
        carry
      };
    };

    return t => {
      const fade = ramp(t, 0, .4) * (1 - ramp(t, 10.9, 11.4));
      // 虛擬：第一次走低的路線，撞到障礙物後退回來
      if (t < 3.5) {
        const reachIn = ramp(t, .5, 1);
        const push = clamp((t - 1.25) / .6) ** 1.6;
        const back = ramp(t, 2.5, 3.1);
        const hit = t > 1.85 && t < 2.35 ? Math.sin((t - 1.85) * 60) * 3.5 * (1 - (t - 1.85) / .5) : 0;
        let point = [mix(HOME[0], PICK[0], reachIn), mix(HOME[1], PICK[1], reachIn)];
        if (push > 0) point = bend(LOW, push * (1 - back));
        virtual.draw([point[0] + hit, point[1]], ramp(t, 1, 1.2), [push > 0 ? point[0] : PICK[0], (push > 0 ? point[1] : PICK[1]) + 38], ramp(t, 0, .4), hit);
        virtual.route.setAttribute('d', low);
        virtual.route.setAttribute('class', 'route is-bad');
        trace(virtual.route, push, 1 - ramp(t, 2.6, 3.1));
        virtual.block.classList.toggle('is-hit', t > 1.85 && t < 2.9);
        move(crash, 146, 190, pop(t, 1.85) * (1 - ramp(t, 2.6, 2.95)));
        move(pass, 0, 0, 0);
      } else {
        const go = deliver(t, 2.9);
        virtual.draw(go.point, go.grip, go.box, 1 - ramp(t, 10.9, 11.4));
        virtual.route.setAttribute('d', high);
        virtual.route.setAttribute('class', 'route');
        trace(virtual.route, go.carry, 1 - ramp(t, 10.9, 11.4));
        virtual.block.classList.remove('is-hit');
        move(crash, 0, 0, 0);
        move(pass, 214, 92, pop(t, 5.25) * (1 - ramp(t, 10.9, 11.4)));
      }
      // 驗證過的路徑傳回現場
      packets.forEach((packet, i) => {
        const p = clamp((t - 5.7 - i * .07) / .9);
        const [x, y] = bend([[476, 92], [360, 10], [200, 20], [166, 126]], smooth(p));
        set(packet, {cx: x.toFixed(1), cy: y.toFixed(1), opacity: p > 0 && p < 1 ? 1 - i * .09 : 0});
      });
      trace(real.route, ramp(t, 6.5, 7.1), 1 - ramp(t, 10.9, 11.4));
      const work = deliver(t, 7);
      real.draw(work.point, work.grip, work.box, fade);
    };
  }
};

/* ---------- 生成式 AI：充電樁報修，翻手冊找到那一段，整理成工單 ---------- */
const PAGES = 5;
const answer = {
  length: 11,
  steps: [0, 2.1, 6],
  poster: 9,
  markup: svg(`<path class="floor" d="M20 258H500"/>
    <path class="cable" d="M112 150c34 0 28 78 6 78-16 0-14-34-6-40"/>
    <path class="navy" d="M40 74H112V258H40z"/><path class="screen" d="M51 88H101V126H51z"/>
    <path class="bolt" d="M80 146 64 176h12l-5 24 19-33H77z"/>
    <circle class="ping" cx="112" cy="74"/><circle class="ping" cx="112" cy="74"/>
    <g class="badge"><circle class="amber" r="19"/><path class="mark" d="M0 -10v12M0 9v1"/></g>
    <g class="fixed"><circle class="blue" r="19"/><path class="tick" d="M-8 0l6 6 10 -11"/></g>
    <g class="bubble"><path class="card" d="M-34 -22H34V16H-4L-16 28V16H-34z"/><circle class="blue" cx="-14" cy="-3" r="3.5"/><circle class="blue" cx="0" cy="-3" r="3.5"/><circle class="blue" cx="14" cy="-3" r="3.5"/></g>
    <path class="flow" pathLength="1" d="M142 130C170 130 178 118 204 118"/><path class="flow" pathLength="1" d="M330 118C352 118 360 124 386 124"/>
    ${Array.from({length: PAGES}, (_, i) => `<g class="page"><path class="card" d="M-52 -68H52V68H-52z"/>${i === 0
      ? '<path class="rule" d="M-38 -50H12M-38 -34H36M-38 34H36M-38 50H22"/><path class="hit" d="M-44 -22H44V20H-44z"/><path class="rule" d="M-38 -10H34M-38 6H18"/>'
      : `<path class="rule" d="M-38 -50H${6 + i * 6}M-38 -34H${36 - i * 4}M-38 -18H${20 + i * 3}M-38 -2H${34 - i * 5}M-38 14H${12 + i * 5}M-38 30H36M-38 46H${i * 5}"/>`}</g>`).join('')}
    <g class="lens"><path class="lens-glow" d="M-60 -13H60V13H-60z"/><path class="beam" d="M-60 0H60"/></g>
    <g class="ticket"><path class="card" d="M-52 -70H52V70H-52z"/><path class="navy" d="M-52 -70H52V-44H-52z"/><path class="rule light" d="M-38 -57H6"/>
      ${[-24, 4, 32].map(y => `<g class="task" transform="translate(-38 ${y})"><path class="card" d="M0 -8H16V8H0z"/><g class="done"><path class="blue" d="M0 -8H16V8H0z"/><path class="tick" d="M3.5 0l3.5 4 6 -8"/></g><path class="rule" pathLength="1" d="M26 0H${y === 4 ? 62 : 74}"/></g>`).join('')}</g>
    <g class="clip"><path class="hit" d="M-44 -21H44V21H-44z"/><path class="rule strong" d="M-36 -8H34M-36 8H16"/></g>`),
  animate(root) {
    const pick = name => root.querySelector('.' + name);
    const [screen, badge, fixed, bubble, lens, ticket, clip] = ['screen', 'badge', 'fixed', 'bubble', 'lens', 'ticket', 'clip'].map(pick);
    const pings = all(root, '.ping');
    const flows = all(root, '.flow');
    const pages = all(root, '.page');
    const dots = all(bubble, 'circle');
    const tasks = all(root, '.task');
    const hit = pages[0].querySelector('.hit');
    return t => {
      const out = 1 - ramp(t, 10.3, 10.8);
      const solved = t > 8.9 && t < 10.6;
      screen.classList.toggle('is-alert', t > .3 && !solved && t < 10.6 && Math.floor(t * 2.4) % 2 === 0);
      screen.classList.toggle('is-solved', solved);
      move(badge, 112, 74, pop(t, .35) * (1 - ramp(t, 8.7, 8.95)));
      move(fixed, 112, 74, pop(t, 8.9) * out);
      pings.forEach((ping, i) => {
        const p = t > .4 && t < 8.6 ? ((t - .4) / 1.5 + i * .5) % 1 : 0;
        set(ping, {r: 19 + p * 24, opacity: p ? (1 - p) * .7 : 0});
      });
      const talk = pop(t, .9) * (1 - ramp(t, 2.1, 2.4));
      move(bubble, mix(158, 170, clamp(talk)), 56, talk);
      dots.forEach((dot, i) => dot.setAttribute('cy', -3 - Math.max(0, Math.sin(t * 7 - i * .9)) * 5));
      trace(flows[0], ramp(t, 1.9, 2.5), out);
      trace(flows[1], ramp(t, 5.7, 6.3), out);

      // 上面四頁依序翻開，露出有答案的那一頁
      pages.forEach((page, i) => {
        const order = PAGES - 1 - i;
        const turn = i ? ramp(t, 2.6 + order * .38, 3.15 + order * .38) * (1 - ramp(t, 10, 10.6)) : 0;
        move(page, 270 + i * 3 + turn * 62, 124 - i * 3.5 - Math.sin(turn * Math.PI) * 20 + turn * 34, 1 - turn * .16, turn * 24);
        page.setAttribute('opacity', 1 - turn);
      });
      const scan = clamp((t - 2.5) / 2.1);
      const down = clamp((t - 4.35) / .8);
      move(lens, 270, t < 4.35 ? 124 + Math.sin(scan * Math.PI * 4) * 58 : mix(62, 123, smooth(down)));
      lens.setAttribute('opacity', ramp(t, 2.4, 2.7) * (1 - ramp(t, 5.15, 5.4)));
      hit.setAttribute('opacity', ramp(t, 5, 5.25) * out);

      const fly = ramp(t, 5.65, 6.35);
      const land = ramp(t, 6.35, 6.6);
      move(clip, mix(270, 440, fly), 123 - Math.sin(fly * Math.PI) * 46, mix(1, .5, land));
      clip.setAttribute('opacity', ramp(t, 5.4, 5.6) * (1 - land));
      const open = pop(t, 5.9, .55);
      move(ticket, 440, 124, .7 + open * .3);
      ticket.setAttribute('opacity', clamp(open) * out);
      tasks.forEach((task, i) => {
        task.lastElementChild.setAttribute('stroke-dashoffset', 1 - ramp(t, 6.5 + i * .3, 7 + i * .3));
        move(task.querySelector('.done'), 8 - 8 * pop(t, 7.5 + i * .45, .35), 0, pop(t, 7.5 + i * .45, .35));
      });
    };
  }
};

export const illustrations = {merge: sorting, flow: twin, exchange: answer};
