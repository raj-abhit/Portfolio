/* Matrix Digital Rain — Canvas Effect */
(function () {
  const canvas = document.getElementById('matrix-canvas');
  const ctx    = canvas.getContext('2d');

  // Mix of katakana + latin + numbers for authentic Matrix look
  const CHARS =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=<>{}[]|:;@#%' +
    'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';

  const FONT_SIZE = 14;
  let columns, drops;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Math.floor(canvas.width / FONT_SIZE);
    // Reset drops, offset each column slightly so they don't all start at top
    drops = Array.from({ length: columns }, (_, i) =>
      Math.floor(Math.random() * -(canvas.height / FONT_SIZE))
    );
  }

  function draw() {
    // Translucent black "trail" layer
    ctx.fillStyle = 'rgba(0, 0, 0, 0.055)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = `${FONT_SIZE}px "Share Tech Mono", monospace`;

    for (let i = 0; i < drops.length; i++) {
      const y = drops[i] * FONT_SIZE;
      if (y < 0) { drops[i]++; continue; }

      const r = Math.random();
      // Leading character: bright green flash
      if (r > 0.97) {
        ctx.fillStyle = '#00ff41';
      } else if (r > 0.88) {
        ctx.fillStyle = '#00cc33'; // bright green
      } else if (r > 0.6) {
        ctx.fillStyle = '#009922'; // medium green
      } else {
        ctx.fillStyle = '#006611'; // dark green
      }

      const char = CHARS[Math.floor(Math.random() * CHARS.length)];
      ctx.fillText(char, i * FONT_SIZE, y);

      // Reset column to top when it passes the bottom
      if (y > canvas.height && Math.random() > 0.972) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }

  resize();
  window.addEventListener('resize', resize);
  setInterval(draw, 48);
})();
