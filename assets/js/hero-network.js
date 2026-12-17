export function mountHeroNetwork(hero, reducedMotion) {
  const canvas = hero.querySelector('.hero-network');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const styles = getComputedStyle(document.documentElement);
  const ink = styles.getPropertyValue('--ink').trim();
  const accent = styles.getPropertyValue('--acc').trim();
  const lighten = (base, percentage) => {
    const mix = 'color-mix(in srgb, ' + base + ' ' + percentage + '%, white)';
    return CSS.supports('color', mix) ? mix : base;
  };
  const lineColor = lighten(ink, 32);
  const nodeColor = lighten(accent, 48);
  const cursorColor = lighten(accent, 28);
  const listeners = new AbortController();
  const {signal} = listeners;
  const {random} = Math;
  const cursor = {x: 0, y: 0, aimX: 0, aimY: 0, inside: false, strength: 0};
  let nodes = [];
  let edges = [];
  let width = 0;
  let height = 0;
  let density = 0;
  let frame = 0;
  let previousTime = 0;
  let elapsed = 0;
  let inView = !('IntersectionObserver' in window);

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const node of nodes) {
      node.x = node.baseX + Math.sin(node.phase + elapsed * node.speed) * node.drift;
      node.y = node.baseY + Math.cos(node.phase + elapsed * node.speed * .82) * node.drift;
    }

    ctx.strokeStyle = lineColor;
    ctx.lineWidth = .75;
    ctx.beginPath();
    for (const [a, b] of edges) {
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.globalAlpha = .72;
    ctx.stroke();

    ctx.fillStyle = nodeColor;
    ctx.globalAlpha = 1;
    for (const node of nodes) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (cursor.strength > .02) {
      ctx.strokeStyle = cursorColor;
      ctx.lineWidth = 1;
      for (const node of nodes) {
        const distance = Math.hypot(node.x - cursor.x, node.y - cursor.y);
        if (distance >= 146) continue;
        ctx.globalAlpha = cursor.strength * (1 - distance / 146);
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(cursor.x, cursor.y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
    const nextWidth = canvas.clientWidth;
    const nextHeight = canvas.clientHeight;
    if (!nextWidth || !nextHeight) return;
    const nextDensity = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2100000 / (nextWidth * nextHeight)));
    if (nextWidth === width && nextHeight === height && density === nextDensity) return;
    width = nextWidth;
    height = nextHeight;
    density = nextDensity;
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);

    const columns = Math.min(11, Math.max(3, Math.round(width / 130)));
    const rows = Math.min(5, Math.max(3, Math.round(height / 150)));
    nodes = Array.from({length: columns * rows}, (_, i) => ({
      baseX: (i % columns + .18 + random() * .64) * width / columns,
      baseY: (Math.floor(i / columns) + .18 + random() * .64) * height / rows,
      phase: random() * Math.PI * 2,
      drift: 6 + random() * 9,
      speed: .19 + random() * .2,
      radius: i % 7 === 0 ? 2.5 : 1.35 + random() * .45
    }));
    const limit = Math.min(170, Math.max(120, width / 7.8));
    edges = [];
    for (const [i, a] of nodes.entries()) {
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        if (Math.hypot(a.baseX - b.baseX, a.baseY - b.baseY) <= limit) edges.push([a, b]);
      }
    }
    draw();
  }

  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (!previousTime) previousTime = now;
    const step = now - previousTime;
    if (step < 30) return;
    previousTime = now;
    elapsed += Math.min(step, 64) / 1000;
    cursor.x += (cursor.aimX - cursor.x) * .24;
    cursor.y += (cursor.aimY - cursor.y) * .24;
    cursor.strength += ((cursor.inside ? 1 : 0) - cursor.strength) * .2;
    draw();
  }

  function syncAnimation() {
    if (inView && !document.hidden && !reducedMotion.matches) {
      if (!frame) frame = requestAnimationFrame(animate);
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    cursor.inside = false;
    cursor.strength = 0;
    if (reducedMotion.matches) draw();
  }

  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reducedMotion.matches) return;
    const bounds = hero.getBoundingClientRect();
    cursor.aimX = event.clientX - bounds.left;
    cursor.aimY = event.clientY - bounds.top;
    if (!cursor.inside && cursor.strength <= .02) {
      cursor.x = cursor.aimX;
      cursor.y = cursor.aimY;
    }
    cursor.inside = true;
  }, {passive: true, signal});
  hero.addEventListener('pointerleave', () => { cursor.inside = false; }, {passive: true, signal});
  document.addEventListener('visibilitychange', syncAnimation, {signal});
  reducedMotion.addEventListener('change', syncAnimation, {signal});
  window.addEventListener('resize', resize, {passive: true, signal});

  const sizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  const viewObserver = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncAnimation();
  }) : null;
  sizeObserver?.observe(hero);
  viewObserver?.observe(hero);
  resize();
  syncAnimation();

  return () => {
    listeners.abort();
    sizeObserver?.disconnect();
    viewObserver?.disconnect();
    cancelAnimationFrame(frame);
  };
}
