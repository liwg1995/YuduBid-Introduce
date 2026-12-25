// The greeting gets a full show. A short, smaller pair frames the hero after dismissal.
const palettes = {
  newyear: ["#2978df", "#f0a329", "#85e2ff"],
  national: ["#e32b38", "#ffb31d", "#ffc95d"],
  spring: ["#e53935", "#ffa31a", "#ff8060"]
};

export function playFireworks(theme, dialog) {
  const colors = palettes[theme];
  const host = dialog || document.querySelector(".hero, .guide-hero");
  if (!colors || !host || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  if (!dialog && host.getBoundingClientRect().bottom <= 0) return;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "zodiac-fireworks";
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);

  let frame, width, height, shells;
  const start = performance.now();
  const rise = 720;
  const cycle = 10500;
  const duration = theme === "spring" ? 2450 : 1950;
  const stagger = theme === "national" ? 130 : 470;

  // Reuse soft points of light instead of blurring every spark on every frame.
  const stars = colors.map(color => {
    const star = document.createElement("canvas");
    star.width = star.height = 48;
    const brush = star.getContext("2d");
    const light = brush.createRadialGradient(24, 24, 0, 24, 24, 24);
    light.addColorStop(0, "#fffce3");
    light.addColorStop(.12, "#fff1bb");
    light.addColorStop(.22, color);
    light.addColorStop(.34, color + "ad");
    light.addColorStop(.55, color + "3a");
    light.addColorStop(1, color + "00");
    brush.fillStyle = light;
    brush.fillRect(0, 0, 48, 48);
    return star;
  });

  function layout() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const density = Math.min(devicePixelRatio, 1.5, Math.sqrt(3000000 / (width * height)));
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    ctx.scale(density, density);
    ctx.lineCap = "round";

    const mobile = width <= 700;
    const radius = dialog
      ? Math.min(width * .16, height * .21, 215)
      : Math.min(width * .093, 105);
    const burstHeight = mobile ? (height <= 760 ? 148 : 197) : Math.min(69 + radius * .78, 220);
    const top = dialog ? burstHeight : (mobile ? 65 : 145);
    const margin = dialog ? .16 : .105;
    // Keep launch points outside the central title and above the greeting card.
    const pair = (delay, offset, size, color) => [-1, 1].map((side, index) => ({
      x: width * (.5 + side * (.5 - margin - offset)),
      y: top + (!index && theme !== "national" ? radius * .16 : 0),
      side, radius: radius * size, delay: delay + index * stagger, color: (color + index) % 2
    }));
    shells = pair(0, 0, 1, 0);
    if (dialog) {
      shells.push(...pair(2300, mobile ? .03 : .12, .74, 1),
        ...pair(4600, -.045, .88, 1), ...pair(6780, mobile ? 0 : .045, 1.06, 0));
    }
  }

  function glow(x, y, radius, color, opacity) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, "#fffbe1");
    light.addColorStop(.28, color);
    light.addColorStop(1, color + "00");
    ctx.globalAlpha = opacity;
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function draw(shell, age) {
    const { x, y, radius, side, color } = shell;
    const primary = colors[color];
    const scale = Math.max(.56, Math.min(1, radius / 87));
    if (age < 0 || age >= duration + rise || !radius) return;
    if (age < rise) {
      const remaining = 1 - age / rise;
      const px = x + side * remaining * radius * .27;
      const py = y + radius * (remaining + remaining * remaining);
      const trail = ctx.createLinearGradient(px, py, px, py + radius * .68);
      trail.addColorStop(0, "#fff9cb");
      trail.addColorStop(.16, primary);
      trail.addColorStop(1, primary + "00");
      ctx.globalAlpha = Math.min(1, age / 150);
      ctx.strokeStyle = trail;
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + side * radius * .12 / (1 + 2 * remaining), py + radius * .68);
      ctx.stroke();
      glow(px, py, 12 * scale, primary, ctx.globalAlpha);
      return;
    }
    const t = (age - rise) / duration;
    const spread = 1 - Math.exp(-4.6 * t);
    const gravity = theme === "spring" ? .94 : .54;
    glow(x, y, radius * (.21 + spread * .64), primary, .56 * (1 - t) ** 4);

    // Separate the slow inner stars from the outer ring. Sample the same
    // ballistic path backwards for tapered trails, independent of frame rate.
    const count = radius < 90 ? 36 : 72;
    for (let i = 0; i < count; i++) {
      const angle = (i + .22 * Math.sin(i * 23)) * Math.PI * 2 / count + shell.delay * .001;
      const inner = i % 3 === 0;
      const reach = radius * (inner ? .54 : 1) * (.86 + .14 * Math.sin(i * 9.71));
      const dx = reach * Math.cos(angle);
      const dy = reach * Math.sin(angle);
      const px = x + dx * spread;
      const py = y + dy * spread + radius * gravity * t * t;
      const fade = Math.min(1, (1 - t) * 1.8) * (.83 + .17 * Math.sin(33 * t + i));
      const tint = inner ? 1 - color : i % 5 ? color : 2;
      let lastX = px, lastY = py;
      for (let j = 1; j <= 5; j++) {
        const u = Math.max(0, t - j * (theme === "spring" ? .046 : .036));
        const distance = 1 - Math.exp(-4.6 * u);
        const tx = x + dx * distance;
        const ty = y + dy * distance + radius * gravity * u * u;
        ctx.globalAlpha = fade * (1 - j / 6);
        ctx.lineWidth = scale * (2.5 - j * .38);
        ctx.strokeStyle = colors[tint];
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        lastX = tx;
        lastY = ty;
        if (!u) break;
      }
      // Warm pinpoints break up the long trails as they fall.
      if (t > .21 && i % 2) {
        ctx.globalAlpha = fade * (.5 + .5 * Math.sin(47 * t + i));
        ctx.fillStyle = "#fff2ac";
        ctx.fillRect(lastX - scale, lastY - scale, scale * 2.6, scale * 2.6);
      }
      const size = scale * (12 - t * 5 + 1.5 * Math.sin(i * 13));
      ctx.globalAlpha = fade;
      ctx.drawImage(stars[tint], px - size, py - size, size * 2, size * 2);
    }
  }

  function render(now) {
    const elapsed = Math.max(0, now - start);
    if (!dialog && elapsed >= rise + stagger + duration) return stop();
    ctx.clearRect(0, 0, width, height);
    for (const shell of shells) draw(shell, elapsed % cycle - shell.delay);
    frame = requestAnimationFrame(render);
  }
  function stop() {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", layout);
    canvas.remove();
    canvas.width = canvas.height = 0;
  }
  layout();
  window.addEventListener("resize", layout);
  frame = requestAnimationFrame(render);
  return stop;
}
