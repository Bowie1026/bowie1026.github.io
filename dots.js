(() => {
  const canvas = document.getElementById('dots');
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const pitch = parseFloat(getComputedStyle(canvas).getPropertyValue('--pitch'));
  const reach = 160;
  let dots = [], cursor = null, frame = 0, previous = 0;

  function paint(dot) {
    ctx.globalAlpha = .22 + .32 * dot.weight;
    ctx.beginPath();
    ctx.arc(dot.x + dot.dx, dot.y + dot.dy, 1.2 + dot.weight, 0, 2 * Math.PI);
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
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgb(' + getComputedStyle(canvas).getPropertyValue('--dot-color') + ')';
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
      const x = cursor ? dot.x - cursor.x : 0;
      const y = cursor ? dot.y - cursor.y : 0;
      const distance = cursor ? Math.sqrt(x*x + y*y) : reach;
      if (distance >= reach && !dot.weight) continue;
      const weight = Math.max(0, 1 - distance / reach) ** 2;
      // Keep each mark inside its own cell so only disturbed cells need repainting.
      const shift = weight * (pitch / 2 - 3) / Math.max(1, distance);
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
