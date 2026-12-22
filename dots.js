(() => {
  const canvas = document.getElementById('dots');
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const pitch = parseFloat(getComputedStyle(canvas).getPropertyValue('--pitch')) || 28;
  const reach = 155, reachSq = reach * reach;
  let dots = [], cursor = null, frame = 0, previous = 0;

  function paint(dot) {
    ctx.globalAlpha = .19 + .30 * dot.weight;
    ctx.beginPath();
    ctx.arc(dot.x + dot.dx, dot.y + dot.dy, 1.1 + dot.weight * 1.05, 0, 2 * Math.PI);
    ctx.fill();
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
    cursor = null;
    dots = [];
    canvas.classList.toggle('interactive', motion.matches);
    if (!motion.matches) {
      canvas.width = canvas.height = 1;
      return;
    }
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = 'rgb(' + getComputedStyle(canvas).getPropertyValue('--dot-color').trim() + ')';
    for (let y = pitch / 2; y < canvas.clientHeight; y += pitch) {
      for (let x = pitch / 2; x < canvas.clientWidth; x += pitch) {
        const dot = { x, y, dx: 0, dy: 0, weight: 0 };
        dots.push(dot);
        paint(dot);
      }
    }
  }

  function update(time) {
    const ease = 1 - Math.exp(-(previous ? time - previous : 16) / 72);
    previous = time;
    frame = 0;
    let moving = false;
    for (const dot of dots) {
      let x = 0, y = 0, distance = reach;
      if (cursor) {
        x = dot.x - cursor.x;
        y = dot.y - cursor.y;
        const d2 = x * x + y * y;
        if (d2 >= reachSq) {
          if (!dot.weight) continue;
        } else {
          distance = Math.sqrt(d2);
        }
      } else if (!dot.weight) continue;

      const weight = Math.max(0, 1 - distance / reach) ** 2;
      // Keep max shifted radius + AA fringe strictly inside cell to avoid 1px trails on fractional DPR
      const shift = weight * (pitch / 2 - 3.5) / Math.max(1, distance);
      const dx = x * shift, dy = y * shift;
      if (Math.abs(dx - dot.dx) + Math.abs(dy - dot.dy) + Math.abs(weight - dot.weight) < .012) {
        dot.dx = dx;
        dot.dy = dy;
        dot.weight = weight;
      } else {
        dot.dx += (dx - dot.dx) * ease;
        dot.dy += (dy - dot.dy) * ease;
        dot.weight += (weight - dot.weight) * ease;
        moving = true;
      }
      ctx.clearRect(dot.x - pitch / 2, dot.y - pitch / 2, pitch, pitch);
      paint(dot);
    }
    if (moving) frame = requestAnimationFrame(update);
    else previous = 0;
  }

  function point(at) {
    if (!motion.matches || (!at && !cursor)) return;
    cursor = at;
    if (!frame) frame = requestAnimationFrame(update);
  }
  const release = () => point(null);
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch') point({ x: e.clientX, y: e.clientY });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);
  motion.addEventListener('change', reset);
  new MutationObserver(reset).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  new ResizeObserver(reset).observe(canvas);
  reset();
})();
