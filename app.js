(function () {
  // 1. Progressive scroll reveal for event cards
  const cards = document.querySelectorAll(".event-card");
  if ("IntersectionObserver" in window && cards.length > 1) {
    cards.forEach((card) => card.classList.add("event-card--reveal"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    cards.forEach((card) => observer.observe(card));
  }

  // 2. Luxury falling wedding celebrations canvas (petals, gold-foil flakes & sparkles)
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  const canvas = document.getElementById("celebration-canvas");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  const PALETTE = {
    gold: ["#D4AF37", "#E6C76B", "#B88A36", "#F2DF9F"],
    petals: ["#C94A5E", "#E39B2D", "#D97B38", "#E8B7B0"],
    emerald: ["#2A634C", "#3C7D62"],
  };

  function randomFrom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function createParticle(spawnAbove) {
    const roll = Math.random();
    const kind = roll < 0.45 ? "gold" : roll < 0.85 ? "petal" : "sparkle";
    const color =
      kind === "gold"
        ? randomFrom(PALETTE.gold)
        : kind === "petal"
        ? randomFrom(Math.random() < 0.8 ? PALETTE.petals : PALETTE.emerald)
        : "#F3D98B";

    return {
      kind,
      color,
      x: Math.random() * width,
      y: spawnAbove ? -20 - Math.random() * height * 0.45 : Math.random() * height,
      size: kind === "sparkle" ? 2.2 + Math.random() * 2.4 : 5 + Math.random() * 6,
      vy: kind === "sparkle" ? 0.45 + Math.random() * 0.65 : 0.75 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.45,
      swayAmp: 0.4 + Math.random() * 0.9,
      swayFreq: 0.012 + Math.random() * 0.018,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.04,
      flipSpeed: 0.025 + Math.random() * 0.035,
      alpha: kind === "sparkle" ? 0.45 + Math.random() * 0.4 : 0.48 + Math.random() * 0.34,
    };
  }

  const count = width < 600 ? 28 : 44;
  const particles = [];
  for (let i = 0; i < count; i++) {
    // Start most particles dropping from the top for an instant welcome shower
    particles.push(createParticle(i < count * 0.75));
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.phase * 1.3)));
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.4, p.size * 0.7, p.size * 0.8, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.8, -p.size * 0.9, -p.size * 0.4, 0, -p.size);
    ctx.fill();
    ctx.restore();
  }

  function drawGoldFlake(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    const scaleX = Math.cos(p.phase * 1.7);
    ctx.scale(Math.abs(scaleX) < 0.15 ? 0.15 : scaleX, 1);
    ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.abs(scaleX));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.roundRect(-p.size * 0.55, -p.size * 0.32, p.size * 1.1, p.size * 0.64, 1.5);
    ctx.fill();
    ctx.restore();
  }

  function drawSparkle(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const pulse = 0.55 + 0.45 * Math.sin(p.phase * 2.2);
    ctx.globalAlpha = p.alpha * pulse;
    ctx.fillStyle = p.color;
    const r = p.size;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.6);
    ctx.quadraticCurveTo(0, 0, r * 1.6, 0);
    ctx.quadraticCurveTo(0, 0, 0, r * 1.6);
    ctx.quadraticCurveTo(0, 0, -r * 1.6, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r * 1.6);
    ctx.fill();
    ctx.restore();
  }

  let rafId = null;

  function tick() {
    if (!document.hidden) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += p.swayFreq + p.flipSpeed * 0.3;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * p.swayAmp;
        p.rot += p.rotSpeed;

        if (p.y > height + 24) {
          particles[i] = createParticle(true);
          particles[i].y = -16;
          continue;
        }
        if (p.x < -20) p.x = width + 16;
        if (p.x > width + 20) p.x = -16;

        if (p.kind === "petal") drawPetal(p);
        else if (p.kind === "gold") drawGoldFlake(p);
        else drawSparkle(p);
      }
    }
    rafId = window.requestAnimationFrame(tick);
  }

  rafId = window.requestAnimationFrame(tick);
})();
